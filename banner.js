'use strict';
// Quick banner kit (DESIGN.md 21): one banner = one time window, one audience and one benefit, drawn in
// many sizes. Self-contained like the promo kit: the studio uses it for data, checks and copy, and the
// built storefront embeds it to show the live strip banner and the home banner inside the time window.
// Rules: mall-design-expert references/20 (one hero number, conditions on one line, real deadlines only).
function StudioBannerKit(){
  const TARGETS={all:'전체 고객',new:'신규 회원',grade:'회원 등급',products:'특정 상품 · 분류'};
  const BENEFITS={
    percent:{name:'할인율 (%)',cta:'할인 상품 보기',hint:'숫자만. 예) 30'},
    won:{name:'금액 할인 (원)',cta:'할인 상품 보기',hint:'숫자만. 예) 5000'},
    coupon:{name:'쿠폰',cta:'쿠폰 받기',hint:'쿠폰 값. 예) 10% 또는 5,000원'},
    shipping:{name:'무료배송',cta:'지금 담기',hint:'비워 두면 "무료배송"'},
    gift:{name:'사은품',cta:'사은품 받기',hint:'사은품 이름. 예) 미니 토너'}
  };
  // Site sizes first. Cafe24 main banner sizes are reference values (references/20 §8); skins differ.
  const PRESETS=[
    {key:'pc-main',label:'PC 메인',w:1920,h:650,on:true,use:'site'},
    {key:'m-main',label:'모바일 메인',w:1024,h:1024,on:true,use:'site'},
    {key:'strip',label:'상단 띠 배너 (HTML)',html:true,on:true,use:'site'},
    {key:'ad-1x1',label:'광고 1:1',w:1080,h:1080,use:'ad'},
    {key:'ad-4x5',label:'광고 4:5',w:1080,h:1350,use:'ad'},
    {key:'ad-9x16',label:'광고 9:16',w:1080,h:1920,use:'ad'}
  ];
  const LIMIT={banners:30,sizes:8,minSide:100,maxSide:4000};
  const hex=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
  const when=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)&&!isNaN(Date.parse(v))?v:'';
  const lum=c=>c.slice(1).match(/../g).reduce((s,v,i)=>{const x=parseInt(v,16)/255;return s+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4);},0);
  const contrast=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((m,n)=>n-m);return (x+.05)/(y+.05);};
  const onColor=c=>contrast(c,'#ffffff')>=contrast(c,'#111111')?'#ffffff':'#111111';
  function safeUrl(v){
    const s=typeof v==='string'?v.trim().slice(0,500):'';
    if(!s)return '';
    if(/^#[a-z0-9/-]{0,80}$/i.test(s))return s;
    try{const u=new URL(s);return u.protocol==='https:'||u.protocol==='http:'?u.href:'';}catch{return '';}
  }

  function normalizeOne(s,h){
    s=s&&typeof s==='object'?s:{};
    const c=(v,n)=>h.clean(v,n);
    const keys=Array.isArray(s.sizes)?s.sizes.filter(k=>typeof k==='string'&&/^[a-z0-9-]{1,60}$/i.test(k)).slice(0,20):PRESETS.filter(p=>p.on).map(p=>p.key);
    return {id:h.id(s.id)||'',name:c(s.name,30),start:when(s.start),end:when(s.end),
      target:Object.hasOwn(TARGETS,s.target)?s.target:'all',grade:c(s.grade,20),scope:c(s.scope,40),
      benefit:Object.hasOwn(BENEFITS,s.benefit)?s.benefit:'percent',value:c(s.value,16),label:c(s.label,16),
      min:c(s.min,30),stack:['yes','no'].includes(s.stack)?s.stack:'',limit:c(s.limit,30),
      cta:c(s.cta,14),url:safeUrl(s.url),utm:s.utm===true,campaign:c(s.campaign,40),
      color:hex(s.color)?s.color.toLowerCase():'',image:h.id(s.image)||'',sizes:[...new Set(keys)],
      strip:s.strip!==false,main:s.main!==false,created:typeof s.created==='string'?s.created.slice(0,30):''};
  }
  function normalize(list,h){
    return (Array.isArray(list)?list:[]).slice(0,LIMIT.banners).map(x=>normalizeOne(x,h)).filter(b=>b.id);
  }
  function normalizeSizes(list,h){
    const n=v=>{const x=Math.round(Number(v));return Number.isFinite(x)?Math.max(LIMIT.minSide,Math.min(LIMIT.maxSide,x)):0;};
    return (Array.isArray(list)?list:[]).slice(0,LIMIT.sizes).map(s=>({key:h.id(s&&s.key)||'',label:h.clean(s&&s.label,20),w:n(s&&s.w),h:n(s&&s.h)}))
      .filter(s=>s.key&&s.w&&s.h&&!PRESETS.some(p=>p.key===s.key));
  }
  // Layout family from the ratio: a strip (6:1 or wider) holds one line, wide (2:1+) puts text left and
  // the photo right, everything else stacks.
  const shape=(w,h)=>w/h>=6?'strip':w/h>=2?'wide':'block';
  function safeOf(size){
    if(size.key==='ad-9x16')return {top:.14,bottom:.35,left:.06,right:.06};
    const k=shape(size.w,size.h);
    return k==='strip'?{top:.15,bottom:.15,left:.05,right:.05}:k==='wide'?{top:.12,bottom:.12,left:.175,right:.175}:{top:.15,bottom:.15,left:.15,right:.15};
  }
  const sizesFor=custom=>[...PRESETS,...(custom||[]).map(s=>({...s,use:'site',custom:true}))];

  // ---- copy ----
  const num=v=>{const d=String(v||'').replace(/[^\d]/g,'');return d?Number(d).toLocaleString('ko-KR'):'';};
  function hero(b){
    if(b.benefit==='percent')return b.value?{n:String(b.value).replace(/[^\d.]/g,''),u:'%'}:null;
    if(b.benefit==='won')return num(b.value)?{n:num(b.value),u:'원'}:null;
    if(b.benefit==='coupon'){const m=String(b.value).match(/^([\d,.]+)\s*(%|원)?/);return m?{n:m[1],u:m[2]||''}:b.value?{n:b.value,u:''}:null;}
    if(b.benefit==='shipping')return {n:'무료배송',u:'',word:true};
    return b.value?{n:b.value,u:'',word:true}:null;
  }
  const heroText=b=>{const x=hero(b);return x?x.n+x.u:'';};
  const label=b=>b.label||(b.benefit==='percent'||b.benefit==='won'?'할인':b.benefit==='coupon'?'쿠폰':b.benefit==='gift'?'사은품 증정':'');
  const md=v=>v?Number(v.slice(5,7))+'.'+Number(v.slice(8,10)):'';
  const hm=v=>v&&v.slice(11)!=='00:00'&&v.slice(11)!=='23:59'?' '+v.slice(11):'';
  function period(b){
    if(!b.start&&!b.end)return '';
    if(b.start&&b.end&&b.start.slice(0,10)===b.end.slice(0,10))return md(b.start)+hm(b.start)+' – '+b.end.slice(11)+' 하루';
    return (b.start?md(b.start)+hm(b.start):'')+(b.end?(b.start?' – ':'')+md(b.end)+hm(b.end)+(b.start?'':'까지'):' 부터');
  }
  function targetText(b){
    if(b.target==='new')return '신규 회원 전용';
    if(b.target==='grade')return (b.grade||'지정 등급')+' 회원 전용';
    if(b.target==='products')return (b.scope||'지정 상품')+' 대상';
    return '';
  }
  const conditions=b=>[period(b),targetText(b),b.min,b.stack==='yes'?'중복 적용 가능':b.stack==='no'?'중복 적용 불가':'',b.limit].filter(Boolean);
  const conditionLine=b=>conditions(b).join(' · ');
  const cta=b=>b.cta||BENEFITS[b.benefit].cta;
  const stripText=b=>[b.name+(heroText(b)?' '+heroText(b)+(hero(b).word?'':' '+label(b)):''),targetText(b),b.end?md(b.end)+hm(b.end)+'까지':''].filter(Boolean).join(' · ');
  const title=b=>b.name||'이름 없는 배너';

  // ---- time ----
  const nowText=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+'T'+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
  function status(b,now){
    now=now||nowText();
    if(!b.end)return 'draft';
    if(b.start&&b.start>now)return 'soon';
    return b.end<now?'done':'live';
  }
  const STATUS={draft:'작성 중',soon:'예정',live:'진행',done:'종료'};
  const live=(list,now)=>(list||[]).filter(b=>status(b,now)==='live');
  function overlaps(list){
    const out=[],xs=(list||[]).filter(b=>b.end&&status(b)!=='done');
    for(let i=0;i<xs.length;i++)for(let j=i+1;j<xs.length;j++){
      const a=xs[i],b=xs[j];
      if((a.strip&&b.strip||a.main&&b.main)&&(a.start||'')<b.end&&(b.start||'')<a.end)out.push([a,b]);
    }
    return out;
  }

  // ---- 3-second check (references/20 §10), per size when a size is given ----
  function check(b,opt={}){
    const out=[],add=(level,text)=>out.push({level,text});
    const x=hero(b);
    if(!x)add('warn','혜택 값이 없습니다. 할인율 · 금액 · 쿠폰 값 중 하나가 배너의 주인공입니다.');
    if(!b.name)add('warn','행사명이 비어 있습니다.');
    else if(b.name.length>18)add('warn','행사명이 '+b.name.length+'자입니다. 18자 이내로 줄이세요(모바일 두 줄 이내).');
    if(!b.end)add('stop','종료 일시가 없습니다. "언제까지"가 읽혀야 해서 ZIP을 만들 수 없습니다.');
    else if(b.start&&b.start>=b.end)add('stop','종료 일시가 시작보다 빠릅니다.');
    if(b.cta&&!/(기|요|자)$/.test(b.cta))add('warn','버튼 문구를 동사형으로 바꾸세요: "'+b.cta+'" → 예) 쿠폰 받기, 지금 보기');
    if(b.color&&contrast(b.color,onColor(b.color))<4.5)add('warn','배경색과 글자 대비가 '+contrast(b.color,onColor(b.color)).toFixed(2)+':1입니다(4.5 이상).');
    if(b.target!=='all')add('info','대상("'+targetText(b)+'")은 배너가 가려 주지 않습니다. 쿠폰 발급 대상 · 회원 등급으로 혜택을 제한하세요(README).');
    if(b.target==='grade'&&!b.grade)add('warn','회원 등급 이름을 적으세요.');
    if(b.target==='products'&&!b.scope)add('warn','대상 상품 · 분류 이름을 적으세요.');
    if(!b.url)add('warn','연결 주소가 없습니다. 배너를 누르면 갈 곳을 정하세요.');
    else if(b.url.startsWith('#'))add('info','"'+b.url+'"는 스튜디오 상점 안 화면입니다. 카페24에 올릴 때는 실제 https 주소로 바꿔 넣으세요(README).');
    if(opt.overflow)add('warn','글자가 안전 영역을 넘어 작게 줄였습니다: '+opt.overflow);
    (opt.wording||[]).forEach(w=>add('warn','[규제 확인 필요] '+w));
    return out;
  }
  const blocking=b=>check(b).some(x=>x.level==='stop');

  // ---- storefront markup ----
  function mainHtml(b,esc,photo){
    const x=hero(b),st=b.color?' style="--bn:'+b.color+';--bn-on:'+onColor(b.color)+'"':'';
    const href=b.url||'#';
    return '<section class="bn-main" aria-label="'+esc(b.name||'행사')+' 배너"'+st+'><div class="bn-copy">'+
      (b.name?'<p class="bn-kicker">'+esc(b.name)+'</p>':'')+
      (x?'<p class="bn-hero'+(x.word?' is-word':'')+'"><b>'+esc(x.n)+'</b>'+(x.u?'<small>'+esc(x.u)+'</small>':'')+(x.word?'':'<span>'+esc(label(b))+'</span>')+'</p>':'')+
      (conditionLine(b)?'<p class="bn-cond">'+esc(conditionLine(b))+'</p>':'')+
      '<a class="bn-cta" href="'+esc(href)+'"'+(/^https?:/.test(href)?' rel="noopener"':'')+'>'+esc(cta(b))+'</a></div>'+
      (photo?'<div class="bn-media"><img src="'+esc(photo)+'" alt="" width="280" height="280" fetchpriority="high"></div>':'')+'</section>';
  }
  const css=`
.bn-main{--bn:var(--accent);--bn-on:var(--onAccent);margin:16px 0 0;border-radius:var(--rLg);background:var(--bn);color:var(--bn-on);padding:clamp(24px,5vw,48px) clamp(20px,5vw,56px)}
.bn-copy{display:grid;gap:8px;justify-items:start}
.bn-kicker{margin:0;font-weight:800;font-size:1rem;letter-spacing:-.01em}
.bn-hero{display:flex;align-items:baseline;flex-wrap:wrap;gap:0 8px;margin:0;line-height:.95}
.bn-hero b{font:900 clamp(3.5rem,16vw,6.5rem)/.9 var(--heading);letter-spacing:-.05em}
.bn-hero small{font:800 clamp(1.75rem,8vw,3rem)/1 var(--heading)}
.bn-hero span{font:800 clamp(1.125rem,4.5vw,1.5rem)/1.2 var(--heading)}
.bn-hero.is-word b{font-size:clamp(2.5rem,11vw,4.5rem)}
.bn-cond{margin:2px 0 0;padding:6px 12px;border-radius:12px;background:color-mix(in srgb,var(--bn-on) 14%,transparent);font-size:.875rem;font-weight:700}
.bn-cta{display:inline-flex;align-items:center;justify-content:center;min-height:48px;margin-top:8px;padding:0 24px;border-radius:var(--rMd);background:var(--bn-on);color:var(--bn);font-weight:800;text-decoration:none}
.bn-cta:hover{opacity:.9}.bn-cta:focus-visible{outline:3px solid var(--bn-on);outline-offset:3px}
.bn-media{display:none}
@media (min-width:760px){.bn-main{margin-top:24px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:32px;align-items:center}
.bn-media{display:block;width:clamp(180px,22vw,280px);aspect-ratio:1;border-radius:var(--rMd);overflow:hidden;background:color-mix(in srgb,var(--bn-on) 12%,transparent)}
.bn-media img{display:block;width:100%;height:100%;object-fit:contain}}
`;
  return {TARGETS,BENEFITS,PRESETS,LIMIT,STATUS,normalize,normalizeOne,normalizeSizes,shape,safeOf,sizesFor,hero,heroText,label,period,targetText,
    conditions,conditionLine,cta,stripText,title,nowText,status,live,overlaps,check,blocking,mainHtml,css,onColor,contrast,safeUrl};
}
if(typeof module==='object'&&module.exports)module.exports=StudioBannerKit;
else{globalThis.StudioBannerKit=StudioBannerKit;}
