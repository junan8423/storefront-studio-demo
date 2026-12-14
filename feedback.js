'use strict';
// Client review without a server: a storefront HTML file with a comment layer the client opens
// locally, and the dashboard side that imports the returned comments as a to-do list.
(function(){
  const REVIEW='storefront-studio-review';

  // Runs inside the client's copy of the storefront. Self-contained: it is serialized with toString.
  function reviewLayer(cfg){
    const d=document,key='studio-review-'+cfg.project;
    let items=[];try{items=JSON.parse(localStorage.getItem(key)||'[]');}catch{}
    let author='';try{author=localStorage.getItem('studio-review-author')||'';}catch{}
    let picking=false,pending=null,editing=null,lastFocus=null;
    const persist=()=>{try{localStorage.setItem(key,JSON.stringify(items));localStorage.setItem('studio-review-author',author);}catch{}};
    const el=(tag,attrs={},...kids)=>{const n=d.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(k==='text')n.textContent=v;else n.setAttribute(k,v);}kids.forEach(k=>k&&n.append(k));return n;};
    const style=el('style');
    style.textContent='.rv-fab{position:fixed;right:12px;bottom:96px;z-index:2147483000;min-height:48px;padding:0 18px;border:0;border-radius:24px;background:#1f2a44;color:#fff;font:600 15px/1 system-ui,sans-serif;box-shadow:0 4px 14px #0004;cursor:pointer}'+
      '.rv-fab:focus-visible,.rv-panel button:focus-visible,.rv-panel textarea:focus-visible,.rv-panel input:focus-visible{outline:3px solid #f2b84b;outline-offset:2px}'+
      '.rv-panel{width:min(440px,94vw);max-height:88dvh;padding:0;border:0;border-radius:12px;color:#1c2230;font:15px/1.55 system-ui,"Malgun Gothic",sans-serif;box-shadow:0 10px 40px #0005}'+
      '.rv-panel::backdrop{background:#0006}.rv-in{display:grid;gap:12px;padding:18px 18px 20px}.rv-in h2{font-size:18px;margin:0}.rv-in p{margin:0;color:#4b5468;font-size:14px}'+
      '.rv-in label{display:grid;gap:4px;font-weight:600;font-size:14px}.rv-in textarea,.rv-in input{font:inherit;padding:10px;border:1px solid #b9c0cf;border-radius:8px;width:100%;box-sizing:border-box}'+
      '.rv-row{display:flex;flex-wrap:wrap;gap:8px}.rv-panel button{min-height:44px;padding:0 14px;border:1px solid #b9c0cf;border-radius:8px;background:#fff;color:#1c2230;font:600 14px system-ui,sans-serif;cursor:pointer}'+
      '.rv-panel button.rv-main{background:#1f2a44;border-color:#1f2a44;color:#fff}.rv-list{list-style:none;margin:0;padding:0;display:grid;gap:10px}.rv-list li{border:1px solid #dde1ea;border-radius:8px;padding:10px;display:grid;gap:6px}'+
      '.rv-where{font-size:13px;color:#4b5468}.rv-list .rv-row button{min-height:36px;font-size:13px}.rv-pick-bar{position:fixed;left:0;right:0;top:0;z-index:2147483001;padding:12px 16px;background:#f2b84b;color:#1c2230;font:600 15px system-ui,sans-serif;text-align:center}'+
      '.rv-pick-bar button{margin-left:10px;min-height:40px;padding:0 12px;border:1px solid #1c2230;border-radius:8px;background:#fff;font:inherit;cursor:pointer}.rv-hover{outline:3px dashed #e0742b!important;outline-offset:2px}';
    d.head.append(style);
    const fab=el('button',{type:'button',class:'rv-fab','aria-haspopup':'dialog'});
    const panel=el('dialog',{class:'rv-panel','aria-labelledby':'rv-title'});
    const bar=el('div',{class:'rv-pick-bar',role:'status',hidden:''},el('span',{text:'의견을 남길 곳을 누르세요.'}),el('button',{type:'button',text:'취소'}));
    d.body.append(fab,panel,bar);
    const label=()=>{fab.textContent='의견 남기기'+(items.length?' ('+items.length+')':'');};
    const routeName=()=>{
      const h=location.hash;
      if(h.startsWith('#p/')){const name=cfg.products[h.slice(3)];return '상품 상세'+(name?' · '+name:'');}
      return h&&h!=='#'?'화면 '+h.slice(1):'홈';
    };
    const describe=target=>{
      const snippet=n=>(n.getAttribute&&(n.getAttribute('aria-label')||n.getAttribute('alt'))||n.textContent||'').replace(/\s+/g,' ').trim().slice(0,40);
      const section=target.closest('section,header,footer,nav,aside,main,dialog,form');
      const heading=section&&section.querySelector('h1,h2,h3');
      const parts=[routeName()];
      if(heading&&snippet(heading))parts.push(snippet(heading));
      else if(section&&section.getAttribute('aria-label'))parts.push(section.getAttribute('aria-label'));
      const own=snippet(target.closest('a,button,img,h1,h2,h3,p,li,label')||target);
      if(own&&own!==parts[parts.length-1])parts.push('"'+own+'"');
      return parts.join(' › ');
    };
    function render(){
      label();panel.replaceChildren();
      const box=el('div',{class:'rv-in'});
      if(pending||editing){
        const item=editing||pending;
        const text=el('textarea',{rows:'5',maxlength:'1000','aria-label':'의견 내용'});text.value=editing?editing.text:'';
        box.append(el('h2',{id:'rv-title',text:editing?'의견 고치기':'의견 쓰기'}),el('p',{class:'rv-where',text:'위치: '+item.where}),text);
        const save=el('button',{type:'button',class:'rv-main',text:'저장'}),cancel=el('button',{type:'button',text:'취소'});
        save.onclick=()=>{const v=text.value.trim();if(!v){text.focus();return;}
          if(editing)editing.text=v;else items.push({...pending,text:v});pending=editing=null;persist();render();};
        cancel.onclick=()=>{pending=editing=null;render();};
        box.append(el('div',{class:'rv-row'},save,cancel));
        panel.append(box);setTimeout(()=>text.focus());return;
      }
      const name=el('input',{maxlength:'40',autocomplete:'name'});name.value=author;name.oninput=()=>{author=name.value.trim();persist();};
      const pick=el('button',{type:'button',class:'rv-main',text:'화면 짚어 의견 쓰기'}),general=el('button',{type:'button',text:'전체 의견 쓰기'});
      pick.onclick=startPick;general.onclick=()=>{pending=newItem(routeName()+' (전체)');render();};
      box.append(el('h2',{id:'rv-title',text:cfg.brand+' 화면 확인'}),
        el('p',{text:'고칠 곳을 화면에서 짚고 의견을 적어 주세요. 다 쓰면 아래 "의견 파일 저장"으로 파일을 받아 담당자에게 보내 주세요.'}),
        el('label',{},el('span',{text:'이름 (선택)'}),name),el('div',{class:'rv-row'},pick,general));
      if(items.length){
        const list=el('ol',{class:'rv-list'});
        items.forEach(item=>{
          const edit=el('button',{type:'button',text:'고치기'}),del=el('button',{type:'button',text:'지우기'});
          edit.onclick=()=>{editing=item;render();};
          del.onclick=()=>{if(confirm('이 의견을 지울까요?')){items=items.filter(x=>x!==item);persist();render();}};
          list.append(el('li',{},el('span',{class:'rv-where',text:item.where}),el('span',{text:item.text}),el('div',{class:'rv-row'},edit,del)));
        });
        const file=el('button',{type:'button',class:'rv-main',text:'의견 파일 저장 ('+items.length+'건)'}),copy=el('button',{type:'button',text:'글로 복사'});
        file.onclick=saveFile;copy.onclick=()=>copyText(copy);
        box.append(el('h2',{text:'남긴 의견 '+items.length+'건'}),list,el('div',{class:'rv-row'},file,copy));
      }
      const close=el('button',{type:'button',text:'닫기'});close.onclick=()=>panel.close();
      box.append(el('div',{class:'rv-row'},close));
      panel.append(box);
    }
    const newItem=where=>({id:Date.now().toString(36)+Math.random().toString(36).slice(2,8),at:new Date().toISOString(),where,route:location.hash||'',width:innerWidth});
    function open(){lastFocus=d.activeElement;render();if(!panel.open)panel.showModal();}
    function startPick(){panel.close();picking=true;bar.hidden=false;fab.hidden=true;}
    function stopPick(){picking=false;bar.hidden=true;fab.hidden=false;d.querySelectorAll('.rv-hover').forEach(n=>n.classList.remove('rv-hover'));}
    d.addEventListener('mouseover',e=>{if(!picking||bar.contains(e.target))return;d.querySelectorAll('.rv-hover').forEach(n=>n.classList.remove('rv-hover'));e.target.classList.add('rv-hover');},true);
    d.addEventListener('click',e=>{
      if(!picking)return;
      if(bar.contains(e.target)){stopPick();return;}
      e.preventDefault();e.stopPropagation();
      const where=describe(e.target);stopPick();pending=newItem(where);open();
    },true);
    d.addEventListener('keydown',e=>{if(picking&&e.key==='Escape'){stopPick();fab.focus();}},true);
    panel.addEventListener('close',()=>{if(!picking)(lastFocus&&lastFocus.isConnected?lastFocus:fab).focus();});
    fab.onclick=open;
    const payload=()=>({app:'storefront-studio-review',version:1,project:cfg.project,brand:cfg.brand,author,sent:new Date().toISOString(),items});
    function saveFile(){
      const a=el('a',{download:'의견-'+cfg.brand.replace(/[\\/:*?"<>|]+/g,'')+'-'+new Date().toISOString().slice(0,10)+'.json'});
      a.href=URL.createObjectURL(new Blob([JSON.stringify(payload(),null,2)],{type:'application/json'}));
      a.click(); // not attached, so the store's own link handling never sees it
      setTimeout(()=>URL.revokeObjectURL(a.href),4000);
    }
    function copyText(button){
      const lines=['['+cfg.brand+'] 화면 확인 의견 · '+new Date().toISOString().slice(0,10)+(author?' · '+author:'')];
      items.forEach((item,i)=>lines.push((i+1)+') '+item.where+' ('+item.width+'px)','   '+item.text.replace(/\n/g,'\n   ')));
      navigator.clipboard.writeText(lines.join('\n')).then(()=>{button.textContent='복사됨';setTimeout(()=>{button.textContent='글로 복사';},1500);},()=>{button.textContent='복사 실패 · 파일로 저장하세요';});
    }
    label();
  }

  function reviewHtml(project){
    const p=api.normalize(project);
    const html=api.build(p);
    const cfg={project:p.id,brand:p.brand||'내 스토어',products:Object.fromEntries(p.products.filter(x=>x.name).map(x=>[x.id,x.name]))};
    const script='<script>('+reviewLayer.toString()+')('+JSON.stringify(cfg).replace(/</g,'\\u003c')+');<\/script>';
    const end=html.lastIndexOf('</body>');
    return html.slice(0,end)+script+html.slice(end);
  }

  // Reads a returned review file, or the text the client copied with "글로 복사".
  function parseReview(text){
    const trimmed=text.trim();
    const clean=(v,max)=>typeof v==='string'?v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').trim().slice(0,max):'';
    if(trimmed.startsWith('{')){
      const data=JSON.parse(trimmed);
      if(!data||data.app!==REVIEW||!Array.isArray(data.items))throw Error('고객 의견 파일이 아닙니다.');
      return {project:clean(data.project,80),author:clean(data.author,40),items:data.items.slice(0,300).map(x=>({
        id:clean(x&&x.id,40)||uid(),at:clean(x&&x.at,40),where:clean(x&&x.where,200),width:Number.isFinite(+x?.width)?Math.round(+x.width):0,text:clean(x&&x.text,1000)})).filter(x=>x.text)};
    }
    const lines=trimmed.split(/\r?\n/);
    const head=lines[0].match(/화면 확인 의견 · (\d{4}-\d{2}-\d{2})(?: · (.+))?$/);
    const items=[];let item=null;
    for(const line of lines.slice(1)){
      const m=line.match(/^\s*\d+\)\s+(.*?)(?:\s+\((\d+)px\))?\s*$/);
      if(m){item={id:uid(),at:head?head[1]:'',where:clean(m[1],200),width:Number(m[2]||0),text:''};items.push(item);}
      else if(item&&line.trim())item.text=(item.text?item.text+'\n':'')+line.trim();
    }
    const valid=items.map(x=>({...x,text:clean(x.text,1000)})).filter(x=>x.text);
    if(!valid.length)throw Error('의견을 찾지 못했습니다. 고객이 보낸 파일을 고르거나, 복사한 글 전체를 붙여 넣으세요.');
    return {project:'',author:clean(head&&head[2],40),items:valid};
  }
  function addReview(project,data){
    const list=project.feedback||(project.feedback=[]);
    // Same id, or the same place and words (a copied text of comments already imported from a file).
    const seen=new Set(list.flatMap(x=>[x.id,x.where+'\n'+x.text]));
    const fresh=data.items.filter(x=>!seen.has(x.id)&&!seen.has(x.where+'\n'+x.text)).map(x=>({...x,author:data.author,done:false}));
    project.feedback=[...list,...fresh].slice(-300);
    return {added:fresh.length,skipped:data.items.length-fresh.length};
  }

  function renderFeedback(project){
    const list=project.feedback||[];
    const open=list.filter(x=>!x.done).length;
    return '<h3>고객 확인</h3><p class="hint">고객에게 "고객 확인용 파일"을 보내면, 고객이 파일을 열어 화면을 짚고 의견을 남긴 뒤 의견 파일을 돌려보냅니다. 받은 파일이나 복사한 글을 여기서 불러오세요.</p>'+
      '<div class="actions"><button type="button" class="button" id="export-review">고객 확인용 파일 다운로드</button>'+
      '<button type="button" class="button" id="review-pick">의견 파일 불러오기</button><input type="file" id="review-file" accept=".json,application/json" hidden></div>'+
      '<details class="review-paste"><summary>복사한 글로 불러오기</summary><label class="field" for="review-text">고객이 "글로 복사"해 보낸 내용<textarea id="review-text" rows="5" maxlength="40000"></textarea></label><button type="button" class="button" id="review-read">글에서 의견 불러오기</button></details>'+
      '<p id="review-status" class="hint" role="status"></p>'+
      (list.length?'<h4 class="review-count">남은 의견 '+open+' / 전체 '+list.length+'</h4><ol class="review-list">'+list.map((x,i)=>
        '<li data-done="'+x.done+'"><label class="check"><input type="checkbox" data-review-done="'+i+'"'+(x.done?' checked':'')+'><span><small>'+esc(x.where||'위치 없음')+(x.width?' · '+x.width+'px':'')+(x.author?' · '+esc(x.author):'')+(x.at?' · '+esc(x.at.slice(0,10)):'')+'</small>'+esc(x.text)+'</span></label></li>').join('')+'</ol>'+
        (list.some(x=>x.done)?'<button type="button" class="button" id="review-clear">완료한 의견 정리</button>':''):'');
  }
  function refreshFeedback(project,message){
    const box=byId('review-box');
    if(box)box.innerHTML=renderFeedback(project);
    if(message)byId('review-status').textContent=message;
    save(project);
  }
  function importReview(text,source){
    const project=active();
    try{
      const data=parseReview(text);
      const other=data.project&&data.project!==project.id;
      if(other&&!confirm('이 의견 파일은 다른 프로젝트에서 만든 확인용 파일의 의견입니다. 그래도 지금 프로젝트에 넣을까요?'))return;
      const {added,skipped}=addReview(project,data);
      log(project,'고객 의견 '+added+'건 불러옴');
      refreshFeedback(project,source+'에서 의견 '+added+'건을 불러왔습니다.'+(skipped?' 이미 있는 '+skipped+'건은 건너뛰었습니다.':''));
    }catch(error){byId('review-status').textContent=error instanceof SyntaxError?'파일 형식을 읽지 못했습니다.':error.message;}
  }
  document.addEventListener('click',event=>{
    const id=event.target.closest('button')?.id;
    const project=active();
    if(id==='export-review'){
      if(!project.brand.trim()||!project.products.some(x=>x.name?.trim())){report('고객 확인용 파일을 만들려면 브랜드명과 상품을 한 개 이상 입력하세요.','error');return;}
      const link=document.createElement('a');
      link.href=URL.createObjectURL(new Blob([reviewHtml(project)],{type:'text/html;charset=utf-8'}));
      link.download=(project.brand||'store').replace(/[\\/:*?"<>|]+/g,'')+'-고객확인-'+today()+'.html';
      link.click();setTimeout(()=>URL.revokeObjectURL(link.href),4000);
      log(project,'고객 확인용 파일 내보냄');save(project);
      report('고객 확인용 파일을 내려받았습니다. 메일이나 메신저로 고객에게 보내 주세요.');
    }
    if(id==='review-pick')byId('review-file').click();
    if(id==='review-read')importReview(byId('review-text').value,'붙여 넣은 글');
    if(id==='review-clear'&&confirm('완료한 의견을 목록에서 지울까요?')){project.feedback=project.feedback.filter(x=>!x.done);refreshFeedback(project,'완료한 의견을 정리했습니다.');}
  });
  document.addEventListener('change',async event=>{
    if(event.target.id==='review-file'&&event.target.files[0]){
      const file=event.target.files[0];event.target.value='';
      if(file.size>5*1024*1024){byId('review-status').textContent='의견 파일이 너무 큽니다.';return;}
      importReview(await file.text(),'의견 파일');
    }
    const index=event.target.dataset?.reviewDone;
    if(index!==undefined){
      const project=active(),item=project.feedback[+index];
      if(item){item.done=event.target.checked;refreshFeedback(project);}
    }
  });
  window.StudioFeedback={renderFeedback,reviewHtml,parseReview};
})();
