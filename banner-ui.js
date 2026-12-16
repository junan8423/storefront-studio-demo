'use strict';
// 배너 tab, browser only (DESIGN.md 21). One form (time window, audience, benefit, conditions, copy, link)
// draws every chosen size at once; one button saves the PNGs, the strip banner HTML and a Cafe24 guide.
(function(){
  if(typeof StudioBannerKit!=='function')return;
  const kit=StudioBannerKit();
  let selected='',showSafe=true,drawTimer=0,drawRun=0;
  const results={}; // size key -> {overflow, original}
  // Approved 3번 originals (콘텐츠 tab) replace the drawn PNG for their size, byte for byte.
  const ck=typeof StudioCreativeKit==='function'?StudioCreativeKit():null;
  const originalOf=(p,b,s)=>{const o=p.creative&&p.creative.originals&&p.creative.originals[b.id];return o&&o[s.key]||null;};

  const list=p=>Array.isArray(p.banners)?p.banners:(p.banners=[]);
  const current=p=>list(p).find(b=>b.id===selected)||list(p)[0]||null;
  const clean=b=>api.normalize({banners:[b]}).banners[0]||b;
  const sizesOf=p=>kit.sizesFor(p.bannerSizes||[]);
  const chosen=(p,b)=>sizesOf(p).filter(s=>b.sizes.includes(s.key));
  const pad=n=>String(n).padStart(2,'0');
  const stamp=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes());
  const fileSafe=v=>String(v||'').replace(/[\\/:*?"<>|\u0000-\u001f]+/g,'').replace(/\s+/g,'-').slice(0,40)||'banner';
  const isHealth=p=>p.industry==='health';

  function blank(){
    const d=new Date();d.setMinutes(0,0,0);
    return {id:uid(),name:'',start:stamp(d),end:'',target:'all',benefit:'percent',value:'',sizes:kit.PRESETS.filter(s=>s.on).map(s=>s.key),strip:true,main:true,created:today()};
  }
  function wording(p,b){
    if(!window.StudioRules)return [];
    const items=[['name','행사명',b.name],['label','보조 문구',b.label],['value','혜택 값',b.value],['cta','버튼 문구',b.cta]].map(([k,l,t])=>[k,l,t]);
    return StudioRules.checkText(items,p.industry).map(f=>f.label+' "'+f.words.join(', ')+'" — '+f.category);
  }
  function checks(p,b){
    const over=chosen(p,b).map(s=>results[s.key]&&results[s.key].overflow?s.label:'').filter(Boolean).join(', ');
    const out=kit.check(b,{overflow:over,wording:wording(p,b)});
    if(chosen(p,b).length===0)out.push({level:'stop',text:'사이즈를 하나 이상 고르세요.'});
    chosen(p,b).forEach(s=>{
      const o=originalOf(p,b,s);if(!o)return;
      if(ck&&o.copyKey&&o.copyKey!==ck.bannerCopyKey(b,kit))out.push({level:'warn',text:s.label+': 3번 원본을 받은 뒤 문구 · 기간 · 링크가 바뀌었습니다. ZIP에는 원본이 그대로 들어가니, 바뀐 내용이 필요하면 콘텐츠 탭에서 다시 요청하세요.'});
      else out.push({level:'info',text:s.label+': 3번 승인 원본(판 '+o.revision+')을 받은 그대로 씁니다.'});
    });
    return out;
  }

  // ---------- markup ----------
  const inp=(key,label,value,{type='text',max=40,placeholder='',help='',list:dl=''}={})=>
    '<label class="field" for="bn-f-'+key+'">'+label+'<input id="bn-f-'+key+'" data-bn="'+key+'" type="'+type+'" autocomplete="off"'+(type==='text'||type==='url'?' maxlength="'+max+'"':'')+
    ' value="'+esc(value)+'" placeholder="'+esc(placeholder)+'"'+(dl?' list="'+dl+'"':'')+(type==='url'?' inputmode="url" spellcheck="false"':'')+'>'+(help?'<small>'+esc(help)+'</small>':'')+'</label>';
  const sel=(key,label,value,options)=>'<label class="field" for="bn-f-'+key+'">'+label+'<select id="bn-f-'+key+'" data-bn="'+key+'">'+
    Object.entries(options).map(([k,v])=>'<option value="'+esc(k)+'"'+(k===value?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>';
  const chk=(key,label,value)=>'<label class="check"><input type="checkbox" data-bn="'+key+'"'+(value?' checked':'')+'><span>'+esc(label)+'</span></label>';

  function listHtml(p){
    const items=list(p).map(clean);
    if(!items.length)return '<p class="bn-empty">아직 배너가 없습니다. "새 배너"를 눌러 기간 · 대상 · 혜택을 넣으면 고른 사이즈가 한 번에 그려집니다.</p>';
    const order={live:0,soon:1,draft:2,done:3};
    const rows=items.slice().sort((a,b)=>order[kit.status(a)]-order[kit.status(b)]||(a.start||'').localeCompare(b.start||''));
    const cur=current(p);
    const over=kit.overlaps(items);
    return '<ul class="bn-list" aria-label="배너 목록">'+rows.map(b=>{const st=kit.status(b);
      return '<li><button type="button" class="bn-item" data-bn-pick="'+esc(b.id)+'" aria-pressed="'+String(cur&&cur.id===b.id)+'">'+
        '<span class="bn-st s-'+st+'">'+kit.STATUS[st]+'</span><b>'+esc(kit.title(b))+'</b><small>'+esc(kit.period(b)||'기간 미정')+'</small></button></li>';}).join('')+'</ul>'+
      (over.length?'<p class="bn-warn" role="status">기간이 겹칩니다: '+over.map(([a,b])=>'"'+esc(kit.title(a))+'"와 "'+esc(kit.title(b))+'"').join(', ')+'. 같은 자리(띠 · 메인)에는 시작이 늦은 배너가 보입니다.</p>':'');
  }
  function routes(p){
    const r=[['#','홈']];
    (p.pages&&p.pages.events||[]).filter(e=>e.title).forEach(e=>r.push(['#pg/event/'+e.id,'이벤트 · '+e.title]));
    p.products.filter(x=>x.name&&x.name.trim()).slice(0,20).forEach(x=>r.push(['#p/'+x.id,'상품 · '+x.name]));
    return '<datalist id="bn-routes">'+r.map(([v,l])=>'<option value="'+esc(v)+'">'+esc(l)+'</option>').join('')+'</datalist>';
  }
  function sizesHtml(p,b){
    return '<fieldset class="bn-sizes"><legend>사이즈</legend><ul>'+sizesOf(p).map(s=>'<li><label class="check"><input type="checkbox" data-bn-size="'+esc(s.key)+'"'+(b.sizes.includes(s.key)?' checked':'')+'><span>'+
        esc(s.label)+' <small>'+(s.html?'HTML · 40px':s.w+'×'+s.h)+(s.use==='ad'?' · 광고':'')+'</small></span></label>'+
        (s.custom?'<button type="button" class="bn-x" data-bn-size-del="'+esc(s.key)+'" aria-label="'+esc(s.label)+' 사이즈 지우기">×</button>':'')+'</li>').join('')+'</ul>'+
      ((p.bannerSizes||[]).length<kit.LIMIT.sizes?'<div class="bn-size-add"><label class="field" for="bn-new-label">사이즈 이름<input id="bn-new-label" maxlength="20" placeholder="예) 목록 상단"></label>'+
        '<label class="field" for="bn-new-w">가로 px<input id="bn-new-w" type="number" min="'+kit.LIMIT.minSide+'" max="'+kit.LIMIT.maxSide+'" inputmode="numeric"></label>'+
        '<label class="field" for="bn-new-h">세로 px<input id="bn-new-h" type="number" min="'+kit.LIMIT.minSide+'" max="'+kit.LIMIT.maxSide+'" inputmode="numeric"></label>'+
        '<button type="button" class="button" id="bn-size-add">사이즈 추가</button></div>'+
        '<small class="hint">쓰는 카페24 스킨의 배너 자리 크기를 넣으면 이 프로젝트에 저장됩니다. 크기는 스킨 편집 화면의 이미지 크기나 원래 배너 파일에서 확인합니다.</small>':'')+'</fieldset>';
  }
  function previewsHtml(p,b){
    return '<div class="bn-previews">'+chosen(p,b).map(s=>'<figure data-size="'+esc(s.key)+'">'+
      (s.html?'<div class="bn-strip-demo" id="bn-strip-demo" role="img" aria-label="상단 띠 배너 미리보기"></div>':
        '<canvas id="bn-c-'+esc(s.key)+'" width="'+s.w+'" height="'+s.h+'" role="img" aria-label="'+esc(s.label)+' 배너 미리보기"></canvas>')+
      '<figcaption>'+esc(s.label)+' · '+(s.html?'HTML':s.w+'×'+s.h)+'<span class="bn-badge" data-badge="'+esc(s.key)+'"></span></figcaption></figure>').join('')+'</div>';
  }
  function checksHtml(p,b){
    const out=checks(p,b),stop=out.some(x=>x.level==='stop'),warn=out.filter(x=>x.level==='warn').length;
    return '<section id="bn-checks" class="wording" data-state="'+(stop?'high':warn?'check':'ok')+'" aria-live="polite"><h3>3초 점검 · '+
      (stop?'ZIP 전에 고칠 것 있음':warn?'확인할 것 '+warn+'건':'통과')+'</h3>'+
      (out.length?'<ul>'+out.map(x=>'<li class="bn-c-'+x.level+'"><b>'+({stop:'막힘',warn:'확인',info:'안내'})[x.level]+'</b> '+esc(x.text)+'</li>').join('')+'</ul>':'<p class="hint">무엇을 · 얼마에 · 언제까지가 읽힙니다.</p>')+'</section>';
  }
  function render(p){
    const b0=current(p);
    const head='<h3>배너 빠른 제작</h3><p class="hint">기간 · 대상 · 혜택을 넣으면 고른 사이즈가 한 번에 그려집니다. 스튜디오 상점(오른쪽 미리보기)에는 기간 안에만 보입니다.</p>'+
      '<div class="actions bn-tools"><button type="button" class="button" id="bn-new">＋ 새 배너</button>'+
      (b0?'<button type="button" class="button" id="bn-dup">복제</button><button type="button" class="button danger" id="bn-del">삭제</button>':'')+'</div>'+
      '<div id="bn-list-box">'+listHtml(p)+'</div>';
    if(!b0)return head;
    selected=b0.id;
    const b=clean(b0),events=(p.pages&&p.pages.events||[]).filter(e=>e.title&&e.promo);
    const products=Object.fromEntries([['','사진 없음 (숫자형)'],...p.products.filter(x=>x.name&&x.name.trim()&&x.image).map(x=>[x.id,x.name])]);
    return head+
      '<div class="bn-form">'+
      '<fieldset><legend>1 · 기간</legend><div class="field-row">'+inp('start','시작',b.start,{type:'datetime-local'})+inp('end','종료',b.end,{type:'datetime-local'})+'</div>'+
        '<div class="bn-quick" role="group" aria-label="종료 빠르게 정하기">'+[['today','오늘 23:59'],['3','3일'],['7','7일'],['month','이번 달 말']].map(([k,l])=>'<button type="button" class="chip" data-bn-end="'+k+'">'+l+'</button>').join('')+'</div></fieldset>'+
      '<fieldset><legend>2 · 대상</legend>'+sel('target','누구에게',b.target,kit.TARGETS)+
        (b.target==='grade'?inp('grade','회원 등급 이름',b.grade,{max:20,placeholder:'예) VIP'}):'')+
        (b.target==='products'?inp('scope','상품 · 분류 이름',b.scope,{max:40,placeholder:'예) 세트 상품'}):'')+'</fieldset>'+
      '<fieldset><legend>3 · 혜택</legend><div class="field-row">'+sel('benefit','종류',b.benefit,Object.fromEntries(Object.entries(kit.BENEFITS).map(([k,v])=>[k,v.name])))+
        inp('value','값',b.value,{max:16,placeholder:kit.BENEFITS[b.benefit].hint})+'</div>'+
        inp('label','숫자 옆 보조 문구 (선택)',b.label,{max:16,placeholder:kit.label({...b,label:''})||'예) 세트 할인'})+'</fieldset>'+
      '<fieldset><legend>4 · 조건</legend><div class="field-row">'+inp('min','최소 금액',b.min,{max:30,placeholder:'예) 3만원 이상'})+
        sel('stack','다른 혜택과 중복',b.stack,{'':'정하지 않음',yes:'중복 적용 가능',no:'중복 적용 불가'})+'</div>'+
        inp('limit','선착순 · 수량',b.limit,{max:30,placeholder:'예) 선착순 500명'})+'</fieldset>'+
      '<fieldset><legend>5 · 문구</legend>'+inp('name','행사명 (18자 이내)',b.name,{max:30,placeholder:'예) 주말 한정 쿠폰'})+
        inp('cta','버튼 문구 (동사형)',b.cta,{max:14,placeholder:kit.BENEFITS[b.benefit].cta})+'</fieldset>'+
      '<fieldset><legend>6 · 연결</legend>'+inp('url','누르면 갈 주소',b.url,{max:500,placeholder:'https:// 또는 목록에서 고르기',list:'bn-routes',help:'카페24 주소(https://)나 이 상점 안 화면(#로 시작)을 넣습니다.'})+routes(p)+
        chk('utm','광고 사이즈 파일 주소에 UTM 붙이기',b.utm)+
        (b.utm?inp('campaign','캠페인 이름 (utm_campaign)',b.campaign,{max:40,placeholder:'banner-'+(b.start||today()).slice(0,10)}):'')+
        '<small class="hint">사이트 안 배너에는 UTM을 붙이지 않습니다. GA4에서 원래 유입 경로가 덮어써지기 때문입니다.</small></fieldset>'+
      '<details class="bn-more"><summary>색 · 사진 · 사이트 노출 · 이벤트에서 불러오기</summary>'+
        '<div class="field-row"><label class="field" for="bn-f-color">배경색<input id="bn-f-color" data-bn="color" type="color" value="'+esc(b.color||api.tokens(p).accent)+'"></label>'+
        sel('image','사진',b.image,products)+'</div>'+
        (b.color?'<button type="button" class="button" id="bn-color-reset">브랜드 강조색으로 되돌리기</button>':'')+
        chk('strip','기간 안에 상점 상단 띠 배너로 보이기',b.strip)+chk('main','기간 안에 상점 홈 첫 배너로 보이기',b.main)+
        (events.length?'<label class="field" for="bn-import">이벤트에서 불러오기<select id="bn-import"><option value="">고르세요</option>'+events.map(e=>'<option value="'+esc(e.id)+'">'+esc(e.title)+'</option>').join('')+'</select><small>이벤트의 기간 · 혜택 · 조건 · 색을 이 배너로 복사합니다.</small></label>':'')+
      '</details></div>'+
      sizesHtml(p,b)+
      '<label class="check"><input type="checkbox" id="bn-safe"'+(showSafe?' checked':'')+'><span>안전 영역 점선 보기 (미리보기에만)</span></label>'+
      '<div id="bn-preview-box">'+previewsHtml(p,b)+'</div>'+
      '<div id="bn-check-box">'+checksHtml(p,b)+'</div>'+
      '<div class="actions"><button type="button" class="button primary" id="bn-zip"'+(kit.blocking(b)||!chosen(p,b).length?' aria-disabled="true"':'')+'>배너 ZIP 받기</button></div>'+
      '<p class="hint" id="bn-status" role="status">사이즈별 PNG, 상단 띠 배너 HTML, 카페24 적용 안내(README)를 한 번에 받습니다.</p>';
  }

  // ---------- canvas ----------
  function fit(ctx,text,weight,face,width,max,min){
    let s=Math.round(max);
    while(s>min){ctx.font=weight+' '+s+'px '+face;if(ctx.measureText(text).width<=width)break;s-=1;}
    ctx.font=weight+' '+s+'px '+face;
    return {size:s,ok:ctx.measureText(text).width<=width};
  }
  function pill(ctx,x,y,text,size,fg,bg,face,weight=700){
    ctx.font=weight+' '+size+'px '+face;
    const w=ctx.measureText(text).width+size*1.3,h=size*1.9;
    ctx.fillStyle=bg;ctx.beginPath();ctx.roundRect(x,y,w,h,h/2);ctx.fill();
    ctx.fillStyle=fg;ctx.textBaseline='middle';ctx.fillText(text,x+size*.65,y+h/2+size*.04);ctx.textBaseline='alphabetic';
    return {w,h};
  }
  function cover(ctx,img,x,y,w,h,r){
    const s=Math.max(w/img.width,h/img.height),iw=img.width*s,ih=img.height*s;
    ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.clip();ctx.drawImage(img,x+(w-iw)/2,y+(h-ih)/2,iw,ih);ctx.restore();
  }
  // Whole product in a rounded panel: the image is fitted (not cropped) and the panel takes the colour of
  // the photo's left and right edges, so plain studio backgrounds blend in.
  function panel(ctx,img,x,y,w,h,r){
    let fill='#f2f4f7';
    try{const c=document.createElement('canvas');c.width=2;c.height=8;const g=c.getContext('2d');const e=Math.max(1,img.width*.02);
      g.drawImage(img,0,0,e,img.height,0,0,1,8);g.drawImage(img,img.width-e,0,e,img.height,1,0,1,8);
      const d=g.getImageData(0,0,2,8).data;let R=0,G=0,B=0;for(let i=0;i<d.length;i+=4){R+=d[i];G+=d[i+1];B+=d[i+2];}
      fill='rgb('+Math.round(R/16)+','+Math.round(G/16)+','+Math.round(B/16)+')';}catch{}
    const s=Math.min(w/img.width,h/img.height),iw=img.width*s,ih=img.height*s;
    ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.clip();ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);
    ctx.drawImage(img,x+(w-iw)/2,y+(h-ih)/2,iw,ih);ctx.restore();
  }
  // Draws one banner. Returns true when something had to shrink below its minimum (text may crowd).
  function paint(canvas,p,b,size,img,safeLine){
    const t=api.tokens(p),bg=b.color||t.accent,fg=kit.onColor(bg),soft=fg==='#ffffff'?'rgba(255,255,255,.18)':'rgba(17,17,17,.1)';
    const W=size.w,H=size.h,ctx=canvas.getContext('2d');canvas.width=W;canvas.height=H;
    const sf=kit.safeOf(size),sx=W*sf.left,sy=H*sf.top,sw=W*(1-sf.left-sf.right),sh=H*(1-sf.top-sf.bottom);
    ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    const x=kit.hero(b),lab=x&&!x.word?kit.label(b):'',cond=kit.conditionLine(b),cta=kit.cta(b),name=b.name||'행사명';
    const head=t.heading,body=t.body;
    let over=false;
    const shape=kit.shape(W,H);
    ctx.fillStyle=fg;
    if(shape==='strip'){
      const s=sh*.5,line=[name,x?x.n+x.u+(lab?' '+lab:''):'',b.end?kit.period({end:b.end}):''].filter(Boolean).join('  ·  ');
      // The button never outgrows the line: it takes the line's final size.
      let bs=Math.round(s*.62);ctx.font='800 '+bs+'px '+head;let cw=ctx.measureText(cta).width+bs*1.3;
      const r=fit(ctx,line,800,head,sw-cw-s*.6,s,Math.max(12,s*.5));over=over||!r.ok;
      bs=Math.min(bs,Math.round(r.size*.95));ctx.font='800 '+bs+'px '+head;cw=ctx.measureText(cta).width+bs*1.3;
      ctx.font='800 '+r.size+'px '+head;ctx.textBaseline='middle';ctx.fillText(line,sx,sy+sh/2);ctx.textBaseline='alphabetic';
      pill(ctx,sx+sw-cw,sy+sh/2-bs*.95,cta,bs,bg,fg,head,800);
    }else{
      const photo=img&&(shape==='wide'||H>=W);
      const textW=shape==='wide'&&photo?sw*.56:sw;
      const unit=shape==='wide'?sh:Math.min(sw,sh);
      // Each line: [height, draw(y)] in units of the block; scaled down together if the stack is too tall.
      const plan=scale=>{
        const k=Math.round(unit*(shape==='wide'?.12:.085)*scale),heroS=Math.round(unit*(x&&x.word?.24:shape==='wide'?.52:.4)*scale),
          labS=Math.round(unit*(shape==='wide'?.1:.075)*scale),c=Math.round(unit*(shape==='wide'?.064:.05)*scale),btn=Math.round(unit*(shape==='wide'?.072:.058)*scale);
        return {k,heroS,labS,c,btn,total:k*1.5+(x?heroS*1.02:0)+(cond?c*2.6:0)+btn*2.6};
      };
      const room=photo&&shape!=='wide'?sh*.52:sh;
      let scale=1,m=plan(1);
      while(m.total>room&&scale>.5){scale-=.04;m=plan(scale);}
      if(m.total>room)over=true;
      const top=photo&&shape!=='wide'?sy+sh-room:sy;
      let y=top+Math.max(0,(room-m.total)/2);
      ctx.fillStyle=fg;
      const r1=fit(ctx,name,800,head,textW,m.k,Math.max(14,m.k*.6));over=over||!r1.ok;
      ctx.fillText(name,sx,y+m.k);y+=m.k*1.5;
      if(x){
        ctx.font='900 '+m.heroS+'px '+head;
        let hs=m.heroS;const unitS=()=>Math.round(hs*.42);
        const widthOf=()=>{ctx.font='900 '+hs+'px '+head;let w=ctx.measureText(x.n).width;if(x.u){ctx.font='800 '+unitS()+'px '+head;w+=ctx.measureText(x.u).width+hs*.04;}
          if(lab){ctx.font='800 '+m.labS+'px '+head;w+=ctx.measureText(lab).width+hs*.12;}return w;};
        while(widthOf()>textW&&hs>m.heroS*.4)hs-=2;
        if(widthOf()>textW)over=true;
        const base=y+hs*.86;
        ctx.font='900 '+hs+'px '+head;ctx.fillText(x.n,sx,base);let cx=sx+ctx.measureText(x.n).width;
        if(x.u){cx+=hs*.04;ctx.font='800 '+unitS()+'px '+head;ctx.fillText(x.u,cx,base);cx+=ctx.measureText(x.u).width;}
        if(lab){cx+=hs*.12;ctx.font='800 '+m.labS+'px '+head;ctx.fillText(lab,cx,base-hs*.08);}
        y+=hs*1.02+(m.heroS-hs);
      }
      if(cond){
        const r=fit(ctx,cond,700,body,textW-m.c*1.3,m.c,Math.max(12,m.c*.6));over=over||!r.ok;
        pill(ctx,sx,y+m.c*.3,cond,r.size,fg,soft,body);y+=m.c*2.6;
      }
      pill(ctx,sx,y+m.btn*.3,cta,m.btn,bg,fg,head,800);
      if(photo){
        if(shape==='wide'){const s=Math.min(sh,sw*.4);cover(ctx,img,sx+sw-s,sy+(sh-s)/2,s,s,Math.round(s*.04));}
        else panel(ctx,img,sx,sy,sw,sh-room-unit*.05,Math.round(unit*.03));
      }
    }
    if(safeLine){ctx.save();ctx.setLineDash([14,10]);ctx.lineWidth=Math.max(3,W/400);ctx.strokeStyle='#ff3b30';ctx.strokeRect(sx,sy,sw,sh);ctx.restore();}
    return over;
  }
  async function assets(p,b){
    const t=api.tokens(p);
    if(window.StudioAds)await StudioAds.loadFonts(p,t);
    const prod=b.image&&p.products.find(x=>x.id===b.image);
    return prod&&prod.image&&window.StudioAds?await StudioAds.loadImage(prod.image):null;
  }
  function stripHtml(b,bg){
    const fg=kit.onColor(bg);
    return '<div style="display:flex;align-items:center;min-height:40px;background:'+bg+';color:'+fg+';font:700 14px/1.3 '+getComputedStyle(document.body).fontFamily+'">'+
      '<span style="flex:1;min-width:0;padding:0 8px 0 16px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;text-align:center">'+esc(kit.stripText(b)||'행사명 · 혜택 · 종료일')+'</span>'+
      '<span aria-hidden="true" style="flex:none;width:44px;text-align:center;font-size:18px">×</span></div>';
  }
  // Preview of an applied original: the file itself, scaled to the canvas, with the safe area on top.
  async function drawOriginal(c,o,s){
    const img=await new Promise((done,fail)=>{const i=new Image();i.onload=()=>done(i);i.onerror=fail;i.src=o.data;}).catch(()=>null);
    const ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);
    if(img)ctx.drawImage(img,0,0,c.width,c.height);
    if(!showSafe)return;
    const r=kit.safeOf(s);ctx.save();ctx.setLineDash([14,10]);ctx.lineWidth=Math.max(3,c.width/400);ctx.strokeStyle='#ff3b30';
    ctx.strokeRect(c.width*r.left,c.height*r.top,c.width*(1-r.left-r.right),c.height*(1-r.top-r.bottom));ctx.restore();
  }
  async function draw(p){
    const run=++drawRun,raw=current(p);if(!raw)return;
    const b=clean(raw),img=await assets(p,b);
    if(run!==drawRun)return;
    for(const s of chosen(p,b)){
      if(s.html){const box=byId('bn-strip-demo');if(box)box.innerHTML=stripHtml(b,b.color||'#111827');results[s.key]={overflow:false};continue;}
      const c=byId('bn-c-'+s.key);if(!c)continue;
      const o=originalOf(p,b,s);
      if(o){results[s.key]={overflow:false,original:true};await drawOriginal(c,o,s);if(run!==drawRun)return;c.setAttribute('aria-label',s.label+' 배너 미리보기: 3번 승인 원본 '+o.width+'×'+o.height);continue;}
      results[s.key]={overflow:paint(c,p,b,s,img,showSafe)};
      c.setAttribute('aria-label',s.label+' 배너 미리보기: '+(kit.stripText(b)||'내용 없음')+(kit.conditionLine(b)?' · '+kit.conditionLine(b):''));
    }
    const out=checks(p,b);
    chosen(p,b).forEach(s=>{const el=document.querySelector('[data-badge="'+s.key+'"]');if(!el)return;
      const bad=results[s.key]&&results[s.key].overflow,orig=results[s.key]&&results[s.key].original;
      el.textContent=orig?' · 3번 원본':bad?' · 넘침 확인':' · 안전 영역 안';el.dataset.state=bad?'warn':'ok';});
    const box=byId('bn-check-box');if(box)box.innerHTML=checksHtml(p,b);
    const zip=byId('bn-zip');if(zip){const stop=out.some(x=>x.level==='stop');if(stop)zip.setAttribute('aria-disabled','true');else zip.removeAttribute('aria-disabled');}
  }
  function schedule(p){clearTimeout(drawTimer);drawTimer=setTimeout(()=>draw(p),140);}
  function refreshList(p){const box=byId('bn-list-box');if(box)box.innerHTML=listHtml(p);}
  function previewStore(){clearTimeout(previewTimer);previewTimer=setTimeout(renderPreview,380);}

  // ---------- files ----------
  const jsStr=v=>JSON.stringify(String(v)).replace(/</g,'\\u003c');
  function linkFor(b,size){
    if(!b.url||!b.utm||size.use!=='ad'||!/^https?:/.test(b.url))return b.url;
    try{const u=new URL(b.url);u.searchParams.set('utm_source','meta');u.searchParams.set('utm_medium','paid_social');
      u.searchParams.set('utm_campaign',b.campaign||'banner-'+(b.start||today()).slice(0,10));u.searchParams.set('utm_content',size.key);return u.href;}catch{return b.url;}
  }
  function stripSnippet(b){
    const bg=b.color||'#111827',fg=kit.onColor(bg),id='sf-strip-'+b.id.slice(0,12);
    const text=esc(kit.stripText(b)),href=b.url&&!b.url.startsWith('#')?esc(b.url):'';
    return '<!-- 상단 띠 배너 · '+esc(kit.title(b))+' · '+b.start.replace('T',' ')+' ~ '+b.end.replace('T',' ')+' (보는 사람 기기 시간 기준) -->\n'+
      '<div id="'+id+'" class="sf-strip" role="region" aria-label="행사 안내" hidden>'+(href?'<a href="'+href+'">'+text+'</a>':'<span>'+text+'</span>')+
      '<button type="button" aria-label="띠 배너 닫기">×</button></div>\n'+
      '<style>#'+id+'{display:flex;align-items:center;min-height:40px;background:'+bg+';color:'+fg+';font-size:14px;font-weight:700;line-height:1.3}#'+id+'[hidden]{display:none}'+
      '#'+id+'>a,#'+id+'>span{flex:1;min-width:0;padding:0 8px 0 16px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;text-align:center;color:inherit;text-decoration:none}'+
      '#'+id+'>button{flex:none;width:44px;height:40px;border:0;background:none;color:inherit;font-size:20px;cursor:pointer}#'+id+'>a:hover,#'+id+'>button:hover{opacity:.85}#'+id+'>button:focus-visible,#'+id+'>a:focus-visible{outline:2px solid currentColor;outline-offset:-4px}</style>\n'+
      '<script>(function(){var el=document.getElementById('+jsStr(id)+');if(!el)return;var s=Date.parse('+jsStr(b.start||'')+'),e=Date.parse('+jsStr(b.end)+'),n=Date.now(),k='+jsStr(id)+',off=false;'+
      'try{off=localStorage.getItem(k)===new Date().toDateString();}catch(x){}if((isNaN(s)||n>=s)&&n<e&&!off)el.hidden=false;'+
      'el.querySelector("button").addEventListener("click",function(){el.hidden=true;try{localStorage.setItem(k,new Date().toDateString());}catch(x){}});})();</'+'script>\n';
  }
  function readme(p,b,files){
    const target=kit.targetText(b)||'전체 고객',cond=kit.conditionLine(b);
    const lines=[
      '배너 세트 · '+(p.brand||'브랜드')+' · '+kit.title(b),'',
      '기간: '+(b.start?b.start.replace('T',' '):'지금')+' ~ '+b.end.replace('T',' ')+' (한국 시간으로 넣었는지 확인하세요)',
      '대상: '+target,
      '혜택: '+(kit.heroText(b)||'[콘텐츠 필요]')+(kit.hero(b)&&!kit.hero(b).word?' '+kit.label(b):''),
      cond?'조건 줄: '+cond:'',
      '연결 주소: '+(!b.url?'[주소 필요]':b.url.startsWith('#')?b.url+' (스튜디오 상점 안 화면) → 카페24에는 실제 https 주소를 넣으세요 [주소 필요]':b.url),'',
      '파일',
      ...files.map(f=>'- '+f.name+' · '+f.note),'',
      '카페24에 올리기',
      '1. PC 메인 · 모바일 메인: 관리자 디자인 편집 화면(스마트디자인 또는 몰리뉴얼 콘텐츠 편집)에서 메인 배너 이미지를 바꾸고 링크에 위 연결 주소를 넣습니다.',
      '   [확인 필요: 메뉴 이름과 실제 배너 크기는 스킨마다 다릅니다] 이미지 크기가 스킨과 다르면 잘릴 수 있어, 글자는 가운데 안전 영역 안에만 두었습니다.',
      '2. 게시 기간: 카페24 배너의 기간 예약 기능은 확인하지 못했습니다 [확인 필요]. 시작 시각에 올리고, 종료 시각에 원래 배너로 되돌리세요.',
      '   일정 알림을 캘린더에 걸어 두면 놓치지 않습니다: '+(b.start?b.start.replace('T',' ')+' 올리기 · ':'')+b.end.replace('T',' ')+' 내리기',
      '3. 상단 띠 배너: strip/strip-banner.html 내용을 공통 레이아웃의 헤더 위에 붙입니다. 시작~종료 시각에만 스스로 보이고, 고객이 닫으면 그날은 다시 보이지 않습니다.',
      '   스킨 HTML 편집은 별도 작업입니다. 편집 전에 스킨을 복사해 두고 복사본에서 먼저 확인하세요.',
      '4. 사용자 사이즈(목록 상단 등): 그 화면의 배너 자리에 같은 방법으로 올립니다.','',
      '대상 제한 (배너는 보는 사람을 가려 주지 않습니다. 혜택을 설정으로 제한하세요)',
      b.target==='all'?'- 전체 고객 대상: 따로 제한할 것이 없습니다.':
      b.target==='new'?'- 신규 회원: 프로모션 > 쿠폰 관리 > 쿠폰 만들기에서 발급 대상을 신규 회원 조건으로 정합니다. [확인 필요: 발급 조건 이름]':
      b.target==='grade'?'- 회원 등급('+(b.grade||'등급')+'): 쇼핑몰 설정 > 고객 설정 > 회원 정책 설정 > 회원 등급 관리에서 등급을 확인하고, 쿠폰 발급 대상을 그 등급으로 정합니다.':
      '- 특정 상품 · 분류('+(b.scope||'대상')+'): 쿠폰 만들기에서 적용 상품 · 분류를 지정합니다. [확인 필요: 메뉴 이름]',
      b.target!=='all'?'  배너 문구에 "'+target+'"을 넣어 두었습니다. 회원 등급별로 배너 자체를 숨기려면 스킨 코드 작업이 따로 필요합니다.':'',
      files.some(f=>f.ad)?'\n광고 사이즈: Meta 광고 관리자에서 소재로 씁니다. 광고비 집행은 대표 승인 후에 합니다.'+(b.utm?' 파일 이름 옆 주소에 UTM을 붙였습니다(utm_content = 사이즈).':''):'',
      isHealth(p)?'\n건강기능식품: 광고 자율심의 완료 전에는 게시 · 집행하지 않습니다. 심의받은 문구 · 화면을 임의로 바꾸지 않습니다.':'',
      wording(p,b).length?'\n[규제 확인 필요]\n'+wording(p,b).map(w=>'- '+w).join('\n'):''
    ];
    return '﻿'+lines.filter(l=>l!=='').join('\n').replace(/\n(카페24에 올리기|파일|대상 제한)/g,'\n\n$1')+'\n';
  }
  async function zip(p){
    const b=clean(current(p)),sizes=chosen(p,b),entries=[],files=[];
    const img=await assets(p,b);
    const startDay=(b.start||today()).slice(0,10).replace(/-/g,'');
    const base=fileSafe(b.name||'banner');
    for(const s of sizes){
      if(s.html){entries.push(['strip/strip-banner.html',stripSnippet(b)]);files.push({name:'strip/strip-banner.html',note:'상단 띠 배너 HTML · 40px'});continue;}
      const o=originalOf(p,b,s);
      if(o&&ck){
        let name=(s.use==='ad'?'ads/':'banners/')+base+'_'+s.w+'x'+s.h+'_'+startDay+(o.mime==='image/jpeg'?'.jpg':'.png');
        for(let n=2;entries.some(e=>e[0]===name);n++)name=name.replace(/(-\d+)?\.(png|jpg)$/,'-'+n+'.$2');
        entries.push([name,ck.fromDataUrl(o.data)]);
        files.push({name,note:s.label+' '+s.w+'×'+s.h+' · 3번 승인 원본(판 '+o.revision+', SHA-256 '+o.sha256.slice(0,12)+'…), 받은 파일 그대로'});continue;
      }
      const c=document.createElement('canvas');paint(c,p,b,s,img,false);
      const blob=await new Promise(done=>c.toBlob(done,'image/png'));
      if(!blob)throw new Error('PNG를 만들지 못했습니다: '+s.label);
      let name=(s.use==='ad'?'ads/':'banners/')+base+'_'+s.w+'x'+s.h+'_'+startDay+'.png';
      for(let n=2;entries.some(e=>e[0]===name);n++)name=name.replace(/(-\d+)?\.png$/,'-'+n+'.png');
      entries.push([name,new Uint8Array(await blob.arrayBuffer())]);
      const link=linkFor(b,s);
      files.push({name,note:s.label+' '+s.w+'×'+s.h+(s.use==='ad'?' · 링크 '+(link&&/^https?:/.test(link)?link:'[https 주소 필요]'):''),ad:s.use==='ad'});
    }
    entries.unshift(['README.txt',readme(p,b,files)]);
    const blob=packFiles(entries);
    const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=fileSafe(p.brand||'store')+'-'+base+'-배너.zip';
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    return files.length;
  }

  // ---------- events ----------
  function endPreset(kind,b){
    const s=b.start?new Date(b.start):new Date(),d=new Date(s);
    if(kind==='today'){const n=new Date();d.setFullYear(n.getFullYear(),n.getMonth(),n.getDate());}
    else if(kind==='month'){d.setMonth(d.getMonth()+1,0);}
    else d.setDate(d.getDate()+Number(kind));
    d.setHours(23,59,0,0);return stamp(d);
  }
  function importEvent(b,e){
    const pr=e.promo||{},m=String(pr.hero||'').match(/^([\d,.]+)\s*(%|원)?/);
    Object.assign(b,{name:(pr.kicker||e.title||'').slice(0,30),start:e.start?e.start+'T00:00':b.start,end:e.end?e.end+'T23:59':b.end,
      benefit:m&&m[2]==='원'?'won':m?'percent':b.benefit,value:m?m[1]:b.value,label:pr.heroLabel||'',min:pr.min||'',stack:pr.stack||'',limit:pr.limit||'',
      cta:pr.cta||'',color:pr.color||'',url:'#pg/event/'+e.id});
  }
  editor.addEventListener('input',event=>{
    const el=event.target,key=el.dataset&&el.dataset.bn;
    if(!key||tab!=='banner')return;
    const p=active(),b=current(p);if(!b)return;
    if(el.type==='checkbox')b[key]=el.checked;else b[key]=el.value;
    if(key==='url'){const ok=!el.value.trim()||!!kit.safeUrl(el.value);el.setCustomValidity(ok?'':'https://로 시작하는 주소나 #로 시작하는 상점 안 화면을 넣으세요.');}
    save(p);
    if(['target','benefit','utm'].includes(key)){renderEditor();editor.querySelector('[data-bn="'+key+'"]')?.focus();schedule(p);return;}
    refreshList(p);schedule(p);previewStore();
  });
  editor.addEventListener('change',event=>{
    const el=event.target;if(tab!=='banner')return;
    const p=active(),b=current(p);
    if(el.id==='bn-safe'){showSafe=el.checked;schedule(p);}
    if(el.dataset&&el.dataset.bnSize&&b){
      const k=el.dataset.bnSize;b.sizes=el.checked?[...new Set([...b.sizes,k])]:b.sizes.filter(x=>x!==k);
      save(p);byId('bn-preview-box').innerHTML=previewsHtml(p,clean(b));schedule(p);
    }
    if(el.id==='bn-import'&&el.value&&b){
      const e=(p.pages.events||[]).find(x=>x.id===el.value);
      if(e&&(!b.name&&!b.value||confirm('지금 배너의 기간 · 혜택 · 조건을 이벤트 값으로 바꿀까요?'))){importEvent(b,e);save(p);renderEditor();schedule(p);previewStore();report('이벤트 값을 불러왔습니다.');}
      else el.value='';
    }
    if(el.dataset&&el.dataset.bn==='url')el.reportValidity();
  });
  document.addEventListener('click',async event=>{
    const btn=event.target.closest('button');
    if(!btn||tab!=='banner'||!editor.contains(btn))return;
    const p=active();let b=current(p);
    if(btn.id==='bn-new'){const n=blank();list(p).unshift(n);selected=n.id;save(p);renderEditor();schedule(p);byId('bn-f-name')?.focus();return;}
    if(btn.dataset.bnPick){selected=btn.dataset.bnPick;renderEditor();schedule(p);editor.querySelector('[data-bn-pick="'+selected+'"]')?.focus();return;}
    if(!b&&btn.id!=='bn-size-add')return;
    if(btn.id==='bn-dup'){const n={...JSON.parse(JSON.stringify(b)),id:uid(),name:(b.name||'').slice(0,26)+' 복사',created:today()};list(p).unshift(n);selected=n.id;save(p);renderEditor();schedule(p);report('복제했습니다. 혜택과 기간만 바꾸세요.');byId('bn-f-start')?.focus();return;}
    if(btn.id==='bn-del'){if(!confirm('"'+kit.title(b)+'" 배너를 지울까요?'))return;p.banners=list(p).filter(x=>x.id!==b.id);selected='';save(p);renderEditor();schedule(p);previewStore();report('배너를 지웠습니다.');return;}
    if(btn.dataset.bnEnd){b.end=endPreset(btn.dataset.bnEnd,b);if(!b.start)b.start=stamp(new Date());save(p);const f=byId('bn-f-end');if(f)f.value=b.end;refreshList(p);schedule(p);previewStore();return;}
    if(btn.id==='bn-color-reset'){b.color='';save(p);renderEditor();schedule(p);previewStore();return;}
    if(btn.id==='bn-size-add'){
      const label=(byId('bn-new-label').value||'').trim(),w=Number(byId('bn-new-w').value),h=Number(byId('bn-new-h').value);
      const okSide=v=>Number.isInteger(v)&&v>=kit.LIMIT.minSide&&v<=kit.LIMIT.maxSide;
      if(!label||!okSide(w)||!okSide(h)){report('사이즈 이름과 가로 · 세로('+kit.LIMIT.minSide+'~'+kit.LIMIT.maxSide+'px)를 넣으세요.','error');(label?byId('bn-new-w'):byId('bn-new-label')).focus();return;}
      const same=sizesOf(p).find(x=>!x.html&&x.w===w&&x.h===h);
      if(same){report(w+'×'+h+'는 이미 "'+same.label+'" 사이즈로 있습니다.','error');byId('bn-new-w').focus();return;}
      const key='c-'+w+'x'+h+'-'+Math.random().toString(36).slice(2,6);
      p.bannerSizes=[...(p.bannerSizes||[]),{key,label:label.slice(0,20),w,h}];
      if(b)b.sizes=[...b.sizes,key];
      save(p);renderEditor();schedule(p);report('사이즈 "'+label+'"를 이 프로젝트에 저장했습니다.');return;
    }
    if(btn.dataset.bnSizeDel){const k=btn.dataset.bnSizeDel;p.bannerSizes=(p.bannerSizes||[]).filter(s=>s.key!==k);list(p).forEach(x=>{x.sizes=(x.sizes||[]).filter(y=>y!==k);});save(p);renderEditor();schedule(p);return;}
    if(btn.id==='bn-zip'){
      const status=byId('bn-status'),cb=clean(b),out=checks(p,cb);
      if(out.some(x=>x.level==='stop')){status.textContent='ZIP을 만들 수 없습니다: '+out.filter(x=>x.level==='stop').map(x=>x.text).join(' ');byId('bn-check-box')?.scrollIntoView({block:'nearest'});return;}
      btn.disabled=true;status.textContent='만드는 중…';
      try{const n=await zip(p);log(p,'배너 세트 내보냄 · '+kit.title(cb));save(p);status.textContent='배너 '+n+'개와 README를 받았습니다. README의 순서대로 카페24에 올리세요.';report('배너 ZIP을 내려받았습니다.');}
      catch(error){status.textContent='만들지 못했습니다: '+(error&&error.message||'알 수 없는 오류');report('배너 ZIP을 만들지 못했습니다.','error');}
      finally{btn.disabled=false;}
    }
  });
  window.StudioBannerUI={render,mounted:p=>{if(current(p))schedule(p);},paint,stripSnippet,readme,kit};
})();
