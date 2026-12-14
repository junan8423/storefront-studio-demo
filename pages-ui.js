'use strict';
// "페이지" tab: required store pages (events, benefits, reviews, notices, FAQ, customer center, inquiry).
// Uses studio.js globals: api, byId, esc, active, editor, tab, renderEditor, renderPreview, refreshRecord, report, resizedImage.
(function(){
  const kit=api&&api.pages;
  if(!kit)return;
  let eventId='',route='#pg/event',previewAuth=true,undoDraft=null;
  const open=new Set(['event']);
  const localDay=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
  const blank=()=>api.normalize({products:[]}).pages;
  const pagesOf=project=>{
    if(!project.pages||!project.pages.on)project.pages=api.normalize(project).pages||blank();
    return project.pages;
  };
  const eventOf=project=>{
    const list=pagesOf(project).events;
    return list.find(e=>e.id===eventId)||list[0]||null;
  };
  const fid=path=>'pgf-'+path.replace(/\./g,'-');
  const get=(obj,path)=>path.split('.').reduce((o,k)=>o==null?o:o[k],obj);
  function set(obj,path,value){
    const keys=path.split('.'),last=keys.pop();
    const target=keys.reduce((o,k)=>o==null?o:o[k],obj);
    if(target&&typeof target==='object'&&last!=='__proto__'&&last!=='constructor')target[last]=value;
  }
  const inp=(path,label,value,{area=false,max=120,type='text',help='',placeholder='',rows=3}={})=>
    '<label class="field" for="'+fid(path)+'">'+label+(area?'<textarea id="'+fid(path)+'" data-pg="'+path+'" maxlength="'+max+'" rows="'+rows+'" placeholder="'+esc(placeholder)+'">'+esc(value)+'</textarea>':
    '<input id="'+fid(path)+'" data-pg="'+path+'" type="'+type+'"'+(type==='date'?'':' maxlength="'+max+'"')+' value="'+esc(value)+'" placeholder="'+esc(placeholder)+'"'+
    (type==='url'||type==='email'?' spellcheck="false" inputmode="'+type+'"':type==='tel'?' inputmode="tel"':'')+'>')+(help?'<small>'+esc(help)+'</small>':'')+'</label>';
  const sel=(path,label,value,options)=>'<label class="field" for="'+fid(path)+'">'+label+'<select id="'+fid(path)+'" data-pg="'+path+'">'+
    Object.entries(options).map(([k,v])=>'<option value="'+esc(k)+'"'+(String(k)===String(value)?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>';
  const chk=(path,label,value)=>'<label class="check"><input type="checkbox" id="'+fid(path)+'" data-pg="'+path+'"'+(value?' checked':'')+'>'+label+'</label>';
  const img=(path,label,value)=>'<div class="asset-row"><label class="field" for="'+fid(path)+'">'+esc(label)+(value?'<img class="asset-thumb" src="'+value+'" alt="현재 등록 사진">':'')+
    '<input id="'+fid(path)+'" type="file" data-pg-image="'+path+'" accept="image/png,image/jpeg,image/webp"><small>JPG · PNG · WebP · 12 MB 이하</small></label>'+
    (value?'<button type="button" class="button" data-pg-act="img-del" data-pg-path="'+path+'">사진 지우기</button>':'')+'</div>';
  const view=(hash,label='미리보기')=>'<button type="button" class="button" data-pg-view="'+esc(hash)+'">'+esc(label)+'</button>';
  // Editable rows: move, delete and add buttons share one handler.
  function rows(list,path,label,max,fields){
    return '<fieldset class="sx-rows"><legend>'+esc(label)+' · '+list.length+' / '+max+'</legend>'+list.map((item,n)=>
      '<div class="sx-row"><div class="sx-row-head"><strong>'+(n+1)+'</strong>'+
      '<button type="button" class="mini" data-pg-act="up" data-pg-path="'+path+'" data-pg-i="'+n+'"'+(n?'':' disabled')+' aria-label="'+(n+1)+'번째 '+esc(label)+' 위로">↑</button>'+
      '<button type="button" class="mini" data-pg-act="down" data-pg-path="'+path+'" data-pg-i="'+n+'"'+(n<list.length-1?'':' disabled')+' aria-label="'+(n+1)+'번째 '+esc(label)+' 아래로">↓</button>'+
      '<button type="button" class="mini danger" data-pg-act="del" data-pg-path="'+path+'" data-pg-i="'+n+'" aria-label="'+(n+1)+'번째 '+esc(label)+' 삭제">삭제</button></div>'+
      '<div class="sx-row-fields">'+fields(item,path+'.'+n,n)+'</div></div>').join('')+
      '<button type="button" class="button" data-pg-act="add" data-pg-path="'+path+'"'+(list.length>=max?' disabled':'')+'>＋ '+esc(label)+' 추가</button></fieldset>';
  }
  const section=(id,title,hash,body)=>'<details class="pg-group" id="pg-sec-'+id+'" data-pg-group="'+id+'" data-pg-page="'+esc(hash)+'"'+(open.has(id)?' open':'')+'><summary>'+esc(title)+'</summary>'+body+'</details>';

  const pk=typeof StudioPromoKit==='function'?StudioPromoKit():null;
  // Promotion fields (mall-design-expert 20): purpose → key visual pattern, one hero number, conditions, stacking.
  function checksHtml(project,ev){
    const wording=window.StudioRules?StudioRules.check(project,api.industries).filter(f=>f.target&&f.target.event===ev.id).map(f=>f.label+' "'+f.words.join(', ')+'" — '+f.category):[];
    const hasImage=!!ev.image||ev.products.some(id=>project.products.find(x=>x.id===id&&x.image));
    const list=pk.check(ev,localDay(),{hasImage,wording});
    return '<div class="pv-checks" aria-live="polite"><strong>3초 점검</strong>'+(list.length?'<ul>'+list.map(c=>'<li class="is-'+c.level+'">'+esc(c.text)+'</li>').join('')+'</ul>':'<p>통과 — 무엇을 · 얼마나 · 언제까지가 한 화면에 보입니다.</p>')+'</div>';
  }
  let bannerTimer=0;
  function drawBanners(){
    clearTimeout(bannerTimer);
    bannerTimer=setTimeout(()=>{
      const project=active(),ev=eventOf(project);
      if(!ev||!window.StudioPromoBanner)return;
      editor.querySelectorAll('[data-pv-banner]').forEach(c=>StudioPromoBanner.draw(c,project,ev,c.dataset.pvBanner,true));
    },180);
  }
  function promoEditor(project,ev,base){
    drawBanners();
    const p=ev.promo,b=base+'.promo',day=localDay();
    const looks=Object.fromEntries(Object.entries(pk.LOOKS).map(([k,v])=>[k,v.name+' — '+v.hint]));
    const purposes=Object.fromEntries(Object.entries(pk.PURPOSES).map(([k,v])=>[k,v.name]));
    const checks=checksHtml(project,ev);
    return '<fieldset class="pv-edit"><legend>프로모션 키비주얼 · 배너</legend><p class="hint">혜택 숫자 하나를 주인공으로 두고, 조건은 바로 아래 한 줄로 붙입니다. 사진 없이도 배너가 자동으로 그려집니다.</p>'+
      '<div class="field-row">'+sel(b+'.purpose','행사 목적',p.purpose,purposes)+sel(b+'.look','키비주얼 형태',p.look,looks)+'</div>'+
      '<div class="field-row">'+inp(b+'.kicker','행사명 (작은 글씨)',p.kicker,{max:30,placeholder:'예) 연말 감사제'})+inp(b+'.badge','상품 썸네일 배지',p.badge,{max:10,placeholder:'예) 연말특가',help:'대상 상품 사진에 자동으로 붙습니다.'})+'</div>'+
      '<div class="field-row">'+inp(b+'.hero','주인공 숫자',p.hero,{max:16,placeholder:'예) 30% · 9,900원 · 1+1'})+inp(b+'.heroLabel','숫자 옆 설명',p.heroLabel,{max:20,placeholder:'예) 할인 · 쿠폰'})+'</div>'+
      inp(b+'.headline','헤드라인 (18자 이내)',p.headline,{max:40,placeholder:'예) 올해 마지막 혜택'})+
      '<div class="field-row">'+inp(b+'.min','최소 금액 조건',p.min,{max:30,placeholder:'예) 3만원 이상'})+inp(b+'.limit','수량 · 선착순',p.limit,{max:30,placeholder:'예) 선착순 300명'})+'</div>'+
      '<div class="field-row">'+sel(b+'.stack','혜택 중복 적용',p.stack,{'':'정하지 않음',yes:'중복 적용 가능 (+)',no:'중복 적용 불가 (또는)'})+
        inp(b+'.cta','버튼 문구 (동사형)',p.cta,{max:14,placeholder:pk.PURPOSES[p.purpose].cta})+'</div>'+
      '<label class="field pv-color" for="'+fid(b+'.color')+'">키 컬러<span><input type="color" id="'+fid(b+'.color')+'" data-pg="'+b+'.color" value="'+esc(p.color||'#111111')+'">'+
        (p.color?'<button type="button" class="mini" data-pg-act="promo-color-reset">브랜드 강조색 쓰기</button>':'<small>비우면 브랜드 강조색을 씁니다.</small>')+'</span></label>'+
      rows(p.benefits,b+'.benefits','혜택 구성',pk.LIMIT.benefits,(x,path)=>'<div class="field-row">'+inp(path+'.t','이름',x.t,{max:12,placeholder:'예) 쿠폰'})+inp(path+'.v','값',x.v,{max:16,placeholder:'예) 15%'})+'</div>')+
      inp(b+'.final','최종 혜택 문구',p.final,{max:60,placeholder:'예) 최대 35% 할인',help:'중복 적용이 안 되면 합산 금액을 적지 마세요.'})+
      rows(p.days,b+'.days','날짜별 혜택 (달력)',pk.LIMIT.days,(x,path)=>'<div class="field-row">'+inp(path+'.d','날짜',x.d,{type:'date'})+inp(path+'.t','혜택',x.t,{max:24,placeholder:'예) 전 상품 무료배송'})+'</div>')+
      '<div class="pg-ons pv-opts">'+chk(b+'.strip','띠 배너로 알리기 (상단 한 줄, 닫기 가능)',p.strip)+chk(b+'.countdown','마감 카운트다운 (종료 1~2일 전에만 표시)',p.countdown)+
        chk(b+'.layout','간단 구성 (키비주얼 · 혜택 · 상품 · 유의사항만)',p.layout==='compact')+'</div>'+checks+
      (window.StudioPromoBanner&&pk.has(p)?'<div class="pv-banners"><strong>메인 배너 이미지</strong><p class="hint">카페24 메인 배너용 PNG입니다. 납품 탭의 공용 페이지 ZIP에 함께 들어갑니다. 빨간 점선 밖은 스킨에 따라 잘릴 수 있어 글자를 넣지 않았습니다.</p>'+
        '<div class="pv-banner-row">'+StudioPromoBanner.SIZES.map(z=>'<figure><canvas data-pv-banner="'+z.key+'" width="'+z.w+'" height="'+z.h+'" role="img" aria-label="'+esc(z.label)+' 미리보기 '+z.w+'×'+z.h+'"></canvas><figcaption>'+esc(z.label)+' · '+z.w+'×'+z.h+'</figcaption></figure>').join('')+'</div></div>':'')+'</fieldset>';
  }
  function render(project){
    const P=pagesOf(project),day=localDay();
    const names=Object.fromEntries(project.products.filter(p=>p.name.trim()).map(p=>[p.id,p.name]));
    const toggles='<fieldset class="pg-ons"><legend>쓸 페이지</legend><p class="hint">끈 페이지는 메뉴와 푸터 링크에서 빠지고, 주소로 들어오면 "준비 중" 화면이 나옵니다.</p><ul>'+
      kit.pages.map(p=>'<li>'+chk('on.'+p.id,esc(p.name),P.on[p.id])+view('#pg/'+p.id)+'</li>').join('')+'</ul></fieldset>';
    const cs=section('cs','고객센터 연락처','#pg/cs','<p class="hint">비워 두면 브랜드 탭의 전화번호·영업시간을 씁니다. 실제로 받는 연락처만 적으세요.</p>'+
      '<div class="field-row">'+inp('cs.phone','대표 전화',P.cs.phone,{type:'tel',max:20,placeholder:'1588-0000'})+inp('cs.email','이메일',P.cs.email,{type:'email',max:80})+'</div>'+
      inp('cs.hours','운영 시간',P.cs.hours,{area:true,max:300,placeholder:'평일 10:00 – 17:00 (점심 12:30 – 13:30)\n주말·공휴일 휴무'})+
      inp('cs.kakao','카카오톡 상담 링크',P.cs.kakao,{type:'url',max:200,placeholder:'https://pf.kakao.com/…',help:'https로 시작하는 주소만 쓸 수 있습니다.'})+
      inp('cs.chat','채팅 상담 안내',P.cs.chat,{max:200,placeholder:'예) 화면 오른쪽 아래 상담 버튼 (평일 10–17시)'}));
    // events
    const ev=eventOf(project),ei=ev?P.events.indexOf(ev):-1;
    const statusName={on:'진행 중',soon:'예정',end:'종료'};
    const picker='<div class="pg-pick" role="group" aria-label="편집할 이벤트">'+P.events.map(e=>
      '<button type="button" data-pg-event="'+esc(e.id)+'" aria-pressed="'+(e===ev)+'"><strong>'+esc(e.title||'제목 없는 이벤트')+'</strong><small>'+statusName[kit.status(e,day)]+(e.start||e.end?' · '+esc((e.start||'')+' – '+(e.end||'상시')):'')+'</small></button>').join('')+
      '<button type="button" class="button" data-pg-act="add-event"'+(P.events.length>=kit.LIMIT.events?' disabled':'')+'>＋ 이벤트 추가</button></div>';
    const base='events.'+ei;
    const evBody=ev?'<div class="pg-ev-edit">'+inp(base+'.title','<span>이벤트 제목 <em class="sx-req">필수</em></span>',ev.title,{max:80})+
      '<div class="field-row">'+inp(base+'.start','시작일',ev.start,{type:'date'})+inp(base+'.end','종료일',ev.end,{type:'date',help:'비우면 "상시"로 표시합니다. 종료일이 지나면 종료 탭으로 옮겨집니다.'})+'</div>'+
      (pk&&ev.promo?promoEditor(project,ev,base):'')+
      img(base+'.image','배너 사진 (가로형 권장)',ev.image)+
      inp(base+'.summary','한 줄 소개',ev.summary,{area:true,max:300,rows:2})+
      '<div class="field-row">'+inp(base+'.target','대상',ev.target,{max:120,placeholder:'예) 전 회원, 첫 구매 고객'})+inp(base+'.coupon','쿠폰 버튼 문구',ev.coupon,{max:30,placeholder:'예) 15% 쿠폰 받기',help:'비우면 버튼이 없습니다.'})+'</div>'+
      inp(base+'.benefit','혜택',ev.benefit,{max:200,placeholder:'확정된 혜택만 적으세요'})+
      inp(base+'.howto','참여 방법 (한 줄에 한 단계)',ev.howto,{area:true,max:800,rows:3})+
      inp(base+'.caution','유의사항 (한 줄에 한 항목)',ev.caution,{area:true,max:1200,rows:4,help:'기간, 중복 사용, 지급 시점, 조기 종료 조건을 적어 두면 분쟁을 줄일 수 있습니다.'})+
      (Object.keys(names).length?'<fieldset class="pg-products"><legend>대상 상품</legend>'+Object.entries(names).map(([id,name])=>
        '<label class="check"><input type="checkbox" data-pg-product="'+esc(id)+'"'+(ev.products.includes(id)?' checked':'')+'>'+esc(name)+'</label>').join('')+'</fieldset>':'')+
      (window.StudioSectionsUI?StudioSectionsUI.render(project,ev):'')+
      '<div class="block-tools">'+view('#pg/event/'+ev.id,'이 이벤트 미리보기')+
      '<button type="button" class="button" data-pg-act="up" data-pg-path="events" data-pg-i="'+ei+'"'+(ei?'':' disabled')+'>목록에서 앞으로</button>'+
      '<button type="button" class="button danger" data-pg-act="del" data-pg-path="events" data-pg-i="'+ei+'">이 이벤트 삭제</button></div></div>':
      '<p class="sx-empty">이벤트가 없습니다. "＋ 이벤트 추가"로 기획전이나 혜택 행사를 만드세요.</p>';
    const events=section('event','이벤트 · 기획전 '+P.events.length,'#pg/event','<p class="hint">시작일과 종료일로 진행 중 · 예정 · 종료가 자동으로 나뉩니다. 쿠폰 발급과 할인은 카페24 쿠폰·프로모션 설정에서 실제로 만듭니다.</p>'+picker+evBody);
    const b=P.benefits;
    const benefit=section('benefit','혜택 모음','#pg/benefit','<p class="hint">카페24 회원 등급·쿠폰·적립금 설정과 같은 값을 적으세요. 화면 문구만 만들고 실제 혜택은 카페24에서 설정합니다.</p>'+
      rows(b.tiers,'benefits.tiers','회원 등급',kit.LIMIT.tiers,(t,p)=>inp(p+'.name','등급 이름',t.name,{max:30})+inp(p+'.cond','조건',t.cond,{max:80,placeholder:'최근 6개월 10만 원 이상'})+inp(p+'.perks','혜택',t.perks,{max:200}))+
      rows(b.coupons,'benefits.coupons','쿠폰',kit.LIMIT.coupons,(c,p)=>inp(p+'.name','쿠폰 이름',c.name,{max:40})+inp(p+'.amount','할인',c.amount,{max:30,placeholder:'10% 또는 3,000원'})+inp(p+'.cond','사용 조건',c.cond,{max:100}))+
      inp('benefits.points','적립금 안내',b.points,{area:true,max:800,placeholder:'적립 비율, 사용 가능 금액, 소멸 기간'}));
    const r=P.review;
    const ratingOpts={5:'★★★★★ 5',4:'★★★★ 4',3:'★★★ 3',2:'★★ 2',1:'★ 1'};
    const review=section('review','리뷰','#pg/review','<p class="hint">후기를 지어내지 않습니다. 리뷰 앱을 쓰면 앱 위젯 자리만 만들고, 쓰지 않으면 실제 구매 후기를 옮겨 적습니다. "실제 구매 후기 확인"에 체크한 후기만 납품 화면에 나옵니다.</p>'+
      '<div class="field-row">'+chk('review.app','리뷰 앱 사용 (위젯 자리만 표시)',r.app)+sel('review.appName','리뷰 앱',r.appName,kit.REVIEW_APPS)+'</div>'+
      inp('review.policy','리뷰 수집·처리 기준',r.policy,{area:true,max:2000,rows:4,placeholder:'어떤 후기를 보여 주는지, 가리는 기준, 혜택 제공 후기 표시 방법',help:'후기 페이지 위쪽 "리뷰 수집·처리 기준"에 나옵니다.'})+
      (r.app?'':rows(r.items,'review.items','후기',kit.LIMIT.reviews,(x,p)=>sel(p+'.product','상품',x.product,{'':'상품 고르기',...names})+sel(p+'.rating','별점',x.rating,ratingOpts)+
        inp(p+'.option','구매 옵션',x.option,{max:60})+inp(p+'.author','작성자 (화면에는 첫 글자만)',x.author,{max:20})+inp(p+'.date','작성일',x.date,{type:'date'})+
        inp(p+'.text','후기 본문',x.text,{area:true,max:1000,rows:3})+img(p+'.image','후기 사진',x.image)+chk(p+'.real','실제 구매 후기에서 옮겨 적었고 게시 동의를 확인했습니다',x.real))));
    const notice=section('notice','공지사항 '+P.notices.length,'#pg/notice',rows(P.notices,'notices','공지',kit.LIMIT.notices,(x,p)=>inp(p+'.title','제목',x.title,{max:100})+
      inp(p+'.date','게시일',x.date,{type:'date'})+chk(p+'.pinned','목록 맨 위에 고정',x.pinned)+inp(p+'.body','본문',x.body,{area:true,max:4000,rows:4})));
    const cats=Object.fromEntries(kit.FAQ_CATS.map(c=>[c,c]));
    const missingStarter=kit.STARTER_FAQ.filter(([,q])=>!P.faqs.some(f=>f.q===q)).length;
    const faq=section('faq','자주 묻는 질문 '+P.faqs.length,'#pg/faq','<div class="sx-toolbar"><button type="button" class="button" data-pg-act="starter"'+(missingStarter&&P.faqs.length<kit.LIMIT.faqs?'':' disabled')+'>자주 쓰는 질문 넣기 ('+missingStarter+')</button></div>'+
      '<p class="hint">질문만 넣고 답은 비워 둡니다. 쇼핑몰의 실제 배송·교환 정책으로 답을 채우세요.</p>'+
      rows(P.faqs,'faqs','질문',kit.LIMIT.faqs,(x,p)=>sel(p+'.cat','분류',x.cat,cats)+inp(p+'.q','질문',x.q,{max:160})+inp(p+'.a','답변',x.a,{area:true,max:1600,rows:3})));
    const inquiry=section('inquiry','1:1 문의 · 상품 Q&A','#pg/inquiry',inp('inquiryCats','문의 분류 (쉼표로 구분, 최대 8개)',P.inquiryCats,{max:120})+
      '<p class="hint">문의 화면은 시연용입니다. 실제 접수와 답변은 카페24 게시판(1:1 문의, 상품 Q&A)에서 합니다.</p>'+view('#pg/qna','상품 Q&A 미리보기'));
    const S=P.shop,list=project.products.filter(p=>p.name.trim());
    const shopCats=[...new Set(list.map(p=>p.category).filter(Boolean))];
    const shopKit=api.shop;
    const shop=section('shop','상품 진열 · 장바구니','#pg/shop','<p class="hint">분류는 상품 탭의 "유형"으로 나뉩니다'+(shopCats.length?' (지금 '+shopCats.length+'개: '+esc(shopCats.join(', '))+')':'')+'. 카페24에서는 상품 분류·진열 설정이 이 값을 대신합니다.</p>'+
      '<div class="field-row">'+sel('shop.sort','기본 정렬',S.sort,Object.fromEntries(Object.entries(shopKit?shopKit.SORTS:{rec:'추천순'}).filter(([k])=>k!=='review')))+
        inp('shop.newDays','NEW 표시 기간 (일)',S.newDays,{type:'number',max:3,help:'입고일로부터 이 기간 동안 NEW 표시'})+'</div>'+
      '<div data-pg-page="#pg/search">'+inp('shop.keywords','추천 검색어 (쉼표로 구분, 최대 10개)',S.keywords,{max:200,placeholder:'예) 토너, 보습, 선물 세트'})+'</div>'+
      '<div data-pg-page="#pg/best"><h3 class="pg-sub">베스트</h3><p class="hint">순위를 지어내지 않습니다. 실제 기준(판매량, 기간)을 적고 그 순서대로 상품을 고르세요. 기준이 비어 있으면 미리보기에 [콘텐츠 필요]가 표시됩니다.</p>'+
        inp('shop.bestNote','순위 기준',S.bestNote,{max:120,placeholder:'예) 최근 30일 판매량 기준 · 매주 월요일 갱신'})+
        rows(S.best,'shop.best','베스트 상품',kit.LIMIT.best,(id,p,n)=>sel(p,(n+1)+'위 상품',id,{'':'상품 고르기',...Object.fromEntries(list.map(x=>[x.id,x.name]))}))+'</div>'+
      '<div data-pg-page="#pg/new"><h3 class="pg-sub">입고일</h3><p class="hint">입고일이 있는 상품만 신상품 화면에 나옵니다. 오늘 이후 날짜는 그날부터 보입니다.</p>'+
        (list.length?'<div class="pg-arrivals">'+list.map(x=>inp('shop.arrivals.'+x.id,esc(x.name),S.arrivals[x.id]||'',{type:'date'})).join('')+'</div>':'<p class="sx-empty">상품 탭에서 상품을 먼저 추가하세요.</p>')+'</div>'+
      '<div data-pg-page="#pg/cart"><h3 class="pg-sub">장바구니 금액</h3><div class="field-row">'+inp('shop.shipFee','기본 배송비 (원)',S.shipFee||'',{type:'number',max:6,placeholder:'3000'})+
        inp('shop.freeOver','무료배송 기준 금액 (원)',S.freeOver||'',{type:'number',max:8,placeholder:'50000',help:'비우면 무료배송 안내 막대가 없습니다.'})+'</div>'+
        '<p class="hint">카페24 배송비 설정과 같은 값을 적으세요. 장바구니 화면의 예상 금액에만 쓰입니다.</p></div>'+
      '<div class="block-tools">'+['shop','search','best','new','cart','wish'].map(id=>view('#pg/'+id,kit.byId[id].name)).join('')+'</div>');
    const M=P.member,mk=api.member;
    const SOC=mk?mk.SOCIAL:{kakao:'카카오'},PAYS=mk?mk.PAY:{card:'신용·체크카드'};
    const member=section('member','회원 · 주문','#pg/login','<p class="hint">로그인, 가입, 마이페이지, 주문서, 주문 내역 화면입니다. 미리보기 주문은 시연용이고, 카페24에서는 기본 회원·주문 화면과 관리자 설정이 이 값을 대신합니다.</p>'+
      '<label class="check"><input type="checkbox" data-pg-auth'+(previewAuth?' checked':'')+'>미리보기: 로그인한 상태로 보기</label>'+
      '<p class="hint">로그인 상태에서는 상태가 다른 예시 주문 3건(입금 전·배송 중·배송 완료)이 보입니다. 예시 주문은 미리보기에만 나오고 납품물에는 들어가지 않습니다.</p>'+
      '<div data-pg-page="#pg/login"><h3 class="pg-sub">로그인 · 가입</h3><fieldset class="pg-ons"><legend>간편 로그인</legend><ul>'+Object.entries(SOC).map(([k,v])=>'<li>'+chk('member.social.'+k,esc(v),M.social[k])+'</li>').join('')+'</ul>'+
        '<p class="hint">쇼핑패스포트를 켜면 개인정보 처리방침에 쇼핑패스포트 수집 항목을 추가해야 합니다(카페24 안내).</p></fieldset>'+
        sel('member.loginFirst','로그인 화면 첫 배치',M.loginFirst,{social:'간편 로그인 먼저 (추천)',id:'아이디 입력 먼저'})+
        chk('member.age14','가입 약관에 "만 14세 이상" 필수 확인 넣기',M.age14)+chk('member.marketing','가입 약관에 쇼핑 정보 수신(선택) 넣기',M.marketing)+
        inp('member.joinPerk','가입 혜택 문구',M.joinPerk,{max:80,placeholder:'예) 신규 가입 쿠폰 3,000원',help:'실제로 주는 혜택만 적습니다. 비우면 가입 화면에 혜택 줄이 없습니다.'})+'</div>'+
      '<div data-pg-page="#pg/checkout"><h3 class="pg-sub">결제</h3><fieldset class="pg-ons"><legend>결제 수단 (카페24 PG 계약에 맞춰 고르세요)</legend><ul>'+Object.entries(PAYS).map(([k,v])=>'<li>'+chk('member.pay.'+k,esc(v),M.pay[k])+'</li>').join('')+'</ul></fieldset>'+
        '<div class="field-row">'+inp('member.bankInfo','무통장 입금 계좌',M.bankInfo,{max:120,placeholder:'예) ○○은행 000-000000-00 (예금주 ○○○)'})+
        inp('member.bankDays','입금 기한 (일)',M.bankDays,{type:'number',max:2})+'</div></div>'+
      '<div data-pg-page="#pg/claim/EX-2"><h3 class="pg-sub">교환 · 반품</h3><div class="field-row">'+inp('member.returnFee','반품 배송비 · 편도 (원)',M.returnFee||'',{type:'number',max:6,placeholder:'3000'})+
        inp('member.exchangeFee','교환 배송비 · 왕복 (원)',M.exchangeFee||'',{type:'number',max:6,placeholder:'6000'})+'</div>'+
        inp('member.returnAddr','반품 받을 주소',M.returnAddr,{max:160,placeholder:'예) (00000) 서울시 ○○구 ○○로 00, 0층 반품 담당'})+
        '<p class="hint">상품 상세의 교환·반품 안내, 카페24 배송 설정과 같은 값을 적으세요.</p></div>'+
      '<div class="block-tools">'+['login','join','my','orders','checkout','profile','points'].map(id=>view('#pg/'+id,kit.byId[id].name)).join('')+view('#pg/orders/EX-1','주문 상세')+view('#pg/claim/EX-2','반품 신청')+'</div>');
    const IK=api.info,I=P.info,BZ=P.biz;
    const legalBox=(kind,name)=>{
      const doc=I[kind],prev=undoDraft&&undoDraft.kind===kind;
      return '<div data-pg-page="#pg/'+kind+'"><h3 class="pg-sub">'+name+'</h3>'+
        '<p class="hint">'+(doc.text?'초안을 다시 채우면 지금 내용이 바뀝니다. 바로 아래 "되돌리기"로 한 번 되돌릴 수 있습니다.':'쇼핑몰 설정 값(가입 항목, 결제 수단, 반품 조건, 사업자 정보)으로 고칠 수 있는 초안을 만듭니다.')+
        ' [확인 필요]로 표시된 곳을 채우고 법률 검토를 받은 뒤 게시하세요.</p>'+
        '<div class="sx-toolbar"><button type="button" class="button" data-pg-act="draft" data-pg-kind="'+kind+'">'+(doc.text?'초안으로 다시 채우기':'초안 채우기')+'</button>'+
        (prev?'<button type="button" class="button" data-pg-act="undo-draft" data-pg-kind="'+kind+'">되돌리기</button>':'')+'</div>'+
        '<div class="field-row">'+inp('info.'+kind+'.date','시행일',doc.date,{type:'date'})+'</div>'+
        inp('info.'+kind+'.text',name+' 본문',doc.text,{area:true,max:40000,rows:12,help:'"제1조(목적)", "1. 처리 목적" 같은 제목 줄로 목차가 자동으로 만들어집니다.'})+
        chk('info.'+kind+'.reviewed','법률 검토 완료 (체크 전에는 미리보기에 검토 필요 표시가 붙고 납품 전 확인 목록에 올라갑니다)',doc.reviewed)+'</div>';
    };
    const info=section('info','브랜드 · 법정 표기','#pg/brand','<p class="hint">브랜드 소개, 이용 안내, 이용약관, 개인정보 처리방침, 푸터 사업자 정보입니다. 이용 안내는 회원 · 주문, 상품 진열, 브랜드 탭에 입력한 값으로 자동으로 채워집니다.</p>'+
      '<div data-pg-page="#pg/brand"><h3 class="pg-sub">브랜드 소개</h3><p class="hint">헤드라인, 소개, 스토리, 사진, 주소와 영업시간은 브랜드 탭 값을 씁니다. 여기서는 브랜드가 지키는 가치 3개를 적습니다.</p>'+
        [0,1,2].map(i=>'<fieldset class="sx-rows"><legend>가치 '+(i+1)+'</legend>'+inp('info.values.'+i+'.title','키워드',I.values[i].title,{max:30,placeholder:['예) 깨끗한 원료','예) 피부 고민','예) 더 나은 포장'][i]})+
          inp('info.values.'+i+'.text','설명',I.values[i].text,{area:true,max:200,rows:2,help:'실제로 하는 일만 적습니다. 효능·인증 표현은 근거가 있을 때만 씁니다.'})+'</fieldset>').join('')+'</div>'+
      '<div data-pg-page="#pg/guide"><h3 class="pg-sub">사업자 정보 (푸터)</h3><p class="hint">비워 둔 칸이 하나라도 채워지면 브랜드 탭의 "사업자 정보" 글 대신 이 칸들을 씁니다. 고객센터 전화·이메일은 고객센터 연락처 값을 씁니다. [규제 확인 필요] 표시 의무 항목은 전자상거래법 기준으로 확인하세요.</p>'+
        '<div class="field-row">'+inp('biz.name','상호',BZ.name,{max:60})+inp('biz.ceo','대표자',BZ.ceo,{max:40})+'</div>'+
        '<div class="field-row">'+inp('biz.regNo','사업자등록번호',BZ.regNo,{max:14,placeholder:'000-00-00000',help:'10자리를 넣으면 푸터에 "사업자정보확인" 링크가 붙습니다.'})+inp('biz.mailNo','통신판매업 신고번호',BZ.mailNo,{max:60,placeholder:'2026-서울강남-0000'})+'</div>'+
        inp('biz.addr','사업장 주소',BZ.addr,{max:160})+
        '<div class="field-row">'+inp('biz.officer','개인정보 보호책임자',BZ.officer,{max:40})+inp('biz.officerMail','책임자 연락 이메일',BZ.officerMail,{type:'email',max:80})+'</div>'+
        inp('biz.hosting','호스팅 제공자',BZ.hosting,{max:60,placeholder:'예) 카페24(주)'})+'</div>'+
      legalBox('terms','이용약관')+legalBox('privacy','개인정보 처리방침')+
      '<div class="block-tools">'+['brand','guide','terms','privacy'].map(id=>view('#pg/'+id,kit.byId[id].name)).join('')+'</div>');
    return (window.wordingBox?wordingBox(project,'pages'):'')+'<p class="hint">쇼핑몰 운영에 필요한 공용 페이지입니다. 카페24로 납품할 때는 납품 탭의 "공용 페이지 ZIP"에 화면별 HTML, 공통 CSS, 적용 안내가 함께 들어갑니다.</p>'+
      toggles+shop+member+info+cs+events+benefit+review+notice+faq+inquiry;
  }

  // ---- editing ----
  function changed(project,focus,rerender=true){
    if(rerender)renderEditor();
    refreshRecord(project);
    if(focus){const el=typeof focus==='string'?editor.querySelector(focus):focus;el?.focus();}
  }
  function showRoute(hash){
    if(!hash||hash===route)return;
    route=hash;
    if(tab==='pages')renderPreview();
  }
  editor.addEventListener('input',event=>{
    if(event.target.matches('[data-pg-auth]')&&tab==='pages'){previewAuth=event.target.checked;renderPreview();return;}
    const el=event.target,path=el.dataset.pg;
    if(!path||tab!=='pages')return;
    const project=active(),P=pagesOf(project);
    set(P,path,path.endsWith('.promo.layout')?(el.checked?'compact':'full'):el.type==='checkbox'?el.checked:el.value);
    const rerender=path==='review.app'||/\.promo\.(purpose|look|stack|color)$/.test(path);
    changed(project,rerender?'#'+fid(path):null,rerender);
    if(!rerender&&pk&&/^events\.\d+\./.test(path)){const ev=eventOf(project),box=editor.querySelector('.pv-checks');if(ev&&ev.promo&&box){const fresh=document.createElement('div');fresh.innerHTML=checksHtml(project,ev);const html=fresh.firstElementChild.innerHTML;if(box.innerHTML!==html)box.innerHTML=html;}if(/\.promo\./.test(path)||/\.(title|start|end)$/.test(path))drawBanners();}
  });
  editor.addEventListener('change',async event=>{
    const el=event.target;
    if(tab!=='pages')return;
    if(el.dataset.pgProduct){
      const project=active(),ev=eventOf(project);
      if(!ev)return;
      ev.products=el.checked?[...new Set([...ev.products,el.dataset.pgProduct])]:ev.products.filter(id=>id!==el.dataset.pgProduct);
      changed(project,null,false);return;
    }
    if(!el.dataset.pgImage)return;
    const file=el.files[0];
    if(!file)return;
    if(!/^image\/(?:png|jpe?g|webp)$/i.test(file.type)||file.size>12*1024*1024){report('12 MB 이하의 JPG, PNG, WebP 사진을 고르세요.','error');el.value='';return;}
    const project=active(),path=el.dataset.pgImage;
    try{
      const data=await resizedImage(file);
      set(pagesOf(project),path,data);
      if(active()===project&&tab==='pages')changed(project,'#'+fid(path));else refreshRecord(project);
    }catch{report('사진을 읽을 수 없습니다. 다른 파일을 고르세요.','error');}
  });
  editor.addEventListener('toggle',event=>{
    const d=event.target;
    if(!d.dataset||!d.dataset.pgGroup)return;
    if(d.open)open.add(d.dataset.pgGroup);else open.delete(d.dataset.pgGroup);
  },true);
  editor.addEventListener('focusin',event=>{
    if(tab!=='pages')return;
    const group=event.target.closest('[data-pg-page]');
    if(!group)return;
    const ev=group.id==='pg-sec-event'&&eventOf(active());
    showRoute(ev&&event.target.closest('.pg-ev-edit')?'#pg/event/'+ev.id:group.dataset.pgPage);
  });
  editor.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button||tab!=='pages')return;
    const project=active(),P=pagesOf(project);
    if(button.dataset.pgView){route='';showRoute(button.dataset.pgView);report('미리보기를 '+button.dataset.pgView.replace('#pg/','')+' 화면으로 옮겼습니다.');return;}
    if(button.dataset.pgEvent){
      eventId=button.dataset.pgEvent;route='#pg/event/'+eventId;
      renderEditor();renderPreview();
      editor.querySelector('[data-pg-event="'+CSS.escape(eventId)+'"]')?.focus();return;
    }
    const act=button.dataset.pgAct;
    if(!act)return;
    if(act==='promo-color-reset'){const ev=eventOf(project);if(ev&&ev.promo){ev.promo.color='';changed(project,'#'+fid('events.'+P.events.indexOf(ev)+'.promo.color'));}return;}
    if(act==='add-event'){
      if(P.events.length>=kit.LIMIT.events)return;
      const id='ev'+Date.now().toString(36);
      P.events.push({id,title:'',start:localDay(),end:'',image:'',summary:'',target:'',benefit:'',coupon:'',howto:'',caution:'',products:[],sections:[],promo:pk?pk.normalize({},{clean:(v,n)=>String(v||'').slice(0,n),day:v=>v||''}):null});
      eventId=id;route='#pg/event/'+id;
      changed(project,'#'+fid('events.'+(P.events.length-1)+'.title'));renderPreview();return;
    }
    if(act==='draft'||act==='undo-draft'){
      const kind=button.dataset.pgKind,doc=P.info[kind];
      if(!doc||!api.info)return;
      if(act==='undo-draft'){if(undoDraft&&undoDraft.kind===kind){doc.text=undoDraft.text;undoDraft=null;report('초안 채우기 전 내용으로 되돌렸습니다.');}}
      else{
        undoDraft={kind,text:doc.text};
        doc.text=api.info.draft(kind,{brand:project.brand,biz:P.biz,cs:{phone:P.cs.phone||project.phone,email:P.cs.email},member:P.member,today:doc.date||localDay(),pixel:Boolean(project.ads&&project.ads.pixel)});
        if(!doc.date)doc.date=localDay();
        doc.reviewed=false;
        report((kind==='terms'?'이용약관':'개인정보 처리방침')+' 초안을 채웠습니다. [확인 필요] 표시를 채우고 법률 검토를 받으세요.');
      }
      route='#pg/'+kind;
      changed(project,'[data-pg-act="draft"][data-pg-kind="'+kind+'"]');renderPreview();return;
    }
    if(act==='starter'){
      const room=kit.LIMIT.faqs-P.faqs.length;
      const add=kit.STARTER_FAQ.filter(([,q])=>!P.faqs.some(f=>f.q===q)).slice(0,room).map(([cat,q],n)=>({id:'fq'+Date.now().toString(36)+n,cat,q,a:''}));
      P.faqs.push(...add);
      changed(project,'[data-pg-act="starter"]');
      report('질문 '+add.length+'개를 넣었습니다. 답변은 쇼핑몰 정책에 맞게 채우세요.');return;
    }
    const path=button.dataset.pgPath;
    if(act==='img-del'){set(P,path,'');changed(project,'#'+fid(path));return;}
    const list=get(P,path);
    if(!Array.isArray(list))return;
    const i=Number(button.dataset.pgI);
    if(act==='add'&&/\.promo\.(benefits|days)$/.test(path)){
      const days=path.endsWith('days');
      if(list.length>=(days?pk.LIMIT.days:pk.LIMIT.benefits))return;
      list.push(days?{d:'',t:''}:{t:'',v:''});
      changed(project,'#'+fid(path+'.'+(list.length-1)+(days?'.d':'.t')));return;
    }
    if(act==='add'){
      const max={'benefits.tiers':kit.LIMIT.tiers,'benefits.coupons':kit.LIMIT.coupons,'review.items':kit.LIMIT.reviews,notices:kit.LIMIT.notices,faqs:kit.LIMIT.faqs,'shop.best':kit.LIMIT.best}[path];
      if(list.length>=max)return;
      if(path==='shop.best'){
        const next=project.products.find(p=>p.name.trim()&&!list.includes(p.id));
        list.push(next?next.id:'');
        changed(project,'#'+fid(path+'.'+(list.length-1)));showRoute('#pg/best');return;
      }
      const fresh={notices:()=>({id:'nt'+Date.now().toString(36),title:'',date:localDay(),pinned:false,body:''}),faqs:()=>({id:'fq'+Date.now().toString(36),cat:'기타',q:'',a:''}),
        'review.items':()=>({id:'rv'+Date.now().toString(36),product:'',rating:5,option:'',text:'',author:'',date:localDay(),image:'',real:false})}[path];
      list.push(fresh?fresh():{});
      const first={'benefits.tiers':'name','benefits.coupons':'name','review.items':'product',notices:'title',faqs:'q'}[path];
      changed(project,'#'+fid(path+'.'+(list.length-1)+'.'+first));return;
    }
    if(!(i>=0&&i<list.length))return;
    if(act==='up'||act==='down'){
      const j=i+(act==='up'?-1:1);
      if(j<0||j>=list.length)return;
      [list[i],list[j]]=[list[j],list[i]];
      changed(project,path==='events'?'[data-pg-event="'+CSS.escape(list[j].id)+'"]':'[data-pg-act="'+act+'"][data-pg-path="'+path+'"][data-pg-i="'+j+'"]:not([disabled])');
      if(document.activeElement===document.body)editor.querySelector('[data-pg-act="del"][data-pg-path="'+path+'"][data-pg-i="'+j+'"]')?.focus();
      return;
    }
    if(act==='del'){
      const item=list[i];
      const filled=typeof item==='object'&&item!==null&&Object.entries(item).some(([k,v])=>k!=='id'&&k!=='date'&&k!=='start'&&k!=='rating'&&k!=='cat'&&(Array.isArray(v)?v.length:v));
      if(filled&&!window.confirm((i+1)+'번째 항목을 삭제할까요? 입력한 내용은 사라집니다.'))return;
      list.splice(i,1);
      if(path==='events'){eventId=list[Math.min(i,list.length-1)]?.id||'';route=eventId?'#pg/event/'+eventId:'#pg/event';renderPreview();}
      changed(project,path==='events'?(eventId?'[data-pg-event="'+CSS.escape(eventId)+'"]':'[data-pg-act="add-event"]'):'[data-pg-act="add"][data-pg-path="'+path+'"]');
    }
  });
  window.StudioPagesUI={render,owner:eventOf,auth:()=>previewAuth,select:id=>{eventId=id;route='#pg/event/'+id;},route:project=>{
    if(route.startsWith('#pg/event/')&&!pagesOf(project).events.some(e=>'#pg/event/'+e.id===route))route='#pg/event';
    return route;
  }};
})();
