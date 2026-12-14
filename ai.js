'use strict';
// AI copy draft for story blocks. The browser sends only what the worker shows in the dialog;
// the server (api/draft.js) holds the Claude API key, checks the team access code and the daily limit.
(function(){
  const endpoint=location.hostname.endsWith('vercel.app')?'/api/draft':'https://storefront-studio-demo.vercel.app/api/draft';
  const dialog=byId('ai-draft');
  let draft=null,busy=null;
  const current=()=>{const p=active();return {project:p,product:p.products.find(x=>x.id===productId)};};
  function facts(project,product){
    const kind=kindOf(project);
    const lines=Object.entries(kind.sections).map(([key,label])=>product[key]?label+': '+product[key]:'').filter(Boolean);
    const info=kind.info.map(key=>product[key]?api.infoLabels[key]+': '+product[key]:'').filter(Boolean);
    if(product.benefit)lines.push('구매 혜택: '+product.benefit);
    return [...lines,...info].join('\n').slice(0,4000);
  }
  function flags(project,blocks){
    if(!window.StudioRules)return [];
    const probe={...project,headline:'',introduction:'',story:'',promotion:'',coupon:'',products:[{id:'draft',name:'초안',price:0,blocks}]};
    return StudioRules.check(probe,api.industries).filter(item=>item.target.product==='draft');
  }
  function renderResult(){
    const box=byId('ai-result');
    if(!draft){box.innerHTML='';return;}
    const {project,product}=current();
    const marks=flags(project,draft.blocks);
    const have=(product.blocks||[]).length;
    const room=8-have;
    box.innerHTML='<h3>초안 '+draft.blocks.length+'개</h3>'+
      (marks.length?'<p class="ai-warn" role="note">광고 표현 검사에 걸린 표현이 '+marks.length+'건 있습니다. 넣은 뒤 표시된 칸을 고치세요.</p>':'')+
      '<ol class="ai-blocks">'+draft.blocks.map((b,i)=>{
        const own=marks.filter(m=>m.target.field.startsWith('block-'+i+'-'));
        return '<li><strong>'+esc(b.title)+'</strong><p>'+esc(b.text)+'</p>'+
          own.map(m=>'<small class="word-flag">'+esc(m.levelLabel+' · '+m.category+' ('+m.words.join(', ')+')')+'</small>').join('')+'</li>';
      }).join('')+'</ol>'+
      (draft.notes.length?'<h3>확인할 점</h3><ul class="ai-notes">'+draft.notes.map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul>':'')+
      '<p class="hint">[확인 필요] 표시는 입력에 없던 사실입니다. 실제 자료로 채우거나 지우세요. 오늘 남은 횟수 '+draft.remaining+'회.</p>'+
      '<div class="actions"><button type="button" class="button primary" data-ai-apply="append"'+(room<draft.blocks.length?' disabled':'')+'>뒤에 추가 ('+have+' → '+Math.min(8,have+draft.blocks.length)+'개)</button>'+
      '<button type="button" class="button" data-ai-apply="replace">기존 블록을 모두 바꾸기</button></div>'+
      (room<draft.blocks.length?'<p class="hint">블록은 최대 8개라 뒤에 추가할 수 없습니다. 바꾸거나 블록 수를 줄여 다시 만드세요.</p>':'');
  }
  function open(){
    const {project,product}=current();
    if(!product||!product.name.trim()){report('상품명을 먼저 입력하세요.','error');return;}
    const t=api.detailTemplates.find(item=>item.id===project.detailTemplate);
    draft=null;
    byId('ai-product').textContent=product.name+' · '+t.name;
    byId('ai-facts').value=facts(project,product);
    byId('ai-count').value=String(Math.min(8,Math.max(1,t.guide.length>=4?4:t.guide.length)));
    byId('ai-code').value=sessionStorage.getItem('studio-ai-code')||'';
    byId('ai-status').textContent='';
    renderResult();
    dialog.showModal();
    (byId('ai-code').value?byId('ai-facts'):byId('ai-code')).focus();
  }
  async function generate(){
    const {project,product}=current();
    const code=byId('ai-code').value.trim();
    const status=byId('ai-status'),button=byId('ai-run');
    if(!code){status.textContent='팀 접근 코드를 입력하세요.';byId('ai-code').focus();return;}
    if(byId('ai-remember').checked)sessionStorage.setItem('studio-ai-code',code);else sessionStorage.removeItem('studio-ai-code');
    busy?.abort();busy=new AbortController();
    button.disabled=true;button.textContent='초안 만드는 중…';status.textContent='보통 10~30초 걸립니다.';
    const t=api.detailTemplates.find(item=>item.id===project.detailTemplate);
    try{
      const response=await fetch(endpoint,{method:'POST',signal:busy.signal,headers:{'Content-Type':'application/json','X-Studio-Code':code},
        body:JSON.stringify({industry:project.industry,brand:project.brand,count:byId('ai-count').value,tone:byId('ai-tone').value,concept:t.name+' — '+t.guide.join(', '),
          product:{name:product.name,category:product.category||'',price:product.price,facts:byId('ai-facts').value}})});
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw Error(data.error||'초안을 만들지 못했습니다. ('+response.status+')');
      draft=data;status.textContent='초안이 준비되었습니다. 아래에서 확인한 뒤 넣으세요.';
      renderResult();
      byId('ai-result').querySelector('h3')?.scrollIntoView({block:'nearest'});
    }catch(error){
      if(error.name==='AbortError')return;
      status.textContent=error.message==='Failed to fetch'?'AI 서버에 연결하지 못했습니다. 인터넷 연결을 확인하거나 배포 주소(vercel.app)에서 다시 시도하세요.':error.message;
    }finally{button.disabled=false;button.textContent='초안 만들기';}
  }
  function apply(mode){
    const {project,product}=current();
    if(!draft||!product)return;
    const fresh=draft.blocks.map(b=>({title:b.title.slice(0,80),text:b.text.slice(0,1200),image:''}));
    const old=product.blocks||[];
    if(mode==='replace'&&old.some(b=>b.title||b.text||b.image)&&!confirm('기존 블록 '+old.length+'개의 글과 사진을 지우고 초안으로 바꿀까요?'))return;
    product.blocks=mode==='replace'?fresh:[...old,...fresh].slice(0,8);
    log(project,'AI 초안 블록 '+fresh.length+'개 '+(mode==='replace'?'교체':'추가')+' · '+product.name);
    dialog.close();
    renderEditor();refreshRecord(project);
    report('초안 블록을 넣었습니다. 사진을 붙이고 [확인 필요] 표시와 광고 표현 검사 결과를 확인하세요.');
    byId('blocks')?.scrollIntoView({block:'start'});
  }
  document.addEventListener('click',event=>{
    if(event.target.closest('#ai-open'))open();
    const applyButton=event.target.closest('[data-ai-apply]');
    if(applyButton)apply(applyButton.dataset.aiApply);
  });
  byId('ai-run').addEventListener('click',generate);
  byId('close-ai').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{busy?.abort();busy=null;byId('ai-open')?.focus();});
})();
