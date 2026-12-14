'use strict';

const api=window.StorefrontStudio;
const byId=id=>document.getElementById(id);
const stages={draft:'제작 중',review:'검수 중',delivered:'납품 완료'};
const kindOf=project=>api.industries[project.industry]||api.industries.other;
const industryLabels=Object.fromEntries(Object.entries(api.industries).map(([key,kind])=>[key,kind.label]));
const templateName=id=>api.templates.find(t=>t.id===id)?.name||id;
// Samples other than YUNLU live in samples/<industry>.js and load only when needed.
const sampleRequests={};
function blankSample(){
  return {brand:'내 스토어',industry:'other',products:['A','B','C','D'].map((letter,i)=>({id:'sample-'+letter.toLowerCase(),name:'상품 '+letter,category:'분류 '+(i%2+1),price:(i+1)*10000}))};
}
function loadSample(industry){
  if(!Object.hasOwn(api.industries,industry))return Promise.reject(new Error('unknown industry'));
  if(industry==='beauty')return Promise.resolve(window.YunluStudioSample);
  if(industry==='other')return Promise.resolve(blankSample());
  if(window.StudioSamples?.[industry])return Promise.resolve(window.StudioSamples[industry]);
  sampleRequests[industry]??=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='samples/'+industry+'.js?v=20261214e';
    script.onload=()=>window.StudioSamples?.[industry]?resolve(window.StudioSamples[industry]):reject(new Error('sample missing'));
    script.onerror=()=>{delete sampleRequests[industry];script.remove();reject(new Error('sample failed'));};
    document.head.append(script);
  });
  return sampleRequests[industry];
}
const won=value=>Number(value||0).toLocaleString('ko-KR')+'원';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>crypto.randomUUID();
const active=()=>projects.find(project=>project.id===current);
const title=project=>project.project||project.brand||'새 프로젝트';
const frame=byId('preview-frame');
const editor=byId('editor-body');
let projects=[];
let current='';
let productId='';
let tab='brand';
let previewWidth=innerWidth>=1100?1440:innerWidth>=768?768:390;
try{const saved=Number(localStorage.getItem('storefront-demo-width'));if(heights[saved])previewWidth=saved;}catch{}
let db;
let previewTimer;
let savingError=false;

// A message about an action stays a few seconds before the routine "saved" note may replace it.
let quietUntil=0;
function report(message,tone='normal'){
  const feedback=byId('feedback');
  if(message!=='이 브라우저에 저장됨')quietUntil=Date.now()+5000;
  else if(Date.now()<quietUntil&&feedback.dataset.tone!=='error')return;
  feedback.dataset.tone=tone;
  feedback.textContent=message;
}
function openDatabase(){
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open('storefront-studio-demo-v1',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('projects',{keyPath:'id'});
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
}
function loadProjects(){
  return new Promise((resolve,reject)=>{
    const request=db.transaction('projects').objectStore('projects').getAll();
    request.onsuccess=()=>resolve(request.result.map(api.normalize));
    request.onerror=()=>reject(request.error);
  });
}
function save(project){
  project.updated=new Date().toISOString();
  if(!db){
    report('이 브라우저에서 저장할 수 없습니다. 프로젝트 JSON으로 백업하세요.','error');
    return;
  }
  try{
    const transaction=db.transaction('projects','readwrite');
    transaction.oncomplete=()=>{
      savingError=false;
      if(current===project.id) report('이 브라우저에 저장됨');
    };
    transaction.onabort=()=>{
      savingError=true;
      report('저장에 실패했습니다. 프로젝트 JSON으로 백업하세요.','error');
    };
    transaction.objectStore('projects').put(api.normalize(project));
  }catch{
    savingError=true;
    report('저장에 실패했습니다. 프로젝트 JSON으로 백업하세요.','error');
  }
}
function field(name,label,value,{type='text',max=80,placeholder='',area=false,help=''}={}){
  const id='field-'+name;
  const limits=type==='number'?'min="0" max="'+max+'" step="1"':type==='date'?'':'maxlength="'+max+'"';
  return '<label class="field" for="'+id+'">'+label+(area?
    '<textarea id="'+id+'" data-field="'+name+'" maxlength="'+max+'" placeholder="'+esc(placeholder)+'">'+esc(value)+'</textarea>':
    '<input id="'+id+'" data-field="'+name+'" type="'+type+'" '+limits+' value="'+esc(value)+'" placeholder="'+esc(placeholder)+'"'+
    (type==='url'?' inputmode="url" spellcheck="false"':type==='tel'?' inputmode="tel"':'')+'>')+(help?'<small>'+esc(help)+'</small>':'')+'</label>';
}
function selectField(name,label,value,values){
  return '<label class="field" for="field-'+name+'">'+label+'<select id="field-'+name+'" data-field="'+name+'">'+
    Object.entries(values).map(([key,text])=>'<option value="'+esc(key)+'"'+(key===value?' selected':'')+'>'+esc(text)+'</option>').join('')+'</select></label>';
}
function assetField(name,label,value,note='JPG, PNG, WebP · 최대 2 MB'){
  return '<div class="asset-row"><label class="field" for="image-'+name+'">'+label+
    (value?'<img class="asset-thumb" src="'+value+'" alt="현재 등록 이미지">':'')+
    '<input id="image-'+name+'" type="file" data-asset="'+name+'" accept="image/png,image/jpeg,image/webp"><small>'+note+'</small></label>'+
    (value?'<button type="button" class="button" data-remove-image="'+name+'">이미지 지우기</button>':'')+'</div>';
}
function renderSidebar(){
  byId('project-count').textContent=projects.length+'개';
  byId('projects').innerHTML=projects.map(project=>
    '<button type="button" class="project-button" aria-current="'+String(project.id===current)+'" data-project="'+project.id+'">'+
    '<span class="initial">'+esc((project.brand||title(project)).slice(0,1))+'</span>'+
    '<span><strong>'+esc(title(project))+'</strong><small>'+stages[project.stage]+'</small></span></button>').join('');
}
function renderHeader(){
  const project=active();
  byId('template-name').textContent=api.templates.find(item=>item.id===project.template).name;
  byId('detail-name').textContent=api.detailTemplates.find(item=>item.id===project.detailTemplate).name;
  byId('project-title').textContent=title(project);
  const itemCount=project.products.filter(product=>product.name?.trim()).length;
  byId('project-meta').textContent=[project.client,stages[project.stage],'상품 '+itemCount+'개',project.estimate?'견적 '+won(project.estimate):''].filter(Boolean).join(' · ');
  byId('preview-label').textContent=(project.brand||'내 스토어')+' · 쇼핑몰 미리보기';
}
function fitPreview(){
  const stage=frame.parentElement;
  const available=stage.clientWidth-16;
  if(available<1)return;
  const width=previewWidth;
  const height=heights[width];
  const full=document.fullscreenElement===byId('view');
  const room=innerHeight-stage.getBoundingClientRect().top-16;
  const scale=Math.min(1,available/width,full?Math.max(.1,room/height):1);
  document.querySelectorAll('[data-width]').forEach(item=>item.setAttribute('aria-pressed',String(+item.dataset.width===width)));
  frame.style.width=width+'px';
  frame.style.height=height+'px';
  frame.style.transform='scale('+scale+')';
  stage.style.height=Math.round(height*scale+16)+'px';
  byId('dimensions').textContent=width+' × '+height+' px · '+Math.round(scale*100)+'%';
  stage.style.setProperty('--frame-padding',Math.max(8,(stage.clientWidth-width*scale)/2)+'px');
}
new ResizeObserver(fitPreview).observe(frame.parentElement);
document.addEventListener('fullscreenchange',()=>{
  byId('expand-preview').textContent=document.fullscreenElement?'전체 화면 종료':'전체 화면';
  fitPreview();
});
byId('expand-preview').addEventListener('click',async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await byId('view').requestFullscreen();
  }catch{report('전체 화면을 열 수 없습니다. 브라우저의 전체 화면 설정을 확인하세요.','error');}
});
window.addEventListener('resize',fitPreview);
function renderPreview(){
  clearTimeout(previewTimer);
  const project=active(),product=tab==='catalog'&&project.products.find(p=>p.id===productId&&p.name.trim());
  frame.srcdoc=api.build(project,product?{route:'#p/'+product.id}:{});
}
// Story blocks: up to eight per product, shown by the detail template.
function renderBlocks(project,product){
  const blocks=product.blocks||(product.blocks=[]);
  const t=api.detailTemplates.find(item=>item.id===project.detailTemplate);
  return '<details open id="blocks"><summary>스토리 블록 · '+blocks.length+' / 8</summary>'+
    '<p class="hint">'+esc(t.name)+' 상세 템플릿에 나오는 사진, 소제목, 본문입니다. 권장 순서: '+esc(t.guide.join(' → '))+'. 후기나 순위처럼 근거가 필요한 내용은 확인된 것만 적으세요.</p>'+
    '<div class="ai-entry"><button type="button" class="button" id="ai-open">AI 문구 초안</button><small>상품 정보로 요청문을 만들어 Claude 대화창에서 초안을 받고, 답을 붙여 넣어 블록에 넣습니다.</small></div>'+
    blocks.map((b,i)=>'<fieldset class="block-item"><legend>블록 '+(i+1)+'</legend>'+
      field('block-'+i+'-title','소제목',b.title,{max:80,placeholder:t.guide[i]||''})+
      field('block-'+i+'-text','본문',b.text,{area:true,max:1200})+
      assetField('block-'+i,'사진',b.image,'JPG, PNG, WebP · 최대 12 MB · 긴 변 1600px로 줄여 저장')+
      '<div class="block-tools"><button type="button" class="button" data-block-move="'+i+'" data-dir="-1"'+(i?'':' disabled')+' aria-label="블록 '+(i+1)+' 위로">↑ 위로</button>'+
      '<button type="button" class="button" data-block-move="'+i+'" data-dir="1"'+(i<blocks.length-1?'':' disabled')+' aria-label="블록 '+(i+1)+' 아래로">↓ 아래로</button>'+
      '<button type="button" class="button danger" data-block-remove="'+i+'" aria-label="블록 '+(i+1)+' 삭제">삭제</button></div></fieldset>').join('')+
    '<button type="button" class="button" id="add-block"'+(blocks.length>=8?' disabled':'')+'>＋ 블록 추가'+(blocks.length<8&&t.guide[blocks.length]?' · '+esc(t.guide[blocks.length]):'')+'</button></details>';
}
function resizedImage(file){
  return createImageBitmap(file).then(bitmap=>{
    const scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height));
    const canvas=document.createElement('canvas');
    canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
    canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
    bitmap.close();
    return canvas.toDataURL('image/jpeg',.84);
  });
}
// Fields that only some templates use. They appear when that template is chosen.
const templateFields={
  leadProduct:project=>selectField('leadProduct','첫 화면에 둘 상품',project.leadProduct||project.products.find(p=>!p.soldOut)?.id||'',
    Object.fromEntries(project.products.filter(p=>p.name.trim()).map(p=>[p.id,p.name]))),
  eventStart:project=>'<div class="field-row">'+field('eventStart','행사 시작일',project.eventStart,{type:'date'})+field('eventEnd','행사 종료일',project.eventEnd,{type:'date'})+'</div>',
  eventEnd:()=>'',
  coupon:project=>field('coupon','쿠폰 문구',project.coupon,{max:60,placeholder:'예) 첫 구매 10% 할인 쿠폰',help:'확정된 혜택만 적으세요. 비워 두면 쿠폰 영역이 숨겨집니다.'}),
  cycles:project=>field('cycles','배송 주기 (쉼표로 구분, 최대 4개)',project.cycles,{max:60,placeholder:'2주, 4주, 8주'}),
  subscribeDiscount:project=>field('subscribeDiscount','정기배송 할인율 (%)',project.subscribeDiscount,{type:'number',max:90,help:'0이면 할인 없이 금액만 계산합니다.'}),
  subscribeNote:project=>field('subscribeNote','정기배송 변경·건너뛰기·해지 조건',project.subscribeNote,{area:true,max:600}),
  giftNote:project=>field('giftNote','선물 포장과 메시지 카드 안내',project.giftNote,{area:true,max:600,placeholder:'포장 방법, 비용, 카드 작성 방법'}),
  address:project=>field('address','매장 주소',project.address,{max:160}),
  hours:project=>field('hours','영업시간',project.hours,{area:true,max:400,placeholder:'화–일 11:00–19:00\n월요일 휴무'}),
  phone:project=>field('phone','전화번호',project.phone,{type:'tel',max:20}),
  mapUrl:project=>field('mapUrl','지도 링크',project.mapUrl,{type:'url',max:500,placeholder:'https://',help:'https로 시작하는 지도 서비스 주소만 쓸 수 있습니다.'})
};
function renderTemplateFields(project){
  const template=api.templates.find(t=>t.id===project.template);
  if(!template.fields.length)return '';
  return '<fieldset class="template-fields"><legend>'+esc(template.name)+' 전용 항목</legend>'+template.fields.map(key=>templateFields[key](project)).join('')+'</fieldset>';
}
function renderBrand(project){
  const kind=kindOf(project);
  return wordingBox(project,'brand')+'<div class="field-row">'+selectField('industry','업종',project.industry,industryLabels)+
    '<p class="hint industry-hint">상품 입력 칸, 상품 정보 고시, 구매 옵션이 업종에 맞게 바뀝니다. 추천 템플릿: '+kind.templates.map(templateName).join(', ')+'</p></div>'+
    '<div class="field-row">'+field('brand','브랜드명',project.brand,{max:60})+
    selectField('theme','색상 팔레트',project.theme,themeOptions(project))+'</div>'+
    field('headline','메인 헤드라인',project.headline,{area:true,max:160})+
    field('introduction','메인 소개',project.introduction,{area:true,max:1200})+
    assetField('hero','메인 이미지',project.hero)+
    '<details><summary>브랜드 이야기와 이벤트</summary>'+
    field('story','브랜드 이야기',project.story,{area:true,max:2200})+
    assetField('storyImage','브랜드 이야기 이미지',project.storyImage)+
    field('promotion','이벤트 팝업 문구',project.promotion,{area:true,max:400,placeholder:'비워두면 팝업이 열리지 않습니다.'})+'</details>'+
    renderTemplateFields(project);
}
function renderCatalog(project){
  const product=project.products.find(item=>item.id===productId);
  const kind=kindOf(project);
  const controls='<div class="product-line">'+(product?selectField('selectProduct','편집할 상품',product.id,
    Object.fromEntries(project.products.map((item,index)=>[item.id,item.name||'새 상품 '+(index+1)]))):'')+
    '<button type="button" class="button" id="new-product"'+(project.products.length>=40?' disabled':'')+'>＋ 상품 추가</button></div>'+
    '<div class="csv-entry"><button type="button" class="button" id="csv-open" aria-haspopup="dialog">CSV에서 상품 불러오기</button><small>카페24 상품 엑셀 등 CSV 파일로 상품을 한 번에 넣습니다.</small></div>';
  if(!product)return controls+'<p>등록된 상품이 없습니다. 상품을 추가해 스토어를 구성하세요.</p>';
  return controls+wordingBox(project,product.id)+field('name','상품명',product.name,{max:100})+
    '<div class="field-row">'+field('category','상품 유형',product.category,{max:60})+field('volume',kind.volume,product.volume,{max:60})+'</div>'+
    '<div class="field-row">'+field('price','판매가 (원)',product.price,{type:'number',max:100000000})+
    field('listPrice','정가 (할인 전, 원)',product.listPrice||'',{type:'number',max:100000000,help:'판매가보다 높을 때만 할인율이 표시됩니다.'})+'</div>'+
    field('benefit','구매 혜택',product.benefit,{max:100,placeholder:'확정된 혜택이 있을 때만 입력하세요'})+
    '<label class="check"><input type="checkbox" data-field="soldOut"'+(product.soldOut?' checked':'')+'>품절로 표시하고 구매 중지</label>'+
    assetField('image','상품 이미지',product.image)+
    '<details'+(kind.options.length||product.opt1?' open':'')+'><summary>구매 옵션</summary>'+
    '<p class="hint">값은 쉼표로 나눕니다. 옵션이 있으면 고객이 고르기 전에는 장바구니에 담거나 구매할 수 없습니다.</p>'+
    [1,2].map(n=>'<div class="field-row">'+field('opt'+n,'옵션 '+n+' 이름',product['opt'+n],{max:20,placeholder:kind.options[n-1]?'예) '+kind.options[n-1]:'예) 색상'})+
      field('opt'+n+'Values','옵션 '+n+' 값',product['opt'+n+'Values'],{max:300,placeholder:(kind.options[n-1]||'색상')==='사이즈'?'S, M, L':'블랙, 화이트'})+'</div>').join('')+'</details>'+
    '<details open><summary>상품 정보 고시 · '+esc(kind.label)+'</summary>'+
    '<p class="hint">상세 화면 아래 표로 나갑니다. 비워 둔 항목은 미리보기에만 [콘텐츠 필요]로 보이고 납품 HTML에서는 빠집니다. 인증 번호 등은 실제 서류와 대조해 입력하세요.</p>'+
    kind.info.map(key=>field(key,api.infoLabels[key],product[key],{area:key==='sizeGuide'||key==='warranty'||key==='allergen',max:600})).join('')+'</details>'+
    renderBlocks(project,product)+
    '<details open><summary>상품 상세 콘텐츠</summary>'+Object.entries(kind.sections).map(([name,label])=>field(name,label,product[name],{area:true,max:1600})).join('')+'</details>'+
    '<button type="button" class="button danger" id="remove-product">이 상품 삭제</button>';
}
function renderHandoff(project){
  return renderCafe24(project)+field('project','프로젝트명',project.project)+field('client','고객사',project.client)+
    '<div class="field-row">'+selectField('stage','제작 상태',project.stage,stages)+
    field('estimate','제작 견적 (원)',project.estimate,{type:'number',max:1000000000})+'</div>'+
    field('shipping','배송·교환 및 고객 안내',project.shipping,{area:true,max:1800})+
    field('business','사업자 정보 (푸터)',project.business,{area:true,max:600,placeholder:'상호, 대표자, 사업자등록번호, 통신판매업 신고번호, 주소, 고객센터',help:'전자상거래 사이트 푸터에 표시하는 정보입니다. 비워 두면 미리보기에 [콘텐츠 필요]로 표시됩니다.'})+
    '<h3>납품 리포트</h3><p class="hint">고객에게 함께 보낼 품질 확인서입니다. 검사 기록이 없으면 4개 폭 검사를 먼저 실행한 뒤 엽니다.</p><button type="button" class="button" data-report>납품 리포트 PDF</button>'+
    '<div id="review-box">'+(window.StudioFeedback?StudioFeedback.renderFeedback(project):'')+'</div>'+
    '<h3>프로젝트 정리</h3><p class="hint">납품이 끝난 프로젝트는 전체 백업을 받은 뒤 지울 수 있습니다.</p><button type="button" class="button danger" id="remove-project">이 프로젝트 삭제</button>'+
    '<ul><li>고객사와 제작 견적은 프로젝트 JSON에 저장됩니다.</li><li>고객 확인용 HTML에는 회원·결제·상담의 시연 화면이 포함됩니다.</li></ul>';
}
function renderEditor(){
  const project=active();
  document.querySelectorAll('[data-tab]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.tab===tab)));
  byId('tip').textContent=tips[tab];
  editor.innerHTML=({brief:renderBrief,brand:renderBrand,catalog:renderCatalog,design:renderDesign,audit:renderAudit,handoff:renderHandoff})[tab](project);
}
function renderAll(){
  renderSidebar();renderHeader();renderEditor();renderPreview();
}
function choose(id,focus=false){
  stopAudit();
  current=id;
  productId=active().products[0]?.id||'';
  try{localStorage.setItem('storefront-demo-active-project',id);}catch{}
  renderAll();
  if(focus) byId('workspace').focus({preventScroll:true});
}
function addProject(project){
  projects.unshift(api.normalize(project));
  choose(project.id,true);
  save(active());
}
function editorRecord(project){
  return tab==='catalog'?project.products.find(product=>product.id===productId):project;
}
function refreshRecord(project){
  stopAudit();
  project.brief.checks.fill(false);
  save(project);renderSidebar();renderHeader();
  clearTimeout(previewTimer);
  previewTimer=setTimeout(renderPreview,380);
}
function download(content,extension,type){
  const object=URL.createObjectURL(new Blob([content],{type}));
  const link=document.createElement('a');
  link.href=object;
  const name=(active().brand||title(active())).replace(/[<>:"/\\|?*\u0000-\u001f]/g,'-').slice(0,60);
  link.download=name+'.'+extension;
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(object),30000);
}
function fileAsDataUrl(file){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);
    reader.onerror=()=>reject(reader.error);
    reader.readAsDataURL(file);
  });
}

document.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button||!active())return;
  const project=active();
  if(button.dataset.project){choose(button.dataset.project,true);return;}
  if(button.dataset.tab){
    const was=tab==='catalog';
    tab=button.dataset.tab;
    const next=editor.contains(button);
    renderEditor();
    if(was!==(tab==='catalog'))renderPreview();
    if(next)document.querySelector('.tabs [aria-pressed=true]').focus();
    return;
  }
  if(button.dataset.width){
    previewWidth=Number(button.dataset.width);
    try{localStorage.setItem('storefront-demo-width',String(previewWidth));}catch{}
    fitPreview();
    document.querySelectorAll('[data-width]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
    return;
  }
  if(button.dataset.removeImage){
    const block=/^block-(\d)$/.exec(button.dataset.removeImage);
    if(block)editorRecord(project).blocks[+block[1]].image='';
    else editorRecord(project)[button.dataset.removeImage]='';
    renderEditor();refreshRecord(project);
    editor.querySelector('input[type=file]')?.focus();
  }
  const product=tab==='catalog'&&project.products.find(item=>item.id===productId);
  if(product&&(button.id==='add-block'||button.dataset.blockMove||button.dataset.blockRemove)){
    const blocks=product.blocks||(product.blocks=[]);
    let focus='';
    if(button.id==='add-block'&&blocks.length<8){blocks.push({title:'',text:'',image:''});focus='field-block-'+(blocks.length-1)+'-title';}
    if(button.dataset.blockMove){
      const i=+button.dataset.blockMove,j=i+Number(button.dataset.dir);
      if(j<0||j>=blocks.length)return;
      [blocks[i],blocks[j]]=[blocks[j],blocks[i]];
      focus=button.dataset.dir==='-1'&&j===0||button.dataset.dir==='1'&&j===blocks.length-1?'field-block-'+j+'-title':'';
      if(!focus)focus='[data-block-move="'+j+'"][data-dir="'+button.dataset.dir+'"]';
    }
    if(button.dataset.blockRemove){
      const i=+button.dataset.blockRemove;
      if((blocks[i].title||blocks[i].text||blocks[i].image)&&!window.confirm('블록 '+(i+1)+'을 삭제할까요?'))return;
      blocks.splice(i,1);focus='add-block';
    }
    renderEditor();refreshRecord(project);
    const target=focus.startsWith('[')?editor.querySelector(focus):byId(focus);
    (target||byId('add-block'))?.focus();
    return;
  }
  if(button.id==='new-product'&&project.products.length<40){
    const product={id:uid(),name:'',price:0};
    project.products.push(product);
    productId=product.id;
    renderEditor();refreshRecord(project);
    byId('field-name').focus();
  }
  if(button.id==='remove-product'){
    const product=project.products.find(item=>item.id===productId);
    if(!product||!window.confirm((product.name||'이 상품')+'을 프로젝트에서 삭제할까요?'))return;
    project.products=project.products.filter(item=>item.id!==productId);
    productId=project.products[0]?.id||'';
    renderEditor();refreshRecord(project);
    byId('new-product').focus();
  }
  if(button.id==='refresh-preview')renderPreview();
  if(button.id==='run-audit')runAudit(project);
  if(button.id==='export-design'){
    log(project,'DESIGN.md 내보냄');save(project);
    download(designRecord(project),'DESIGN.md','text/markdown;charset=utf-8');
  }
  if(button.id==='export-project') download(JSON.stringify(api.normalize(project),null,2),'json','application/json');
  if(button.id==='export-html'){
    if(!project.brand.trim()||!project.products.some(item=>item.name?.trim())){
      report('HTML을 내보내려면 브랜드명과 상품을 한 개 이상 입력하세요.','error');
      tab=project.brand.trim()?'catalog':'brand';renderEditor();
      const target=byId('field-brand')||byId('field-name')||byId('new-product');
      target.setAttribute('aria-describedby','feedback');target.focus();return;
    }
    download(api.build(project),'html','text/html;charset=utf-8');
    report('스토어 HTML을 내보냈습니다.');
  }
});
editor.addEventListener('input',event=>{
  const field=event.target.dataset.field;
  if(!field||field==='selectProduct')return;
  const project=active();
  const value=event.target.type==='checkbox'?event.target.checked:event.target.type==='number'?event.target.valueAsNumber||0:event.target.value;
  if(field==='theme')project.colors={};
  if(tab==='brief'||tab==='audit'){
    if(field.startsWith('ref-')){
      const [,index,key]=field.split('-');
      project.brief.references[index][key]=value;
    }else if(field.startsWith('check-')){
      project.brief.checks[Number(field.slice(6))]=value;
      byId('progress').textContent=progress(project);
    }else if(field==='status'){
      project.brief.status=value;
      project.brief.statusDate=value==='confirmed'?today():'';
      log(project,value==='confirmed'?'방향 확정':'방향을 제안 상태로 되돌림');
      save(project);renderEditor();byId('field-status').focus();return;
    }else project.brief[field]=value;
    const steps=editor.querySelector('.flow');
    if(steps)steps.outerHTML=renderFlow(project);
    save(project);return;
  }
  const block=/^block-(\d)-(title|text)$/.exec(field);
  if(block){
    const record=editorRecord(project);
    if(record?.blocks?.[+block[1]]){record.blocks[+block[1]][block[2]]=value;refreshRecord(project);}
    return;
  }
  editorRecord(project)[field]=value;
  if(field==='industry'){
    log(project,'업종을 '+kindOf(project).label+'(으)로 변경');
    refreshRecord(project);renderEditor();byId('field-industry').focus();return;
  }
  if(tab==='handoff'&&field!=='shipping'){
    if(field==='cafeSequence'){
      byId('cafe-status').textContent='';
      event.target.removeAttribute('aria-describedby');
    }
    save(project);renderSidebar();renderHeader();return;
  }
  if(tab==='design'&&field==='theme')updatePalette(project);
  refreshRecord(project);
});
editor.addEventListener('change',async event=>{
  const input=event.target;
  if(input.dataset.field==='selectProduct'){
    productId=input.value;renderEditor();renderPreview();
    byId('field-selectProduct').focus();return;
  }
  if(!input.dataset.asset)return;
  const file=input.files[0];
  if(!file)return;
  const owner=active();
  const record=editorRecord(owner);
  const key=input.dataset.asset;
  const block=/^block-(\d)$/.exec(key);
  const limit=block?12:2;
  if(!/^image\/(?:png|jpe?g|webp)$/i.test(file.type)||file.size>limit*1024*1024){
    report(limit+' MB 이하의 JPG, PNG, WebP 이미지를 선택하세요.','error');
    input.value='';return;
  }
  if(block){
    try{
      const target=record.blocks?.[+block[1]];
      if(!target)return;
      target.image=await resizedImage(file);
      if(active()===owner){renderEditor();refreshRecord(owner);byId('image-'+key)?.focus();}
      else save(owner);
    }catch{report('이미지를 읽을 수 없습니다. 다른 파일을 선택하세요.','error');}
    return;
  }
  try{
    const data=await fileAsDataUrl(file);
    const bitmap=await createImageBitmap(file);
    bitmap.close();
    record[key]=data;
    if(active()===owner){renderEditor();refreshRecord(owner);}
    else save(owner);
  }catch{
    report('이미지를 읽을 수 없습니다. 다른 파일을 선택하세요.','error');
  }
});
byId('import-file').addEventListener('change',async event=>{
  const input=event.target;
  const file=input.files[0];
  if(!file)return;
  try{
    if(file.size>200*1024*1024)throw new Error('too large');
    const value=JSON.parse(await file.text());
    if(window.StudioOps?.isBackup(value)){StudioOps.restore(value.projects,'백업 파일');return;}
    if(file.size>72*1024*1024)throw new Error('too large');
    if(!value||!Array.isArray(value.products)||typeof value.brand!=='string')throw new Error('invalid project');
    tab='brand';addProject({...api.normalize(value),id:uid()});
  }catch{
    report('스토어 제작 프로젝트 JSON이나 전체 백업 파일을 읽을 수 없습니다.','error');
  }finally{input.value='';}
});

(async()=>{
  if(!api){report('쇼핑몰 생성 엔진을 읽을 수 없습니다. 원래 폴더에서 다시 열어 주세요.','error');return;}
  try{db=await openDatabase();projects=await loadProjects();}catch{}
  if(!projects.length){
    projects=[api.normalize(window.YunluStudioSample)];
    save(projects[0]);
  }
  let last;
  try{last=localStorage.getItem('storefront-demo-active-project');}catch{}
  choose(projects.some(project=>project.id===last)?last:projects[0].id);
  if(!db||savingError) report('이 브라우저에서 자동 저장할 수 없습니다. 프로젝트 JSON으로 백업하세요.','error');
})();

