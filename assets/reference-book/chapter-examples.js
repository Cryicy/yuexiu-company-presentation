/* Headers organize orientation only. The chapter names below are illustrative. */
const CHAPTER_MODES=['none','main','sub','path'];
const chapterModeNames={none:'不带章节',main:'仅主章节',sub:'主章节＋子章节',path:'精简章节路径'};
const businessChapters=['经营概览','价值创造','能力建设','后续安排'];
const thinkingChapters=['观点表达','问题分析','方案决策','行动协作'];
const chapterContext=example=>{
  if(example.chapterContext)return example.chapterContext;
  const id=example.id;
  if(id.startsWith('L')){
    const active={L01:0,L02:1,L03:2,L04:3,L05:3,L06:3}[id];
    const subs=active===3?['推进路径','角色协同','反馈调整']:active===0?['判断与依据','适用边界']:active===1?['现象识别','假设检验']:['比较维度','条件与取舍'];
    return {title:'逻辑与表达参考',chapters:thinkingChapters,active,subs,subActive:id==='L05'?1:id==='L06'?2:0};
  }
  if(id.startsWith('B'))return {title:'公司级价值展示',chapters:businessChapters,active:1,subs:['客户体验','全程服务','持续运营'],subActive:id==='B04'?1:0};
  if(id.startsWith('C'))return {title:'公司级能力展示',chapters:businessChapters,active:2,subs:['组织创新','能力协同','基础保障'],subActive:id==='C04'?1:0};
  return {title:'公司级经营汇报',chapters:businessChapters,active:0,subs:['规模与质量','重点进展','风险观察'],subActive:id==='A04'?1:0};
};
function pageBanner(brand,mode,context,dark=false){
  const {title,chapters,active,subs,subActive}=context;
  const logo=brandMarkup(brand,dark);
  const main=chapters.map((t,i)=>`<span class="chapter-tab ${i===active?'is-current':''}" ${i===active?'aria-current="location"':''}>${t}</span>`).join('');
  const sub=subs.map((t,i)=>`<span class="subchapter-tab ${i===subActive?'is-current':''}" ${i===subActive?'aria-current="location"':''}>${t}</span>`).join('');
  let body=`<div class="banner-title">${title}</div>`;
  if(mode==='main'||mode==='sub')body=`<div class="chapter-navigation"><div class="chapter-tabs" aria-label="主章节">${main}</div>${mode==='sub'?`<div class="subchapter-tabs" aria-label="子章节">${sub}</div>`:''}</div>`;
  if(mode==='path')body=`<div class="chapter-path" aria-label="章节路径"><span class="path-number">${String(active+1).padStart(2,'0')}</span><span class="path-parent">${chapters[active]}</span><span class="path-separator">/</span><span class="path-current">${subs[subActive]}</span></div>`;
  return `<header class="page-banner mode-${mode} theme-${dark?'dark':'light'}" aria-label="品牌与章节">${logo}${body}</header>`;
}
function renderStudy(example,brand,mode='main'){
  let html=example.render(brand);
  if(example.kind.startsWith('封面'))return html;
  const chosen=example.headerPreset||mode;
  html=html.replace(/<div class="brand[^\"]*">[\s\S]*?<\/div>/,'').replace(/<div class="head-meta">[\s\S]*?<\/div>/,'');
  return html.replace(/<section class="slide([^\"]*)">/,(_,classes)=>{
    const dark=classes.split(/\s+/).includes('dark');
    return `<section class="slide${classes} has-themed-header">${pageBanner(brand,chosen,chapterContext(example),dark)}<div class="study-body">`;
  }).replace(/(<footer class="foot">[\s\S]*?<\/footer>)(\s*<\/section>\s*)$/,'</div>$1$2');
}
ROUTES.push({id:'chapters',letter:'H',name:'页眉与章节系列',summary:'浅色四种模式对照 / 深色正文自动适配同底配色'});
const headerBase=EXAMPLES.find(e=>e.id==='A03');
const headerVariants=[
  ['H01','留白品牌栏','none','适合短篇、叙事或不需要章节提示的展示。','保留白底、原始logo和简洁题名。','右侧可放本次汇报短题名，也可以留空。'],
  ['H02','主章节导航','main','借鉴0823与0813项目的横向章节导航。','当前主章用橙色文字与细线标记，其他章节退后。','章节名称、数量和顺序来自本次材料，不沿用示例目录。'],
  ['H03','主章节＋子章节','sub','适合篇幅较长、确实存在两级结构的汇报。','主章在上、子章在下，间距紧凑，正文起点保持一致。','是否带子章节由用户确认；没有子章节的部分可以只保留主章。'],
  ['H04','精简章节路径','path','适合章节较多、名称较长或希望减少导航干扰的情况。','仅显示当前位置，右侧留出足够空间。','可以不带编号、只留当前章或将子章另行排布。']
];
for(const [id,name,mode,description,keep,free] of headerVariants){
  EXAMPLES.push({id,route:'chapters',name,headerPreset:mode,kind:'页眉 · '+chapterModeNames[mode],description,keep,free,
    chapterContext:{title:'公司级经营汇报',chapters:businessChapters,active:0,subs:['规模与质量','重点进展','风险观察'],subActive:0},
    render:b=>headerBase.render(b).replace('<span>A03</span></footer>','<span>'+id+'</span></footer>')});
}
