'use strict';
// 3번 content pipeline link, connection spec v0.2 (docs/superpowers/specs/2026-12-17-content-pipeline-link-design.md).
// Site requests only: cafe24_banner (banner tab sizes) and cafe24_detail (detail photos). Results are taken byte for byte.
// No DOM here, so Node tests run the same code; the 콘텐츠 tab lives in creative-ui.js.
(function(root){
function StudioCreativeKit(){
  const VERSION='0.2';
  const ID=/^[a-z0-9][a-z0-9_-]{0,63}$/;
  const PATH=/^[A-Za-z0-9][A-Za-z0-9._-]*(\/[A-Za-z0-9][A-Za-z0-9._-]*)*$/;
  const SHA=/^[a-f0-9]{64}$/;
  const DATE=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;
  const LOCAL=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
  const SECTION_ID=/^s-[a-z0-9]{6,20}$/;
  const CAP=3800000; // data URL characters; the detail photo limit in sections.js
  const DETAIL_WIDTH=860; // .sf-detail max width in the Cafe24 export
  const RATIOS=[[4,5],[1,1],[4,3],[16,9],[16,10]];
  const TRACKING=['gclid','fbclid','msclkid','ttclid'];
  const CHECKS=['fileIntegrity','format','safeArea','rights','claims'];
  const IMAGE=['image/png','image/jpeg','image/webp'];
  const plain=v=>String(v||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
  const clip=(v,n)=>plain(v).slice(0,n);
  const isObj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
  const int=v=>Number.isInteger(v);

  // ---- small values ----
  function toId(v){
    const s=String(v||'').toLowerCase().replace(/[^a-z0-9_-]+/g,'-').replace(/^[-_]+/,'').slice(0,64).replace(/[-_]+$/,'');
    return ID.test(s)?s:'';
  }
  // Pixel safe areas round up after trimming float noise, so the area never shrinks (README v0.2).
  const ceilPx=(side,ratio)=>Math.ceil(Math.round(side*ratio*1000)/1000);
  const stamp=v=>typeof v==='string'&&LOCAL.test(v)?v+':00+09:00':'';
  const isDate=v=>typeof v==='string'&&DATE.test(v)&&!isNaN(Date.parse(v));
  const dataLength=(bytes,mime)=>('data:'+mime+';base64,').length+4*Math.ceil(bytes/3);
  // Site links carry no campaign tags or click ids (21절, README v0.2). Query names are decoded by the URL parser.
  function tracked(url){
    try{const u=new URL(url);for(const k of u.searchParams.keys()){const n=k.toLowerCase();if(n.startsWith('utm_')||TRACKING.includes(n))return true;}return false;}
    catch{return true;}
  }
  // A site slot keeps its destination but loses campaign tags and click ids.
  function siteLink(url){
    if(!/^https?:\/\//i.test(String(url||'')))return '';
    try{
      const u=new URL(url);
      [...u.searchParams.keys()].forEach(k=>{const n=k.toLowerCase();if(n.startsWith('utm_')||TRACKING.includes(n))u.searchParams.delete(k);});
      return u.href;
    }catch{return '';}
  }

  // ---- bytes ----
  function sniff(b){
    if(!b||b.length<24)return null;
    const u16=i=>b[i]<<8|b[i+1],u32=i=>(b[i]*16777216)+(b[i+1]<<16|b[i+2]<<8|b[i+3]);
    if(b[0]===0x89&&b[1]===0x50&&b[2]===0x4e&&b[3]===0x47&&b[12]===0x49&&b[13]===0x48&&b[14]===0x44&&b[15]===0x52)
      return {mime:'image/png',width:u32(16),height:u32(20)};
    if(b[0]===0xff&&b[1]===0xd8){
      let i=2;
      while(i+9<b.length){
        if(b[i]!==0xff){i++;continue;}
        const m=b[i+1];
        if(m===0xff){i++;continue;}
        if(m===0xd8||m===0x01||(m>=0xd0&&m<=0xd7)){i+=2;continue;}
        if(m===0xd9||m===0xda)break;
        if(m>=0xc0&&m<=0xcf&&m!==0xc4&&m!==0xc8&&m!==0xcc)return {mime:'image/jpeg',width:u16(i+7),height:u16(i+5)};
        i+=2+u16(i+2);
      }
      return null;
    }
    const tag=(i,s)=>String.fromCharCode(b[i],b[i+1],b[i+2],b[i+3])===s;
    if(tag(0,'RIFF')&&tag(8,'WEBP')&&b.length>=30){
      if(tag(12,'VP8 '))return {mime:'image/webp',width:(b[26]|b[27]<<8)&0x3fff,height:(b[28]|b[29]<<8)&0x3fff};
      if(tag(12,'VP8L')){const v=b[21]|b[22]<<8|b[23]<<16|b[24]<<24;return {mime:'image/webp',width:(v&0x3fff)+1,height:((v>>>14)&0x3fff)+1};}
      if(tag(12,'VP8X'))return {mime:'image/webp',width:1+(b[24]|b[25]<<8|b[26]<<16),height:1+(b[27]|b[28]<<8|b[29]<<16)};
    }
    return null;
  }
  async function sha256(bytes){
    const c=root.crypto||globalThis.crypto;
    const d=new Uint8Array(await c.subtle.digest('SHA-256',bytes));
    return Array.from(d,x=>x.toString(16).padStart(2,'0')).join('');
  }
  function toDataUrl(bytes,mime){
    let s='';
    for(let i=0;i<bytes.length;i+=0x8000)s+=String.fromCharCode.apply(null,bytes.subarray(i,i+0x8000));
    return 'data:'+mime+';base64,'+btoa(s);
  }
  function fromDataUrl(data){
    const s=atob(String(data).split(',')[1]||'');const out=new Uint8Array(s.length);
    for(let i=0;i<s.length;i++)out[i]=s.charCodeAt(i);
    return out;
  }

  // ---- banner slots (cafe24_banner) ----
  const safePx=(r,w,h)=>({top:ceilPx(h,r.top),right:ceilPx(w,r.right),bottom:ceilPx(h,r.bottom),left:ceilPx(w,r.left)});
  function bannerCopy(b,bk){
    const hero=bk.heroText(b),h=hero?hero+(bk.hero(b)&&bk.hero(b).word?'':' '+bk.label(b)).trimEnd():'';
    const copy={};
    if(plain(b.name))copy.headline=clip(b.name,80);
    if(h.trim())copy.hero=clip(h,80);
    if(bk.conditionLine(b))copy.condition_line=clip(bk.conditionLine(b),200);
    if(bk.cta(b))copy.cta_text=clip(bk.cta(b),40);
    return copy;
  }
  // What the banner says; an original made from older copy gets a warning in the banner tab.
  const bannerCopyKey=(b,bk)=>JSON.stringify([bannerCopy(b,bk),b.start||'',b.end||'',b.url||'',b.image||'']);
  const siteSizes=sizes=>(sizes||[]).filter(s=>!s.html&&s.use!=='ad'&&s.w&&s.h);
  function bannerSlots(b,sizes,bk){
    const copy=bannerCopy(b,bk),link=siteLink(b.url);
    return siteSizes(sizes).map(s=>{
      const slot={slotId:toId(s.key),slotName:clip(bk.title(b)+' · '+s.label,120),channel_purpose:'cafe24_banner',channel:'cafe24',
        placement:s.custom?toId('c-'+s.w+'x'+s.h):toId(s.key),asset_type:'banner',widthPx:s.w,heightPx:s.h,
        safe_area_owner:'site',safeAreaPx:safePx(bk.safeOf(s),s.w,s.h),mimeType:'image/png'};
      if(stamp(b.end))slot.schedule={...(stamp(b.start)?{start_at:stamp(b.start)}:{}),end_at:stamp(b.end),timeZone:'Asia/Seoul'};
      if(link)slot.link=link;
      if(Object.keys(copy).length)slot.copy=copy;
      return {spec:slot,bind:{kind:'banner',bannerId:b.id,sizeKey:s.key,copyKey:bannerCopyKey(b,bk)}};
    });
  }

  // ---- detail photos (cafe24_detail) ----
  // Default frame ratio per section (sections.js CSS); the 콘텐츠 tab lets the person change it per photo.
  function ratioFor(type,v,item){
    if(item)return ({scenes:'4:5','for-whom':'1:1',pains:'1:1',points:v==='a'?'1:1':'4:3','review-photos':'1:1',awards:'1:1',press:'1:1',people:'1:1','in-box':'1:1'})[type]||'4:3';
    return ({hero:v==='a'?'4:5':'4:3',video:'16:9','before-after':'1:1','key-ingredient':v==='b'?'1:1':'4:5',study:'16:9',scenes:'4:5'})[type]||'4:3';
  }
  function detailPhotos(product,sk){
    const out=[];
    (product.sections||[]).forEach((s,si)=>{
      const t=sk.byId[s.type];if(!t)return;
      const base={sectionId:s.id||'',section:si,type:s.type,typeName:t.name,title:clip(s.title,60)};
      ['image','image2'].forEach(f=>{if(t.f&&t.f[f])out.push({...base,field:f,item:-1,label:t.f[f],itemTitle:'',has:!!s[f],ratio:ratioFor(s.type,s.v,false)});});
      if(t.i&&t.i.image)(s.items||[]).forEach((it,n)=>out.push({...base,field:'item',item:n,label:t.i.image,itemTitle:clip(it.t,60),has:!!it.image,ratio:ratioFor(s.type,s.v,true)}));
    });
    return out.map(x=>({...x,key:x.sectionId+':'+x.field+':'+x.item}));
  }
  const pickToken=x=>x.field==='item'?'i'+x.item:x.field;
  function detailSlot(product,x){
    const [w,h]=(RATIOS.some(r=>r.join(':')===x.ratio)?x.ratio:'4:3').split(':').map(Number);
    const where=x.typeName+' '+(x.section+1)+' · '+x.label+(x.field==='item'?' '+(x.item+1):'');
    const slot={slotId:toId('d-'+x.sectionId+'-'+pickToken(x)),slotName:clip((product.name||'상품')+' · '+where,120),channel_purpose:'cafe24_detail',channel:'cafe24',
      placement:'detail-photo',asset_type:'detail_image',aspect_ratio:{width:w,height:h},min_width_px:DETAIL_WIDTH,min_height_px:Math.ceil(DETAIL_WIDTH*h/w),
      safe_area_owner:'site',safeAreaPx:{top:0,right:0,bottom:0,left:0},mimeType:/로고|logo|마크/i.test(x.label)?'image/png':'image/jpeg',text_in_image:false};
    const alt=x.itemTitle||x.title;
    if(alt)slot.altText=clip(alt,120);
    return {spec:slot,bind:{kind:'detail',productId:product.id,sectionId:x.sectionId,field:x.field,item:x.item,itemTitle:x.itemTitle,where}};
  }

  // ---- request ----
  function buildRequest(p,o){
    const parts=[...(o.banner?bannerSlots(o.banner,o.sizes,o.bannerKit):[]),...(o.product?(o.picks||[]).map(x=>detailSlot(o.product,x)):[])];
    const requestId=toId('site-'+(o.banner?String(o.banner.id).slice(0,8):'none')+'-'+(o.product?o.product.id:'none'));
    const brand={name:clip(p.brand||'내 스토어',80)};
    if(o.brand&&/^#[0-9a-f]{6}$/i.test(o.brand.key_color||''))brand.key_color=o.brand.key_color;
    if(o.brand&&plain(o.brand.typeface))brand.typeface=clip(o.brand.typeface,60);
    const head={brand,industry:p.industry==='health'?'health_supplements':p.industry||'other',regulated:p.industry==='health'};
    const specKey=JSON.stringify([head,parts.map(x=>x.spec)]);
    const past=((p.creative&&p.creative.requests)||[]).filter(r=>r.requestId===requestId).sort((a,b)=>b.revision-a.revision)[0];
    const revision=past?past.specKey===specKey?past.revision:past.revision+1:1;
    const request={schemaVersion:VERSION,requestId,revision,projectId:toId(p.id)||'project',request_source:'site',...head,due_at:o.dueAt,slots:parts.map(x=>x.spec)};
    const record={requestId,revision,projectId:request.projectId,exportedAt:new Date().toISOString(),dueAt:o.dueAt,specKey,
      slots:parts.map(x=>({slotId:x.spec.slotId,slotName:x.spec.slotName,spec:x.spec,bind:x.bind}))};
    return {request,record};
  }

  // ---- checks shared by request and result ----
  const keysOnly=(o,allowed,where,out)=>Object.keys(o).forEach(k=>{if(!allowed.includes(k))out.push(where+': 정의되지 않은 칸 "'+k+'"');});
  const need=(o,keys,where,out)=>keys.forEach(k=>{if(!(k in o))out.push(where+': "'+k+'" 없음');});
  function siteRules(s,where,out){
    if(s.channel_purpose==='ad_creative'){out.push(where+': 광고 소재(ad_creative)는 2번이 직접 요청합니다');return;}
    if(s.channel!=='cafe24')out.push(where+': channel은 cafe24');
    ['variant','utm','tracking'].forEach(k=>{if(k in s)out.push(where+': 사이트 자리에 '+k+' 금지');});
    if('link' in s&&(typeof s.link!=='string'||!/^https?:\/\//.test(s.link)||tracked(s.link)))out.push(where+': link는 UTM · 클릭 추적 값 없는 http(s) 주소');
    if(s.channel_purpose==='cafe24_banner'&&s.asset_type!=='banner')out.push(where+': cafe24_banner는 banner');
    if(s.channel_purpose==='cafe24_detail'&&!['detail_image','video'].includes(s.asset_type))out.push(where+': cafe24_detail은 detail_image 또는 video');
  }
  const SLOT_KEYS=['slotId','channel_purpose','channel','placement','asset_type','variant','link','utm','tracking','slotName','widthPx','heightPx','safeAreaPx','safe_area_owner',
    'mimeType','schedule','altText','copy','aspect_ratio','min_width_px','min_height_px','text_in_image','references','deliverables','max_bytes','video'];
  function checkRequest(r){
    const out=[];
    if(!isObj(r))return ['요청이 JSON 객체가 아닙니다'];
    keysOnly(r,['schemaVersion','requestId','revision','projectId','request_source','campaign_id','brand','industry','regulated','due_at','slots'],'요청',out);
    need(r,['schemaVersion','requestId','revision','projectId','request_source','slots','brand','industry','regulated','due_at'],'요청',out);
    if(r.schemaVersion!==VERSION)out.push('요청: schemaVersion은 "0.2"');
    ['requestId','projectId'].forEach(k=>{if(!ID.test(r[k]||''))out.push('요청: '+k+' 형식');});
    if(!int(r.revision)||r.revision<1)out.push('요청: revision은 1 이상 정수');
    if(r.request_source!=='site')out.push('요청: request_source는 site');
    if(!isObj(r.brand)||!plain(r.brand.name))out.push('요청: brand.name 없음');
    else{keysOnly(r.brand,['name','key_color','typeface','logo'],'brand',out);if('key_color' in r.brand&&!/^#[A-Fa-f0-9]{6}$/.test(r.brand.key_color))out.push('brand.key_color 형식');}
    if(typeof r.industry!=='string'||!r.industry)out.push('요청: industry 없음');
    if(typeof r.regulated!=='boolean')out.push('요청: regulated는 true/false');
    if(!isDate(r.due_at))out.push('요청: due_at은 시간대가 붙은 날짜 · 시간');
    if(!Array.isArray(r.slots)||!r.slots.length){out.push('요청: 자리가 없습니다');return out;}
    const seen=new Set();
    r.slots.forEach((s,i)=>{
      const where='자리 '+(i+1)+(s&&s.slotId?' ('+s.slotId+')':'');
      if(!isObj(s)){out.push(where+': 객체가 아님');return;}
      keysOnly(s,SLOT_KEYS,where,out);
      need(s,['slotId','channel_purpose','channel','placement','asset_type','slotName','safeAreaPx','safe_area_owner','mimeType'],where,out);
      if(!ID.test(s.slotId||''))out.push(where+': slotId 형식');else if(seen.has(s.slotId))out.push(where+': slotId 중복');else seen.add(s.slotId);
      ['channel','placement'].forEach(k=>{if(!ID.test(s[k]||''))out.push(where+': '+k+' 형식');});
      if(!plain(s.slotName))out.push(where+': slotName 없음');
      siteRules(s,where,out);
      if(s.safe_area_owner!=='site')out.push(where+': safe_area_owner는 site');
      const a=s.safeAreaPx;
      if(!isObj(a)||!['top','right','bottom','left'].every(k=>int(a[k])&&a[k]>=0))out.push(where+': safeAreaPx는 0 이상 정수 4개');
      if(('widthPx' in s)!==('heightPx' in s))out.push(where+': widthPx와 heightPx는 함께');
      if('widthPx' in s&&(!int(s.widthPx)||s.widthPx<1||!int(s.heightPx)||s.heightPx<1))out.push(where+': 치수는 1 이상 정수');
      if(isObj(a)&&int(s.widthPx)&&(a.left+a.right>=s.widthPx||a.top+a.bottom>=s.heightPx))out.push(where+': 안전 영역이 치수보다 큽니다');
      if(s.asset_type==='detail_image'){
        if(!isObj(s.aspect_ratio)||!int(s.aspect_ratio.width)||!int(s.aspect_ratio.height)||s.aspect_ratio.width<1||s.aspect_ratio.height<1)out.push(where+': aspect_ratio 필요');
        if(s.text_in_image!==false)out.push(where+': text_in_image는 false');
        if(!['image/png','image/jpeg'].includes(s.mimeType))out.push(where+': 상세 사진은 PNG 또는 JPEG');
        ['copy','video'].forEach(k=>{if(k in s)out.push(where+': 상세 사진에 '+k+' 금지');});
        ['min_width_px','min_height_px'].forEach(k=>{if(k in s&&(!int(s[k])||s[k]<1))out.push(where+': '+k+' 형식');});
      }else{
        if(!('widthPx' in s))out.push(where+': widthPx · heightPx 필요');
        ['aspect_ratio','min_width_px','min_height_px','text_in_image'].forEach(k=>{if(k in s)out.push(where+': '+s.asset_type+'에 '+k+' 금지');});
      }
      if(s.asset_type==='banner'&&!['image/png','image/jpeg'].includes(s.mimeType))out.push(where+': 카페24 배너는 PNG 또는 JPEG');
      if(s.asset_type==='video')out.push(where+': 영상 자리는 이 도구에서 요청하지 않습니다');
      if('schedule' in s){
        const c=s.schedule;
        if(!isObj(c)||!isDate(c.end_at)||typeof c.timeZone!=='string'||!c.timeZone)out.push(where+': schedule은 end_at · timeZone 필요');
        else{keysOnly(c,['start_at','end_at','timeZone'],where+' schedule',out);if('start_at' in c&&(!isDate(c.start_at)||Date.parse(c.end_at)<=Date.parse(c.start_at)))out.push(where+': 종료는 시작 이후');}
      }
      if('copy' in s){
        if(!isObj(s.copy))out.push(where+': copy 형식');
        else{keysOnly(s.copy,['headline','hero','condition_line','cta_text'],where+' copy',out);Object.values(s.copy).forEach(v=>{if(typeof v!=='string'||!v)out.push(where+': copy 값은 빈 글자 금지');});}
      }
      if('altText' in s&&typeof s.altText!=='string')out.push(where+': altText 형식');
    });
    return out;
  }

  // ---- result ----
  const RESULT_SLOT_KEYS=['slotId','channel_purpose','channel','placement','asset_type','variant','link','utm','tracking','engine','productionStatus','review','files','checks','rendered_copy','published_url','issues'];
  async function checkResult(r,record,files){
    const errors=[],slots=[];
    if(!isObj(r))return {errors:['결과가 JSON 객체가 아닙니다'],slots};
    keysOnly(r,['schemaVersion','requestId','revision','projectId','request_source','campaign_id','slots'],'결과',errors);
    if(r.schemaVersion!==VERSION)errors.push('결과: schemaVersion은 "0.2"');
    if(r.request_source!=='site')errors.push('결과: request_source가 site가 아닙니다(광고 결과는 2번이 받습니다)');
    if(!record){errors.push('결과: 이 프로젝트에서 내보낸 요청 "'+String(r.requestId||'')+'"를 찾을 수 없습니다');return {errors,slots};}
    if(r.requestId!==record.requestId)errors.push('결과: requestId가 요청과 다릅니다');
    if(r.projectId!==record.projectId)errors.push('결과: projectId가 요청과 다릅니다');
    if(r.revision!==record.revision)errors.push('결과: 요청 판 '+r.revision+' — 마지막으로 내보낸 판은 '+record.revision+'입니다. 옛 판 결과는 적용하지 않습니다');
    if(!Array.isArray(r.slots)||!r.slots.length){errors.push('결과: 자리가 없습니다');return {errors,slots};}
    const want=new Map(record.slots.map(x=>[x.slotId,x])),got=new Set(),paths=new Set();
    r.slots.forEach(s=>{if(isObj(s)&&want.has(s.slotId))got.add(s.slotId);});
    record.slots.forEach(x=>{if(!got.has(x.slotId))errors.push('결과: 자리 "'+x.slotId+'"가 빠졌습니다');});
    for(const s of r.slots){
      const p=[],id=isObj(s)?s.slotId:'',ask=want.get(id),out={slotId:String(id||'?'),slotName:ask?ask.slotName:'',state:'',apply:false,problems:p,file:null};
      slots.push(out);
      if(!isObj(s)){p.push('자리가 객체가 아님');continue;}
      if(!ask){p.push('요청에 없는 자리');continue;}
      keysOnly(s,RESULT_SLOT_KEYS,'자리',p);
      ['channel_purpose','channel','placement','asset_type'].forEach(k=>{if(s[k]!==ask.spec[k])p.push(k+'가 요청('+ask.spec[k]+')과 다릅니다');});
      siteRules(s,'자리',p);
      const st=s.productionStatus,rv=isObj(s.review)?s.review:{},ck=isObj(s.checks)?s.checks:{};
      out.state=st+' · '+(rv.status||'?');
      if(!['pending','in_progress','produced','blocked','failed'].includes(st))p.push('productionStatus 값');
      if(!['not_started','pending','changes_requested','approved'].includes(rv.status))p.push('review.status 값');
      if(['changes_requested','approved'].includes(rv.status)&&!isDate(rv.reviewedAt))p.push('review.reviewedAt 필요');
      if(!CHECKS.every(k=>['pass','fail','not_checked'].includes(ck[k])))p.push('checks 5종(파일 · 형식 · 안전 영역 · 권리 · 광고 표현) 필요');
      if(!Array.isArray(s.issues)||s.issues.some(x=>typeof x!=='string'||!x))p.push('issues 형식');
      const issues=Array.isArray(s.issues)?s.issues:[];
      if((['blocked','failed'].includes(st)||rv.status==='changes_requested')&&!issues.length)p.push('막힘 · 수정 요청에는 issues가 필요');
      const list=Array.isArray(s.files)?s.files:[];
      if(!Array.isArray(s.files))p.push('files 형식');
      if(st!=='produced'){
        if(list.length)p.push('제작 전 자리에 파일이 있습니다');
        if(rv.status!=='not_started')p.push('제작 전 자리는 검수 not_started');
        if(issues.length)out.state+=' · '+issues.join(' / ');
        continue;
      }
      if(!['fixem-codex','osos','reelstudio'].includes(s.engine))p.push('engine 값이 규격에 없습니다(fixem-codex · osos · reelstudio)');
      const rc=s.rendered_copy;
      if(!isObj(rc)||!Array.isArray(rc.visible_text)||!Array.isArray(rc.spoken_text))p.push('rendered_copy 필요');
      else if(s.asset_type==='detail_image'&&(rc.visible_text.length||rc.spoken_text.length))p.push('상세 사진에 글자 · 대사가 있습니다(text_in_image: false)');
      const primaries=list.filter(f=>isObj(f)&&f.role==='primary');
      if(primaries.length!==1)p.push('주 파일(primary)은 정확히 하나');
      for(const f of list){
        if(!isObj(f)){p.push('파일 항목 형식');continue;}
        const fw='파일 '+String(f.path||'?');
        keysOnly(f,['role','path','sha256','bytes','mimeType','widthPx','heightPx','preserve_original'],fw,p);
        if(!['primary','clean','poster','captions','qa'].includes(f.role))p.push(fw+': role 값');
        if(!PATH.test(f.path||'')){p.push(fw+': 경로 형식(전달 폴더 안 상대경로)');continue;}
        if(paths.has(f.path))p.push(fw+': 다른 자리와 같은 경로');paths.add(f.path);
        if(!SHA.test(f.sha256||''))p.push(fw+': sha256 형식');
        if(!int(f.bytes)||f.bytes<1)p.push(fw+': bytes 형식');
        const image=IMAGE.includes(f.mimeType);
        if(image&&(f.preserve_original!==true||!int(f.widthPx)||!int(f.heightPx)))p.push(fw+': 이미지는 preserve_original: true와 치수 필요');
        if(!image&&'preserve_original' in f)p.push(fw+': 이미지가 아닌 파일에 preserve_original 금지');
        const bytes=files&&files.get(f.path);
        if(!bytes){p.push(fw+': 고른 폴더에 파일이 없습니다');continue;}
        if(bytes.length!==f.bytes)p.push(fw+': 실제 '+bytes.length+'바이트 — 결과 JSON은 '+f.bytes);
        const hash=await sha256(bytes);
        if(hash!==f.sha256)p.push(fw+': SHA-256이 다릅니다');
        if(!image)continue;
        const real=sniff(bytes);
        if(!real){p.push(fw+': 이미지 형식을 읽을 수 없습니다');continue;}
        if(real.mime!==f.mimeType)p.push(fw+': 실제 형식 '+real.mime+' — 결과 JSON은 '+f.mimeType);
        if(real.width!==f.widthPx||real.height!==f.heightPx)p.push(fw+': 실제 '+real.width+'×'+real.height+' — 결과 JSON은 '+f.widthPx+'×'+f.heightPx);
        if(f.role!=='primary')continue;
        const spec=ask.spec,w=real.width,h=real.height;
        if(real.mime!==spec.mimeType)p.push('주 파일 형식이 요청('+spec.mimeType+')과 다릅니다');
        if(spec.asset_type==='banner'&&(w!==spec.widthPx||h!==spec.heightPx))p.push('주 파일 '+w+'×'+h+' — 요청은 '+spec.widthPx+'×'+spec.heightPx);
        if(spec.asset_type==='detail_image'){
          const a=spec.aspect_ratio;
          if(w*a.height!==h*a.width)p.push('주 파일 비율 '+w+'×'+h+' — 요청은 '+a.width+':'+a.height);
          if(w<(spec.min_width_px||1)||h<(spec.min_height_px||1))p.push('주 파일이 최소 치수 '+spec.min_width_px+'×'+spec.min_height_px+'보다 작습니다');
        }
        const size=dataLength(bytes.length,real.mime);
        if(size>CAP)p.push('파일이 커서 저장할 수 없습니다('+(bytes.length/1048576).toFixed(2)+' MB, 상한 약 2.8 MB). 3번에 용량을 줄인 판을 요청하세요');
        out.file={path:f.path,bytes:bytes.length,sha256:hash,mime:real.mime,width:w,height:h};
      }
      const approved=rv.status==='approved',pass=CHECKS.every(k=>ck[k]==='pass');
      if(!approved)p.push('사람 승인 전(review: '+(rv.status||'?')+')');
      else if(!pass)p.push('승인됐지만 검사 5종이 모두 pass가 아닙니다');
      if(approved&&issues.length)p.push('승인됐지만 issues가 남아 있습니다');
      out.apply=!p.length&&!!out.file;
    }
    return {errors,slots};
  }

  // Where an approved original goes; refuses when the person moved or renamed the spot after the request.
  function target(p,bind,sk){
    if(!isObj(bind))return {problem:'자리 정보 없음'};
    if(bind.kind==='banner'){
      const b=(p.banners||[]).find(x=>x.id===bind.bannerId);
      if(!b)return {problem:'요청한 배너가 지워졌습니다'};
      if(!(b.sizes||[]).includes(bind.sizeKey))return {problem:'배너에서 이 사이즈를 껐습니다'};
      return {banner:b};
    }
    const product=(p.products||[]).find(x=>x.id===bind.productId);
    if(!product)return {problem:'요청한 상품이 지워졌습니다'};
    const section=(product.sections||[]).find(s=>s.id&&s.id===bind.sectionId);
    if(!section)return {problem:'요청한 상세 섹션이 지워졌습니다'};
    const t=sk&&sk.byId[section.type];
    if(bind.field==='item'){
      const item=(section.items||[])[bind.item];
      if(!item||!(t&&t.i&&t.i.image))return {problem:'요청한 항목이 없습니다'};
      if(clip(item.t,60)!==bind.itemTitle)return {problem:'항목 순서나 제목이 요청 뒤 바뀌었습니다. 다시 요청하세요'};
      return {product,section,item};
    }
    if(!(t&&t.f&&t.f[bind.field]))return {problem:'섹션 종류가 바뀌어 사진 칸이 없습니다'};
    return {product,section};
  }

  // ---- stored data (project.creative) ----
  function normalize(source,h){
    const c=isObj(source)?source:{};
    const json=(v,max)=>{try{const s=JSON.stringify(v);return isObj(v)&&s.length<=max?JSON.parse(s):null;}catch{return null;}};
    const requests=(Array.isArray(c.requests)?c.requests:[]).slice(-20).map(r=>isObj(r)&&ID.test(r.requestId||'')&&int(r.revision)&&r.revision>=1?{
      requestId:r.requestId,revision:r.revision,projectId:ID.test(r.projectId||'')?r.projectId:'project',exportedAt:h.clean(r.exportedAt,40),dueAt:h.clean(r.dueAt,40),
      specKey:typeof r.specKey==='string'?r.specKey.slice(0,200000):'',
      slots:(Array.isArray(r.slots)?r.slots:[]).slice(0,80).map(x=>isObj(x)&&ID.test(x.slotId||'')?{slotId:x.slotId,slotName:h.clean(x.slotName,120),spec:json(x.spec,8000),bind:json(x.bind,4000)}:null)
        .filter(x=>x&&x.spec&&x.bind)}:null).filter(Boolean);
    const originals={};
    if(isObj(c.originals))Object.entries(c.originals).slice(0,40).forEach(([bid,sizes])=>{
      if(!h.id(bid)||!isObj(sizes))return;
      Object.entries(sizes).slice(0,12).forEach(([key,o])=>{
        if(!/^[a-z0-9-]{1,60}$/i.test(key)||!isObj(o)||typeof o.data!=='string'||o.data.length>CAP||!/^data:image\/(?:png|jpeg);base64,[a-z0-9+/]+=*$/i.test(o.data)||!SHA.test(o.sha256||''))return;
        (originals[bid]=originals[bid]||{})[key]={data:o.data,sha256:o.sha256,bytes:int(o.bytes)?o.bytes:0,mime:o.data.slice(5,o.data.indexOf(';')),width:int(o.width)?o.width:0,height:int(o.height)?o.height:0,
          requestId:h.clean(o.requestId,64),revision:int(o.revision)?o.revision:1,slotId:h.clean(o.slotId,64),appliedAt:h.clean(o.appliedAt,40),copyKey:typeof o.copyKey==='string'?o.copyKey.slice(0,4000):''};
      });
    });
    const applied=(Array.isArray(c.applied)?c.applied:[]).slice(-60).map(a=>isObj(a)&&SHA.test(a.sha256||'')?{at:h.clean(a.at,40),requestId:h.clean(a.requestId,64),revision:int(a.revision)?a.revision:1,
      slotId:h.clean(a.slotId,64),where:h.clean(a.where,160),sha256:a.sha256,bytes:int(a.bytes)?a.bytes:0,width:int(a.width)?a.width:0,height:int(a.height)?a.height:0}:null).filter(Boolean);
    return {requests,originals,applied};
  }

  return {VERSION,ID,CAP,SECTION_ID,RATIOS,DETAIL_WIDTH,toId,ceilPx,stamp,isDate,dataLength,siteLink,sniff,sha256,toDataUrl,fromDataUrl,
    siteSizes,bannerSlots,bannerCopyKey,detailPhotos,detailSlot,buildRequest,checkRequest,checkResult,target,normalize};
}
if(typeof module==='object'&&module.exports)module.exports=StudioCreativeKit;
else root.StudioCreativeKit=StudioCreativeKit;
})(typeof window!=='undefined'?window:globalThis);
