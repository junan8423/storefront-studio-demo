'use strict';
// 콘텐츠 tab, browser only: requests to the 3번 content pipeline and its results (creative.js, connection spec v0.2).
// Site spots only (Cafe24 banners, detail photos); ad creatives go from 2번 to 3번 directly (PLAN.md 5절).
(function(){
  if(typeof StudioCreativeKit!=='function'||typeof StudioBannerKit!=='function')return;
  const ck=StudioCreativeKit(),bk=StudioBannerKit(),sk=window.StudioSections;
  const state={project:'',banner:'',sizes:null,product:'',picks:new Set(),ratios:{},due:'',check:null};
  // Requests speak Korea time (+09:00, no daylight saving), whatever the PC's own zone is.
  const kst=d=>new Date(d.getTime()+9*3600e3).toISOString().slice(0,16);
  const when=v=>{const d=new Date(v);return isNaN(d)?'':kst(d).replace('T',' ');};
  const short=h=>String(h||'').slice(0,12)+'…';
  const store=p=>p.creative||(p.creative={requests:[],originals:{},applied:[]});
  const banners=p=>Array.isArray(p.banners)?p.banners:[];
  const products=p=>p.products.filter(x=>x.name&&x.name.trim());
  const bannerOf=p=>banners(p).find(b=>b.id===state.banner)||null;
  const productOf=p=>products(p).find(x=>x.id===state.product)||null;
  const siteSizes=(p,b)=>b?ck.siteSizes(bk.sizesFor(p.bannerSizes||[]).filter(s=>(b.sizes||[]).includes(s.key))):[];
  const chosenSizes=(p,b)=>siteSizes(p,b).filter(s=>!state.sizes||state.sizes.has(s.key));
  const where=x=>'섹션 '+(x.section+1)+' '+x.typeName+' · '+x.label+(x.field==='item'?' '+(x.item+1)+(x.itemTitle?' "'+x.itemTitle+'"':''):'');

  function reset(p){
    if(state.project===p.id)return;
    Object.assign(state,{project:p.id,banner:banners(p)[0]?.id||'',sizes:null,product:products(p)[0]?.id||'',picks:new Set(),ratios:{},
      due:kst(new Date(Date.now()+3*3600e3)),check:null});
  }
  // Detail photo requests bind to a fixed section id; sections made before this tab get one here.
  const sid=()=>'s-'+Array.from(crypto.getRandomValues(new Uint8Array(10)),x=>'abcdefghijklmnopqrstuvwxyz0123456789'[x%36]).join('');
  function ensureIds(p,product){
    const used=new Set();let n=0;
    (product.sections||[]).forEach(s=>{if(!ck.SECTION_ID.test(s.id||'')||used.has(s.id)){s.id=sid();n++;}used.add(s.id);});
    if(n)save(p);
  }
  const photos=product=>ck.detailPhotos(product,sk).map(x=>({...x,ratio:state.ratios[x.key]||x.ratio}));
  function options(p){
    const b=bannerOf(p),product=productOf(p),t=api.tokens(p);
    const picks=product?photos(product).filter(x=>state.picks.has(x.key)):[],sizes=chosenSizes(p,b);
    return {banner:b&&sizes.length?b:null,sizes,product:picks.length?product:null,picks,dueAt:ck.stamp(state.due),bannerKit:bk,
      brand:{key_color:t.accent,typeface:String(t.heading||'').split(',')[0].replace(/["']/g,'').trim()}};
  }

  // ---------- markup ----------
  const sel=(id,label,value,opts)=>'<label class="field" for="'+id+'">'+label+'<select id="'+id+'">'+
    Object.entries(opts).map(([k,v])=>'<option value="'+esc(k)+'"'+(k===value?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>';
  function summary(p){
    const o=options(p),n=(o.banner?o.sizes.length:0)+(o.product?o.picks.length:0);
    if(!n)return '요청할 자리를 고르세요. 배너 사이즈나 상세 사진 칸을 하나 이상 체크합니다.';
    const {request}=ck.buildRequest(p,o);
    return '자리 '+n+'개 · '+esc(request.requestId)+' · 판 '+request.revision+(request.revision>1?' (사양이 바뀌면 판이 올라갑니다)':'');
  }
  function bannerBlock(p){
    const b=bannerOf(p),sizes=siteSizes(p,b);
    return '<fieldset class="cr-box"><legend>카페24 배너</legend>'+
      sel('cr-banner','배너',state.banner,{'':'요청 안 함',...Object.fromEntries(banners(p).map(x=>[x.id,bk.title(x)]))})+
      (!b?'':(sizes.length?'<ul class="cr-list">'+sizes.map(s=>'<li><label class="check"><input type="checkbox" data-cr-size="'+esc(s.key)+'"'+
        (!state.sizes||state.sizes.has(s.key)?' checked':'')+'><span>'+esc(s.label)+' '+s.w+'×'+s.h+(originalOf(p,b,s)?' · 3번 원본 있음':'')+'</span></label></li>').join('')+'</ul>'
        :'<p class="hint">이 배너에서 고른 사이트 사이즈가 없습니다. 배너 탭에서 사이즈를 고르세요.</p>')+
        '<p class="hint">상단 띠 배너(HTML)와 광고 사이즈는 요청하지 않습니다. 광고 소재는 2번이 3번에 직접 요청합니다.'+
        (b.url&&!ck.siteLink(b.url)?' 연결 주소가 https 주소가 아니거나 UTM · 클릭 추적 값이 있어 링크는 빼고 보냅니다.':'')+'</p>')+'</fieldset>';
  }
  const photoRow=x=>'<li class="cr-photo"><label class="check"><input type="checkbox" data-cr-pick="'+esc(x.key)+'"'+(state.picks.has(x.key)?' checked':'')+'><span>'+esc(where(x))+
    ' <small>'+(x.has?'사진 있음':'빈 칸')+'</small></span></label><select class="cr-ratio" data-cr-ratio="'+esc(x.key)+'" aria-label="'+esc(where(x))+' 비율">'+
    ck.RATIOS.map(r=>r.join(':')).map(r=>'<option'+(r===x.ratio?' selected':'')+'>'+r+'</option>').join('')+'</select></li>';
  function detailBlock(p){
    const product=productOf(p),list=product?photos(product):[];
    return '<fieldset class="cr-box"><legend>상품 상세 사진</legend>'+
      sel('cr-product','상품',state.product,{'':'요청 안 함',...Object.fromEntries(products(p).map(x=>[x.id,x.name]))})+
      (!product?'':list.length?'<div class="cr-bulk"><button type="button" class="button" id="cr-all">전체 선택</button><button type="button" class="button" id="cr-none">전체 해제</button>'+
        '<span id="cr-count" role="status">'+countText(list)+'</span></div><ul class="cr-list">'+list.map(photoRow).join('')+'</ul>'+
        '<p class="hint">사진 안에 글자가 없는 사진으로 요청합니다(상세 문구는 HTML에 둡니다). 비율은 섹션 틀에 맞춘 기본값이며 바꿀 수 있습니다. 최소 폭은 860px입니다.</p>'
        :'<p class="hint">이 상품 상세에는 사진 칸이 있는 섹션이 없습니다. 상품 탭에서 섹션을 추가하세요.</p>')+'</fieldset>';
  }
  const countText=list=>list.filter(x=>state.picks.has(x.key)).length+' / '+list.length+'칸 선택';
  function reportHtml(){
    const c=state.check;
    if(!c)return '<p class="bn-empty">아직 가져온 결과가 없습니다.</p>';
    const ok=c.out.errors.length?[]:c.out.slots.filter(s=>s.apply);
    return '<p class="cr-summary">'+esc(c.result.requestId||'?')+' · 판 '+esc(c.result.revision)+' · 자리 '+c.out.slots.length+'개 · 적용 가능 '+ok.length+'개 <small>('+esc(c.source)+')</small></p>'+
      (c.out.errors.length?'<ul class="cr-errors">'+c.out.errors.map(e=>'<li>'+esc(e)+'</li>').join('')+'</ul>':'')+
      '<ul class="cr-list cr-results">'+c.out.slots.map(s=>'<li data-state="'+(s.apply&&!c.out.errors.length?'ok':'stop')+'"><strong>'+esc(s.slotName||s.slotId)+'</strong><span>'+esc(s.state)+'</span>'+
        (s.file?'<small>'+s.file.width+'×'+s.file.height+' · '+esc(s.file.mime)+' · '+Math.round(s.file.bytes/1024)+' KB · SHA-256 '+esc(short(s.file.sha256))+'</small>':'')+
        (s.apply&&!c.out.errors.length?'<small class="cr-ok">적용 가능: 사람 승인 · 검사 5종 통과 · 파일 그대로 확인</small>':s.apply?'<small>이 자리는 통과했지만 위 결과 오류 때문에 적용하지 않습니다.</small>':'<ul>'+s.problems.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>')+'</li>').join('')+'</ul>'+
      '<div class="actions"><button type="button" class="button primary" id="cr-apply"'+(ok.length?'':' aria-disabled="true"')+'>승인된 원본 적용 ('+ok.length+'개)</button></div>'+
      '<p class="hint" id="cr-apply-status" role="status"></p>';
  }
  function logHtml(p){
    const st=store(p),rows=[];
    Object.entries(st.originals).forEach(([bid,sizes])=>{
      const b=banners(p).find(x=>x.id===bid);
      Object.entries(sizes).forEach(([key,o])=>rows.push('<li><span>'+esc(b?bk.title(b):'(지운 배너)')+' · '+esc(key)+' · '+o.width+'×'+o.height+' · 판 '+o.revision+' · SHA-256 '+esc(short(o.sha256))+'</span>'+
        '<button type="button" class="button" data-cr-unset="'+esc(bid+'|'+key)+'">원본 해제</button></li>'));
    });
    const applied=st.applied.slice(-8).reverse().map(a=>'<li>'+esc(when(a.at))+' · '+esc(a.where)+' · '+a.width+'×'+a.height+' · SHA-256 '+esc(short(a.sha256))+'</li>');
    const reqs=st.requests.slice(-5).reverse().map(r=>'<li>'+esc(when(r.exportedAt))+' · '+esc(r.requestId)+' · 판 '+r.revision+' · 자리 '+r.slots.length+'개 · 납기 '+esc(when(r.dueAt))+'</li>');
    const ul=x=>x.length?'<ul class="cr-list cr-log">'+x.join('')+'</ul>':'<p class="hint">없음</p>';
    return '<h4>배너 원본</h4><p class="hint">배너 ZIP에 그림 대신 이 원본이 그대로 들어갑니다.</p>'+ul(rows)+
      '<h4>최근 적용</h4><p class="hint">상세 사진 원본은 해당 섹션 사진 칸에 들어갑니다. 바꾸려면 상품 탭에서 사진을 다시 고르세요.</p>'+ul(applied)+
      '<h4>내보낸 요청</h4>'+ul(reqs);
  }
  function render(p){
    reset(p);
    const product=productOf(p);
    if(product)ensureIds(p,product);
    return '<section class="cr" aria-labelledby="cr-h-req"><h3 id="cr-h-req">3번에 제작 요청</h3>'+
      '<p class="hint">사이트용 자리(카페24 배너 · 상품 상세 사진)를 연결 규격 v0.2 요청 JSON으로 내보냅니다. 3번 담당자에게 파일을 전달하세요.</p>'+
      bannerBlock(p)+detailBlock(p)+
      '<label class="field" for="cr-due">납기 (한국 시각)<input id="cr-due" type="datetime-local" value="'+esc(state.due)+'"><small>기본값은 지금부터 3시간 뒤입니다.</small></label>'+
      '<p id="cr-summary" class="cr-summary" role="status">'+summary(p)+'</p>'+
      '<div class="actions"><button type="button" class="button primary" id="cr-export">요청 JSON 내보내기</button></div><p class="hint" id="cr-export-status" role="status"></p></section>'+
      '<section class="cr" aria-labelledby="cr-h-res"><h3 id="cr-h-res">3번 결과 가져오기</h3>'+
      '<p class="hint">3번이 돌려준 폴더(creative-result.json과 파일)를 고르세요. 파일은 줄이거나 다시 압축하지 않고 받은 그대로 검사해 저장합니다. 사람 승인과 검사 5종을 통과한 주 이미지만 적용됩니다.</p>'+
      '<div class="field-row"><label class="field" for="cr-folder">결과 폴더<input id="cr-folder" type="file" webkitdirectory></label>'+
      '<label class="field" for="cr-files">또는 파일 여러 개<input id="cr-files" type="file" multiple accept=".json,application/json,image/png,image/jpeg,image/webp"></label></div>'+
      '<div id="cr-report">'+reportHtml()+'</div></section>'+
      '<section class="cr" aria-labelledby="cr-h-log"><h3 id="cr-h-log">적용한 원본 · 요청 기록</h3><div id="cr-log">'+logHtml(p)+'</div></section>';
  }
  function originalOf(p,b,s){
    const o=p.creative&&p.creative.originals&&p.creative.originals[b.id];
    return o&&o[s.key]||null;
  }

  // ---------- actions ----------
  function saveJson(obj,name){
    const url=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)+'\n'],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  function exportRequest(p){
    const o=options(p),status=byId('cr-export-status');
    if(!o.banner&&!o.product){status.textContent='요청할 자리를 하나 이상 고르세요.';report('요청할 자리를 고르세요.','error');return;}
    const {request,record}=ck.buildRequest(p,o),errors=ck.checkRequest(request);
    if(errors.length){status.textContent='요청을 만들 수 없습니다: '+errors.slice(0,4).join(' / ');report('요청을 만들 수 없습니다.','error');return;}
    const st=store(p);
    st.requests=[...st.requests.filter(r=>!(r.requestId===record.requestId&&r.revision===record.revision)),record].slice(-20);
    log(p,'3번 요청 내보냄 · '+request.requestId+' 판 '+request.revision+' · 자리 '+request.slots.length+'개');
    save(p);
    saveJson(request,'creative-request.json');
    status.textContent='creative-request.json(자리 '+request.slots.length+'개, 판 '+request.revision+')을 받았습니다. 3번 담당자에게 전달하세요.';
    byId('cr-log').innerHTML=logHtml(p);
    report('제작 요청 JSON을 내려받았습니다.');
  }
  async function readPicked(input){
    const list=[...input.files];input.value='';
    if(!list.length)return;
    const show=text=>{state.check=null;byId('cr-report').innerHTML='<p class="bn-empty">'+esc(text)+'</p>';report(text,'error');};
    const json=list.filter(f=>f.name==='creative-result.json').sort((a,b)=>(a.webkitRelativePath||a.name).length-(b.webkitRelativePath||b.name).length)[0];
    if(!json){show('creative-result.json이 없습니다. 3번이 돌려준 폴더나 파일을 고르세요.');return;}
    let result;
    try{result=JSON.parse(await json.text());}catch{show('creative-result.json을 읽을 수 없습니다(JSON 형식 오류).');return;}
    // Paths in the result are relative to the JSON. A folder keeps them; loose files are matched by a unique name.
    const rel=json.webkitRelativePath||'',base=rel.includes('/')?rel.slice(0,rel.lastIndexOf('/')+1):'';
    const byPath=new Map(),byName=new Map();
    list.forEach(f=>{const r=f.webkitRelativePath||'';if(base&&r.startsWith(base))byPath.set(r.slice(base.length),f);byName.set(f.name,byName.has(f.name)?null:f);});
    const files=new Map();
    for(const s of Array.isArray(result&&result.slots)?result.slots:[])for(const f of s&&Array.isArray(s.files)?s.files:[]){
      if(!f||typeof f.path!=='string'||files.has(f.path))continue;
      const file=base?byPath.get(f.path):byName.get(f.path.split('/').pop());
      if(file&&file.size<=50*1048576)files.set(f.path,new Uint8Array(await file.arrayBuffer()));
    }
    const p=active(),record=store(p).requests.filter(r=>r.requestId===(result&&result.requestId)).sort((a,b)=>b.revision-a.revision)[0]||null;
    const out=await ck.checkResult(result,record,files);
    if(record)out.slots.forEach(s=>{
      const x=record.slots.find(r=>r.slotId===s.slotId);if(!x)return;
      const t=ck.target(p,x.bind,sk);
      if(t.problem){s.problems.push(t.problem);s.apply=false;}
    });
    state.check={result,record,files,out,source:base?'폴더':'파일 '+list.length+'개'};
    byId('cr-report').innerHTML=reportHtml();
    const n=out.errors.length?0:out.slots.filter(s=>s.apply).length;
    report('결과를 검사했습니다. 적용 가능 '+n+'개 / 자리 '+out.slots.length+'개.');
  }
  async function applyApproved(p){
    const c=state.check,status=byId('cr-apply-status');
    if(!c||c.out.errors.length)return;
    const st=store(p),done=[],fails=[];
    for(const s of c.out.slots.filter(x=>x.apply)){
      const x=c.record.slots.find(r=>r.slotId===s.slotId),t=ck.target(p,x.bind,sk);
      if(t.problem){fails.push(x.slotName+': '+t.problem);continue;}
      const data=ck.toDataUrl(c.files.get(s.file.path),s.file.mime);
      // Stored exactly as received: decode what will be saved and hash it again before writing.
      if(await ck.sha256(ck.fromDataUrl(data))!==s.file.sha256){fails.push(x.slotName+': 저장할 바이트의 해시가 다릅니다');continue;}
      const at=new Date().toISOString(),meta={sha256:s.file.sha256,bytes:s.file.bytes,width:s.file.width,height:s.file.height,requestId:c.record.requestId,revision:c.record.revision,slotId:s.slotId};
      if(x.bind.kind==='banner')(st.originals[x.bind.bannerId]=st.originals[x.bind.bannerId]||{})[x.bind.sizeKey]={data,mime:s.file.mime,...meta,appliedAt:at,copyKey:x.bind.copyKey};
      else if(x.bind.field==='item')t.item.image=data;
      else t.section[x.bind.field]=data;
      st.applied=[...st.applied,{at,where:x.bind.where||x.slotName,...meta}].slice(-60);
      done.push(x.slotName);
    }
    if(done.length){log(p,'3번 원본 적용 · '+c.record.requestId+' 판 '+c.record.revision+' · '+done.length+'개');save(p);renderPreview();}
    state.check=null;
    byId('cr-report').innerHTML=reportHtml();byId('cr-log').innerHTML=logHtml(p);
    const msg=(done.length?'원본 '+done.length+'개를 받은 그대로 적용했습니다.':'적용한 원본이 없습니다.')+(fails.length?' 적용하지 못함: '+fails.join(' / '):'');
    byId('cr-report').insertAdjacentHTML('afterbegin','<p class="cr-summary" role="status">'+esc(msg)+'</p>');
    report(msg,fails.length?'error':'normal');
    if(status)status.textContent=msg;
  }

  // ---------- events ----------
  const refresh=p=>{const s=byId('cr-summary');if(s)s.innerHTML=summary(p);const n=byId('cr-count'),product=productOf(p);if(n&&product)n.textContent=countText(photos(product));};
  editor.addEventListener('change',event=>{
    if(tab!=='content')return;
    const el=event.target,p=active();
    if(el.id==='cr-banner'){state.banner=el.value;state.sizes=null;renderEditor();byId('cr-banner')?.focus();return;}
    if(el.id==='cr-product'){state.product=el.value;state.picks=new Set();renderEditor();byId('cr-product')?.focus();return;}
    if(el.id==='cr-folder'||el.id==='cr-files'){readPicked(el).catch(()=>report('결과를 읽지 못했습니다.','error'));return;}
    if(el.dataset.crSize){
      const b=bannerOf(p);state.sizes=state.sizes||new Set(siteSizes(p,b).map(s=>s.key));
      if(el.checked)state.sizes.add(el.dataset.crSize);else state.sizes.delete(el.dataset.crSize);
    }
    if(el.dataset.crPick){if(el.checked)state.picks.add(el.dataset.crPick);else state.picks.delete(el.dataset.crPick);}
    if(el.dataset.crRatio)state.ratios[el.dataset.crRatio]=el.value;
    if(el.id==='cr-due')state.due=el.value;
    refresh(p);
  });
  document.addEventListener('click',event=>{
    const btn=event.target.closest('button');
    if(!btn||tab!=='content'||!editor.contains(btn))return;
    const p=active();
    if(btn.id==='cr-all'||btn.id==='cr-none'){
      const product=productOf(p);if(!product)return;
      photos(product).forEach(x=>{if(btn.id==='cr-all')state.picks.add(x.key);else state.picks.delete(x.key);});
      editor.querySelectorAll('[data-cr-pick]').forEach(i=>{i.checked=btn.id==='cr-all';});
      refresh(p);return;
    }
    if(btn.id==='cr-export'){exportRequest(p);return;}
    if(btn.id==='cr-apply'){
      if(btn.getAttribute('aria-disabled')==='true'){report('적용할 수 있는 원본이 없습니다. 각 자리의 사유를 확인하세요.','error');return;}
      btn.disabled=true;applyApproved(p).catch(()=>report('원본을 적용하지 못했습니다.','error')).finally(()=>{btn.disabled=false;});return;
    }
    if(btn.dataset.crUnset){
      const [bid,key]=btn.dataset.crUnset.split('|'),st=store(p);
      if(!confirm('이 배너 사이즈의 3번 원본을 해제할까요? 배너 ZIP에는 다시 그린 그림이 들어갑니다.'))return;
      if(st.originals[bid]){delete st.originals[bid][key];if(!Object.keys(st.originals[bid]).length)delete st.originals[bid];}
      log(p,'3번 원본 해제 · '+key);save(p);byId('cr-log').innerHTML=logHtml(p);report('원본을 해제했습니다.');
    }
  });
  window.StudioCreativeUI={render,mounted(){},originalOf};
})();
