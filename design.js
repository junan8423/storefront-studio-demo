'use strict';

const heights={360:800,390:844,768:1024,1440:960};
const tips={
  brief:'방문 목적과 참고할 요소를 정하세요. 기획 내용은 내부용입니다.',
  brand:'이름과 첫 화면에 보여줄 내용을 입력하세요.',
  catalog:'상품 정보와 실제 판매 조건을 입력하세요.',
  design:'선택한 기준은 미리보기와 납품 HTML에 함께 적용됩니다.',
  audit:'자동 검사 후 미리보기에서 구매 과정을 직접 확인하세요.',
  handoff:'고객 정보와 견적은 프로젝트 JSON에만 저장됩니다.'
};
const questions={
  audience:['대상 고객과 방문 상황','누가, 어떤 경로로 방문하나요?'],
  goal:['핵심 행동과 성공 기준','어떤 행동을 완료하면 성공인가요?'],
  personality:['브랜드 성격','고객이 느끼길 원하는 인상과 말투'],
  evidence:['실제 콘텐츠와 근거','확정된 상품·가격, 사진 출처, 배송 조건 등'],
  mobile:['모바일 첫 화면의 정보 순서','가장 먼저 보여줄 정보와 버튼'],
  avoid:['피해야 할 스타일','제외할 색상, 장식, 문구 등']
};
const reviewItems=[
  '첫 화면에서 대상과 혜택, 행동이 분명하다.',
  '네 가지 폭에서 제목, 사진, 가격과 버튼이 잘리지 않는다.',
  '상품명과 가격이 길거나 이미지가 없어도 읽을 수 있다.',
  '품절, 검색 결과 없음, 로딩과 오류에서 다음 행동이 보인다.',
  '키보드로 메뉴와 팝업을 닫으면 포커스가 돌아온다.',
  '대체 텍스트, 입력 라벨, 오류 안내와 모션 감소를 확인했다.',
  '옵션 금액, 장바구니, 모의 주문과 하단 여백을 확인했다.',
  '가격과 혜택, 배송·교환 조건을 원본 자료와 대조했다.'
];
const fontLabels={pretendard:'Pretendard',suit:'SUIT',noto:'Noto Sans KR',book:'Noto Serif KR',inter:'Inter',editorial:'Playfair Display + 명조',system:'시스템 고딕'};
const typefaces={serif:'기본 명조',sans:'본문과 동일',...fontLabels,custom:'브랜드 웹폰트'};
const colorLabels={page:'배경',wash:'보조 배경',ink:'본문',accent:'강조'};
function toneMessage(project){
  const t=api.tokens(project);
  const pairs=[['본문과 배경',t.ink,t.page],['본문과 보조 배경',t.ink,t.wash],['강조색과 배경',t.accent,t.page],['강조색과 보조 배경',t.accent,t.wash]];
  const low=pairs.filter(([,a,b])=>api.contrast(a,b)<4.5);
  if(low.length)return '대비가 낮습니다. '+low.map(([name,a,b])=>name+' '+api.contrast(a,b).toFixed(1)+'배').join(' · ')+' (권장 4.5배 이상)';
  return '본문 대비 '+api.contrast(t.ink,t.page).toFixed(1)+'배 · 버튼 대비 '+api.contrast(t.accent,t.onAccent).toFixed(1)+'배';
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
const orders={image:'이미지 먼저',copy:'문구와 버튼 먼저'};
function renderBrief({brief}){
  return Object.entries(questions).map(([key,[label,placeholder]])=>
    field(key,label,brief[key],{max:500,area:true,placeholder})).join('')+
    '<h3>레퍼런스</h3><p class="hint">2~3개를 골라 참고할 부분과 제외할 부분을 나누세요.</p>'+
    brief.references.map((ref,i)=>'<details><summary>참고 화면 '+(i+1)+'</summary>'+
      field('ref-'+i+'-source','사이트 이름 또는 URL',ref.source,{max:500})+
      field('ref-'+i+'-take','참고할 요소',ref.take,{max:500,placeholder:'예) 옵션과 금액을 배치한 순서'})+
      field('ref-'+i+'-omit','제외할 요소',ref.omit,{max:500})+'</details>').join('')+
    '<button class="button" type="button" data-tab="brand">브랜드 입력으로 이동 →</button>';
}
function palette(project){
  const t=api.tokens(project);
  return Object.entries(colorLabels).map(([key,name])=>
    '<div class="swatch"><span>'+name+'</span><input type="color" aria-label="'+name+' 색 선택" id="color-'+key+'" data-swatch="'+key+'" value="'+t[key]+'">'+
    '<input id="hex-'+key+'" aria-label="'+name+' 색상 코드" aria-describedby="tone-check" data-hex="'+key+'" maxlength="7" spellcheck="false" value="'+t[key]+'"></div>').join('');
}
function renderDesign(project){
  const available={...fontLabels,...(project.fontData?{custom:'브랜드 웹폰트'}:{})};
  const message=toneMessage(project);
  return selectField('theme','색상 테마',project.theme,brands)+
    '<p class="hint">색상 칸을 누르거나 코드를 입력하세요. 테마를 바꾸면 직접 지정한 색상이 초기화됩니다.</p>'+
    '<div id="palette">'+palette(project)+'</div>'+
    '<div id="tone-check" role="status" data-warn="'+message.startsWith('대비가')+'">'+message+'</div><button type="button" id="reset-colors" class="button">테마 기본색 복원</button>'+
    '<h3>타이포그래피</h3><div class="field-row">'+selectField('typeface','제목 서체',project.typeface,{serif:'기본 명조',sans:'본문과 동일',...available})+
    selectField('bodyFont','본문 서체',project.bodyFont,available)+'</div>'+
    '<div class="field-row">'+selectField('titleScale','제목 크기',project.titleScale,{small:'작게',normal:'기본',large:'크게'})+
    selectField('bodyScale','본문 크기',project.bodyScale,{small:'15px',normal:'16px',large:'18px'})+'</div>'+
    '<label class="field" for="brand-font">브랜드 웹폰트 · WOFF2<input type="file" accept=".woff2" id="brand-font" aria-describedby="font-status"></label>'+
    '<p id="font-status" role="status" class="hint">'+(project.fontData?'브랜드 웹폰트 등록됨. ':'')+'기본 서체는 기기에 없으면 대체됩니다. 웹 배포와 재배포가 허용된 4 MB 이하 파일만 등록하세요. HTML과 카페24 패키지에 포함됩니다.</p>'+
    (project.fontData?'<button type="button" class="button" id="remove-font">웹폰트 제거</button>':'')+
    '<h3>레이아웃</h3><div class="field-row">'+
    selectField('density','상품 간격',project.density,{compact:'좁게 · 12px',regular:'기본 · 20px'})+'</div>'+
    selectField('rounded','모서리',project.rounded,{square:'직각 · 0px',soft:'둥글게 · 12px'})+
    selectField('mobileOrder','모바일 첫 화면',project.mobileOrder,orders)+
    field('cta','상품 목록으로 이동하는 버튼',project.cta,{max:24,placeholder:'상품 보기'})+
    '<p class="hint">모바일에서 버튼이 아래로 밀리면 문구를 줄이거나 표시 순서를 바꿔 보세요.</p>'+
    '<button type="button" class="button" data-tab="audit">화면 검수로 이동 →</button>';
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
function findings(project){
  const warnings=[];
  const tone=toneMessage(project);
  if(tone.startsWith('대비가'))warnings.push(tone);
  const named=project.products.filter(item=>item.name.trim());
  if(!project.brand.trim())warnings.push('브랜드명을 입력하세요.');
  if(!project.headline.trim())warnings.push('헤드라인이 비어 있어 브랜드명으로 표시됩니다.');
  if(!project.hero)warnings.push('메인 이미지가 없습니다.');
  if(!named.length)warnings.push('상품을 등록해야 상세 화면을 검사할 수 있습니다.');
  if(named.length!==project.products.length)warnings.push('이름이 없는 상품은 HTML에서 제외됩니다.');
  if(named.some(x=>!x.image))warnings.push('이미지가 없는 상품이 있습니다.');
  if(named.some(x=>!x.price))warnings.push('판매가가 0원인 상품을 확인하세요.');
  if(!project.shipping.trim())warnings.push('배송·교환 안내를 확인하세요.');
  return warnings;
}
function results(project){
  const warnings=findings(project);
  return (warnings.length?'<ul class="warnings">'+warnings.map(x=>'<li>'+x+'</li>').join('')+'</ul>':'')+
    (running?'화면을 측정하고 있습니다…':resultLines().map(line=>'<p>'+esc(line)+'</p>').join(''));
}
function renderAudit(project){
  return '<h3>반응형 자동 검사</h3><p class="hint">홈과 첫 상품 상세의 가로 넘침, 첫 화면 버튼 위치와 높이, 이미지 로드, 주요 색상 대비를 검사합니다.</p>'+
    '<button type="button" id="run-audit" class="button" '+(running?'disabled':'')+'>4개 화면 폭 검사</button>'+
    '<div id="results" role="status">'+results(project)+'</div>'+
    '<h3>직접 검수 <span id="progress">'+progress(project)+'</span></h3>'+
    '<p class="hint">스토어 내용을 바꾸면 검사 결과와 체크 표시가 초기화됩니다.</p>'+
    reviewItems.map((text,i)=>'<label class="check"><input type="checkbox" data-field="check-'+i+'" '+(project.brief.checks[i]?'checked':'')+'>'+text+'</label>').join('')+
    field('notes','발견한 문제와 수정 내용',project.brief.notes,{max:500,area:true,placeholder:'화면 폭, 재현 단계, 수정 전후 차이'})+
    field('captures','검수 캡처 위치',project.brief.captures,{max:500,placeholder:'직접 저장한 폴더나 링크'})+
    '<button type="button" class="button" id="export-design">디자인 기록 다운로드 (.md)</button>';
}

// Runs inside a disposable sandbox, never in the delivered storefront.
async function measure(key){
  const issues=[];
  const brightness=css=>css.match(/\d+/g).slice(0,3).reduce((sum,v,i)=>{
    const n=v/255;
    return sum+[.2126,.7152,.0722][i]*(n<=.04045?n/12.92:((n+.055)/1.055)**2.4);
  },0);
  function checkContrast(node,label){
    const style=getComputedStyle(node);
    const a=brightness(style.color),b=brightness(style.backgroundColor);
    if((Math.max(a,b)+.05)/(Math.min(a,b)+.05)<4.5)issues.push(label+' 대비 4.5 미만');
  }
  async function inspect(label,selector){
    await document.fonts.ready;
    await Promise.all(Array.from(document.images,img=>img.complete||new Promise(done=>{
      img.onload=img.onerror=()=>done();
    })));
    if([...document.images].some(img=>!img.naturalWidth))issues.push(label+' 이미지 오류');
    if(document.documentElement.scrollWidth>innerWidth)issues.push(label+' 가로 넘침');
    const rect=document.querySelector(selector).getBoundingClientRect();
    if(rect.bottom>innerHeight||rect.top<0)issues.push(label+' 버튼이 첫 화면 밖에 있음');
    if(rect.height<44)issues.push(label+' 버튼 높이 44px 미만');
  }
  checkContrast(document.documentElement,'본문');
  checkContrast(document.querySelector('.shop-hero .action'),'버튼');
  await inspect('홈','.shop-hero .action');
  const first=document.querySelector('.card a');
  if(first){
    first.click();
    await inspect('상세',innerWidth<=680?'.fixed-buy .action:last-child':'.pdp .action:last-child');
  }else issues.push('상세 미검사');
  parent.postMessage({key,issues},'*');
}
function auditFrame(html,width,signal){
  return new Promise((resolve,reject)=>{
    const child=document.createElement('iframe');
    const key=uid();
    child.sandbox='allow-scripts';
    child.className='measure';
    child.inert=true;
    child.width=width;
    child.height=heights[width];
    const timer=setTimeout(fail,10000);
    function cleanup(){
      clearTimeout(timer);child.remove();
      window.removeEventListener('message',receive);
      signal.removeEventListener('abort',fail);
    }
    function fail(){cleanup();reject(new Error('화면을 읽지 못했습니다. 다시 검사하세요.'));}
    function receive(event){
      if(event.source!==child.contentWindow||event.data?.key!==key)return;
      cleanup();resolve({width,issues:event.data.issues});
    }
    window.addEventListener('message',receive);
    signal.addEventListener('abort',fail,{once:true});
    child.srcdoc=html.replace('</body>',()=>'<script>('+measure.toString()+')("'+key+'")</script></body>');
    document.body.append(child);
  });
}
async function runAudit(project){
  if(running)return;
  running=new AbortController();
  const {signal}=running;
  byId('run-audit').disabled=true;
  byId('results').innerHTML=results(project);
  const rows=[];
  try{
    const html=api.build(project);
    for(const width of Object.keys(heights)){
      if(signal.aborted)return;
      rows.push(await auditFrame(html,width,signal));
    }
  }catch(error){rows.push({issues:[error.message]});}
  if(signal.aborted)return;
  running=null;
  auditResult=rows;
  if(tab==='audit'){
    byId('run-audit').disabled=false;
    byId('results').innerHTML=results(project);
  }
}
function designRecord(input){
  const p=api.normalize(input),b=p.brief,t=api.tokens(p);
  return ['# '+title(p)+' · 디자인 기록','', '## 기획',
    ...Object.entries(questions).map(([key,[name]])=>'- '+name+' — '+(b[key]||'미정')),
    '', '## 레퍼런스',...b.references.filter(r=>r.source||r.take||r.omit).map(r=>
      '- '+(r.source||'출처 미정')+' / 참고 '+(r.take||'미정')+' / 제외 '+(r.omit||'미정')),
    '', '## 구현 기준','홈 템플릿 — '+api.templates.find(item=>item.id===p.template).name,
    brands[p.theme]+' · '+typefaces[p.typeface]+' · '+orders[p.mobileOrder],
    '홈 버튼 “'+(p.cta||'상품 보기')+'” → 상품 목록. 상세는 상품명, 가격, 혜택, 옵션, 구매 순으로 표시.',
    '제목 배율 '+t.titleScale+', 본문 '+t.bodySize+' / 1.65. 상품 간격은 space, 버튼·입력·이미지 모서리는 radius 사용.',
    '```css',':root {',...Object.entries(t).map(([key,value])=>'  --'+key+': '+value+';'),'}','```',
    '', '## 자동 검사 · 홈과 첫 상품 상세',...findings(p),...resultLines(),
    '', '## 직접 검수',...reviewItems.map((item,i)=>'- ['+(b.checks[i]?'x':' ')+'] '+item),
    '',b.notes||'검수 메모 없음','캡처 위치 — '+(b.captures||'미기록'),
    '', '## 다음 개선 작업',
    '현행 기능을 유지하고 실제 자료와 위 레퍼런스를 기준으로 개선 계획을 먼저 작성한다. 기존 컴포넌트와 토큰을 사용한다.',
    '390px 첫 화면부터 핵심 행동, 폼, 하단 순으로 수정한다. 임의의 실적·후기, 반복 카드와 불필요한 장식을 추가하지 않는다.',
    'Playwright로 360·390·768·1440px 첫 화면과 전체를 전후 캡처한다. Vercel Web Interface Guidelines에 따라 접근성, 폼, 키보드와 성능을 점검하고 미검증 사항을 기록한다.',''].join('\n');
}
