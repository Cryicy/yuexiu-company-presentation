// page.evaluate(source), after fonts and the current slide's animation settle.
// Coordinates are CSS pixels after transforms. This probe does not change the DOM.
(() => {
  const viewport = {left: 0, top: 0, right: innerWidth, bottom: innerHeight};
  const result = {viewport: {width: innerWidth, height: innerHeight}, pages: [], issues: []};
  const intersect = (a, b) => ({
    left: Math.max(a.left, b.left), top: Math.max(a.top, b.top),
    right: Math.min(a.right, b.right), bottom: Math.min(a.bottom, b.bottom)
  });
  const area = r => r.right > r.left && r.bottom > r.top;
  const round = n => Math.round(n * 10) / 10;
  const box = r => ({x: round(r.left), y: round(r.top),
    width: round(r.right - r.left), height: round(r.bottom - r.top)});
  const paths = new Map();
  function path(el) {
    if (paths.has(el)) return paths.get(el);
    const id = el.id && '#' + CSS.escape(el.id);
    let name = id;
    if (!id || document.querySelectorAll(id).length !== 1) {
      let i = 1;
      for (let p = el.previousElementSibling; p; p = p.previousElementSibling)
        if (p.localName === el.localName) ++i;
      name = el.parentElement ? path(el.parentElement) + ' > ' + CSS.escape(el.localName)
        + ':nth-of-type(' + i + ')' : ':root';
    }
    paths.set(el, name);
    return name;
  }
  function visible(el) {
    if (el.closest('[data-audit-ignore]')) return false;
    while (el && getComputedStyle(el).display === 'contents') el = el.parentElement;
    return el && el.checkVisibility({opacityProperty: true, visibilityProperty: true,
      contentVisibilityAuto: true});
  }
  // Measure the padding box in viewport coordinates, including scaled slides.
  const clips = new Map();
  function clip(el) {
    // Root overflow can propagate to the viewport. A fullscreen deck's body
    // may have zero layout height when its slides are absolutely positioned.
    if (el === document.documentElement || el === document.body) return null;
    if (clips.has(el)) return clips.get(el);
    const s = getComputedStyle(el);
    let bounds = null;
    if (el instanceof HTMLElement && !['inline', 'contents'].includes(s.display)
        && (s.overflowX !== 'visible' || s.overflowY !== 'visible')) {
      const b = el.getBoundingClientRect();
      const sx = b.width / (el.offsetWidth || 1), sy = b.height / (el.offsetHeight || 1);
      const x = b.left + el.clientLeft * sx, y = b.top + el.clientTop * sy;
      bounds = {left: s.overflowX === 'visible' ? -Infinity : x,
        right: s.overflowX === 'visible' ? Infinity : x + el.clientWidth * sx,
        top: s.overflowY === 'visible' ? -Infinity : y,
        bottom: s.overflowY === 'visible' ? Infinity : y + el.clientHeight * sy};
    }
    clips.set(el, bounds);
    return bounds;
  }
  // An absolutely positioned element can escape overflow on a static wrapper.
  function parentBox(el) {
    return el instanceof HTMLElement && ['absolute', 'fixed'].includes(getComputedStyle(el).position)
      ? el.offsetParent : el.parentElement;
  }
  const roots = [...document.querySelectorAll('[data-audit-page]')];
  for (const root of roots.length ? roots : [document.body]) {
    if (!root || !visible(root)) continue;
    const page = roots.length ? path(root) : 'viewport';
    const bounds = roots.length ? root.getBoundingClientRect() : viewport;
    const outer = [];
    let view = intersect(bounds, viewport);
    for (let p = parentBox(root); p; p = parentBox(p)) {
      const b = clip(p);
      if (b) {
        outer.push([b, path(p)]);
        view = intersect(view, b);
      }
    }
    if (!area(view)) continue;
    result.pages.push(page);
    const belongs = el => (!roots.length || el.closest('[data-audit-page]') === root) && visible(el);
    for (const img of root.querySelectorAll('img')) {
      if (!img.complete || img.naturalWidth || !belongs(img)) continue;
      const b = img.getBoundingClientRect();
      if (b.right < view.left || b.left >= view.right || b.bottom < view.top
          || b.top >= view.bottom) continue;
      result.issues.push({type: 'broken-image', page, selector: path(img),
        text: img.alt.slice(0, 80), rect: box(b)});
    }
    const lines = [], seen = new Set(), range = document.createRange();
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node; (node = walker.nextNode());) {
      const el = node.parentElement, text = node.data.trim();
      if (!text || !belongs(el)) continue;
      const style = getComputedStyle(el);
      if (style.webkitTextFillColor === 'rgba(0, 0, 0, 0)' && style.backgroundClip !== 'text') continue;
      const start = node.data.length - node.data.trimStart().length;
      range.setStart(node, start);
      range.setEnd(node, start + text.length);
      const info = {page, selector: path(el), text: text.slice(0, 80)};
      for (const r of range.getClientRects()) {
        if (!area(r)) continue;
        // Range boxes include font ascenders and descenders outside tight line boxes.
        const dx = Math.max(1, r.height * .035), dy = Math.max(1, r.height * .15);
        let shown = r;
        function limit(b, type, by) {
          const sides = [];
          if (!area(shown)) return;
          if (shown.left < b.left - dx) sides.push('left');
          if (shown.right > b.right + dx) sides.push('right');
          if (shown.top < b.top - dy) sides.push('top');
          if (shown.bottom > b.bottom + dy) sides.push('bottom');
          const key = JSON.stringify([info.selector, type, by]);
          if (sides.length && !seen.has(key)) {
            seen.add(key);
            result.issues.push({...info, type, rect: box(r), clippedBy: by, sides});
          }
          shown = intersect(shown, b);
        }
        // With no marked slide, don't audit unrelated content scrolled off screen.
        if (!roots.length && !area(intersect(r, viewport))
            && !area(intersect(el.getBoundingClientRect(), viewport))) continue;
        for (let p = el; p && p !== root && root.contains(p); p = parentBox(p)) {
          const b = clip(p);
          if (b) limit(b, 'text-clipped', path(p));
        }
        limit(bounds, 'text-out-of-bounds', page);
        for (const [b, by] of outer) limit(b, 'text-clipped', by);
        if (roots.length) limit(viewport, 'text-out-of-bounds', 'viewport');
        if (area(shown)) lines.push({info, shown, height: r.height});
      }
    }
    // Sweep visible line fragments only. Report each pair of elements once.
    lines.sort((a, b) => a.shown.top - b.shown.top);
    for (let i = 0; i < lines.length; ++i) {
      const a = lines[i];
      for (let j = i + 1; j < lines.length && lines[j].shown.top < a.shown.bottom; ++j) {
        const b = lines[j];
        if (a.info.selector === b.info.selector) continue;
        const hit = intersect(a.shown, b.shown), h = Math.min(a.height, b.height);
        if (hit.right - hit.left <= Math.max(1, h * .07)
            || hit.bottom - hit.top <= Math.max(1, h * .28)) continue;
        const key = JSON.stringify([a.info.selector, b.info.selector].sort());
        if (seen.has(key)) continue;
        seen.add(key);
        result.issues.push({...a.info, type: 'text-overlap', rect: box(hit),
          otherSelector: b.info.selector, otherText: b.info.text});
      }
    }
  }
  return result;
})()
