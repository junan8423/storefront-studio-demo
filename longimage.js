'use strict';
// Long detail image (860px wide) for image-based channels such as Smart Store, without a server.
// The product description is laid out at 430 CSS px (the phone layout) in a hidden frame and drawn at 2x,
// so body text (16px) lands at 32px in the image and stays readable when the 860px image is shown on a phone.
// Each slice is drawn by putting the laid-out sections into an SVG foreignObject; fonts and photos are
// embedded as data URLs because an SVG image may not load anything from outside.
(function(){
  const dialog=byId('long-image');
  if(!dialog)return;
  const WIDTH=430,SCALE=2;
  const fontCache=new Map();
  let result=null,busy=false;
  const current=()=>{const p=active();return {project:p,product:p.products.find(x=>x.id===productId)};};

  // ---- fonts ----
  function ranges(text){
    const m=/unicode-range:\s*([^;}]+)/.exec(text);
    if(!m)return null;
    return m[1].split(',').map(r=>{
      const v=r.trim().replace(/^U\+/i,'');
      if(v.includes('?'))return [parseInt(v.replace(/\?/g,'0'),16),parseInt(v.replace(/\?/g,'f'),16)];
      const [a,b]=v.split('-');return [parseInt(a,16),parseInt(b||a,16)];
    });
  }
  async function dataUrl(url){
    if(fontCache.has(url))return fontCache.get(url);
    const task=fetch(url,{mode:'cors',credentials:'omit'}).then(r=>{if(!r.ok)throw Error(r.status);return r.blob();})
      .then(blob=>new Promise((resolve,reject)=>{const f=new FileReader();f.onload=()=>resolve(f.result);f.onerror=()=>reject(f.error);f.readAsDataURL(blob);}));
    fontCache.set(url,task);
    task.catch(()=>fontCache.delete(url));
    return task;
  }
  // Only the @font-face blocks whose unicode-range covers a character on the page are kept, so a Korean
  // font split into many subsets adds a few files rather than all of them.
  async function embeddedFonts(p,text){
    const codes=new Set([...text].map(c=>c.codePointAt(0)));
    const used=r=>!r||r.some(([a,b])=>{for(const c of codes)if(c>=a&&c<=b)return true;return false;});
    const hrefs=[...api.fontLinks(p).matchAll(/rel="stylesheet" href="([^"]+)"/g)].map(m=>m[1].replace(/&amp;/g,'&'));
    let css='',failed=0;
    for(const href of hrefs){
      let sheet;
      try{const r=await fetch(href,{mode:'cors',credentials:'omit'});if(!r.ok)throw Error(r.status);sheet=await r.text();}catch{failed++;continue;}
      for(const block of sheet.match(/@font-face\s*{[^}]*}/g)||[]){
        if(!used(ranges(block)))continue;
        const m=/url\(\s*['"]?([^'")]+)['"]?\s*\)/.exec(block);
        if(!m)continue;
        try{css+=block.replace(m[0],'url("'+await dataUrl(new URL(m[1],href).href)+'")')+'\n';}catch{failed++;}
      }
    }
    return {css:api.fontRule(p)+css,failed};
  }

  // ---- layout ----
  function bodyHtml(p,product){
    const kit=api.sections;
    const list=detailList(p,product).map(s=>{
      if(s.type==='faq')return {...s,v:'b'}; // closed answers would be lost in a picture
      if(s.type==='video')return s.image?{...s,url:''}:null; // a video cannot be drawn; its cover photo can
      return s;
    }).filter(Boolean);
    const ctx={esc,preview:false,cta:label=>'<span class="sx-cta-btn">'+esc(label)+'</span>',src:data=>data};
    const body=list.map((s,i)=>kit.render(s,ctx,i)).filter(Boolean);
    if(api.isHf(p.industry,product)&&product.reviewNo&&body.length)body.unshift('<p class="sf-review">건강기능식품 표시 · 광고 심의필 · 심의번호 '+esc(product.reviewNo)+'</p>');
    const skipped=product.sections.filter(s=>s.type==='video'&&!s.image&&s.url).length;
    return {html:body.join('\n').replace(/ loading="lazy"/g,''),skipped};
  }
  function css(p,fonts){
    return fonts+detailCommonCss(p)+
      '\nhtml,body{margin:0;padding:0;background:'+api.tokens(p).page+'}\n.sf-detail{box-sizing:border-box;width:'+WIDTH+'px;max-width:none;margin:0;padding:28px 20px 40px;--sx-gutter:20px}\n'+
      '.sf-detail .sx-cta-btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 24px;border-radius:var(--rBtn);background:var(--accent);color:var(--onAccent);font-weight:700}\n';
  }
  function frameFor(doc){
    return new Promise((resolve,reject)=>{
      const frame=document.createElement('iframe');
      frame.setAttribute('aria-hidden','true');frame.setAttribute('sandbox','allow-same-origin');frame.tabIndex=-1;
      frame.style.cssText='position:fixed;left:-10000px;top:0;width:'+WIDTH+'px;height:400px;border:0;visibility:hidden';
      frame.onload=()=>resolve(frame);frame.onerror=reject;
      frame.srcdoc=doc;document.body.append(frame);
    });
  }
  async function settle(win){
    const d=win.document;
    await Promise.all([...d.images].map(img=>img.decode().catch(()=>{})));
    await d.fonts.ready;
  }
  // Slices end at section edges. A section taller than the limit is cut inside it, at the lowest point that
  // no row, paragraph, photo or heading crosses, so no line of text is split between two images.
  function cut(boxes,atoms,total,max){
    const out=[];let top=0;
    const free=y=>!atoms.some(a=>a.top<y-1&&a.bottom>y+1);
    const inside=limit=>{
      let best=0;
      for(const a of atoms){const y=a.bottom+2;if(y>top+max*.4&&y<=limit&&y>best&&free(y))best=y;}
      return best||limit;
    };
    for(const box of boxes){
      while(box.bottom-top>max){
        if(box.top>top&&box.top-top>=max*.35&&box.top-top<=max){out.push([top,box.top]);top=box.top;continue;}
        const y=inside(top+max);out.push([top,y]);top=y;
      }
    }
    if(total>top)out.push([top,total]);
    return out.filter(([a,b])=>b-a>4);
  }
  function svgFor(root,styles,top,height){
    const detail=root.cloneNode(false);
    const kids=[...root.children];
    const base=root.getBoundingClientRect().top;
    let first=true;
    for(const kid of kids){
      const r=kid.getBoundingClientRect(),a=r.top-base,b=r.bottom-base;
      if(b<top||a>top+height)continue;
      const copy=kid.cloneNode(true);
      if(first){
        const spacer=root.ownerDocument.createElement('div');
        const pad=parseFloat(getComputedStyle(root).paddingTop)||0;
        spacer.style.height=Math.max(0,a-pad)+'px';
        copy.style.marginTop='0';
        detail.append(spacer);first=false;
      }
      detail.append(copy);
    }
    const xml=new XMLSerializer().serializeToString(detail);
    // The SVG keeps the 430px size: vw units and media queries inside resolve against it, as in the frame.
    return '<svg xmlns="http://www.w3.org/2000/svg" width="'+WIDTH+'" height="'+height+'">'+
      '<foreignObject x="0" y="0" width="'+WIDTH+'" height="'+height+'"><div xmlns="http://www.w3.org/1999/xhtml" style="width:'+WIDTH+'px;height:'+height+'px;overflow:hidden">'+
      '<style>'+styles.replace(/<\/style/gi,'<\\/style')+'</style><div style="margin-top:'+(-top)+'px">'+xml+'</div></div></foreignObject></svg>';
  }
  function draw(svg,height,background,type){
    return new Promise((resolve,reject)=>{
      const img=new Image();
      // A blob: URL would taint the canvas in Chrome; a data: URL with nothing external does not.
      const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
      img.onload=()=>{
        try{
          const canvas=document.createElement('canvas');
          canvas.width=WIDTH*SCALE;canvas.height=Math.ceil(height*SCALE);
          const c=canvas.getContext('2d');
          c.fillStyle=background;c.fillRect(0,0,canvas.width,canvas.height);
          c.drawImage(img,0,0,canvas.width,canvas.height);
          canvas.toBlob(blob=>blob?resolve(blob):reject(Error('이미지를 만들지 못했습니다.')),type,.9);
        }catch(error){reject(error);}
      };
      img.onerror=()=>reject(Error('이미지를 그리지 못했습니다.'));
      img.src=url;
    });
  }
  async function make(){
    const {project,product}=current();
    if(!product||busy)return;
    busy=true;result=null;
    const status=byId('li-status'),button=byId('li-make');
    button.disabled=true;byId('li-zip').disabled=true;byId('li-list').innerHTML='';
    let frame;
    try{
      const p=api.normalize(project),item=p.products.find(x=>x.id===product.id);
      const max=Number(byId('li-max').value)/SCALE,type=byId('li-type').value;
      status.textContent='서체를 준비하고 있습니다…';
      const {html,skipped}=bodyHtml(p,item);
      const text=html.replace(/<[^>]+>/g,' ').replace(/&[a-z#0-9]+;/gi,' ');
      const fonts=await embeddedFonts(p,text);
      const styles=css(p,fonts.css);
      status.textContent='화면을 배치하고 있습니다…';
      frame=await frameFor('<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>'+styles+'</style></head><body><div class="'+detailClass(p)+'">'+html+'</div></body></html>');
      await settle(frame.contentWindow);
      const root=frame.contentDocument.querySelector('.sf-detail');
      const base=root.getBoundingClientRect().top;
      const total=Math.ceil(root.getBoundingClientRect().height);
      const boxes=[...root.children].map(k=>{const r=k.getBoundingClientRect();return {top:Math.floor(r.top-base),bottom:Math.ceil(r.bottom-base)};});
      const atoms=[...root.querySelectorAll('li,tr,figure,img,p,h2,h3,header,dt,dd,details,blockquote,table')].map(k=>{const r=k.getBoundingClientRect();return {top:r.top-base,bottom:r.bottom-base};});
      const slices=cut(boxes,atoms,total,max);
      const background=api.tokens(p).page,ext=type==='image/png'?'png':'jpg';
      const id=(item.id.replace(/[^a-z0-9-]/gi,'').slice(0,40)||'product');
      const files=[];
      for(const [n,[a,b]] of slices.entries()){
        status.textContent='이미지 '+(n+1)+' / '+slices.length+'장을 그리고 있습니다…';
        const blob=await draw(svgFor(root,styles,a,b-a),b-a,background,type);
        files.push({name:id+'_'+String(n+1).padStart(2,'0')+'_860.'+ext,blob,height:Math.ceil((b-a)*SCALE)});
      }
      result={files,product:item,project:p,skipped,fontsFailed:fonts.failed,total:total*SCALE};
      render();
      status.textContent='이미지 '+files.length+'장을 만들었습니다 (가로 860px, 전체 세로 '+(total*SCALE).toLocaleString('ko-KR')+'px).'+
        (fonts.failed?' 서체 일부를 받지 못해 기본 서체로 그렸습니다. 인터넷 연결을 확인하고 다시 만드세요.':'');
      byId('li-zip').disabled=false;
    }catch(error){
      status.textContent='만들지 못했습니다: '+(error&&error.message||error)+'. 크롬 최신 버전에서 다시 시도하세요.';
    }finally{
      frame?.remove();busy=false;button.disabled=false;
    }
  }
  function render(){
    const list=byId('li-list');
    list.querySelectorAll('img').forEach(img=>URL.revokeObjectURL(img.src));
    list.innerHTML=result.files.map((f,i)=>'<li><img src="'+URL.createObjectURL(f.blob)+'" alt="'+(i+1)+'번째 상세 이미지" width="430"><span>'+esc(f.name)+' · 860×'+f.height+' · '+Math.ceil(f.blob.size/1024).toLocaleString('ko-KR')+' KB</span></li>').join('');
  }
  async function zip(){
    if(!result)return;
    const {files,product,project,skipped}=result;
    const entries=[];
    for(const f of files)entries.push(['smartstore-860/'+f.name,new Uint8Array(await f.blob.arrayBuffer())]);
    const guide='﻿'+`상세 이미지 · ${project.brand} · ${product.name}

가로 860px, ${files.length}장 (위에서부터 번호 순서). 섹션이 끝나는 곳에서 나눴습니다.

쓰는 곳
- 스마트스토어: 상품 등록 → 상세설명 → SmartEditor ONE에서 사진을 번호 순서대로 올립니다. 가로 860px는 업계 관행입니다.
- 쿠팡 등 다른 오픈마켓: 마켓마다 상세 이미지 규격이 다릅니다. [확인 필요: 마켓 규격] 올리기 전에 판매자 센터 안내를 확인하세요.
- 카페24 자사몰: 이미지보다 "카페24 상세 ZIP"(HTML + 공통 CSS)을 권합니다. 글자가 검색, 번역, 확대, 화면 낭독기에 남습니다.
  카페24에서 오픈마켓으로 상품을 보낼 때 마켓 규격보다 큰 이미지는 잘리거나 줄어들 수 있습니다.

확인할 것
- 이미지 안 글자는 검색되지 않습니다. 상품명, 가격, 옵션, 상품 정보 고시, 배송·교환 안내는 마켓 입력 칸에 따로 적습니다.
- 휴대폰 폭에서 읽히도록 휴대폰 화면 크기로 배치해 두 배로 그렸습니다(본문 글자 32px).
${skipped?'- 동영상 섹션 '+skipped+'개는 사진이 없어 빠졌습니다. 영상은 마켓의 동영상 칸에 따로 올리세요.\n':''}${api.isHf(project.industry,product)?'- 건강기능식품 상세는 광고 자율심의 대상입니다. 심의받은 내용과 같은지 확인하세요.\n':''}
파일
${files.map(f=>'- smartstore-860/'+f.name+' · 860×'+f.height).join('\n')}
`;
    entries.unshift(['README.txt',guide]);
    const blob=packFiles(entries);
    const link=document.createElement('a');
    link.href=URL.createObjectURL(blob);
    link.download=((project.brand||'store')+'-'+product.name).replace(/[<>:"/\\|?*\u0000-\u001f]/g,'-').slice(0,60)+'-860.zip';
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    log(active(),'상세 이미지 860px '+files.length+'장 저장 · '+product.name);
    report('상세 이미지 ZIP을 저장했습니다.');
  }
  function open(){
    const {product}=current();
    if(!product)return;
    result=null;
    byId('li-product').textContent=product.name;
    byId('li-status').textContent='';byId('li-list').innerHTML='';byId('li-zip').disabled=true;
    dialog.showModal();
    byId('li-make').focus();
  }
  document.addEventListener('click',event=>{if(event.target.closest('#li-open'))open();});
  byId('li-make').addEventListener('click',make);
  byId('li-zip').addEventListener('click',zip);
  byId('li-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{byId('li-list').querySelectorAll('img').forEach(img=>URL.revokeObjectURL(img.src));byId('li-list').innerHTML='';result=null;byId('li-open')?.focus();});
})();
