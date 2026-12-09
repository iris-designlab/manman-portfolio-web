const projectEntries = [
 {
  id:'insta360',name:'影石 Insta360',english:'INSTA360',opening:'Product stories, designed for different markets.',
  category:'海外营销视觉 / AI 工作流',year:'2026',image:'insta360',texture:'assets/insta360-sphere.jpg',detail:10,tone:'#282039',caption:'把产品卖点，变成画面。',
  lead:{
   page:8,
   alt:'紫色舞台背光下的手持相机剪影，屏幕内是演出特写',
   caption:'Luna Ultra 舞台模式预热主视觉',
   intro:'在影石海外市场部实习期间，我为欧洲市场的营销活动制作<strong>社媒、邮件和电商物料</strong>，支持多语言和多尺寸适配，并参与<strong>活动落地页</strong>的桌面端和移动端设计。我用 AIGC 探索如何把产品卖点和使用场景转化为画面，通过合成与精修完成素材，并将素材生成和尺寸适配整理成<strong>可复用的工作流</strong>。'
  },
  short:'从相机新品预热、电影联动到海外电商，把同一个产品故事讲给不同市场的观众。',
  overview:{
   role:'海外市场部设计实习生，2026.08.06–2026.11.05。工作涉及主视觉、多语言与多尺寸适配，以及桌面端和移动端营销页面。',
   decision:'以舞台背光勾出相机轮廓，再用屏幕里的演出特写表现长焦效果。标题和发布时间留在独立的文字区域，方便多语言适配。',
   outcome:'这里展示 Luna Ultra 预热与发布素材、德国站 MediaMarkt 活动视觉、X5 联动物料、局部修图实测，以及其他海外营销设计。'
  },
  sections:[
   {
    id:'luna',title:'Luna Ultra 舞台模式',
    intro:'我对比了镜头特写与手持剪影，调整背光和文字位置，让相机在暗场里仍好辨认。确认主视觉后，按不同语言的标题长度和发布时间调整版式。',
    figures:[[9,'预热主视觉的方向探索与迭代'],[10,'画面细化与多语言版式适配'],[12,'Instagram 上线展示',['https://www.youtube.com/watch?v=6CbgnH-X_5A','观看官方预热视频（YouTube）']]]
   },
   {
    id:'mediamarkt',title:'MediaMarkt 德国零售联动',
    intro:'影石与 MediaMarkt 在德国开展零售联动，通过活动落地页串联门店试用、专属优惠和 Luna Ultra 抽奖报名。<br>负责 <strong>PC+MO 端活动落地页整体视觉设计</strong> · 官网首页 Banner 设计 · 社媒 KV + Carousel 设计。',
    design:{
     url:'https://www.insta360.com/de/mediamarkt?from=home_page_banner',
     hero:[
      {file:'mediamarkt-design-pc.webp',width:1440,height:3573,crop:[64,125,1312,463],caption:'桌面端',alt:'左侧是活动标题与报名入口，右侧是人物和相机主视觉'},
      {file:'mediamarkt-design-mo.webp',width:780,height:8075,crop:[0,194,780,1150],caption:'移动端',alt:'活动标题、人物主视觉和报名按钮在窄屏内从上往下排布'}
     ],
     details:[
      {
       title:'商品卡的信息层级',
       description:'默认保留产品卖点和「了解更多」入口。展开后可以读完配件清单。',
       figures:[
        {file:'mediamarkt-card-collapsed.png',width:390,height:544,caption:'收起',alt:'套装清单截断，后面显示 More，卖点和了解更多按钮仍可见'},
        {file:'mediamarkt-card-expanded.png',width:390,height:606,caption:'展开',alt:'显示完整的套装清单，后面出现 Less 收起入口'}
       ]
      },
      {
       title:'报名表单的反馈',
       description:'为重复报名、无效邮箱和提交失败设置对应提示，完成后显示报名成功。',
       figures:[
        {file:'mediamarkt-form-states.png',width:1102,height:541,crop:[545,39,506,491],caption:'错误反馈',alt:'三个德语表单状态分别提示重复报名、邮箱无效与提交失败'},
        {file:'mediamarkt-form-success.png',width:420,height:558,crop:[0,0,420,124],caption:'报名成功',alt:'用绿色对勾和德语标题确认报名成功'}
       ]
      }
     ]
    }
   },
   {
    id:'x5',title:'X5 电影联动',
    intro:'影石以 X5 在电影《How to Rob a Bank》中的出镜为切入点，将影片中的产品露出延展为官网与社媒的联动视觉。<br>负责 <strong>官网 PC+MO 端首屏 Banner 设计</strong> · 社媒 KV + Carousel 设计。',
    figures:[[23,'电影联动主题横幅'],[25,'移动端视觉与活动页面',['https://www.insta360.com/insta360-x5-how-to-rob-a-bank','查看 X5 官方电影联动页']]]
   },
   {
    id:'retouch',title:'产品保真局部修图',
    intro:'我制作了西班牙 Instagram 抽奖海报初版，并用 Codex 封装局部修图流程。一次实测中，通过蒙版替换目标相机后，逐像素核对的 5,987,768 个蒙版外像素均保持不变。团队调整部分产品、比例及文案后发布。',
    figures:[[27,'海报初版、局部合成与像素核对',['https://www.instagram.com/p/DdYMO0DG-Vm/','查看西班牙抽奖原帖'],['https://github.com/iris-designlab/product-retouch','查看局部修图工具（GitHub）']]]
   },
   {
    id:'rollout',title:'其他渠道与活动物料',
    figures:[[29,'BIG BOLD DAYS 海外秋促的意大利语网页应用'],[31,'X6 TikTok Shop 系列商品卖点图',['https://store.insta360.com/gb/product/x6?c=6921','查看 X6 英国官方商品页']],[28,'CUPRA Running Tribe 易拉宝与现场应用']]
   }
  ]
 },
 {
  id:'tree',name:'一棵树',english:'A TREE',category:'视觉创意 / 交互探索',year:'2025',image:'tree-portfolio',texture:'assets/tree-portfolio-sphere.jpg',detail:51,tone:'#22213c',caption:'生命，是一种隐藏的结构。',
  lead:{
   page:48,
   alt:"深蓝色背景上的根系主视觉、视觉实验海报与应用图",
   caption:"根系主视觉与系列视觉延展",
   intro:"从看不见的树木内部出发，用图像、材料和实物设计表现生长。"
  },
  short:'从一棵树的外在形态，走进看不见的生命系统。以 AIGC、结构可视化与交互语言，重新观看生长。',
  overview:{
   goal:'让根系生长、养分输送和细胞更新等看不见的过程变得可观看。',
   decision:'用半透明像素和医学影像的语言表现树木内部，再将根系图形延伸到版式、材料和实物。',
   outcome:'根系视觉系统、材料与版式实验、印刷品和实物视觉延展。'
  },
  pages:[46,47,48,49,50,51],
  labels:['创意总览','项目背景','根系视觉系统','材料与版式实验','交互逻辑与实物视觉延展','图形与应用细节']
 },
 {
  id:'frog',name:'呱小宝',english:'GUAXIAOBAO',category:'IP 设计 / 品牌视觉',year:'2025',image:'frog',detail:59,tone:'#303822',caption:'给旧时光，一个新的表情。',
  lead:{
   page:54,
   alt:"绿色呱小宝半垂眼睛，围着黄色领巾，背着金色发条",
   caption:"呱小宝角色主视觉",
   intro:"从一只发条铁皮青蛙出发，设计呱小宝的角色、表情和日常物件。"
  },
  short:'一只永远停不下来的百年铁皮青蛙。以角色、动作和日常物件，让老玩具拥有新的生命。',
  overview:{
   goal:'从发条铁皮青蛙出发，设计一个有性格、能延展到日常物件的角色。',
   decision:'以「偷偷多转一圈」写出角色的倔劲，用发条、半垂眼皮和黄色领巾统一造型。',
   outcome:'角色故事、三视图、动作与表情，以及海报、贴纸、杯具和日历设计。'
  },
  pages:[53,54,55,56,57,58,59,60],
  labels:['角色故事','主视觉','角色三视图','动作与表情','品牌应用','贴纸设计','杯具设计','日历设计']
 },
 {
  id:'wine',name:'美桦君昱',english:'MAYRASHINE',category:'品牌设计 / 视觉识别',year:'2026',image:'wine',detail:41,tone:'#381c24',caption:'把一方风土，酿成视觉。',
  lead:{
   page:44,
   alt:"带有 M 标志的酒瓶、礼盒和集安产区陈列牌",
   caption:"酒标、礼盒与酒庄陈列方案",
   intro:"为吉林集安的精品酒庄设计一套视觉识别，从标志延伸到酒标和礼盒。"
  },
  short:'从吉林集安的自然风土出发，将东方自然美学转化为精品酒庄的品牌语言。',
  overview:{
   goal:'从吉林集安的葡萄酒风土出发，为精品酒庄建立一致的品牌表达。',
   decision:'让酒红色衬线字母 M 贯穿瓶身、礼盒与空间标识，把产地坐标和葡萄图案留给近看的细节。',
   outcome:'视觉识别规范、酒标包装设计及应用物料方案。'
  },
  pages:[33,34,35,36,37,38,39,40,41,42,43,44],
  labels:['品牌背景','标志设计','标志制图规范','标准字规范','辅助图形','酒标设计','产品视觉','终端应用','数字视觉','应用物料','品牌手册','品牌展示']
 },
 {
  id:'path',name:'光影太极径',english:'PATH OF LIGHT & SHADOW',category:'适老化设计 / 空间体验',year:'2026',image:'path',detail:65,tone:'#2b302b',caption:'让每一步，都被温柔照顾。',
  lead:{
   page:64,
   alt:"连续扶手旁的步道效果图、地面投影和镂空转盘结构说明",
   caption:"光影太极径场景效果与功能方案",
   intro:"为长春大鹅岛设计一条适老步道，用地面投影提示脚步，沿途设置连续扶手。"
  },
  short:'在长春大鹅岛，将光影、平衡训练与户外活动结合，回应老年人的安全与体验需求。',
  overview:{
   goal:'以长春大鹅岛老年活动区域为场景，探索有引导、有扶靠的户外步行体验。',
   decision:'用镂空转盘生成地面光影，引导脚步，并结合平坦步道与连续扶手。',
   outcome:'场景效果图、功能设计说明和光影步道系统结构图。'
  },
  pages:[63,64,65],
  labels:['场景与需求','体验效果与功能设计','步道系统结构']
 },
 {
  id:'film',name:'桃核小仙',english:'THE JOURNEY OF THE SPIRIT',category:'AI 短片 / 东方幻想',year:'2025',image:'film',detail:68,tone:'#3d2c1a',caption:'微小的生命，也有辽阔的世界。',
  lead:{
   page:68,
   alt:"戴斗笠的桃核小仙、烛光和金色秋林组成的短片视觉与场景分解",
   caption:"《核舟记·灵核之旅》主视觉和 AI 场景分解",
   intro:"用 AI 短片《核舟记·灵核之旅》讲一个桃核小仙守护生命的故事。"
  },
  short:'《核舟记·灵核之旅》。以桃核为叙事载体，在万物有灵的东方幻境中，讲述生命、生长与守护。',
  overview:{
   goal:'以短片《核舟记·灵核之旅》讲述生命、生长与守护。',
   decision:'用桃核轮廓和斗笠让主角在不同镜头里容易辨认，以烛光和秋林的金色保持场景连贯。',
   outcome:'此处展示角色与影片主视觉，以及 AI 场景分解。'
  },
  pages:[67,68],
  labels:['故事与项目背景','AI 场景分解']
 }
];
const projectOrder=['insta360','wine','tree','frog','path','film'];
const projects=projectOrder.map(id=>projectEntries.find(project=>project.id===id));
const pageAsset=(project,page)=>`assets/${project.id==='insta360'?'insta':'portfolio'}-${String(page).padStart(2,'0')}.jpg`;
const chapterCount=String(projects.length).padStart(2,'0');
document.getElementById('menu-projects').innerHTML=projects.map(p=>`<a href="#${p.id}">${p.name}<small>${p.category}</small></a>`).join('');
document.querySelector('.orb-links').innerHTML=projects.map(p=>`<button data-project="${p.id}">${p.name}</button>`).join('');
document.getElementById('chapters').innerHTML=projects.map((p,i)=>`<section class="chapter" id="${p.id}" aria-labelledby="title-${p.id}" style="--tone:${p.tone}"><div class="chapter-stage"><div class="chapter-copy"><p class="category">${p.category}</p><h2 id="title-${p.id}">${p.name}</h2><p class="description">${p.short}</p><button class="pill" data-project="${p.id}">展开项目</button><p class="project-meta">${p.english} / ${p.year}</p></div><button class="chapter-main" data-project="${p.id}" aria-label="展开${p.name}完整项目"><img src="assets/${p.image}.jpg" alt="${p.name}项目主视觉" loading="lazy"><span class="image-action">查看设计过程</span></button><div class="chapter-detail"><img src="${pageAsset(p,p.detail)}" alt="${p.name}设计延展" loading="lazy"></div><span class="chapter-number">${String(i+1).padStart(2,'0')} / ${chapterCount}</span><span class="chapter-bottom">${p.english}</span><div class="chapter-caption"><h3>${p.caption}</h3><p>${p.category}</p></div></div></section>`).join('');
document.getElementById('archive-grid').innerHTML=projects.map(p=>`<button class="work-card" data-project="${p.id}" aria-label="查看${p.name}"><figure><img src="assets/${p.image}.jpg" alt="${p.name}作品" loading="lazy"></figure><div class="card-meta"><div><h3>${p.name}</h3><p>${p.category}</p></div><span>${p.year}</span></div></button>`).join('');
const openingEnglish={
 tree:'Life is a hidden structure.',
 frog:'Old memories. New character.',
 wine:'A place, distilled into identity.',
 path:'A gentler way to move.',
 film:'Small life. A boundless world.'
};
document.querySelectorAll('.chapter').forEach((section,i)=>{
 const copy=section.querySelector('.chapter-copy');copy.querySelector('.category').textContent=projects[i].name+' / '+projects[i].category;
 copy.querySelector('h2').textContent=projects[i].caption;const en=document.createElement('p');en.className='project-english';en.textContent=projects[i].opening??openingEnglish[projects[i].id];copy.querySelector('h2').after(en);copy.querySelector('.pill').textContent='展开项目';
 const meta=document.createElement('p');meta.className='ice-metadata';meta.innerHTML='YEAR / '+projects[i].year+'<span>DESIGN ARCHIVE / 0'+(i+1)+'</span>';section.querySelector('.chapter-stage').append(meta);const hit=document.createElement('button');hit.className='concept-hit';hit.dataset.project=projects[i].id;hit.setAttribute('aria-label','查看'+projects[i].name+'完整设计');hit.innerHTML='<span>展开 '+projects[i].name+'</span>';section.querySelector('.chapter-stage').append(hit);
 const glow=document.createElement('button');glow.className='energy-hit';glow.setAttribute('aria-label','触发流动光圈');glow.innerHTML='<span>轻触，让光流动</span>';glow.addEventListener('click',()=>window.dispatchEvent(new CustomEvent('energy-pulse')));section.querySelector('.chapter-stage').append(glow);
});

const dialog=document.getElementById('project-dialog');
const dialogContent=document.getElementById('dialog-content');
const overviewFields=[
 ['role','我的职责'],
 ['goal','项目目标'],
 ['decision','关键设计决定'],
 ['outcome','成果与展示范围']
];
let openedBy=null;
let unmountLightStudy=null;
function projectFigure(project,page,caption,...links){
 return `<figure class="detail-page">
  <img src="${pageAsset(project,page)}" alt="${project.name}：${caption}" loading="lazy" decoding="async">
  <figcaption>${caption}
  ${links.length?`<div class="case-source-links">
   ${links.map(([url,label])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${label} <span aria-hidden="true">↗</span></a>`).join('')}
  </div>`:''}
  </figcaption>
 </figure>`;
}
function designFigure({file,width,height,crop,caption,alt}){
 const image=`<img src="assets/${file}" width="${width}" height="${height}" alt="${alt}" loading="lazy" decoding="async">`;
 if(!crop) return `<figure class="detail-page">${image}<figcaption>${caption}</figcaption></figure>`;
 const [x,y,visibleWidth,visibleHeight]=crop;
 const frame=`aspect-ratio:${visibleWidth}/${visibleHeight};--art-width:${width/visibleWidth*100}%;--art-x:${-x/width*100}%;--art-y:${-y/height*100}%`;
 return `<figure class="detail-page">
  <div class="case-design-crop" style="${frame}">${image}</div>
  <figcaption>${caption}</figcaption>
 </figure>`;
}
function projectDesign({url,hero,details}){
 return `<div class="case-source-links case-design-link">
  <a href="${url}" target="_blank" rel="noopener noreferrer">查看影石德国站上线页面 <span aria-hidden="true">↗</span></a>
 </div>
 <h4 class="case-design-heading">双端首屏 <small>原设计稿局部</small></h4>
 <div class="case-design-grid case-design-hero">${hero.map(designFigure).join('')}</div>
 <details class="case-design-details">
  <summary>查看设计细节</summary>
  ${details.map(({title,description,figures})=>`<div class="case-design-example">
   <h4 class="case-design-heading">${title}</h4>
   <p>${description}</p>
   <div class="case-design-grid">${figures.map(designFigure).join('')}</div>
  </div>`).join('')}
 </details>`;
}
function openProject(id,trigger){
 const p=projects.find(p=>p.id===id);if(!p)return;
 if(!dialog.open)openedBy=trigger||document.activeElement;
 unmountLightStudy?.();
 unmountLightStudy=null;
 document.getElementById('dialog-label').textContent=`MANMAN / ${p.name}`;
 const next=projects[(projects.indexOf(p)+1)%projects.length];
 const overview=overviewFields.filter(([field])=>p.overview[field]).map(([field,label])=>`
  <div class="case-summary-item">
   <dt>${label}</dt>
   <dd>${p.overview[field]}</dd>
  </div>`).join('');
 const {page,alt,caption,intro}=p.lead;
 const sections=p.sections;
 const sectionLinks=sections?`
  <nav class="case-section-links" aria-label="影石案例目录">
   ${sections.map(section=>`<button type="button" class="pill" data-case-section="${section.id}">${section.title}</button>`).join('')}
  </nav>`:'';
 const gallery=sections?sections.map(section=>`
  <section class="case-section" aria-labelledby="case-${section.id}">
   <h3 id="case-${section.id}" tabindex="-1">${section.title}</h3>
   ${section.intro?`<p>${section.intro}</p>`:''}
   ${section.design?projectDesign(section.design):section.figures.map(figure=>projectFigure(p,...figure)).join('')}
  </section>`).join(''):p.pages.map((n,i)=>n===page?'':projectFigure(p,n,p.labels[i])).join('');
 const lightStudy=p.id==='path'?`
  <section class="case-light-demo" aria-labelledby="case-light-demo-title">
   <div class="case-light-demo-heading">
    <h3 id="case-light-demo-title" tabindex="-1">体验光影</h3>
    <p>转动镂空盘，观察光线穿过孔洞后在步道上形成的图案。</p>
   </div>
   <div class="case-light-demo-stage" data-light-study></div>
  </section>`:'';
 dialogContent.innerHTML=`
  <div class="dialog-head">
   <p class="dialog-category">${p.category} / ${p.year}</p>
   <h2 id="case-title">${p.name}</h2>
   <p class="case-intro">${intro}</p>
  </div>
  <figure class="case-lead-figure">
   <img src="${pageAsset(p,page)}" alt="${alt}" width="1728" height="972" decoding="async">
   <figcaption><span>${caption}</span>${p.id==='path'?'<button type="button" class="case-light-jump" data-light-study-jump>体验光影</button>':''}</figcaption>
  </figure>
  <dl class="case-summary">${overview}</dl>
  ${sectionLinks}
  ${lightStudy}
  ${gallery}
  <div class="next-project"><span>继续探索</span><button data-project="${next.id}">${next.name}</button></div>`;
 if(!dialog.open)dialog.showModal();document.body.style.overflow='hidden';dialog.scrollTop=0;document.getElementById('close-dialog').focus();
 const lightStudyRoot=dialogContent.querySelector('[data-light-study]');
 if(lightStudyRoot){
  unmountLightStudy=window.mountManmanLightStudy?.(lightStudyRoot);
  const study=lightStudyRoot.closest('.case-light-demo');
  dialogContent.querySelector('[data-light-study-jump]').addEventListener('click',()=>{
   study.querySelector('h3').focus({preventScroll:true});
   study.scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'});
  });
 }
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-project]');if(b)openProject(b.dataset.project,b)});
document.getElementById('close-dialog').addEventListener('click',()=>dialog.close());
dialogContent.addEventListener('click',event=>{
 const link=event.target.closest('[data-case-section]');
 if(!link)return;
 const heading=document.getElementById(`case-${link.dataset.caseSection}`);
 heading.focus({preventScroll:true});
 heading.scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'});
});
dialog.addEventListener('close',()=>{
 unmountLightStudy?.();
 unmountLightStudy=null;
 document.body.style.overflow='';
 if(openedBy?.isConnected)openedBy.focus({preventScroll:true});
});
const menu=document.getElementById('menu'),toggle=document.getElementById('menu-toggle');
function closeMenu(){menu.hidden=true;toggle.setAttribute('aria-expanded','false')}
toggle.addEventListener('click',()=>{menu.hidden=!menu.hidden;toggle.setAttribute('aria-expanded',String(!menu.hidden))});
menu.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});
document.addEventListener('click',e=>{if(!menu.contains(e.target)&&!toggle.contains(e.target))closeMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){closeMenu();toggle.focus()}});
document.getElementById('copy-wechat').addEventListener('click',async()=>{const status=document.getElementById('copy-status');try{await navigator.clipboard.writeText('baipu1030');status.textContent='微信号已复制：baipu1030'}catch{status.textContent='微信号：baipu1030，可长按或选中复制。'}});

const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const smooth=n=>{n=clamp(n);return n*n*(3-2*n)};
const intro=document.querySelector('.intro'),introCopy=document.querySelector('.intro-copy'),introEnd=document.querySelector('.intro-end'),phoneCaption=document.querySelector('.phone-caption');
const chapterEls=[...document.querySelectorAll('.chapter')];
const progressFill=document.getElementById('progress-fill'),progressValue=document.getElementById('progress-value'),chapterName=document.getElementById('chapter-name'),hint=document.getElementById('scroll-hint');
const depthWords=[...document.querySelectorAll('.depth-word')];let raf=0,cached={};window.manmanScrollY=scrollY;
function measure(){cached={vh:innerHeight,total:Math.max(1,document.documentElement.scrollHeight-innerHeight),introHeight:intro.offsetHeight,anchors:['orbs',...projects.map(p=>p.id),'projects','about','contact'].map(id=>({id,top:document.getElementById(id).offsetTop}))}}
function render(){
 raf=0;const y=scrollY,vh=cached.vh;window.manmanScrollY=y;
 const total=clamp(y/cached.total);progressFill.style.width=`${total*100}%`;progressValue.textContent=`${Math.round(total*100)}%`;hint.style.opacity=String(1-smooth(y/(vh*.25)));
 const p=clamp(y/vh),exit=0,end=0;
 introCopy.style.opacity='1';introCopy.style.visibility=exit>.999?'hidden':'visible';introEnd.style.opacity=String(end);introEnd.style.visibility=end<.001?'hidden':'visible';introEnd.style.pointerEvents=end>.7?'auto':'none';introEnd.style.transform=`translate(-50%,-50%) translateY(${reduce.matches?0:(1-end)*16}px)`;
 depthWords.forEach((el,i)=>{el.style.transform=`translateY(${-Math.min(y,cached.introHeight-vh)*(i?.035:.025)}px)`});let label='序幕';for(const a of cached.anchors){if(y<a.top-vh*.35)continue;label=projects.find(p=>p.id===a.id)?.name||({orbs:'作品球群',projects:'全部作品',about:'关于我',contact:'联系我'})[a.id];}chapterName.textContent=label;
}
function requestRender(){if(!raf&&!document.hidden)raf=requestAnimationFrame(render)}
function resetMotion(){document.body.classList.toggle('motion-off',reduce.matches);measure();requestRender()}
window.addEventListener('scroll',()=>{window.manmanScrollY=scrollY;requestRender()},{passive:true});window.addEventListener('resize',()=>{measure();requestRender()},{passive:true});window.addEventListener('load',()=>{measure();requestRender()});
document.addEventListener('visibilitychange',requestRender);dialog.addEventListener('close',requestRender);reduce.addEventListener('change',resetMotion);resetMotion();
