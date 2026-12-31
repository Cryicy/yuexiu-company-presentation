// Playwright: page.evaluate(source) after fonts and slide transitions have settled.
// x/w are fractions of the visible slide width, y/h/fontSize of slide height.
(() => {
  const issues = [], metrics = {};
  const issue = (code, details = {}) => issues.push({code, ...details});
  const read = (el, key) => el?.getAttribute(key)?.trim() || null;
  const all = (root, selector) => [...root.querySelectorAll(selector)];
  const shown = el => {
    const box = el.getBoundingClientRect();
    if (!box.width || !box.height) return false;
    if (el.checkVisibility) {
      return el.checkVisibility({checkOpacity:true, checkVisibilityCSS:true, opacityProperty:true, visibilityProperty:true});
    }
    for (let p = el; p; p = p.parentElement) {
      const style = getComputedStyle(p);
      if (!+style.opacity || style.visibility !== 'visible') return false;
    }
    return true;
  };
  const onScreen = el => {
    const box = el.getBoundingClientRect();
    return shown(el) && box.bottom > 0 && box.right > 0 &&
      box.left < innerWidth && box.top < innerHeight;
  };
  let pages = all(document, 'section.slide');
  if (!pages.length) {
    issue('slides-missing');
    pages = all(document, '.slide, section[data-kind]');
  }
  const active = pages.filter(p => p.matches('.active'));
  const visible = pages.filter(onScreen);
  if (active.length !== 1) issue('active-count', {count: active.length});
  if (visible.length !== 1) issue('visible-count', {count: visible.length});
  const page = active.length === 1 ? active[0] : visible.length === 1 ? visible[0] : null;
  const id = read(page, 'id'), kind = read(page, 'data-kind'), chapter = read(page, 'data-chapter');
  const result = {id, kind, chapter, metrics, issues};
  if (!page) return result;
  if (!visible.includes(page)) issue('active-invisible');
  if (!id) issue('id-missing');
  else if (all(document, '[id]').filter(el => el.id === id).length > 1) issue('id-duplicate');
  if (!['cover', 'toc', 'transition', 'content', 'end'].includes(kind)) issue('kind-invalid');

  // Only chapter pages are included. Keep the actual chapter strings (e.g. "01").
  const chapters = new Map();
  let lastChapter;
  for (const p of pages) {
    const k = read(p, 'data-kind'), c = read(p, 'data-chapter');
    if (k !== 'transition' && k !== 'content') continue;
    if (!c) {
      if (p === page || kind === 'toc') issue('chapter-missing', {slide: p.id});
      continue;
    }
    if (!chapters.has(c)) chapters.set(c, read(p, 'id'));
    else if ((lastChapter !== c || k === 'transition') && (p === page || kind === 'toc')) {
      issue('chapter-order', {slide: p.id, chapter: c});
    }
    if(!chapters.get(c) && read(p,'id'))chapters.set(c,read(p,'id'));
    lastChapter = c;
  }
  if (page === pages[0]) {
    if (!pages.some(p => p.dataset.kind === 'toc')) issue('toc-missing');
    if (!pages.some(p => p.dataset.kind === 'content')) issue('content-missing');
  }
  if (kind === 'toc') {
    const buttons = all(page, 'button[data-go]');
    const targets = metrics.targets = buttons.map(b => read(b, 'data-go'));
    const expected = metrics.expectedTargets = [...chapters.values()];
    metrics.chapters = [...chapters.keys()];
    if (!expected.length) issue('chapters-missing');
    if (!buttons.length || buttons.length !== expected.length) {
      issue('toc-count', {expected: expected.length, actual: buttons.length});
    }
    buttons.forEach((b, i) => {
      const target = targets[i];
      if (!target || target !== expected[i] || !document.getElementById(target)) {
        issue('toc-target', {index: i, expected: expected[i] || null, actual: target});
      }
      if (!onScreen(b) || b.matches(':disabled,[aria-disabled="true"]')) {
        issue('toc-unavailable', {index: i});
      }
    });
  }
  if (kind === 'content') {
    const values = metrics.current = all(page, '[data-current]').map(el => read(el, 'data-current'));
    if (!values.length) issue('current-missing');
    else if (!chapter || values.some(c => c !== chapter)) issue('current-mismatch', {values});
  }

  const canvas = page.getBoundingClientRect();
  metrics.canvas = {width: canvas.width, height: canvas.height};
  if (!canvas.width || !canvas.height || !page.offsetHeight) {
    issue('canvas-unmeasurable');
    return result;
  }
  if (document.fonts?.status === 'loading') issue('fonts-loading');
  if (kind !== 'content') return result;
  const round = n => +n.toFixed(6);
  const norm = r => ({
    x: round((r.left - canvas.left) / canvas.width),
    y: round((r.top - canvas.top) / canvas.height),
    w: round(r.width / canvas.width), h: round(r.height / canvas.height)
  });
  const boxes = [];
  const parts = {title: '.mast h1', subtitle: '.sub', icon: '.mast img', body: '.body'};
  const fields = {};
  for (const [field, selector] of Object.entries(parts)) {
    const matches = all(page, selector);
    const displayed = matches.filter(shown);
    if (displayed.length !== 1) {
      issue(!matches.length ? 'field-missing' : !displayed.length ? 'field-hidden' : 'field-ambiguous',
        {field, count: displayed.length});
    }
    const el = fields[field] = displayed[0];
    if (!el) {
      metrics[field] = null;
      continue;
    }
    const rect = el.getBoundingClientRect();
    metrics[field] = norm(rect);
    if (field === 'icon') {
      if (!el.complete || !el.naturalWidth) issue('icon-unloaded');
      boxes.push({field, label: field, rect});
    }
  }

  // Measure rendered glyphs with Range. Spans and explicit <br> keep their
  // parent text flow, while separate paragraphs and table cells stay separate.
  const segmenter = globalThis.Intl?.Segmenter && new Intl.Segmenter('zh', {granularity: 'grapheme'});
  const range = document.createRange();
  function glyphs(root) {
    const groups = new Map();
    function visit(el, flow) {
      if (el !== root) {
        if (Object.values(fields).includes(el) || el.matches('script,style,template,svg,canvas,rt,rp')) return;
        const style = getComputedStyle(el);
        if (style.display === 'none' || style.visibility !== 'visible' || !+style.opacity) return;
        if (!['inline', 'inline-block', 'contents', 'ruby'].includes(style.display)) flow = el;
      }
      for (const node of el.childNodes) {
        if (node.nodeType === 1) {
          visit(node, flow);
          continue;
        }
        if (node.nodeType !== 3 || !node.data.trim()) continue;
        const chars = segmenter ? segmenter.segment(node.data) : node.data.matchAll(/./gu);
        for (const item of chars) {
          const char = item.segment || item[0];
          if (!char.trim()) continue;
          range.setStart(node, item.index);
          range.setEnd(node, item.index + char.length);
          const r = range.getBoundingClientRect();
          if (!r.width || !r.height) continue;
          if (!groups.has(flow)) groups.set(flow, []);
          const lines = groups.get(flow);
          let line = lines.at(-1);
          // Vertical intersection tolerates mixed font sizes on one baseline.
          if (!line || Math.min(line.bottom, r.bottom) - Math.max(line.top, r.top) <
              0.45 * Math.min(line.bottom - line.top, r.height)) {
            line = {text: '', top: r.top, bottom: r.bottom, left: r.left, right: r.right, first: r, el};
            lines.push(line);
          }
          line.text += char;
          line.top = Math.min(line.top, r.top);
          line.bottom = Math.max(line.bottom, r.bottom);
          line.left = Math.min(line.left, r.left);
          line.right = Math.max(line.right, r.right);
        }
      }
    }
    visit(root, root);
    return [...groups.values()];
  }
  const units = /^(?:[%％‰℃°㎡㎥]|万亿|亿元|万元|千元|元|亿|万|千|美元|人民币|港元|人次|人|户|家|项|宗|份|台|个|套|次|张|例|处|组|条|件|艘|辆|层|栋|间|座|公里|千米|米|平方|立方|亩|公顷|公斤|吨|克|倍|个百分点|基点|年|月|周|天|日|小时|分钟|秒|(?:kg|km|cm|mm|m[²³23]?|kwh|kw|mw|gb|mb|bps?)(?![a-z]))/i;
  function inspectLines(field, group, index) {
    group.forEach((line, i) => {
      const label = field + '[' + index + '].' + (i + 1);
      boxes.push({field, label, group, rect: line});
      if (!i) return;
      const before = group[i - 1].text, after = line.text;
      if (/[0-9０-９]$/.test(before) && units.test(after)) {
        issue('unit-split', {field, line: i + 1, before: before.slice(-12), after: after.slice(0, 12)});
      }
      if (i === group.length - 1 && [...after.replace(/[^\p{L}\p{N}]/gu, '')].length <= 2) {
        issue('short-last-line', {field, line: i + 1, before: before.slice(-12), after});
      }
    });
  }
  for (const field of ['title', 'subtitle', 'body']) {
    const el = fields[field];
    if (!el) continue;
    const groups = glyphs(el), first = groups[0]?.[0];
    metrics[field].lines = groups.reduce((n, g) => n + g.length, 0);
    if (!first) {
      issue('text-unmeasurable', {field});
      continue;
    }
    if (field !== 'body') {
      const start = norm(first.first);
      const fontPx = parseFloat(getComputedStyle(first.el).fontSize);
      Object.assign(metrics[field], {
        startX: start.x, startY: start.y, fontPx, fontSize: round(fontPx / page.offsetHeight)
      });
    }
    groups.forEach((group, i) => inspectLines(field, group, i));
  }

  // Use occupied text lines, not full-width header/body containers or white space.
  boxes.sort((a, b) => a.rect.top - b.rect.top);
  const tolerance = Math.max(0.5, canvas.height * 0.001);
  for (let i = 0; i < boxes.length; ++i) {
    const {rect: a, label} = boxes[i];
    if (a.top < canvas.top - tolerance || a.left < canvas.left - tolerance ||
        a.right > canvas.right + tolerance || a.bottom > canvas.bottom + tolerance) {
      issue('outside-canvas', {label});
    }
    for (let j = i + 1; j < boxes.length && boxes[j].rect.top < a.bottom; ++j) {
      const {rect: b, label: other} = boxes[j];
      if(boxes[i].group && boxes[i].group===boxes[j].group && a.top!==b.top && a.bottom-b.top < 0.28*Math.min(a.bottom-a.top,b.bottom-b.top))continue;
      const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (w > tolerance && h > Math.max(tolerance, 0.16 * Math.min(a.bottom - a.top, b.bottom - b.top))) {
        issue('overlap', {label, other, w: round(w / canvas.width), h: round(h / canvas.height)});
      }
    }
  }
  return result;
})()
