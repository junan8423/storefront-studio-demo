'use strict';
// Required store pages (events, benefits, reviews, notices, FAQ, customer center, 1:1 inquiry, product Q&A).
// Self-contained so the built storefront can embed this source next to the section kit.
// Pages are demo screens: posting, coupons and accounts run on the Cafe24 board and promotion features.
function StudioPageKit(){
  const promoKit=typeof StudioPromoKit==='function'?StudioPromoKit():typeof require==='function'?require('./promo.js')():null;
  const PAGES=[
    {id:'event',name:'이벤트',group:'promo',desc:'진행 중인 이벤트와 기획전을 모아 봅니다.'},
    {id:'benefit',name:'혜택 모음',group:'promo',desc:'회원 등급, 쿠폰, 적립금 혜택을 한곳에서 확인합니다.'},
    {id:'review',name:'리뷰',group:'review',desc:'구매한 고객이 남긴 후기를 모아 봅니다.'},
    {id:'cs',name:'고객센터',group:'cs',desc:'운영 시간, 연락처, 자주 찾는 도움말입니다.'},
    {id:'notice',name:'공지사항',group:'cs',desc:'배송, 운영, 정책 변경 소식을 알려 드립니다.'},
    {id:'faq',name:'자주 묻는 질문',group:'cs',desc:'궁금한 점을 검색하거나 분류에서 찾아보세요.'},
    {id:'inquiry',name:'1:1 문의',group:'cs',desc:'주문, 배송, 교환 문의를 남기면 운영 시간에 답변드립니다.'},
    {id:'qna',name:'상품 Q&A',group:'cs',desc:'상품에 대해 궁금한 점을 묻고 답변을 확인합니다.'},
    {id:'shop',name:'전체 상품',group:'shop',desc:'분류, 정렬, 필터로 상품을 찾습니다.'},
    {id:'search',name:'검색',group:'shop',desc:'상품명이나 유형으로 찾습니다.'},
    {id:'best',name:'베스트',group:'shop',desc:'운영자가 정한 기준의 순위입니다.'},
    {id:'new',name:'신상품',group:'shop',desc:'입고일 순서로 새 상품을 보여 줍니다.'},
    {id:'cart',name:'장바구니',group:'shop',desc:'담은 상품과 주문 예상 금액입니다.'},
    {id:'wish',name:'관심상품',group:'shop',desc:'하트를 누른 상품과 최근 본 상품입니다.'},
    {id:'login',name:'로그인',group:'member',desc:'간편 로그인, 아이디 로그인, 비회원 주문조회입니다.'},
    {id:'join',name:'회원가입',group:'member',desc:'약관 동의와 최소 입력으로 가입합니다.'},
    {id:'find',name:'아이디·비밀번호 찾기',group:'member',desc:'휴대폰 번호나 이메일로 찾습니다.'},
    {id:'my',name:'마이페이지',group:'member',desc:'등급, 혜택, 주문 처리 현황을 한눈에 봅니다.'},
    {id:'orders',name:'주문 내역',group:'member',desc:'주문 상태, 배송 조회, 주문 상세입니다.'},
    {id:'claim',name:'취소·교환·반품 신청',group:'member',desc:'상품과 사유를 고르고 환불 예정 금액을 확인합니다.'},
    {id:'checkout',name:'주문서',group:'member',desc:'배송지, 할인, 결제 수단을 정하고 결제합니다.'},
    {id:'done',name:'주문 완료',group:'member',desc:'주문번호와 입금 안내를 보여 줍니다.'},
    {id:'profile',name:'회원정보 수정',group:'member',desc:'회원 정보, 배송 주소록, 회원 탈퇴입니다.'},
    {id:'points',name:'쿠폰·적립금',group:'member',desc:'보유 쿠폰, 받을 수 있는 쿠폰, 적립금입니다.'},
    {id:'brand',name:'브랜드 소개',group:'info',desc:'브랜드 선언, 이야기, 지키는 가치, 매장 안내입니다.'},
    {id:'guide',name:'이용 안내',group:'info',desc:'주문, 결제, 배송, 교환·반품, 환불 안내입니다.'},
    {id:'terms',name:'이용약관',group:'info',desc:'쇼핑몰 이용약관입니다.'},
    {id:'privacy',name:'개인정보 처리방침',group:'info',desc:'개인정보를 어떻게 처리하는지 알립니다.'}
  ];
  const SORT_KEYS=['rec','new','low','high','review'];
  const SOCIAL_KEYS=['kakao','naver','passport','apple'];
  const PAY_KEYS=['card','bank','vbank','transfer','phone','naverpay','kakaopay','tosspay'];
  const byId=Object.fromEntries(PAGES.map(p=>[p.id,p]));
  const FAQ_CATS=['주문·결제','배송','교환·반품','회원·적립금','상품','기타'];
  const LIMIT={events:12,notices:40,faqs:60,reviews:30,tiers:6,coupons:8,best:24};
  const REVIEW_APPS={alpha:'알파리뷰',crema:'크리마 리뷰',vreview:'브이리뷰',other:'기타 리뷰 앱'};
  const STARTER_FAQ=[
    ['주문·결제','주문한 뒤 결제 수단을 바꿀 수 있나요?'],['주문·결제','무통장 입금은 언제까지 해야 하나요?'],
    ['배송','주문하면 언제 받을 수 있나요?'],['배송','배송비는 얼마인가요?'],['배송','주문한 뒤 배송지를 바꿀 수 있나요?'],
    ['교환·반품','교환이나 반품은 어떻게 신청하나요?'],['교환·반품','교환·반품 배송비는 누가 내나요?'],['교환·반품','단순 변심 반품은 언제까지 할 수 있나요?'],
    ['회원·적립금','적립금은 언제부터 쓸 수 있나요?'],['회원·적립금','회원 탈퇴는 어떻게 하나요?'],['상품','품절된 상품은 다시 들어오나요?']
  ];

  // ---- data ----
  function normalize(source,h){
    const s=source&&typeof source==='object'?source:{};
    const c=h.clean,list=(value,max)=>Array.isArray(value)?value.slice(0,max).filter(x=>x&&typeof x==='object'):[];
    const ids=new Set(h.productIds||[]);
    const used=new Set();
    const key=(value,prefix,i)=>{let k=h.id(value)||prefix+(i+1);while(used.has(k))k=prefix+(i+1)+'-'+used.size;used.add(k);return k;};
    const on={};for(const p of PAGES)on[p.id]=s.on?.[p.id]!==false;
    const review=s.review&&typeof s.review==='object'?s.review:{};
    const shop=s.shop&&typeof s.shop==='object'?s.shop:{};
    const whole=(value,min,max,fallback)=>{const n=Number(value);return value!==''&&value!=null&&Number.isFinite(n)?Math.max(min,Math.min(max,Math.round(n))):fallback;};
    const mem=s.member&&typeof s.member==='object'?s.member:{};
    const inf=s.info&&typeof s.info==='object'?s.info:{},biz=s.biz&&typeof s.biz==='object'?s.biz:{};
    const legal=x=>({text:c(x?.text,40000),date:h.day(x?.date),reviewed:x?.reviewed===true});
    const values=Array.isArray(inf.values)?inf.values:[];
    // Checkbox groups keep their saved true/false; unsaved keys fall back to the defaults.
    const flags=(src,keys,def)=>Object.fromEntries(keys.map(k=>[k,src&&typeof src==='object'&&typeof src[k]==='boolean'?src[k]:def.includes(k)]));
    const arrivals={};
    if(shop.arrivals&&typeof shop.arrivals==='object')for(const [k,v] of Object.entries(shop.arrivals))if(ids.has(k)&&h.day(v))arrivals[k]=h.day(v);
    return {
      on,
      cs:{phone:/^[0-9+\-() ]{0,20}$/.test(c(s.cs?.phone,20))?c(s.cs?.phone,20):'',hours:c(s.cs?.hours,300),email:/^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i.test(c(s.cs?.email,80))?c(s.cs.email,80):'',
        chat:c(s.cs?.chat,200),kakao:/^https:\/\/[^\s"'<>]+$/i.test(c(s.cs?.kakao,200))?c(s.cs.kakao,200):''},
      events:list(s.events,LIMIT.events).map((e,i)=>({id:key(e.id,'ev',i),title:c(e.title,80),start:h.day(e.start),end:h.day(e.end),image:h.photo(e.image),
        summary:c(e.summary,300),target:c(e.target,120),benefit:c(e.benefit,200),coupon:c(e.coupon,30),howto:c(e.howto,800),caution:c(e.caution,1200),
        products:Array.isArray(e.products)?e.products.filter(x=>ids.has(x)).slice(0,12):[],sections:h.sections?h.sections(e.sections):[],
        promo:promoKit?promoKit.normalize(e.promo,{clean:c,day:h.day}):null})),
      notices:list(s.notices,LIMIT.notices).map((x,i)=>({id:key(x.id,'nt',i),title:c(x.title,100),date:h.day(x.date),pinned:x.pinned===true,body:c(x.body,4000)})),
      faqs:list(s.faqs,LIMIT.faqs).map((x,i)=>({id:key(x.id,'fq',i),cat:FAQ_CATS.includes(x.cat)?x.cat:'기타',q:c(x.q,160),a:c(x.a,1600)})),
      benefits:{tiers:list(s.benefits?.tiers,LIMIT.tiers).map(x=>({name:c(x.name,30),cond:c(x.cond,80),perks:c(x.perks,200)})),
        coupons:list(s.benefits?.coupons,LIMIT.coupons).map(x=>({name:c(x.name,40),amount:c(x.amount,30),cond:c(x.cond,100)})),points:c(s.benefits?.points,800)},
      review:{app:review.app===true,appName:Object.hasOwn(REVIEW_APPS,review.appName)?review.appName:'alpha',policy:c(review.policy,2000),
        items:list(review.items,LIMIT.reviews).map((x,i)=>({id:key(x.id,'rv',i),product:ids.has(x.product)?x.product:'',rating:Math.max(1,Math.min(5,Math.round(Number(x.rating))||5)),
          option:c(x.option,60),text:c(x.text,1000),author:c(x.author,20),date:h.day(x.date),image:h.photo(x.image),real:x.real===true}))},
      inquiryCats:c(s.inquiryCats,120)||'주문·결제, 배송, 교환·반품, 상품, 기타',
      shop:{best:Array.isArray(shop.best)?[...new Set(shop.best.filter(x=>ids.has(x)))].slice(0,LIMIT.best):[],bestNote:c(shop.bestNote,120),arrivals,
        newDays:whole(shop.newDays,1,180,30),keywords:c(shop.keywords,200),sort:SORT_KEYS.includes(shop.sort)?shop.sort:'rec',
        shipFee:whole(shop.shipFee,0,100000,0),freeOver:whole(shop.freeOver,0,10000000,0)},
      member:{social:flags(mem.social,SOCIAL_KEYS,['kakao','naver']),loginFirst:mem.loginFirst==='id'?'id':'social',age14:mem.age14!==false,marketing:mem.marketing!==false,
        joinPerk:c(mem.joinPerk,80),pay:flags(mem.pay,PAY_KEYS,['card','bank','naverpay','kakaopay']),bankInfo:c(mem.bankInfo,120),bankDays:whole(mem.bankDays,1,14,3),
        returnFee:whole(mem.returnFee,0,100000,0),exchangeFee:whole(mem.exchangeFee,0,200000,0),returnAddr:c(mem.returnAddr,160)},
      info:{values:[0,1,2].map(i=>({title:c(values[i]?.title,30),text:c(values[i]?.text,200)})),terms:legal(inf.terms),privacy:legal(inf.privacy)},
      biz:{name:c(biz.name,60),ceo:c(biz.ceo,40),regNo:/^[0-9-]{0,14}$/.test(c(biz.regNo,14))?c(biz.regNo,14):'',mailNo:c(biz.mailNo,60),addr:c(biz.addr,160),
        officer:c(biz.officer,40),officerMail:/^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i.test(c(biz.officerMail,80))?c(biz.officerMail,80):'',hosting:c(biz.hosting,60)}
    };
  }
  function status(e,today){
    if(e.start&&e.start>today)return 'soon';
    if(e.end&&e.end<today)return 'end';
    return 'on';
  }
  function daysLeft(e,today){
    if(!e.end)return null;
    return Math.round((Date.parse(e.end)-Date.parse(today))/864e5);
  }
  const mask=name=>{const t=String(name||'').trim();return t?t[0]+'*'.repeat(Math.min(2,Math.max(1,t.length-1))):'구매 고객';};
  const dot=value=>String(value||'').replace(/-/g,'.');

  // ---- view helpers ----
  const ICON={
    calendar:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/>',
    gift:'<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18M12 9v11M12 9c-2-4-6-4-6-1.5S10 9 12 9Zm0 0c2-4 6-4 6-1.5S14 9 12 9Z"/>',
    ticket:'<path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4Z"/><path d="M14 7v10" stroke-dasharray="2 2"/>',
    star:'<path d="m12 4 2.4 5 5.4.6-4 3.7 1.1 5.4L12 16l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6Z"/>',
    bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15Z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    help:'<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5V14"/><path d="M12 17h.01"/>',
    chat:'<path d="M12 4a8 8 0 0 0-8 7.5 7 7 0 0 0 3 5.5L6 20l4-1.3a8 8 0 1 0 2-14.7Z"/>',
    mail:'<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>',
    phone:'<path d="M6 4h3l1.5 4-2 1.3a11 11 0 0 0 6.2 6.2l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4 6.2 2 2 0 0 1 6 4Z"/>',
    truck:'<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/>',
    swap:'<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
    lock:'<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    search:'<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/>',
    down:'<path d="m6 9 6 6 6-6"/>',left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',
    camera:'<path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13.5" r="3.5"/>',
    inbox:'<path d="M4 13 6.5 5h11L20 13v6H4z"/><path d="M4 13h4.5a3.5 3.5 0 0 0 7 0H20"/>'
  };
  const icon=(name,cls='')=>'<svg class="pg-i'+(cls?' '+cls:'')+'" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICON[name]+'</svg>';
  const stars=(rating,esc)=>'<span class="pg-stars" role="img" aria-label="별점 5점 중 '+esc(rating)+'점">'+[1,2,3,4,5].map(i=>'<svg viewBox="0 0 24 24" aria-hidden="true" class="'+(i<=Math.round(rating)?'on':'')+'"><path d="m12 3.5 2.6 5.4 5.9.7-4.4 4 1.2 5.8L12 16.5l-5.3 2.9 1.2-5.8-4.4-4 5.9-.7Z"/></svg>').join('')+'</span>';

  function render(route,ctx){
    const esc=ctx.esc,data=ctx.data,today=ctx.today;
    const [page,sub]=String(route).split('/');
    const def=byId[page];
    if(!def)return null;
    if(!data.on[page])return {title:def.name,html:'<div class="pg pg-off"><div class="pg-empty">'+icon('inbox','pg-empty-i')+'<h1>준비 중인 페이지입니다</h1><p>이 쇼핑몰에서는 아직 '+esc(def.name)+' 화면을 열지 않았습니다.</p><a class="btn" href="#">홈으로</a></div></div>'};
    const need=ctx.need,P=ctx.products;
    // Static mode writes plain HTML for Cafe24 pages: no script-driven parts, links become replaceable placeholders.
    const st=ctx.static===true,link=r=>ctx.href?ctx.href(r):'#pg/'+r;
    const para=text=>String(text||'').split(/\n{2,}/).map(t=>'<p>'+esc(t).replace(/\n/g,'<br>')+'</p>').join('');
    const lines=text=>String(text||'').split('\n').map(t=>t.trim()).filter(Boolean);
    const csNav=def.group==='cs'&&!st?'<nav class="pg-subnav" aria-label="고객센터 메뉴">'+['cs','notice','faq','inquiry','qna'].filter(id=>data.on[id]).map(id=>
      '<a href="'+esc(link(id))+'"'+(id===page?' aria-current="page"':'')+'>'+esc(id==='cs'?'고객센터 홈':byId[id].name)+'</a>').join('')+'</nav>':'';
    const head=(title,desc,extra='')=>'<header class="pg-head"><h1>'+esc(title)+'</h1>'+(desc?'<p>'+esc(desc)+'</p>':'')+extra+'</header>'+csNav;
    const empty=(ic,title,text,actions='')=>'<div class="pg-empty">'+icon(ic,'pg-empty-i')+'<h2>'+esc(title)+'</h2>'+(text?'<p>'+esc(text)+'</p>':'')+(actions?'<div class="pg-actions">'+actions+'</div>':'')+'</div>';
    const searchBar=(id,label,placeholder)=>'<form class="pg-search" role="search" data-pg-search="'+id+'"><label class="sr" for="pg-q-'+id+'">'+esc(label)+'</label>'+
      '<input id="pg-q-'+id+'" type="search" placeholder="'+esc(placeholder)+'" autocomplete="off" enterkeyhint="search"><button type="submit" aria-label="검색">'+icon('search')+'</button></form>';
    const badge=e=>{const st=status(e,today),left=daysLeft(e,today);
      return st==='soon'?'<span class="pg-badge is-soon">예정</span>':st==='end'?'<span class="pg-badge is-end">종료</span>':
        '<span class="pg-badge is-on">진행 중</span>'+(left!==null&&left<=7?'<span class="pg-badge is-dday">'+(left===0?'오늘 마감':'D-'+left)+'</span>':'');};
    const period=e=>e.start||e.end?dot(e.start||'')+' – '+dot(e.end||'상시'):'상시 진행';
    const promoOn=e=>promoKit&&e.promo&&promoKit.has(e.promo);
    const miniKv=e=>'<div class="pv pv-mini pv--'+(e.promo.look==='product'?'number':e.promo.look)+'"'+(e.promo.color?' style="--pv:'+e.promo.color+';--pv-on:'+promoKit.onColor(e.promo.color)+'"':'')+' aria-hidden="true">'+
      (e.promo.kicker?'<p class="pv-kicker">'+esc(e.promo.kicker)+'</p>':'')+(e.promo.hero?'<p class="pv-hero"><b>'+esc(e.promo.hero)+'</b></p>':'')+(e.promo.headline?'<p class="pv-head">'+esc(e.promo.headline)+'</p>':'')+'</div>';
    const eventCard=e=>'<li class="pg-ev'+(status(e,today)==='end'?' is-end':'')+'"><a href="'+esc(link('event/'+e.id))+'"><figure>'+(!e.image&&promoOn(e)?miniKv(e):ctx.image(e.image,e.title||'이벤트 배너'))+'</figure>'+
      '<div class="pg-ev-body"><div class="pg-badges">'+badge(e)+'</div><h3>'+esc(e.title||'제목 없는 이벤트')+'</h3><p class="pg-meta">'+icon('calendar')+period(e)+'</p>'+(e.summary?'<p class="pg-ev-sum">'+esc(e.summary)+'</p>':'')+'</div></a></li>';
    const visible=data.events.filter(e=>e.title||ctx.inPreview);
    const couponBtn=(label,idx)=>st?'<a class="btn pg-coupon" href="'+esc(link('coupon/'+idx))+'">'+icon('ticket')+esc(label)+'</a>':
      '<button type="button" class="btn pg-coupon" data-pg-coupon="'+esc(idx)+'">'+icon('ticket')+esc(label)+'</button>';

    if(page==='event'&&sub){
      const i=visible.findIndex(e=>e.id===sub),e=visible[i];
      if(!e)return {title:'이벤트',html:'<div class="pg">'+head('이벤트','')+empty('calendar','이벤트를 찾을 수 없습니다','종료되어 내려갔거나 주소가 바뀌었습니다.','<a class="btn" href="#pg/event">이벤트 목록</a>')+'</div>'};
      const est=status(e,today);
      const targets=e.products.map(id=>P.find(p=>p.id===id)).filter(Boolean);
      const how=lines(e.howto),caution=lines(e.caution);
      const first=targets[0];
      const sxCtx=ctx.sxCtx||{esc,preview:ctx.inPreview,src:x=>x,cta:label=>'<a class="btn" href="'+(first?'#p/'+esc(first.id):'#products')+'">'+esc(label)+'</a>'};
      const body=ctx.kit?e.sections.map((s,n)=>ctx.kit.render(s,sxCtx,n)).filter(Boolean).join(''):'';
      const prev=visible[i-1],next=visible[i+1];
      const pn=()=>st?'':'<nav class="pg-pn" aria-label="다른 이벤트">'+(prev?'<a href="#pg/event/'+esc(prev.id)+'"><small>이전 이벤트</small>'+esc(prev.title||'제목 없음')+'</a>':'<span></span>')+
        '<a class="pg-pn-list" href="#pg/event">목록</a>'+(next?'<a href="#pg/event/'+esc(next.id)+'" class="is-next"><small>다음 이벤트</small>'+esc(next.title||'제목 없음')+'</a>':'<span></span>')+'</nav>';
      if(promoOn(e)){
        // Event page order (mall-design-expert 20 §5): key visual → coupon · benefits → products by category → conditions.
        const pr=e.promo,compact=pr.layout==='compact';
        const photo=e.image?ctx.image(e.image,(e.title||'이벤트')+' 대표 사진'):first&&first.image?ctx.image(first.image,first.name):'';
        const href=pr.purpose==='coupon'||pr.purpose==='notice'?'#pg-ev-benefit':first?'#p/'+first.id:'#products';
        const kvHtml=promoKit.kv(e,{esc,products:P,today,static:st},{href:st&&href.startsWith('#p/')?'':href,image:photo,today});
        const couponHtml=e.coupon||pr.purpose==='coupon'?promoKit.coupon(e,{esc},e.coupon&&est!=='end'?couponBtn(e.coupon,'ev-'+e.id):''):'';
        const stack=promoKit.stackHtml(esc,e),cal=pr.look!=='calendar'?promoKit.calendarHtml(esc,e,today):'';
        const benefitBlock=couponHtml||stack||cal||e.benefit?'<section class="pv-benefits" id="pg-ev-benefit" aria-labelledby="pg-ev-benefit-h"><h2 id="pg-ev-benefit-h">혜택</h2>'+
          couponHtml+stack+(e.benefit?'<p class="pv-ben-text">'+esc(e.benefit)+'</p>':'')+(cal?'<h3 class="pv-sub-h">날짜별 혜택</h3>'+cal:'')+'</section>':need('혜택 · 쿠폰 내용');
        const cats=[...new Set(targets.map(p=>p.category||'전체'))];
        const grid=list=>'<div class="grid g3">'+list.map(p=>ctx.card(p)).join('')+'</div>';
        const targetBlock=!targets.length?'':'<section class="pg-targets" aria-labelledby="pg-ev-items"><h2 id="pg-ev-items">행사 상품</h2>'+(st?'<!-- Cafe24: put a product display module here for these products -->'+
          '<ul class="pg-names">'+targets.map(p=>'<li>'+esc(p.name)+'</li>').join('')+'</ul>':cats.length>1&&!compact?
          '<div class="pg-tabs" role="tablist" aria-label="행사 상품 분류">'+cats.map((c,n)=>'<button type="button" role="tab" id="pg-tabbtn-cat-'+n+'" aria-controls="pg-tab-cat-'+n+'" aria-selected="'+(n===0)+'"'+(n?' tabindex="-1"':'')+'>'+esc(c)+' <span>'+targets.filter(p=>(p.category||'전체')===c).length+'</span></button>').join('')+'</div>'+
          cats.map((c,n)=>'<div class="pg-panel" id="pg-tab-cat-'+n+'" role="tabpanel" aria-labelledby="pg-tabbtn-cat-'+n+'"'+(n?' hidden':'')+'>'+grid(targets.filter(p=>(p.category||'전체')===c))+'</div>').join(''):grid(targets))+'</section>';
        const conds=promoKit.conditions(e);
        const terms=[...(conds.length?['조건: '+conds.join(' · ')]:[]),...caution];
        return {title:e.title||'이벤트',html:'<article class="pg pg-event-detail pg-promo" aria-labelledby="pg-ev-title">'+
          '<a class="pg-back" href="'+esc(link('event'))+'">'+icon('left')+'이벤트 목록</a>'+
          '<p class="sr" id="pg-ev-title">'+esc(e.title||'이벤트')+'</p>'+kvHtml+
          '<div class="pg-ev-meta"><div class="pg-badges">'+badge(e)+'</div><span>'+icon('calendar')+period(e)+'</span>'+(e.target?'<span>대상 '+esc(e.target)+'</span>':'')+'</div>'+
          (e.summary?'<p class="pg-lede">'+esc(e.summary)+'</p>':'')+benefitBlock+
          (!compact&&body?'<div class="pg-sx">'+body+'</div>':'')+
          (!compact&&how.length?'<section class="pg-how" aria-labelledby="pg-ev-how"><h2 id="pg-ev-how">참여 방법</h2><ol>'+how.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ol></section>':'')+
          targetBlock+
          (terms.length?'<section class="pg-caution" aria-labelledby="pg-ev-caution"><h2 id="pg-ev-caution">조건 · 유의사항</h2><ul>'+terms.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></section>':need('유의사항 (기간, 중복 사용, 지급 시점, 조기 종료 조건)'))+
          pn()+'</article>'};
      }
      return {title:e.title||'이벤트',html:'<article class="pg pg-event-detail" aria-labelledby="pg-ev-title">'+
        '<a class="pg-back" href="'+esc(link('event'))+'">'+icon('left')+'이벤트 목록</a>'+
        '<header class="pg-ev-head"><div class="pg-badges">'+badge(e)+'</div><h1 id="pg-ev-title">'+esc(e.title||'제목 없는 이벤트')+'</h1>'+
        '<dl class="pg-facts"><div><dt>기간</dt><dd>'+period(e)+'</dd></div>'+(e.target?'<div><dt>대상</dt><dd>'+esc(e.target)+'</dd></div>':'')+'</dl>'+
        (e.summary?'<p class="pg-lede">'+esc(e.summary)+'</p>':'')+'</header>'+
        '<figure class="pg-banner">'+ctx.image(e.image,(e.title||'이벤트')+' 배너')+'</figure>'+
        (e.benefit||e.coupon?'<section class="pg-benefit" aria-labelledby="pg-ev-benefit"><div><h2 id="pg-ev-benefit">혜택</h2>'+(e.benefit?'<p>'+esc(e.benefit)+'</p>':'')+'</div>'+
          (e.coupon&&est!=='end'?couponBtn(e.coupon,'ev-'+e.id):'')+'</section>':need('혜택 내용과 쿠폰 버튼 문구'))+
        (body?'<div class="pg-sx">'+body+'</div>':need('이벤트 본문 섹션 (페이지 탭에서 섹션 추가)'))+
        (how.length?'<section class="pg-how" aria-labelledby="pg-ev-how"><h2 id="pg-ev-how">참여 방법</h2><ol>'+how.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ol></section>':'')+
        (targets.length?'<section class="pg-targets" aria-labelledby="pg-ev-items"><h2 id="pg-ev-items">대상 상품</h2>'+(st?'<!-- Cafe24: put a product display module here for these products -->'+
          '<ul class="pg-names">'+targets.map(p=>'<li>'+esc(p.name)+'</li>').join('')+'</ul>':'<div class="grid g3">'+targets.map(p=>ctx.card(p)).join('')+'</div>')+'</section>':'')+
        (caution.length?'<section class="pg-caution" aria-labelledby="pg-ev-caution"><h2 id="pg-ev-caution">유의사항</h2><ul>'+caution.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></section>':need('유의사항 (기간, 중복 사용, 지급 시점, 조기 종료 조건)'))+
        (st?'':'<nav class="pg-pn" aria-label="다른 이벤트">'+(prev?'<a href="#pg/event/'+esc(prev.id)+'"><small>이전 이벤트</small>'+esc(prev.title||'제목 없음')+'</a>':'<span></span>')+
        '<a class="pg-pn-list" href="#pg/event">목록</a>'+(next?'<a href="#pg/event/'+esc(next.id)+'" class="is-next"><small>다음 이벤트</small>'+esc(next.title||'제목 없음')+'</a>':'<span></span>')+'</nav>')+'</article>'};
    }
    if(page==='event'){
      const live=visible.filter(e=>status(e,today)!=='end'),done=visible.filter(e=>status(e,today)==='end');
      const panel=(id,list,label)=>'<div class="pg-panel" id="pg-tab-'+id+'" role="tabpanel" aria-labelledby="pg-tabbtn-'+id+'"'+(id==='end'?' hidden':'')+'>'+
        (list.length?'<ul class="pg-evs">'+list.map(eventCard).join('')+'</ul>':
          id==='live'?empty('calendar','지금 진행 중인 이벤트가 없습니다','새 이벤트가 열리면 이곳과 공지사항에 알려 드립니다.','<a class="btn" href="#products">상품 둘러보기</a>'+(done.length?'<button type="button" class="btn ghost" data-pg-tabgo="end">종료된 이벤트 보기</button>':'')):
          empty('calendar','종료된 이벤트가 없습니다',''))+'</div>';
      if(st)return {title:'이벤트',html:'<div class="pg pg-events">'+head('이벤트',def.desc)+(live.length?'<ul class="pg-evs">'+live.map(eventCard).join('')+'</ul>':
        empty('calendar','지금 진행 중인 이벤트가 없습니다','새 이벤트가 열리면 이곳과 공지사항에 알려 드립니다.'))+'</div>'};
      return {title:'이벤트',html:'<div class="pg pg-events">'+head('이벤트',def.desc)+(visible.length?'':need('이벤트 (페이지 탭 → 이벤트에서 추가)'))+
        '<div class="pg-tabs" role="tablist" aria-label="이벤트 상태"><button type="button" role="tab" id="pg-tabbtn-live" aria-controls="pg-tab-live" aria-selected="true">진행 중 <span>'+live.length+'</span></button>'+
        '<button type="button" role="tab" id="pg-tabbtn-end" aria-controls="pg-tab-end" aria-selected="false" tabindex="-1">종료 <span>'+done.length+'</span></button></div>'+
        panel('live',live)+panel('end',done)+'</div>'};
    }
    if(page==='benefit'){
      const b=data.benefits,live=visible.filter(e=>status(e,today)==='on').slice(0,2);
      return {title:'혜택 모음',html:'<div class="pg pg-benefits">'+head('혜택 모음',def.desc)+
        '<section aria-labelledby="pg-b-tier"><h2 id="pg-b-tier">회원 등급 혜택</h2>'+(b.tiers.length?'<ol class="pg-tiers">'+b.tiers.map((t,i)=>
          '<li><span class="pg-tier-n">'+(i+1)+'</span><h3>'+esc(t.name||'등급')+'</h3>'+(t.cond?'<p class="pg-meta">'+esc(t.cond)+'</p>':'')+(t.perks?'<p>'+esc(t.perks)+'</p>':'')+'</li>').join('')+'</ol>':need('회원 등급 이름, 조건, 혜택 (카페24 회원 등급 설정과 같게)'))+'</section>'+
        '<section aria-labelledby="pg-b-coupon"><h2 id="pg-b-coupon">쿠폰</h2>'+(b.coupons.length?'<ul class="pg-coupons">'+b.coupons.map((cp,i)=>
          '<li><div class="pg-cp-amt">'+esc(cp.amount||'할인')+'</div><div class="pg-cp-body"><h3>'+esc(cp.name||'쿠폰')+'</h3>'+(cp.cond?'<p>'+esc(cp.cond)+'</p>':'')+'</div>'+couponBtn('받기','b-'+i)+'</li>').join('')+'</ul>':need('쿠폰 이름, 할인, 사용 조건 (카페24 쿠폰 설정과 같게)'))+'</section>'+
        '<section aria-labelledby="pg-b-point"><h2 id="pg-b-point">적립금</h2>'+(b.points?'<div class="pg-note">'+para(b.points)+'</div>':need('적립 비율, 사용 조건, 소멸 기간'))+'</section>'+
        (live.length?'<section aria-labelledby="pg-b-ev"><div class="pg-sec-head"><h2 id="pg-b-ev">진행 중인 이벤트</h2><a class="more" href="'+esc(link('event'))+'">전체 보기</a></div><ul class="pg-evs">'+live.map(eventCard).join('')+'</ul></section>':'')+'</div>'};
    }
    if(page==='review'){
      const r=data.review,policy=r.policy?'<details class="pg-policy"><summary>'+icon('help')+'리뷰 수집·처리 기준</summary><div>'+para(r.policy)+'</div></details>':need('리뷰 수집·처리 기준 (어떤 후기를 어떻게 모으고 보여 주는지)');
      if(r.app)return {title:'리뷰',html:'<div class="pg pg-reviews">'+head('리뷰',def.desc,policy)+
        '<div class="pg-app" role="note">'+icon('star','pg-empty-i')+'<h2>'+esc(REVIEW_APPS[r.appName])+' 위젯 자리</h2><p>실제 쇼핑몰에서는 이 자리에 '+esc(REVIEW_APPS[r.appName])+' 후기 목록이 들어갑니다. 설치와 연결은 리뷰 앱 관리자에서 합니다.</p></div></div>'};
      const items=r.items.filter(x=>x.text&&(x.real||ctx.inPreview));
      if(!items.length)return {title:'리뷰',html:'<div class="pg pg-reviews">'+head('리뷰',def.desc,policy)+need('실제 구매 후기를 페이지 탭 → 리뷰에 옮겨 적거나 리뷰 앱 사용을 켜세요. 후기를 지어내지 않습니다.')+
        empty('star','아직 등록된 후기가 없습니다','상품을 받아 보신 뒤 마이페이지에서 후기를 남겨 주세요.','<a class="btn" href="#products">상품 둘러보기</a>')+'</div>'};
      const avg=items.reduce((a,x)=>a+x.rating,0)/items.length,dist=[5,4,3,2,1].map(n=>[n,items.filter(x=>x.rating===n).length]);
      const photos=items.filter(x=>x.image);
      const prods=[...new Set(items.map(x=>x.product).filter(Boolean))].map(id=>P.find(p=>p.id===id)).filter(Boolean);
      const reviewCard=x=>{const p=P.find(q=>q.id===x.product);return '<li class="pg-rv" data-pg-item data-pg-photo="'+(x.image?1:0)+'" data-pg-product="'+esc(x.product)+'">'+
        '<div class="pg-rv-top">'+stars(x.rating,esc)+'<span class="pg-meta">'+esc(mask(x.author))+(x.date?' · '+dot(x.date):'')+'</span></div>'+
        (p?'<a class="pg-rv-prod" href="#p/'+esc(p.id)+'">'+esc(p.name)+(x.option?' <span>'+esc(x.option)+'</span>':'')+'</a>':x.option?'<p class="pg-rv-prod">'+esc(x.option)+'</p>':'')+
        (x.real?'':need('실제 구매 후기인지 확인 (확인 전에는 납품 화면에서 빠짐)'))+'<p class="pg-rv-text">'+esc(x.text)+'</p>'+(x.image?'<figure class="pg-rv-img">'+ctx.image(x.image,'고객이 올린 후기 사진')+'</figure>':'')+'</li>';};
      return {title:'리뷰',html:'<div class="pg pg-reviews">'+head('리뷰',def.desc,policy)+
        '<section class="pg-rv-sum" aria-label="후기 요약"><div class="pg-rv-avg"><strong>'+avg.toFixed(1)+'</strong>'+stars(avg,esc)+'<span class="pg-meta">후기 '+items.length+'건</span></div>'+
        '<ul class="pg-dist">'+dist.map(([n,k])=>'<li><span>'+n+'점</span><span class="pg-bar" aria-hidden="true"><i style="width:'+Math.round(k/items.length*100)+'%"></i></span><span>'+k+'</span></li>').join('')+'</ul></section>'+
        (photos.length?'<section aria-labelledby="pg-rv-ph"><h2 id="pg-rv-ph" class="pg-h3">사진 후기 '+photos.length+'</h2><ul class="pg-strip">'+photos.slice(0,12).map(x=>'<li>'+ctx.image(x.image,'사진 후기')+'</li>').join('')+'</ul></section>':'')+
        '<div class="pg-filter"><div class="pg-chips" role="group" aria-label="후기 보기"><button type="button" aria-pressed="true" data-pg-chip="all">전체</button><button type="button" aria-pressed="false" data-pg-chip="photo">사진 후기</button></div>'+
        (prods.length>1?'<label class="pg-select"><span class="sr">상품별 보기</span><select data-pg-product-filter><option value="">모든 상품</option>'+prods.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.name)+'</option>').join('')+'</select></label>':'')+'</div>'+
        '<ul class="pg-rvs" data-pg-list data-pg-per="8">'+items.map(reviewCard).join('')+'</ul>'+
        '<p class="pg-none" data-pg-none hidden>조건에 맞는 후기가 없습니다.</p><nav class="pg-pager" data-pg-pager aria-label="후기 페이지"></nav></div>'};
    }
    if(page==='notice'&&sub){
      const list=data.notices.filter(x=>x.title),i=list.findIndex(x=>x.id===sub),x=list[i];
      if(!x)return {title:'공지사항',html:'<div class="pg">'+head('공지사항','')+empty('bell','공지를 찾을 수 없습니다','','<a class="btn" href="#pg/notice">공지 목록</a>')+'</div>'};
      const prev=list[i-1],next=list[i+1];
      return {title:x.title,html:'<article class="pg pg-notice-detail" aria-labelledby="pg-nt-title">'+csNav+'<a class="pg-back" href="#pg/notice">'+icon('left')+'공지 목록</a>'+
        '<header class="pg-nt-head">'+(x.pinned?'<span class="pg-badge is-on">공지</span>':'')+'<h1 id="pg-nt-title">'+esc(x.title)+'</h1><p class="pg-meta">'+esc(ctx.brand)+(x.date?' · '+dot(x.date):'')+'</p></header>'+
        '<div class="pg-prose">'+(x.body?para(x.body):need('공지 본문'))+'</div>'+
        '<nav class="pg-pn" aria-label="다른 공지">'+(prev?'<a href="#pg/notice/'+esc(prev.id)+'"><small>이전 글</small>'+esc(prev.title)+'</a>':'<span></span>')+'<a class="pg-pn-list" href="#pg/notice">목록</a>'+
        (next?'<a href="#pg/notice/'+esc(next.id)+'" class="is-next"><small>다음 글</small>'+esc(next.title)+'</a>':'<span></span>')+'</nav></article>'};
    }
    if(page==='notice'){
      const list=data.notices.filter(x=>x.title),pinned=list.filter(x=>x.pinned),rest=list.filter(x=>!x.pinned);
      const row=(x,pin)=>'<li'+(pin?' class="is-pin"':' data-pg-item')+' data-pg-text="'+esc((x.title+' '+x.body).toLowerCase())+'"><a href="#pg/notice/'+esc(x.id)+'">'+(pin?'<span class="pg-badge is-on">공지</span>':'')+
        '<span class="pg-row-title">'+esc(x.title)+'</span><span class="pg-meta">'+dot(x.date)+'</span></a></li>';
      return {title:'공지사항',html:'<div class="pg pg-notices">'+head('공지사항',def.desc)+(list.length?searchBar('notice','공지 검색','제목이나 내용으로 검색')+
        (pinned.length?'<ul class="pg-rows pg-pins" aria-label="고정 공지">'+pinned.map(x=>row(x,true)).join('')+'</ul>':'')+
        '<ul class="pg-rows" data-pg-list data-pg-per="10">'+rest.map(x=>row(x,false)).join('')+'</ul><p class="pg-none" data-pg-none hidden>검색 결과가 없습니다. 다른 낱말로 찾아보세요.</p><nav class="pg-pager" data-pg-pager aria-label="공지 페이지"></nav>':
        need('공지 (페이지 탭 → 공지사항에서 추가)')+empty('bell','등록된 공지가 없습니다','',''))+'</div>'};
    }
    const faqList=data.faqs.filter(x=>x.q);
    const faqItem=x=>(st?'<li>':'<li data-pg-item data-pg-cat="'+esc(x.cat)+'" data-pg-text="'+esc((x.q+' '+x.a).toLowerCase())+'">')+'<details class="pg-qa"><summary><span class="pg-q" aria-hidden="true">Q</span><span><small>'+esc(x.cat)+'</small>'+esc(x.q)+'</span>'+icon('down','pg-chev')+'</summary>'+
      '<div class="pg-a">'+(x.a?para(x.a):need('답변'))+'</div></details></li>';
    if(page==='faq'){
      const cats=FAQ_CATS.filter(c=>faqList.some(x=>x.cat===c));
      return {title:'자주 묻는 질문',html:'<div class="pg pg-faq">'+head('자주 묻는 질문',def.desc)+(faqList.length?(st?'':searchBar('faq','질문 검색','예) 배송, 반품, 적립금')+
        '<div class="pg-chips" role="group" aria-label="질문 분류"><button type="button" aria-pressed="true" data-pg-chip="">전체</button>'+cats.map(c=>'<button type="button" aria-pressed="false" data-pg-chip="'+esc(c)+'">'+esc(c)+'</button>').join('')+'</div>')+
        '<ul class="pg-qas"'+(st?'':' data-pg-list')+'>'+faqList.map(faqItem).join('')+'</ul>'+(st?'':'<p class="pg-none" data-pg-none hidden>찾는 질문이 없습니다.</p>'):need('자주 묻는 질문 (페이지 탭 → FAQ, "자주 쓰는 질문 넣기")'))+
        (data.on.inquiry?'<aside class="pg-more-help"><div><h2>원하는 답을 찾지 못하셨나요?</h2><p>1:1 문의를 남기면 운영 시간에 답변드립니다.</p></div><a class="btn" href="'+esc(link('inquiry'))+'">1:1 문의하기</a></aside>':'')+'</div>'};
    }
    if(page==='cs'){
      const cs=data.cs,phone=cs.phone||ctx.phone,hours=cs.hours||ctx.hours;
      const links=[['notice','bell','공지사항'],['faq','help','자주 묻는 질문'],['inquiry','chat','1:1 문의'],['qna','inbox','상품 Q&A']].filter(([id])=>data.on[id]);
      const notices=data.notices.filter(x=>x.title).slice(0,3);
      return {title:'고객센터',html:'<div class="pg pg-cs">'+head('고객센터',def.desc)+
        '<section class="pg-cs-card" aria-label="연락처와 운영 시간"><div class="pg-cs-main"><p class="pg-meta">고객센터</p>'+(phone?'<a class="pg-cs-phone" href="tel:'+esc(phone.replace(/[^0-9+]/g,''))+'">'+esc(phone)+'</a>':need('대표 전화번호'))+
        (hours?'<p class="pg-cs-hours">'+esc(hours).replace(/\n/g,'<br>')+'</p>':need('운영 시간과 점심시간, 휴무일'))+'</div>'+
        '<ul class="pg-cs-ways">'+(cs.kakao?'<li><a href="'+esc(cs.kakao)+'" target="_blank" rel="noopener">'+icon('chat')+'카카오톡 상담</a></li>':'')+
        (cs.email?'<li><a href="mailto:'+esc(cs.email)+'">'+icon('mail')+esc(cs.email)+'</a></li>':'')+(cs.chat?'<li><p>'+icon('chat')+esc(cs.chat)+'</p></li>':'')+'</ul></section>'+
        (links.length?'<nav class="pg-cs-links" aria-label="도움말 바로가기">'+links.map(([id,ic,name])=>'<a href="'+esc(link(id))+'">'+icon(ic)+'<span>'+esc(name)+'</span></a>').join('')+
          (st?'':'<button type="button" data-pg-ship>'+icon('truck')+'<span>배송 · 교환 안내</span></button>')+'</nav>':'')+
        (faqList.length&&data.on.faq?'<section aria-labelledby="pg-cs-faq"><div class="pg-sec-head"><h2 id="pg-cs-faq">자주 찾는 질문</h2><a class="more" href="'+esc(link('faq'))+'">전체 보기</a></div><ul class="pg-qas">'+faqList.slice(0,5).map(faqItem).join('')+'</ul></section>':'')+
        (notices.length&&data.on.notice&&!st?'<section aria-labelledby="pg-cs-nt"><div class="pg-sec-head"><h2 id="pg-cs-nt">최근 공지</h2><a class="more" href="#pg/notice">전체 보기</a></div><ul class="pg-rows">'+notices.map(x=>
          '<li><a href="#pg/notice/'+esc(x.id)+'"><span class="pg-row-title">'+esc(x.title)+'</span><span class="pg-meta">'+dot(x.date)+'</span></a></li>').join('')+'</ul></section>':'')+'</div>'};
    }
    if(page==='inquiry'||page==='qna'){
      const qna=page==='qna',cats=String(data.inquiryCats).split(',').map(x=>x.trim()).filter(Boolean).slice(0,8);
      const field=(id,label,control,hint='')=>'<div class="pg-field"><label for="pg-f-'+id+'">'+label+'</label>'+control+(hint?'<small id="pg-h-'+id+'">'+esc(hint)+'</small>':'')+'<p class="pg-err" id="pg-e-'+id+'" hidden></p></div>';
      const form='<form class="pg-form" data-pg-form="'+page+'" novalidate><h2>'+(qna?'상품 질문하기':'문의 남기기')+'</h2>'+
        (qna?field('product','상품 <em>필수</em>','<select id="pg-f-product" required aria-describedby="pg-e-product"><option value="">상품을 고르세요</option>'+P.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.name)+'</option>').join('')+'</select>'):
          field('cat','문의 분류 <em>필수</em>','<select id="pg-f-cat" required aria-describedby="pg-e-cat"><option value="">분류를 고르세요</option>'+cats.map(c=>'<option>'+esc(c)+'</option>').join('')+'</select>'))+
        field('title','제목 <em>필수</em>','<input id="pg-f-title" required maxlength="60" autocomplete="off" aria-describedby="pg-e-title">')+
        field('body','내용 <em>필수</em>','<textarea id="pg-f-body" required rows="6" maxlength="2000" aria-describedby="pg-h-body pg-e-body"></textarea>',qna?'주문 번호, 연락처 같은 개인정보는 적지 마세요.':'주문 번호를 함께 적으면 더 빨리 확인할 수 있습니다.')+
        (qna?'':field('file','사진 첨부 <span>(선택)</span>','<input id="pg-f-file" type="file" accept="image/jpeg,image/png" aria-describedby="pg-h-file">','JPG, PNG · 5 MB 이하'))+
        (qna?'<label class="pg-check"><input type="checkbox" id="pg-f-secret" checked> '+icon('lock')+'비밀글로 남기기</label>':'<p class="pg-meta">'+icon('lock')+'1:1 문의는 작성자와 운영자만 볼 수 있습니다.</p>')+
        '<button type="submit" class="btn">'+(qna?'질문 등록':'문의 등록')+'</button><p class="pg-done" role="status" data-pg-done></p></form>';
      return {title:def.name,html:'<div class="pg pg-ask">'+head(def.name,def.desc)+'<div class="pg-ask-grid"><section aria-labelledby="pg-mine"><h2 id="pg-mine" class="pg-h3">'+(qna?'최근 질문':'내 문의 내역')+'</h2>'+
        empty(qna?'inbox':'chat',qna?'아직 등록된 질문이 없습니다':'문의 내역이 없습니다',qna?'상품을 고르고 첫 질문을 남겨 보세요.':'궁금한 점을 남기면 운영 시간에 답변드립니다.')+
        '<ul class="pg-legend" aria-label="답변 상태 안내"><li><span class="pg-badge is-soon">답변 대기</span>확인 중인 글</li><li><span class="pg-badge is-on">답변 완료</span>답변이 달린 글</li>'+(qna?'<li>'+icon('lock')+'비밀글</li>':'')+'</ul></section>'+form+'</div></div>'};
    }
    return null;
  }

  // Wires the interactive parts of a rendered page. Listeners live on the page element, so a new render drops them.
  function mount(el,helpers){
    if(!el||!el.querySelector('.pg'))return;
    const list=el.querySelector('[data-pg-list]');
    let pageNo=1,chip='',query='',product='';
    function apply(){
      if(!list)return;
      const items=[...list.querySelectorAll('[data-pg-item]')];
      const match=items.filter(li=>(!query||String(li.dataset.pgText||li.textContent).toLowerCase().includes(query))&&
        (!chip||(chip==='photo'?li.dataset.pgPhoto==='1':chip==='all'||li.dataset.pgCat===chip))&&(!product||li.dataset.pgProduct===product));
      const per=Number(list.dataset.pgPer)||0,pages=per?Math.max(1,Math.ceil(match.length/per)):1;
      pageNo=Math.min(pageNo,pages);
      items.forEach(li=>{li.hidden=true;});
      match.forEach((li,i)=>{li.hidden=per?Math.floor(i/per)+1!==pageNo:false;});
      const none=el.querySelector('[data-pg-none]');if(none)none.hidden=match.length>0;
      el.querySelectorAll('.pg-pins li').forEach(li=>{li.hidden=Boolean(query)&&!String(li.dataset.pgText).includes(query);});
      const pager=el.querySelector('[data-pg-pager]');
      if(pager){
        pager.innerHTML=pages>1?'<button type="button" data-pg-page="'+(pageNo-1)+'"'+(pageNo>1?'':' disabled')+' aria-label="이전 페이지">'+icon('left')+'</button>'+
          Array.from({length:pages},(_,i)=>'<button type="button" data-pg-page="'+(i+1)+'"'+(i+1===pageNo?' aria-current="page"':'')+' aria-label="'+(i+1)+'페이지">'+(i+1)+'</button>').join('')+
          '<button type="button" data-pg-page="'+(pageNo+1)+'"'+(pageNo<pages?'':' disabled')+' aria-label="다음 페이지">'+icon('right')+'</button>':'';
      }
    }
    apply();
    el.addEventListener('submit',event=>{
      const search=event.target.closest('[data-pg-search]');
      if(search){event.preventDefault();query=search.querySelector('input').value.trim().toLowerCase();pageNo=1;apply();return;}
      const form=event.target.closest('[data-pg-form]');
      if(!form)return;
      event.preventDefault();
      let first=null;
      form.querySelectorAll('[required]').forEach(input=>{
        const err=form.querySelector('#pg-e-'+input.id.replace('pg-f-',''));
        const bad=!String(input.value).trim();
        input.setAttribute('aria-invalid',String(bad));
        if(err){err.hidden=!bad;err.textContent=bad?(input.tagName==='SELECT'?'항목을 고르세요.':'내용을 입력하세요.'):'';}
        if(bad&&!first)first=input;
      });
      const file=form.querySelector('input[type=file]');
      if(file&&file.files[0]&&file.files[0].size>5*1024*1024){const err=form.querySelector('#pg-e-file');err.hidden=false;err.textContent='5 MB 이하 사진만 올릴 수 있습니다.';file.setAttribute('aria-invalid','true');first=first||file;}
      if(first){first.focus();return;}
      form.reset();
      form.querySelector('[data-pg-done]').textContent='시연용 화면이라 실제로 접수되지 않았습니다. 운영 쇼핑몰에서는 카페24 게시판으로 접수됩니다.';
    });
    el.addEventListener('input',event=>{
      if(event.target.matches('[data-pg-search] input')&&!event.target.value){query='';pageNo=1;apply();}
      if(event.target.matches('[aria-invalid=true]')&&String(event.target.value).trim()){event.target.setAttribute('aria-invalid','false');const err=el.querySelector('#pg-e-'+event.target.id.replace('pg-f-',''));if(err)err.hidden=true;}
    });
    el.addEventListener('change',event=>{
      if(event.target.matches('[data-pg-product-filter]')){product=event.target.value;pageNo=1;apply();}
      if(event.target.matches('[aria-invalid=true]')&&String(event.target.value).trim()){event.target.setAttribute('aria-invalid','false');const err=el.querySelector('#pg-e-'+event.target.id.replace('pg-f-',''));if(err)err.hidden=true;}
    });
    function selectTab(tab,focus){
      const tabs=[...el.querySelectorAll('[role=tab]')];
      tabs.forEach(t=>{const on=t===tab;t.setAttribute('aria-selected',String(on));t.tabIndex=on?0:-1;el.querySelector('#'+t.getAttribute('aria-controls')).hidden=!on;});
      if(focus)tab.focus();
    }
    el.addEventListener('keydown',event=>{
      const tab=event.target.closest('[role=tab]');
      if(!tab||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
      const tabs=[...el.querySelectorAll('[role=tab]')],i=tabs.indexOf(tab);
      const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(i+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
      event.preventDefault();selectTab(tabs[next],true);
    });
    el.addEventListener('click',event=>{
      const tab=event.target.closest('[role=tab]');
      if(tab){selectTab(tab,false);return;}
      const go=event.target.closest('[data-pg-tabgo]');
      if(go){selectTab(el.querySelector('#pg-tabbtn-'+go.dataset.pgTabgo),true);return;}
      const c=event.target.closest('[data-pg-chip]');
      if(c){chip=c.dataset.pgChip;pageNo=1;c.parentElement.querySelectorAll('[data-pg-chip]').forEach(b=>b.setAttribute('aria-pressed',String(b===c)));apply();return;}
      const pg=event.target.closest('[data-pg-page]');
      if(pg&&!pg.disabled){pageNo=Number(pg.dataset.pgPage);apply();(list.closest('.pg')||el).querySelector('h1')?.scrollIntoView({block:'start'});list.querySelector('[data-pg-item]:not([hidden]) a,[data-pg-item]:not([hidden])')?.focus?.();return;}
      const cp=event.target.closest('[data-pg-coupon]');
      if(cp){event.preventDefault();if(cp.getAttribute('aria-disabled')==='true')return;cp.setAttribute('aria-disabled','true');cp.lastChild.textContent='받은 쿠폰';helpers.say('쿠폰을 받았습니다. 시연용이라 실제로 발급되지 않습니다.');return;}
      const ship=event.target.closest('[data-pg-ship]');
      if(ship){event.preventDefault();helpers.shipping(ship);}
    });
  }

  const css=`
.pg{max-width:1080px;margin:0 auto;padding-top:clamp(20px,4vw,40px)}
.pg .btn{width:auto;margin-top:0}
.pg h1,.pg h2,.pg h3{font-family:var(--heading);font-weight:var(--headingWeight);letter-spacing:-.01em;margin:0;max-width:none;font-style:normal}
.pg h1{font-size:calc(clamp(1.75rem,4.2vw,2.5rem)*var(--titleScale));line-height:1.2}
.pg h2{font-size:calc(clamp(1.25rem,2.6vw,1.5rem)*var(--titleScale));line-height:1.3}
.pg h3{font-size:1.0625rem;line-height:1.4}
.pg .pg-h3{font-size:1.0625rem;margin-bottom:12px}
.pg section{margin-top:clamp(36px,5vw,56px)}
.pg p{margin:0}
.pg-i{flex:none;width:1.25em;height:1.25em;vertical-align:-.25em}
.pg-meta{color:var(--muted);font-size:.875rem;display:inline-flex;align-items:center;gap:6px}
.pg-head{display:grid;gap:8px;padding-bottom:clamp(16px,3vw,24px)}
.pg-head>p{color:var(--muted);max-width:44em}
.pg-subnav{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;border-bottom:1px solid var(--line);margin:0 calc(clamp(16px,4vw,48px)*-1) clamp(20px,3vw,28px);padding:0 clamp(16px,4vw,48px)}
.pg-subnav a{flex:none;display:inline-flex;align-items:center;min-height:48px;padding:0 14px;color:var(--muted);border-bottom:2px solid transparent;margin-bottom:-1px;white-space:nowrap}
.pg-subnav a[aria-current=page]{color:var(--ink);border-color:var(--ink);font-weight:650}
.pg-back{display:inline-flex;align-items:center;gap:4px;min-height:44px;color:var(--muted);margin-bottom:8px}
.pg-badges{display:flex;flex-wrap:wrap;gap:6px}
.pg-badge{display:inline-flex;align-items:center;gap:4px;min-height:24px;padding:0 10px;border-radius:999px;font-size:.75rem;font-weight:700;letter-spacing:.01em;white-space:nowrap}
.pg-badge.is-on{background:var(--accent);color:var(--onAccent)}
.pg-badge.is-soon{background:var(--surface);color:var(--ink);box-shadow:inset 0 0 0 1px var(--line)}
.pg-badge.is-end{background:var(--wash);color:var(--muted)}
.pg-badge.is-dday{background:var(--danger);color:#fff}
.pg-tabs{display:flex;gap:4px;border-bottom:1px solid var(--line);margin-bottom:24px}
.pg-tabs [role=tab]{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:6px;min-height:48px;padding:0 16px;color:var(--muted);border-bottom:2px solid transparent;margin-bottom:-1px;font-weight:600}
.pg-tabs [role=tab] span{font-size:.8125rem;color:var(--muted);font-weight:500}
.pg-tabs [role=tab][aria-selected=true]{color:var(--ink);border-color:var(--ink)}
.pg-tabs [role=tab]:focus-visible{outline:3px solid var(--focus);outline-offset:-3px}
.pg-evs{list-style:none;margin:0;padding:0;display:grid;gap:clamp(24px,3vw,32px) 20px;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))}
.pg-ev a{display:grid;gap:14px;color:inherit;text-decoration:none}
.pg-ev figure{margin:0;aspect-ratio:16/10;overflow:hidden;border-radius:var(--rMd);background:var(--wash)}
.pg-ev figure img,.pg-ev figure .ph{width:100%;height:100%;object-fit:cover;aspect-ratio:auto;border-radius:0}
.pg-ev a:hover h3{text-decoration:underline;text-underline-offset:3px}
.pg-ev-body{display:grid;gap:8px}
.pg-ev-sum{color:var(--muted);font-size:.9375rem;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.pg-ev.is-end figure{filter:grayscale(.7);opacity:.72}
.pg-ev.is-end h3{color:var(--muted)}
.pg-empty{display:grid;justify-items:center;gap:10px;text-align:center;padding:clamp(40px,8vw,72px) 16px;border:1px solid var(--line);border-radius:var(--rLg);background:var(--surface)}
.pg-empty h2,.pg-empty h1{font-size:1.25rem}
.pg-empty p{color:var(--muted);max-width:28em}
.pg-empty-i{width:48px;height:48px;padding:12px;border-radius:50%;background:var(--wash);color:var(--accent);box-sizing:content-box}
.pg-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:8px}
.pg-off{padding-bottom:40px}
.pg-event-detail{max-width:880px}
.pg-ev-head{display:grid;gap:12px}
.pg-facts{display:flex;flex-wrap:wrap;gap:6px 24px;margin:0;font-size:.9375rem}
.pg-facts div{display:flex;gap:8px}.pg-facts dt{color:var(--muted)}.pg-facts dd{margin:0;font-weight:600}
.pg-lede{font-size:1.0625rem;color:var(--ink);max-width:40em}
.pg-banner{margin:24px 0 0;border-radius:var(--rLg);overflow:hidden;background:var(--wash)}
.pg-banner img,.pg-banner .ph{display:block;width:100%;height:auto;aspect-ratio:auto;border-radius:0}
.pg-banner .ph{aspect-ratio:16/9}
.pg .pg-benefit{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px 24px;margin-top:24px;padding:clamp(20px,3vw,28px);border-radius:var(--rLg);background:var(--wash)}
.pg-benefit p{margin-top:6px;font-size:1.0625rem;font-weight:600}
.pg-coupon{gap:8px}
.pg-coupon[aria-disabled=true]{background:var(--surface);color:var(--muted);border-color:var(--line);cursor:default}
.pg-sx{margin-top:clamp(24px,4vw,40px)}
.pg-sx .sx{max-width:880px;margin-inline:auto}
.pg-how ol{list-style:none;counter-reset:how;margin:16px 0 0;padding:0;display:grid;gap:12px}
.pg-how li{counter-increment:how;display:grid;grid-template-columns:32px 1fr;gap:12px;align-items:start;padding:14px 16px;border:1px solid var(--line);border-radius:var(--rMd);background:var(--surface)}
.pg-how li::before{content:counter(how);display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--accent);color:var(--onAccent);font-weight:700;font-size:.875rem}
.pg-targets .grid{margin-top:16px}
.pg-names{list-style:none;margin:16px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:8px}
.pg-names li{padding:8px 14px;border:1px solid var(--line);border-radius:999px;background:var(--surface)}
.pg-caution{padding-top:20px;border-top:1px solid var(--line)}
.pg-caution h2{font-size:1rem}
.pg-caution ul{margin:12px 0 0;padding-left:1.1em;display:grid;gap:6px;color:var(--muted);font-size:.875rem}
.pg-pn{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:stretch;margin-top:clamp(40px,6vw,64px);padding-top:16px;border-top:1px solid var(--line)}
.pg-pn a{display:grid;gap:2px;min-height:48px;align-content:center;color:var(--ink);font-size:.9375rem;min-width:0}
.pg-pn a small{color:var(--muted);font-size:.8125rem}
.pg-pn .is-next{text-align:right}
.pg-pn-list{place-items:center;padding:0 18px;border:1px solid var(--line);border-radius:var(--rBtn);font-weight:600}
.pg-sec-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:16px}
.pg-tiers{list-style:none;margin:16px 0 0;padding:0;display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr))}
.pg-tiers li{position:relative;display:grid;gap:6px;align-content:start;padding:20px;border:1px solid var(--line);border-radius:var(--rMd);background:var(--surface)}
.pg-tier-n{font-family:var(--heading);font-size:2rem;line-height:1;color:var(--accent)}
.pg-coupons{list-style:none;margin:16px 0 0;padding:0;display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr))}
.pg-coupons li{display:grid;grid-template-columns:auto 1fr;gap:4px 16px;align-items:center;padding:16px;border:1px dashed var(--accent);border-radius:var(--rMd);background:var(--surface)}
.pg-cp-amt{grid-row:span 2;display:grid;place-items:center;min-width:84px;min-height:84px;padding:8px;border-radius:var(--rSm);background:var(--wash);color:var(--accent);font-family:var(--heading);font-size:1.25rem;text-align:center}
.pg-cp-body p{color:var(--muted);font-size:.875rem;margin-top:4px}
.pg-coupons .pg-coupon{justify-self:start;min-height:44px;padding:8px 16px}
.pg-note{margin-top:12px;padding:16px 20px;border-radius:var(--rMd);background:var(--wash);display:grid;gap:8px}
.pg-policy{margin-top:4px}
.pg-policy summary{display:inline-flex;align-items:center;gap:6px;min-height:44px;color:var(--muted);cursor:pointer;text-decoration:underline;text-underline-offset:3px}
.pg-policy>div{margin-top:8px;padding:16px;border-radius:var(--rMd);background:var(--wash);font-size:.875rem;display:grid;gap:8px}
.pg-app{display:grid;justify-items:center;gap:10px;text-align:center;padding:56px 20px;border:2px dashed var(--line);border-radius:var(--rLg)}
.pg-app p{color:var(--muted);max-width:30em}
.pg-stars{display:inline-flex;gap:2px;vertical-align:middle}
.pg-stars svg{width:16px;height:16px;fill:var(--line)}
.pg-stars svg.on{fill:var(--accent)}
.pg-rv-sum{display:grid;gap:24px;align-items:center;padding:24px;border-radius:var(--rLg);background:var(--wash);margin-top:8px}
.pg-rv-avg{display:grid;justify-items:center;gap:6px}
.pg-rv-avg strong{font-family:var(--heading);font-size:3rem;line-height:1}
.pg-rv-avg .pg-stars svg{width:20px;height:20px}
.pg-dist{list-style:none;margin:0;padding:0;display:grid;gap:6px;font-size:.8125rem;color:var(--muted)}
.pg-dist li{display:grid;grid-template-columns:28px 1fr 28px;gap:10px;align-items:center}
.pg-bar{height:6px;border-radius:3px;background:var(--surface);overflow:hidden}.pg-bar i{display:block;height:100%;background:var(--accent)}
.pg-strip{list-style:none;margin:0;padding:0 0 4px;display:grid;grid-auto-flow:column;grid-auto-columns:clamp(96px,22vw,140px);gap:8px;overflow-x:auto;scroll-snap-type:x mandatory}
.pg-strip li{aspect-ratio:1;border-radius:var(--rSm);overflow:hidden;scroll-snap-align:start}
.pg-strip img{width:100%;height:100%;object-fit:cover}
.pg-filter{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin:28px 0 8px}
.pg-chips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:2px}
.pg-chips button{all:unset;cursor:pointer;flex:none;display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font-size:.9375rem;white-space:nowrap}
.pg-chips button[aria-pressed=true]{background:var(--ink);border-color:var(--ink);color:var(--page)}
.pg-chips button:focus-visible{outline:3px solid var(--focus);outline-offset:2px}
.pg-select select{min-height:44px;padding:0 36px 0 12px;border:1px solid var(--line);border-radius:var(--rSm);background:var(--surface);color:var(--ink);font:inherit}
.pg-rvs{list-style:none;margin:0;padding:0}
.pg-rv{display:grid;gap:8px;padding:20px 0;border-bottom:1px solid var(--line)}
.pg-rv-top{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:center}
.pg-rv-prod{font-size:.875rem;color:var(--ink);font-weight:600}.pg-rv-prod span{color:var(--muted);font-weight:400}
.pg-rv-text{white-space:pre-line;max-width:44em}
.pg-rv-img{margin:4px 0 0;width:120px;aspect-ratio:1;border-radius:var(--rSm);overflow:hidden}.pg-rv-img img{width:100%;height:100%;object-fit:cover}
.pg-pager{display:flex;justify-content:center;gap:4px;margin-top:24px}
.pg-pager button{all:unset;cursor:pointer;display:grid;place-items:center;min-width:44px;height:44px;border-radius:var(--rSm);color:var(--muted);font-variant-numeric:tabular-nums}
.pg-pager button[aria-current=page]{background:var(--ink);color:var(--page);font-weight:700}
.pg-pager button:disabled{opacity:.35;cursor:default}
.pg-pager button:focus-visible{outline:3px solid var(--focus);outline-offset:2px}
.pg-none{padding:32px 0;text-align:center;color:var(--muted)}
.pg-search{display:flex;align-items:center;max-width:560px;margin-bottom:16px;border:1px solid var(--line);border-radius:var(--rBtn);background:var(--surface)}
.pg-search:focus-within{outline:3px solid var(--focus);outline-offset:2px}
.pg-search input{flex:1;min-width:0;min-height:48px;padding:0 0 0 16px;border:0;background:none;color:var(--ink);font:inherit;outline:none}
.pg-search button{all:unset;cursor:pointer;display:grid;place-items:center;width:48px;height:48px;color:var(--ink)}
.pg-rows{list-style:none;margin:0;padding:0;border-top:1px solid var(--ink)}
.pg-rows li{border-bottom:1px solid var(--line)}
.pg-rows a{display:grid;grid-template-columns:auto 1fr auto;gap:12px;align-items:center;min-height:60px;padding:12px 4px;color:var(--ink)}
.pg-rows a:hover .pg-row-title{text-decoration:underline;text-underline-offset:3px}
.pg-rows .pg-badge{grid-column:1}
.pg-rows li:not(.is-pin) a{grid-template-columns:1fr auto}
.pg-row-title{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pg-pins{border-top:1px solid var(--ink)}.pg-pins+.pg-rows{border-top:0}
.pg-pins li{background:var(--wash)}.pg-pins a{padding-inline:12px;font-weight:600}
.pg-nt-head{display:grid;gap:10px;justify-items:start;padding-bottom:20px;border-bottom:1px solid var(--ink)}
.pg-prose{display:grid;gap:14px;padding:28px 0;max-width:44em;line-height:1.8}
.pg-qas{list-style:none;margin:0;padding:0;border-top:1px solid var(--ink)}
.pg-qas>li{border-bottom:1px solid var(--line)}
.pg-qa summary{display:grid;grid-template-columns:28px 1fr 24px;gap:12px;align-items:center;min-height:64px;padding:12px 4px;cursor:pointer;list-style:none}
.pg-qa summary::-webkit-details-marker{display:none}
.pg-qa summary small{display:block;color:var(--muted);font-size:.75rem;margin-bottom:2px}
.pg-q{font-family:var(--heading);font-size:1.25rem;color:var(--accent)}
.pg-chev{transition:transform .2s ease-out;color:var(--muted)}
.pg-qa[open] .pg-chev{transform:rotate(180deg)}
.pg-qa summary:focus-visible{outline:3px solid var(--focus);outline-offset:-3px}
.pg-a{display:grid;gap:10px;padding:16px 16px 20px 44px;background:var(--wash);color:var(--ink);font-size:.9375rem}
.pg-faq .pg-chips{margin-bottom:16px}
.pg-more-help{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;margin-top:40px;padding:24px;border-radius:var(--rLg);background:var(--wash)}
.pg-more-help h2{font-size:1.125rem}.pg-more-help p{color:var(--muted);margin-top:4px}
.pg-cs-card{display:grid;gap:20px;padding:clamp(20px,4vw,32px);border-radius:var(--rLg);background:var(--wash);margin-top:0!important}
.pg-cs-main{display:grid;gap:6px}
.pg-cs-phone{font-family:var(--heading);font-size:clamp(1.75rem,6vw,2.5rem);line-height:1.15;color:var(--ink);font-variant-numeric:tabular-nums;justify-self:start}
.pg-cs-hours{color:var(--muted)}
.pg-cs-ways{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px}
.pg-cs-ways a,.pg-cs-ways p{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border-radius:var(--rBtn);background:var(--surface);color:var(--ink);font-size:.9375rem}
.pg-cs-links{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(46%,150px),1fr));gap:8px;margin-top:16px}
.pg-cs-links a,.pg-cs-links button{all:unset;cursor:pointer;box-sizing:border-box;display:grid;justify-items:start;gap:12px;padding:18px 16px;border:1px solid var(--line);border-radius:var(--rMd);background:var(--surface);color:var(--ink);font-weight:600}
.pg-cs-links a:hover,.pg-cs-links button:hover{border-color:var(--ink)}
.pg-cs-links button:focus-visible,.pg-cs-links a:focus-visible{outline:3px solid var(--focus);outline-offset:2px}
.pg-cs-links .pg-i{width:26px;height:26px;color:var(--accent)}
.pg-ask-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:32px;align-items:start}
.pg-field{min-width:0}
.pg-field input[type=file]{width:100%;min-width:0;max-width:100%}
.pg-ask-grid>section{margin-top:0}
.pg-ask .pg-empty{padding:40px 16px}
.pg-legend{list-style:none;margin:16px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:8px 16px;color:var(--muted);font-size:.8125rem}
.pg-legend li{display:inline-flex;align-items:center;gap:6px}
.pg-form{display:grid;grid-template-columns:minmax(0,1fr);gap:18px;padding:clamp(20px,3vw,28px);border:1px solid var(--line);border-radius:var(--rLg);background:var(--surface)}
.pg-field{display:grid;gap:6px}
.pg-field label{font-weight:600;font-size:.9375rem}.pg-field label em{font-style:normal;color:var(--danger);font-size:.75rem;margin-left:4px}.pg-field label span{color:var(--muted);font-weight:400}
.pg-field input:not([type=file]),.pg-field select,.pg-field textarea{width:100%;min-height:48px;padding:10px 12px;border:1px solid var(--line);border-radius:var(--rSm);background:var(--page);color:var(--ink);font:inherit;box-sizing:border-box}
.pg-field textarea{resize:vertical;line-height:1.6}
.pg-field :focus-visible{outline:3px solid var(--focus);outline-offset:1px}
.pg-field [aria-invalid=true]{border-color:var(--danger)}
.pg-field small{color:var(--muted);font-size:.8125rem}
.pg-err{color:var(--danger);font-size:.8125rem;font-weight:600}
.pg-check{display:inline-flex;align-items:center;gap:8px;min-height:44px}
.pg-check input{width:20px;height:20px;accent-color:var(--accent)}
.pg-form .btn{width:100%}
.pg-done:empty{display:none}
.pg-done{padding:12px 14px;border-radius:var(--rSm);background:var(--wash);font-size:.875rem}
.pg .need{max-width:880px}
@media (min-width:768px){
  .pg-rv-sum{grid-template-columns:200px 1fr;padding:28px 36px}
  .pg-cs-card{grid-template-columns:1fr auto;align-items:end}
  .pg-cs-links{grid-template-columns:repeat(5,1fr)}
}
@media (min-width:900px){.pg-ask-grid{grid-template-columns:minmax(0,1fr) minmax(0,1.1fr)}}
@media (max-width:640px){
  .pg-rows a{grid-template-columns:1fr;gap:4px}
  .pg-rows li.is-pin a{grid-template-columns:auto 1fr}
  .pg-rows li.is-pin .pg-meta{grid-column:2}
  .pg-pn{grid-template-columns:1fr 1fr}
  .pg-pn-list{grid-column:1/-1;grid-row:2;min-height:48px}
  .pg-a{padding-left:16px}
}
@media (prefers-reduced-motion:reduce){.pg-chev{transition:none}}
`;
  const promoCss=(promoKit?promoKit.css:'')+`
.pg-promo .pv{margin-top:16px}
.pg-ev-meta{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;margin:16px 0 0;color:var(--muted);font-size:.875rem}
.pg-ev-meta span{display:inline-flex;align-items:center;gap:6px}
.pv-benefits{display:grid;gap:16px;margin-top:40px;min-width:0}
.pg-promo .pg-lede{margin-top:12px}
.pv-benefits>h2{margin:0}
.pv-ben-text{color:var(--muted)}
.pv-sub-h{margin:8px 0 0;font-size:1rem}
.pv-benefits .pv-cal .pv-day{background:var(--wash)}
.pv-benefits .pv-cal .pv-day.is-today{background:var(--accent);color:var(--onAccent)}
.pg-ev figure .pv-mini{height:100%;min-height:100%;aspect-ratio:16/10;border-radius:0;padding:20px;align-content:center;gap:4px}
.pv-mini .pv-hero b{font-size:clamp(2.5rem,9vw,3.5rem)}
.pv-mini .pv-head{font-size:1rem;margin:0}
.pv-mini .pv-kicker{font-size:.8125rem}
`;
  return {pages:PAGES,byId,FAQ_CATS,REVIEW_APPS,STARTER_FAQ,LIMIT,normalize,status,render,mount:(el,opts)=>{mount(el,opts);if(promoKit)promoKit.mount(el);},css:css+promoCss,mask,promo:promoKit};
}
if(typeof module==='object'&&module.exports)module.exports=StudioPageKit;
else{globalThis.StudioPageKit=StudioPageKit;globalThis.StudioPages=StudioPageKit();}
