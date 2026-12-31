(() => {
  const params = new URLSearchParams(location.search);
  let brand=['property','digtech','joint'].includes(params.get('brand'))?params.get('brand'):'property';
  let chapterMode=CHAPTER_MODES.includes(params.get('chapters'))?params.get('chapters'):'main';
  let route=ROUTES.some(r=>r.id===params.get('route'))?params.get('route'):'all', current=0, lastFocus=null;
  const gallery=document.getElementById('gallery'), viewer=document.getElementById('viewer'), stage=document.getElementById('stage');
  const capture=params.has('capture');
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)'), printMedia=matchMedia('print');
  let pageTransition=null, overviewAnimation=null;
  if(capture)document.body.classList.add('capture');
  const canAnimate=()=>!capture&&!reducedMotion.matches&&!printMedia.matches;
  function finishPageTransition(){
    if(!pageTransition)return;
    const active=pageTransition;pageTransition=null;
    active.animation.cancel();active.outgoing?.remove();
  }
  function finishOverviewAnimation(){overviewAnimation?.cancel();overviewAnimation=null;}
  function revealOverview(){
    finishOverviewAnimation();
    const content=document.getElementById('studies');
    if(!canAnimate()||typeof content.animate!=='function')return;
    overviewAnimation=content.animate([
      {opacity:0,transform:'translateY(8px)'},
      {opacity:1,transform:'translateY(0)'}
    ],{duration:220,easing:'cubic-bezier(.22,1,.36,1)'});
  }
  function mountPage(html,motion){
    // Settle the interrupted frame before starting the newest request; never queue slides.
    finishPageTransition();
    const outgoing=stage.firstElementChild;
    const template=document.createElement('template');template.innerHTML=html;
    const incoming=template.content.firstElementChild;
    if(!canAnimate()||typeof incoming.animate!=='function'){
      stage.replaceChildren(incoming);return;
    }
    if(outgoing){outgoing.setAttribute('aria-hidden','true');outgoing.inert=true;outgoing.classList.add('page-leaving');}
    stage.append(incoming);
    const entering=motion==='open', distance=typeof motion==='number'?motion*24:0;
    const transform=entering?'translateY(14px)':`translateX(${distance}px)`;
    // Keep the outgoing page opaque beneath the incoming page to avoid a dark flash.
    const animation=incoming.animate([
      {opacity:0,transform},
      {opacity:1,transform:'translate(0,0)'}
    ],{duration:entering?360:distance?320:200,easing:'cubic-bezier(.22,1,.36,1)'});
    const active={animation,outgoing};pageTransition=active;
    animation.finished.then(()=>{if(pageTransition===active)finishPageTransition();},()=>{});
  }
  const fit=()=>{
    document.querySelectorAll('.thumbnail').forEach(el=>el.style.setProperty('--thumb-scale',el.clientWidth/1600));
    const toolbarHeight=capture?0:(document.querySelector('.viewer-tools').clientHeight||68);
    stage.style.setProperty('--scale',Math.min(innerWidth/1600,(innerHeight-toolbarHeight)/900));
    stage.style.top=((innerHeight-toolbarHeight)/2)+'px';
  };
  function galleryRender(){
    finishOverviewAnimation();
    document.getElementById('studies').innerHTML=ROUTES.filter(r=>route==='all'||route===r.id).map(r=>`<section class="route-section"><div class="route-heading"><h2><span>${r.letter}</span>${r.name}</h2><p>${r.summary}</p></div><div class="study-grid">${EXAMPLES.filter(e=>e.route===r.id).map(e=>`<article class="study"><button class="thumbnail" data-page="${e.id}" aria-label="放大 ${e.id} ${e.name}">${renderStudy(e,brand,chapterMode)}</button><div class="study-caption"><h3>${e.id}　${e.name}</h3><span>${e.kind}</span></div>${e.description?`<p class="preset-description">${e.description}</p>`:''}<p class="guidance"><b>继承：</b>${e.keep}<br><b>自由：</b>${e.free}</p></article>`).join('')}</div></section>`).join('');
    document.querySelectorAll('[data-page]').forEach(el=>el.addEventListener('click',()=>open(el.dataset.page)));
    document.querySelectorAll('[data-route]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.route===route?'true':'false'));fit();
  }
  function setUrl(id){const p=new URLSearchParams();if(id)p.set('page',id);if(route!=='all')p.set('route',route);if(brand!=='property')p.set('brand',brand);if(chapterMode!=='main')p.set('chapters',chapterMode);if(capture)p.set('capture','1');history.replaceState(null,'',location.pathname+(p.size?'?'+p:''));}
  function pageRender(motion=0){const e=EXAMPLES[current];mountPage(renderStudy(e,brand,chapterMode),motion);document.getElementById('position').textContent=`${e.id}　${current+1} / ${EXAMPLES.length}`;const menu=document.getElementById('viewer-chapters');menu.value=e.headerPreset||chapterMode;menu.disabled=Boolean(e.headerPreset)||e.kind.startsWith('封面');menu.title=e.headerPreset?'此页固定用于模式比较；普通正文页可自由切换':e.kind.startsWith('封面')?'封面保持独立构图':'';document.title=`${e.id} ${e.name} · 公司级汇报视觉参考`;setUrl(e.id);fit();}
  function open(id){const found=EXAMPLES.findIndex(e=>e.id===id);current=found<0?0:found;lastFocus=document.activeElement;finishOverviewAnimation();gallery.hidden=true;viewer.hidden=false;document.body.classList.add('viewing');pageRender('open');if(!capture)document.getElementById('back').focus();}
  function close(){finishPageTransition();stage.replaceChildren();viewer.hidden=true;gallery.hidden=false;document.body.classList.remove('viewing');document.title='公司级汇报 · 视觉参考册';setUrl(null);fit();if(lastFocus?.isConnected)lastFocus.focus();revealOverview();}
  function shift(delta){current=(current+delta+EXAMPLES.length)%EXAMPLES.length;pageRender(Math.sign(delta));}
  document.querySelectorAll('[data-route]').forEach(btn=>btn.addEventListener('click',()=>{if(route===btn.dataset.route)return;route=btn.dataset.route;galleryRender();setUrl(null);revealOverview();}));
  function updateBrand(value){brand=value;document.getElementById('brand').value=brand;document.getElementById('viewer-brand').value=brand;galleryRender();if(!viewer.hidden)pageRender();else setUrl(null);}
  document.getElementById('brand').addEventListener('change',e=>updateBrand(e.target.value));document.getElementById('viewer-brand').addEventListener('change',e=>updateBrand(e.target.value));
  function updateChapters(value){chapterMode=value;document.getElementById('chapters').value=chapterMode;galleryRender();if(!viewer.hidden)pageRender();else setUrl(null);}
  document.getElementById('chapters').addEventListener('change',e=>updateChapters(e.target.value));document.getElementById('viewer-chapters').addEventListener('change',e=>updateChapters(e.target.value));
  document.getElementById('back').addEventListener('click',close);document.getElementById('prev').addEventListener('click',()=>shift(-1));document.getElementById('next').addEventListener('click',()=>shift(1));
  addEventListener('keydown',e=>{if(viewer.hidden||/SELECT|INPUT|TEXTAREA/.test(e.target.tagName))return;if(['ArrowRight','PageDown'].includes(e.key)){e.preventDefault();shift(1);}if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();shift(-1);}if(e.key==='Escape'&&!capture)close();});
  const stopMotion=()=>{finishPageTransition();finishOverviewAnimation();};
  reducedMotion.addEventListener('change',stopMotion);printMedia.addEventListener('change',stopMotion);addEventListener('beforeprint',stopMotion);
  addEventListener('resize',fit);document.getElementById('brand').value=brand;document.getElementById('viewer-brand').value=brand;document.getElementById('chapters').value=chapterMode;galleryRender();if(params.has('page')||capture)open(params.get('page')||'A01');document.fonts.ready.then(fit);
})();
