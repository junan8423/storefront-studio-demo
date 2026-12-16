'use strict';

const heights={360:800,390:844,768:1024,1440:960};
const tips={
  brief:'브리프 → 레퍼런스 → 방향 제안 → 확정 순서로 채우세요. 기획 내용은 내부용이며 납품 HTML에 들어가지 않습니다.',
  brand:'이름과 첫 화면 문구, 템플릿 전용 항목을 입력하세요.',
  catalog:'상품 정보와 실제 판매 조건을 입력하세요. 정가는 할인할 때만 입력합니다.',
  pages:'이벤트, 혜택, 리뷰, 공지, FAQ, 고객센터 같은 공용 페이지를 만듭니다. 입력하는 칸의 화면이 미리보기에 바로 열립니다.',
  design:'색은 역할별로 정합니다. 바꾼 값은 미리보기, 납품 HTML, DESIGN.md에 함께 반영됩니다.',
  audit:'네 가지 폭에서 자동 검사한 뒤 미리보기로 구매 과정을 직접 확인하세요.',
  handoff:'고객 정보와 견적은 프로젝트 JSON에만 저장됩니다.',
  banner:'기간 · 대상 · 혜택을 넣으면 사이트용 배너가 여러 사이즈로 한 번에 그려집니다. 카페24 반영은 README 순서대로 직접 하세요.',
  content:'3번(콘텐츠 제작)에 카페24 배너 · 상세 사진 제작을 요청하고, 승인된 결과를 받은 그대로 가져옵니다. 광고 소재는 2번이 직접 요청합니다.',
  ads:'광고 소재와 광고용 상세 A/B, 꼬리표 붙은 링크를 만듭니다. 광고 집행은 광고 관리자에서 직접 하세요.'
};
const questions={
  audience:['대상 고객과 방문 상황','누가, 어떤 경로(광고·검색·재방문)로 방문하나요?'],
  goal:['핵심 행동과 성공 기준','구매, 문의, 정기배송 신청 중 무엇이 성공인가요?'],
  personality:['브랜드 성격','고객이 느끼길 원하는 인상과 말투'],
  evidence:['실제 콘텐츠와 근거','확정된 상품·가격, 사진 출처, 배송 조건 등'],
  mobile:['모바일 첫 화면의 정보 순서','390px 첫 화면에 꼭 보여야 할 정보와 버튼'],
  avoid:['피해야 할 스타일','제외할 색상, 장식, 문구 등']
};
const reviewItems=[
  '첫 화면에서 대상과 혜택, 핵심 행동 버튼이 분명하다.',
  '360·390·768·1440px에서 제목, 사진, 가격과 버튼이 잘리지 않는다.',
  '상품명과 가격이 길거나 이미지가 없어도 읽을 수 있다.',
  '품절, 검색 결과 없음, 빈 장바구니에서 다음 행동이 보인다.',
  '키보드만으로 메뉴·팝업을 열고 닫을 수 있고 닫으면 포커스가 돌아온다.',
  '대체 텍스트, 입력 라벨, 모션 감소 설정을 확인했다.',
  '수량·옵션 금액, 장바구니, 모의 주문, 모바일 하단 구매 영역을 확인했다.',
  '가격과 혜택, 배송·교환 조건을 원본 자료와 대조했다.',
  '[콘텐츠 필요] 표시가 모두 실제 내용으로 바뀌었다.',
  '흔한 AI 디자인 징후(보라·파랑 그라데이션, 같은 카드 반복, 영문 대문자 라벨, 모든 섹션 같은 등장 효과)가 없다.'
];
const fontLabels=Object.fromEntries(Object.entries(globalThis.StorefrontStudio?.fonts||{}).filter(([key])=>key!=='custom').map(([key,font])=>[key,font.label]));
const typefaces={serif:'기본 명조 (기기 서체)',sans:'본문과 동일',...fontLabels,custom:'브랜드 웹폰트'};
const colorLabels={page:'배경',surface:'면',wash:'보조 배경',ink:'본문',muted:'보조 글자',line:'테두리',accent:'강조'};
const radiusLabels={square:'직각 · 0 / 0 / 0',soft:'부드럽게 · 4 / 8 / 12',round:'둥글게 · 8 / 16 / 24, 버튼 알약형'};
const orders={image:'이미지 먼저',copy:'문구와 버튼 먼저'};
const contentLabels={
  hero:'메인 이미지',shipping:'배송·교환 안내',business:'사업자 정보(푸터)',
  eventStart:'행사 시작일',eventEnd:'행사 종료일',coupon:'쿠폰 문구',
  subscribeNote:'정기배송 변경·해지 조건',giftNote:'선물 포장·메시지 카드 안내',
  address:'매장 주소',hours:'영업시간',phone:'전화번호',mapUrl:'지도 링크'
};
const today=()=>new Date().toISOString().slice(0,10);
function log(project,text){
  project.history=[...(project.history||[]),{date:today(),text}].slice(-40);
}
function contrastPairs(project){
  const t=api.tokens(project);
  return [['본문 / 배경',t.ink,t.page],['본문 / 보조 배경',t.ink,t.wash],['보조 글자 / 배경',t.muted,t.page],['보조 글자 / 면',t.muted,t.surface],
    ['강조 / 배경',t.accent,t.page],['버튼 글자 / 강조',t.onAccent,t.accent]];
}
function toneMessage(project){
  const pairs=contrastPairs(project).map(([name,a,b])=>[name,api.contrast(a,b)]);
  const low=pairs.filter(([,value])=>value<4.5);
  if(low.length)return '대비가 낮습니다. '+low.map(([name,value])=>name+' '+value.toFixed(1)+':1').join(', ')+' (기준 4.5:1 이상)';
  return '대비 통과: '+pairs.map(([name,value])=>name+' '+value.toFixed(1)).join(', ');
}
function showTone(project){
  const result=byId('tone-check');
  result.textContent=toneMessage(project);
  result.dataset.warn=String(result.textContent.startsWith('대비가'));
}
function updatePalette(project){
  byId('palette').innerHTML=palette(project);
  showTone(project);
}
document.addEventListener('input',event=>{
  const {swatch,hex}=event.target.dataset;
  const key=swatch||hex;
  if(!key)return;
  const value=event.target.value.trim();
  const project=active();
  if(!/^#[0-9a-f]{6}$/i.test(value)){
    event.target.setAttribute('aria-invalid','true');
    byId('tone-check').dataset.warn='true';
    byId('tone-check').textContent='색상은 #을 포함한 6자리 코드로 입력하세요. 예) #284735. 완성 전에는 이전 색상이 유지됩니다.';
    return;
  }
  project.colors[key]=value.toLowerCase();
  const code=byId('hex-'+key);
  code.removeAttribute('aria-invalid');
  if(swatch)code.value=value;
  else byId('color-'+key).value=value;
  showTone(project);
  refreshRecord(project);
});
document.addEventListener('click',event=>{
  if(event.target.id==='reset-colors'){
    const p=active();p.colors={};updatePalette(p);refreshRecord(p);
  }
  if(event.target.id==='remove-font'){
    const p=active();p.fontData='';
    if(p.typeface==='custom')p.typeface='serif';
    if(p.bodyFont==='custom')p.bodyFont='pretendard';
    refreshRecord(p);renderEditor();byId('brand-font').focus();
  }
});
document.addEventListener('change',async event=>{
  const input=event.target;
  if(input.id!=='brand-font'||!input.files.length)return;
  const p=active(),file=input.files[0];
  input.disabled=true;
  try{
    if(file.size>4*1024*1024||!file.name.toLowerCase().endsWith('.woff2'))throw Error();
    const data=await file.arrayBuffer();
    if(new DataView(data).getUint32(0)!==0x774f4632)throw Error();
    await new FontFace('StudioBrand',data).load();
    const url=await fileAsDataUrl(new Blob([data],{type:'font/woff2'}));
    if(!input.isConnected||active()!==p)return;
    p.fontData=url;p.typeface='custom';
    refreshRecord(p);renderEditor();byId('field-typeface').focus();
  }catch{
    input.value='';
    if(input.isConnected)byId('font-status').textContent='4 MB 이하의 올바른 WOFF2 파일을 선택하세요.';
  }finally{input.disabled=false;}
});

// The seven steps of the web design workflow, worked out from what the project already holds.
function flow(project){
  const b=project.brief;
  const named=project.products.filter(p=>p.name.trim());
  const audited=auditResult&&auditResult.every(row=>row.width&&!row.issues.length);
  return [
    ['브리프','대상, 핵심 행동, 모바일 첫 화면',!!(b.audience&&b.goal&&b.mobile)],
    ['동종 레퍼런스 3곳','가져올 것과 가져오지 않을 것',b.references.filter(r=>r.source&&r.take).length===3],
    ['방향 제안','추천안과 대안',!!(b.direction&&b.alternative)],
    ['확정','고객 확인 후 상태를 확정으로',b.status==='confirmed'],
    ['제작','브랜드, 메인 이미지, 상품',!!(project.brand.trim()&&project.hero&&named.length)],
    ['검수','4개 폭 자동 검사와 직접 검수',!!audited&&b.checks.every(Boolean)],
    ['기록','DESIGN.md 내보내기',project.history.some(h=>h.text.startsWith('DESIGN.md'))]
  ];
}
function renderFlow(project){
  const steps=flow(project);
  const next=steps.findIndex(step=>!step[2]);
  return '<ol class="flow" aria-label="웹 디자인 진행 단계">'+steps.map(([name,hint,done],i)=>
    '<li data-state="'+(done?'done':i===next?'now':'todo')+'"'+(i===next?' aria-current="step"':'')+'><b>'+name+'</b><small>'+(done?'완료':i===next?'지금 할 일 · ':'')+(done?'':hint)+'</small></li>').join('')+'</ol>';
}
function renderBrief(project){
  const {brief}=project;
  return renderFlow(project)+
    '<h3>1. 브리프</h3>'+Object.entries(questions).map(([key,[label,placeholder]])=>
    field(key,label,brief[key],{max:800,area:true,placeholder})).join('')+
    '<h3>2. 동종 쇼핑몰 레퍼런스</h3><p class="hint">같은 업종·비슷한 가격대 3곳(국내 2곳 이상)을 열어 보고, 화면을 베끼지 않고 원칙만 가져옵니다.</p>'+
    brief.references.map((ref,i)=>'<details'+(ref.source?'':' open')+'><summary>레퍼런스 '+(i+1)+(ref.source?' · '+esc(ref.source):'')+'</summary>'+
      field('ref-'+i+'-source','사이트 이름 또는 URL',ref.source,{max:500})+
      field('ref-'+i+'-take','가져올 것',ref.take,{max:500,placeholder:'예) 첫 화면에 가격과 담기 버튼을 함께 둔 순서'})+
      field('ref-'+i+'-omit','가져오지 않을 것',ref.omit,{max:500,placeholder:'예) 자동으로 넘어가는 배너'})+'</details>').join('')+
    '<h3>3. 방향 제안</h3>'+
    field('direction','추천안',brief.direction,{max:800,area:true,placeholder:'한 줄 콘셉트, 근거, 색·서체·반경, 390px 첫 화면 순서'})+
    field('alternative','대안',brief.alternative,{max:800,area:true,placeholder:'톤이 분명히 다른 한 가지'})+
    field('assumptions','가정',brief.assumptions,{max:800,area:true,placeholder:'확인되지 않아 임의로 정한 것'})+
    '<h3>4. 확정</h3><div class="field-row">'+selectField('status','방향 상태',brief.status,{proposed:'제안 (미확정)',confirmed:'확정'})+
    '<p class="hint status-date">'+(brief.status==='confirmed'?'확정일 '+(brief.statusDate||'미기록'):'고객이 확인하면 확정으로 바꾸세요. 확정 후에도 수정할 수 있습니다.')+'</p></div>'+
    '<button class="button" type="button" data-tab="brand">5. 제작: 브랜드 입력으로 이동</button>';
}
function palette(project){
  const t=api.tokens(project);
  return Object.entries(colorLabels).map(([key,name])=>
    '<div class="swatch"><span>'+name+'</span><input type="color" aria-label="'+name+' 색 선택" id="color-'+key+'" data-swatch="'+key+'" value="'+t[key]+'">'+
    '<input id="hex-'+key+'" aria-label="'+name+' 색상 코드" aria-describedby="tone-check" data-hex="'+key+'" maxlength="7" spellcheck="false" value="'+t[key]+'"></div>').join('');
}
function themeOptions(project){
  return Object.fromEntries(Object.entries(api.palettes).filter(([key,p])=>!p.legacy||key===project.theme).map(([key,p])=>[key,p.name]));
}
function renderDesign(project){
  const available={...fontLabels,...(project.fontData?{custom:'브랜드 웹폰트'}:{})};
  const message=toneMessage(project);
  const template=api.templates.find(t=>t.id===project.template);
  return '<p class="hint">'+esc(template.name)+' 추천값: '+esc(api.palettes[template.defaults.theme].name)+', 제목 '+esc(api.fonts[template.defaults.typeface]?.label||'')+
    ', 본문 '+esc(api.fonts[template.defaults.bodyFont].label)+'. 템플릿 변경 창에서 한 번에 적용할 수 있습니다.</p>'+
    selectField('theme','색상 팔레트',project.theme,themeOptions(project))+
    '<p class="hint">테마를 바꾸면 직접 지정한 색상이 초기화됩니다. 강조색은 한 곳(주요 버튼)에 모으세요.</p>'+
    '<div id="palette">'+palette(project)+'</div>'+
    '<div id="tone-check" role="status" data-warn="'+message.startsWith('대비가')+'">'+message+'</div><button type="button" id="reset-colors" class="button">팔레트 기본색 복원</button>'+
    '<h3>타이포그래피</h3><div class="field-row">'+selectField('typeface','제목 서체',project.typeface,{serif:typefaces.serif,sans:typefaces.sans,...available})+
    selectField('bodyFont','본문 서체',project.bodyFont,available)+'</div>'+
    '<div class="field-row">'+selectField('titleScale','제목 크기',project.titleScale,{small:'작게',normal:'기본',large:'크게'})+
    selectField('bodyScale','본문 크기',project.bodyScale,{small:'15px',normal:'16px',large:'18px'})+'</div>'+
    '<p class="hint">웹폰트는 Pretendard·SUIT(jsDelivr), 나머지는 Google Fonts에서 불러옵니다. 연결이 없으면 기기 서체로 대체됩니다.</p>'+
    '<label class="field" for="brand-font">브랜드 웹폰트 · WOFF2<input type="file" accept=".woff2" id="brand-font" aria-describedby="font-status"></label>'+
    '<p id="font-status" role="status" class="hint">'+(project.fontData?'브랜드 웹폰트 등록됨. ':'')+'웹 배포와 재배포가 허용된 4 MB 이하 파일만 등록하세요. HTML과 카페24 ZIP에 포함됩니다.</p>'+
    (project.fontData?'<button type="button" class="button" id="remove-font">웹폰트 제거</button>':'')+
    '<h3>레이아웃</h3><div class="field-row">'+
    selectField('density','상품 간격',project.density,{compact:'좁게 · 12px',regular:'기본 · 20px'})+
    selectField('rounded','모서리 3단계',project.rounded,radiusLabels)+'</div>'+
    selectField('mobileOrder','모바일 첫 화면',project.mobileOrder,orders)+
    field('cta','첫 화면 버튼 문구',project.cta,{max:24,placeholder:'템플릿 기본 문구 사용'})+
    '<p class="hint">버튼 문구는 누르면 일어나는 일을 적습니다. 예) 대표 상품 보기, 정기배송 구성하기</p>'+
    '<button type="button" class="button" data-tab="audit">6. 검수로 이동</button>';
}
const progress=p=>p.brief.checks.filter(Boolean).length+' / '+reviewItems.length+' 확인';
let auditResult=null;
let running=null;
function stopAudit(){
  running?.abort();
  running=null;
  auditResult=null;
}
function resultLines(){
  if(running)return ['검사 진행 중 · 결과 미확정'];
  if(!auditResult)return ['아직 검사하지 않았습니다.'];
  return auditResult.map(({width,issues})=>(width?width+'px':'미완료')+' · '+(issues.length?issues.join(' / '):'측정 항목 통과'));
}
function contentNeeds(project){
  const template=api.templates.find(t=>t.id===project.template);
  const keys=['hero','shipping','business',...template.fields.filter(key=>key in contentLabels)];
  const needs=keys.filter(key=>!project[key]).map(key=>contentLabels[key]);
  const named=project.products.filter(x=>x.name.trim());
  if(named.some(x=>!x.image))needs.push('상품 이미지 ('+named.filter(x=>!x.image).map(x=>x.name).slice(0,3).join(', ')+')');
  if(['editorial','lookbook','launch'].includes(project.template)&&!project.story)needs.push('브랜드 이야기');
  const kind=api.industries[project.industry]||api.industries.other;
  const keysOf=x=>api.infoFor(project.industry,x).filter(key=>key!=='reviewNo'&&key!=='csPhone');
  const missingInfo=named.filter(x=>keysOf(x).some(key=>!x[key]));
  if(missingInfo.length)needs.push('상품 정보 고시 '+missingInfo.length+'개 상품 ('+[...new Set(missingInfo.flatMap(x=>keysOf(x).filter(key=>!x[key])))].map(key=>api.infoLabels[key]).slice(0,4).join(', ')+')');
  const noReview=api.healthCheck(project).filter(x=>x.review);
  if(noReview.length)needs.push('건강기능식품 광고 심의번호 '+noReview.length+'개 상품 ('+noReview.map(x=>x.name).slice(0,3).join(', ')+')');
  return needs;
}
function findings(project){
  const warnings=[];
  const tone=toneMessage(project);
  if(tone.startsWith('대비가'))warnings.push(tone);
  const named=project.products.filter(item=>item.name.trim());
  if(!project.brand.trim())warnings.push('브랜드명을 입력하세요.');
  if(!project.headline.trim())warnings.push('헤드라인이 비어 있어 브랜드명으로 표시됩니다.');
  if(!named.length)warnings.push('상품을 등록해야 상세 화면을 검사할 수 있습니다.');
  if(named.length!==project.products.length)warnings.push('이름이 없는 상품은 HTML에서 제외됩니다.');
  if(named.some(x=>!x.price))warnings.push('판매가가 0원인 상품을 확인하세요.');
  const needs=contentNeeds(project);
  if(needs.length)warnings.push('[콘텐츠 필요] '+needs.join(', '));
  return warnings;
}
function results(project){
  const warnings=findings(project);
  return (warnings.length?'<ul class="warnings">'+warnings.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')+
    (running?'화면을 측정하고 있습니다…':resultLines().map(line=>'<p>'+esc(line)+'</p>').join(''));
}
function renderAudit(project){
  return '<h3>반응형 자동 검사</h3><p class="hint">360·390·768·1440px에서 홈, 첫 상품 상세, 주문서를 열어 가로 넘침, 44px 미만 터치 영역, 대체 텍스트 누락, 깨진 이미지, 스크립트 오류, 첫 화면 주요 버튼 위치, 본문·버튼 대비를 검사합니다.</p>'+
    '<button type="button" id="run-audit" class="button" '+(running?'disabled':'')+'>4개 화면 폭 검사</button>'+
    '<div id="results" role="status">'+results(project)+'</div>'+wordingAudit(project)+
    '<h3>직접 검수 <span id="progress">'+progress(project)+'</span></h3>'+
    '<p class="hint">스토어 내용을 바꾸면 검사 결과와 체크 표시가 초기화됩니다.</p>'+
    reviewItems.map((text,i)=>'<label class="check"><input type="checkbox" data-field="check-'+i+'" '+(project.brief.checks[i]?'checked':'')+'>'+esc(text)+'</label>').join('')+
    field('notes','발견한 문제와 수정 내용',project.brief.notes,{max:800,area:true,placeholder:'화면 폭, 재현 단계, 수정 전후 차이'})+
    field('captures','검수 캡처 위치',project.brief.captures,{max:800,placeholder:'직접 저장한 폴더나 링크'})+
    '<div class="actions"><button type="button" class="button" id="export-design">7. 기록: DESIGN.md 다운로드</button>'+
    '<button type="button" class="button" data-report>납품 리포트 PDF</button></div>'+
    '<p class="hint">납품 리포트는 화면 검사, 광고 표현, 필수 표기, 상품 정보 고시, 직접 검수 결과를 A4 문서로 엽니다. 인쇄 창에서 PDF로 저장하세요.</p>';
}

// Runs inside a disposable sandbox, never in the delivered storefront.
async function measure(key,story){
  const issues=[];
  const errors=[];
  addEventListener('error',event=>errors.push(event.message));
  const wait=ms=>new Promise(done=>setTimeout(done,ms));
  const brightness=css=>css.match(/[\d.]+/g).slice(0,3).reduce((sum,v,i)=>{
    const n=v/255;
    return sum+[.2126,.7152,.0722][i]*(n<=.04045?n/12.92:((n+.055)/1.055)**2.4);
  },0);
  const visible=el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(el).visibility!=='hidden';};
  const name=el=>(el.getAttribute('aria-label')||el.textContent||el.tagName).trim().replace(/\s+/g,' ').slice(0,18);
  function checkContrast(node,label){
    if(!node)return;
    const style=getComputedStyle(node);
    let back=style.backgroundColor,parent=node;
    while(/rgba\(.*,\s*0\)|transparent/.test(back)&&parent.parentElement){parent=parent.parentElement;back=getComputedStyle(parent).backgroundColor;}
    if(/rgba\(.*,\s*0\)|transparent/.test(back))back=getComputedStyle(document.documentElement).backgroundColor;
    const a=brightness(style.color),b=brightness(back);
    if((Math.max(a,b)+.05)/(Math.min(a,b)+.05)<4.5)issues.push(label+' 대비 4.5:1 미만');
  }
  async function settle(){
    // This frame is never on screen, so lazy images would never start loading and the wait below would hang.
    document.querySelectorAll('img[loading=lazy]').forEach(img=>{img.loading='eager';});
    await Promise.race([document.fonts.ready,wait(3000)]);
    await Promise.all(Array.from(document.images,img=>img.complete||new Promise(done=>{img.onload=img.onerror=()=>done();})));
    await wait(60);
  }
  function inspect(label,primarySelector){
    if(document.documentElement.scrollWidth>innerWidth+1)issues.push(label+' 가로 넘침');
    const broken=[...document.images].filter(img=>!img.naturalWidth).length;
    if(broken)issues.push(label+' 이미지 오류 '+broken+'개');
    const noAlt=[...document.images].filter(img=>!img.hasAttribute('alt')).length;
    if(noAlt)issues.push(label+' 대체 텍스트 없는 이미지 '+noAlt+'개');
    const small=[...document.querySelectorAll('a,button,select,input,summary')].filter(el=>visible(el)&&!el.closest('.skip')&&
      !el.matches('input[type=checkbox],input[type=radio]')&&!(el.tagName==='A'&&getComputedStyle(el).display==='inline')&&el.getBoundingClientRect().height<44);
    if(small.length)issues.push(label+' 44px 미만 터치 영역 '+small.length+'개: '+small.slice(0,3).map(name).join(', '));
    const primary=[...document.querySelectorAll(primarySelector)].find(visible);
    if(!primary){issues.push(label+' 주요 버튼 없음');return;}
    const rect=primary.getBoundingClientRect();
    if(rect.bottom>innerHeight||rect.top<0)issues.push(label+' 주요 버튼이 첫 화면 밖에 있음');
    if(rect.height<44)issues.push(label+' 주요 버튼 높이 44px 미만');
    checkContrast(primary,label+' 주요 버튼');
  }
  await settle();
  checkContrast(document.body,'본문');
  inspect('홈','[data-primary]');
  // Open the product with story blocks when there is one, so the detail layout is checked with content.
  let first=[...document.querySelectorAll('[data-product]')].find(visible);
  if(first&&story){first=document.createElement('a');first.href='#p/'+story;first.hidden=true;document.body.append(first);}
  if(first){
    first.click();
    first.hidden&&first.remove();
    await settle();
    inspect('상세','[data-buy]');
    // Choose the first value of each purchase option, as a shopper would before buying.
    for(const select of document.querySelectorAll('.buybox [data-option]')){
      if(select.options.length>1){select.selectedIndex=1;select.dispatchEvent(new Event('change',{bubbles:true}));}
    }
    const buy=[...document.querySelectorAll('[data-action=buy]')].find(visible);
    if(buy){
      buy.click();
      await wait(60);
      // With the checkout page on, buying moves to it, through the login page when logged out; go on as a guest like a shopper would.
      const guest=[...document.querySelectorAll('[data-mb=guest-checkout]')].find(visible);
      if(guest){guest.click();await wait(60);}
      const dialog=document.querySelector('dialog[open]');
      if(document.querySelector('form[data-mb-form=checkout]')){
        await settle();
        inspect('주문서','form[data-mb-form=checkout] button[type=submit]');
      }
      else if(!dialog)issues.push('주문서가 열리지 않음');
      else{
        const r=dialog.getBoundingClientRect();
        if(r.right>innerWidth+1||r.left<-1||dialog.scrollWidth>dialog.clientWidth+1)issues.push('주문서 창이 화면 폭을 넘음');
        dialog.close();
      }
    }
  }else issues.push('상세 미검사');
  if(errors.length)issues.push('스크립트 오류: '+errors[0]);
  parent.postMessage({key,issues},'*');
}
function auditFrame(html,width,signal,story=''){
  return new Promise((resolve,reject)=>{
    const child=document.createElement('iframe');
    const key=uid();
    child.sandbox='allow-scripts';
    child.className='measure';
    child.inert=true;
    child.width=width;
    child.height=heights[width];
    const timer=setTimeout(fail,15000);
    function cleanup(){
      clearTimeout(timer);child.remove();
      window.removeEventListener('message',receive);
      signal.removeEventListener('abort',fail);
    }
    function fail(){cleanup();reject(new Error('화면을 읽지 못했습니다. 다시 검사하세요.'));}
    function receive(event){
      if(event.source!==child.contentWindow||event.data?.key!==key)return;
      cleanup();resolve({width,issues:Array.isArray(event.data.issues)?event.data.issues.map(String).slice(0,20):[]});
    }
    window.addEventListener('message',receive);
    signal.addEventListener('abort',fail,{once:true});
    child.srcdoc=html.replace('</body>',()=>'<script>('+measure.toString()+')('+JSON.stringify(key)+','+JSON.stringify(story)+')</script></body>');
    document.body.append(child);
  });
}
async function runAudit(project){
  if(running)return;
  running=new AbortController();
  const {signal}=running;
  if(byId('run-audit'))byId('run-audit').disabled=true;
  if(byId('results'))byId('results').innerHTML=results(project);
  const rows=[];
  try{
    const html=api.build(project);
    const story=project.products.find(p=>p.name.trim()&&(p.sections||[]).some(s=>window.StudioSections?.hasContent(StudioSections.normalize(s))))?.id||'';
    for(const width of Object.keys(heights)){
      if(signal.aborted)return;
      rows.push(await auditFrame(html,width,signal,story));
    }
  }catch(error){rows.push({issues:[error.message]});}
  if(signal.aborted)return;
  running=null;
  auditResult=rows;
  const failed=rows.filter(row=>!row.width||row.issues.length).length;
  log(project,'자동 검사 '+(failed?failed+'개 폭에서 문제 발견':'4개 폭 통과'));
  save(project);
  if(tab==='audit'&&byId('run-audit')){
    byId('run-audit').disabled=false;
    byId('results').innerHTML=results(project);
  }
}
function designRecord(input){
  const p=api.normalize(input),b=p.brief,t=api.tokens(p);
  const template=api.templates.find(item=>item.id===p.template);
  const status=b.status==='confirmed'?'확정 ('+(b.statusDate||'날짜 미기록')+')':'제안 (미확정)';
  const font=key=>key==='sans'?'본문과 동일':key==='serif'?'기본 명조':api.fonts[key]?.label||key;
  const needs=contentNeeds(p);
  const roleRows=[['page','bg','배경'],['surface','surface','면'],['wash','surface-muted','보조 배경'],['ink','text','본문'],['muted','muted','보조 글자'],['line','border','테두리'],
    ['accent','primary','강조 · 주요 버튼'],['accentHover','primary-hover','강조 눌림·올림'],['onAccent','on-primary','버튼 글자'],['focus','focus','초점 외곽선'],['danger','danger','할인·오류'],['success','success','완료']];
  return ['# '+title(p)+' · DESIGN.md','',
    '- 방향 상태: '+status,'- 기록일: '+today(),'- 업종: '+(api.industries[p.industry]?.label||'기타'),'- 홈 템플릿: '+template.name+' ('+template.use+')','- 상세 템플릿: '+(api.detailTemplates.find(item=>item.id===p.detailTemplate)?.name||'기본 A'),'',
    '## 1. 브리프',...Object.entries(questions).map(([key,[name]])=>'- '+name+': '+(b[key]||'미정')),
    '', '## 2. 동종 쇼핑몰 레퍼런스','| 사이트 | 가져올 것 | 가져오지 않을 것 |','| --- | --- | --- |',
    ...b.references.map(r=>'| '+[r.source||'미정',r.take||'미정',r.omit||'미정'].map(x=>x.replace(/\|/g,'/').replace(/\n/g,' ')).join(' | ')+' |'),
    '', '## 3. 방향','[추천안] '+(b.direction||'미정'),'[대안] '+(b.alternative||'미정'),'[가정] '+(b.assumptions||'없음'),
    '', '## 4. 토큰 ('+status+')','### 색','| 역할 | CSS 변수 | 값 | 용도 |','| --- | --- | --- | --- |',
    ...roleRows.map(([key,role,use])=>'| '+role+' | --'+key+' | '+t[key]+' | '+use+' |'),
    '','대비: '+toneMessage(p),
    '','### 글자','- 제목: '+font(p.typeface)+' (굵기 '+t.headingWeight+')','- 본문: '+font(p.bodyFont)+', '+t.bodySize+' / 행간 1.65','- 제목 배율: '+t.titleScale+' · 크기 단계 h1 clamp(2rem, 5vw, 4rem), h2 clamp(1.375rem, 2.4vw, 2rem), h3 1.0625rem',
    '','### 반경과 간격','- 반경 sm / md / lg / 버튼: '+[t.rSm,t.rMd,t.rLg,t.rBtn].join(' / '),'- 간격: 4/8 기준, 상품 간격 '+t.space,
    '','```css',':root {',...Object.entries(t).map(([key,value])=>'  --'+key+': '+value+';'),'}','```',
    '', '## 5. 콘텐츠 필요',...(needs.length?needs.map(x=>'- [콘텐츠 필요: '+x+']'):['- 없음']),
    '', '## 6. 검수','### 자동 검사 (홈, 상품 상세 (상세 섹션이 있는 상품 우선), 주문서)',...findings(p).map(x=>'- '+x),...resultLines().map(x=>'- '+x),
    '','### 직접 검수',...reviewItems.map((item,i)=>'- ['+(b.checks[i]?'x':' ')+'] '+item),
    '',b.notes||'검수 메모 없음','캡처 위치: '+(b.captures||'미기록'),
    '', '## 7. 변경 기록','| 날짜 | 변경 |','| --- | --- |',...(p.history.length?p.history.map(h=>'| '+h.date+' | '+h.text.replace(/\|/g,'/')+' |'):['| '+today()+' | 기록 시작 |']),
    '', '## 8. 다음 작업 (Claude Code에 그대로 전달)',
    '1. 이 DESIGN.md와 내보낸 HTML을 읽고, 현재 기능을 유지한 채 개선 계획(목표, 구조, 단계)을 먼저 보여주고 확인받는다.',
    '2. web-design-workflow 순서를 따른다. 방향 상태가 제안이면 3번 추천안·대안을 다시 제시하고 확정받는다.',
    '3. 390px 첫 화면부터 핵심 행동, 폼, 하단 순으로 수정한다. 값은 4번 토큰에서만 바꾸고 하드코딩하지 않는다.',
    '4. visual-qa(Playwright)로 360·390·768·1440px 첫 화면과 전체를 전후 캡처하고 직접 본다. 가로 넘침, 44px 터치 영역, 대체 텍스트, 콘솔 오류를 확인한다.',
    '5. web-design-guidelines로 접근성, 폼, 키보드, 모션 감소를 리뷰하고 미검증 사항을 남긴다.',
    '6. 임의의 후기·실적·수치·로고를 만들지 않는다. 비어 있는 내용은 [콘텐츠 필요: …]로 남긴다.',
    '7. 바뀐 값과 이유를 7번 변경 기록에 추가한다.',''].join('\n');
}
