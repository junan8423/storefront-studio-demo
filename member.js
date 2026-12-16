'use strict';
// Member and order pages: login, join, find account, my page, orders, claims, checkout, order done, profile, coupons and points.
// Self-contained so the built storefront can embed this source next to the page kit.
// Accounts, payments and orders are demo only and never leave the browser. Cafe24 runs these screens with its own default pages,
// so there is no static (Cafe24 HTML) mode here; the Cafe24 ZIP carries a settings guide and a design spec instead.
function StudioMemberKit(){
  const ids=['login','join','find','my','orders','claim','checkout','done','profile','points'];
  const AUTH=['my','orders','claim','profile','points'];
  const PAY={card:'신용·체크카드',bank:'무통장 입금',vbank:'가상계좌',transfer:'실시간 계좌이체',phone:'휴대폰 결제',naverpay:'네이버페이',kakaopay:'카카오페이',tosspay:'토스페이'};
  const SOCIAL={kakao:'카카오',naver:'네이버',passport:'쇼핑패스포트',apple:'Apple'};
  const STATUS={wait:'입금 전',paid:'결제 완료',ready:'배송 준비',ship:'배송 중',done:'배송 완료','cancel-req':'취소 신청',cancel:'취소 완료','return-req':'반품 신청','exchange-req':'교환 신청'};
  const STEPS=['wait','paid','ready','ship','done'];
  const CLAIM={cancel:'취소',return:'반품',exchange:'교환'};
  // [key, label, buyer pays the shipping cost]
  const REASONS=[['change','단순 변심',true],['defect','상품 불량·파손',false],['wrong','주문과 다른 상품이 옴',false],['late','배송 지연',false],['other','기타',true]];
  const MEMOS=['문 앞에 놓아 주세요','경비실에 맡겨 주세요','배송 전에 연락 주세요','택배함에 넣어 주세요'];
  const ICON={
    user:'<circle cx="12" cy="8" r="3.2"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff:'<path d="M4 4l16 16"/><path d="M9.9 5.8A9.7 9.7 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-3 3.7M6.3 7.4A16.7 16.7 0 0 0 2.5 12S6 18.5 12 18.5a9.5 9.5 0 0 0 4.2-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    truck:'<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/>',
    box:'<path d="M4 8 12 4l8 4v8l-8 4-8-4Z"/><path d="m4 8 8 4 8-4M12 12v8"/>',
    wallet:'<rect x="3.5" y="6" width="17" height="13" rx="2"/><path d="M3.5 10h17M15.5 14.5h2"/>',
    done:'<path d="M4 12.5 9 17.5 20 6.5"/>',
    check:'<circle cx="12" cy="12" r="9"/><path d="m7.5 12.3 3 3 6-6.3"/>',
    ticket:'<path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4Z"/><path d="M14 7v10" stroke-dasharray="2 2"/>',
    coin:'<circle cx="12" cy="12" r="8.5"/><path d="M9.5 9.5h3.2a1.8 1.8 0 0 1 0 3.6H9.5V8M9.5 13.1V16"/>',
    heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
    clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    right:'<path d="m9 6 6 6-6 6"/>',left:'<path d="m15 6-6 6 6 6"/>',
    swap:'<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
    chat:'<path d="M12 4a8 8 0 0 0-8 7.5 7 7 0 0 0 3 5.5L6 20l4-1.3a8 8 0 1 0 2-14.7Z"/>',
    pin:'<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
    lock:'<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    out:'<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/>',
    bubble:'<path d="M12 4.5c-5 0-8.5 3-8.5 6.6 0 2.3 1.5 4.3 3.8 5.4l-.9 3.3 3.8-2.4c.6.1 1.2.1 1.8.1 5 0 8.5-3 8.5-6.4S17 4.5 12 4.5Z" fill="currentColor" stroke="none"/>',
    globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 2.5 14.4 0 17M12 3.5c-2.5 2.6-2.5 14.4 0 17"/>'
  };
  const icon=(name,cls='')=>'<svg class="mb-i'+(cls?' '+cls:'')+'" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICON[name]+'</svg>';
  const escHtml=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // Demo order passwords are compared by a short non-secret digest; nothing real is stored.
  const digest=s=>{let h=5381;for(const ch of String(s))h=(h*33+ch.charCodeAt(0))>>>0;return h.toString(36);};
  const shift=(day,n)=>{const t=new Date(Date.parse(day+'T00:00:00Z')+n*864e5);return t.toISOString().slice(0,10);};
  const dot=day=>String(day||'').replace(/-/g,'.');
  const couponOff=(c,sub)=>{
    const t=String(c&&c.amount||''),pct=/(\d{1,2})\s*%/.exec(t);
    if(pct)return Math.floor(sub*Number(pct[1])/1000)*10;
    const w=/(\d[\d,]*)\s*원/.exec(t);
    return w?Math.min(sub,Number(w[1].replace(/,/g,''))):0;
  };
  // Shipping fee for a subtotal, using the same rule as the cart page.
  const shipFor=(S,sub)=>!sub?0:S.freeOver&&sub>=S.freeOver?0:S.shipFee||0;
  const claimTypes=status=>['wait','paid','ready'].includes(status)?['cancel']:status==='done'?['return','exchange']:[];

  // Example orders: preview only, marked 예시, never stored or delivered.
  function examples(ctx){
    if(!ctx.inPreview)return [];
    const pool=ctx.products.filter(p=>p.name&&!p.soldOut);
    if(!pool.length)return [];
    const S=ctx.data.shop,pick=i=>pool[i%pool.length];
    const make=(id,label,ago,status,pay,list,extra={})=>{
      const lines=list.map(([p,n])=>({key:p.id,id:p.id,name:p.name,opt:'',n,each:p.price,list:Math.max(p.listPrice||0,p.price)}));
      const sub=lines.reduce((a,l)=>a+l.each*l.n,0),goods=lines.reduce((a,l)=>a+l.list*l.n,0),ship=shipFor(S,sub);
      return {id,no:label,example:true,date:shift(ctx.today,-ago),time:'10:24',status,pay,lines,
        buyer:{name:'',phone:'',email:''},ship:{name:'',phone:'',zip:'',addr1:'',addr2:'',memo:''},
        sums:{goods,sale:goods-sub,coupon:0,couponName:'',points:0,ship,total:sub+ship},...extra};
    };
    const list=[
      make('EX-3','예시 주문 3',0,'wait','bank',[[pick(2),1]]),
      make('EX-1','예시 주문 1',2,'ship','card',[[pick(0),1]],{track:{carrier:'예시 택배',no:'0000-0000-0000'}}),
      make('EX-2','예시 주문 2',9,'done','naverpay',[[pick(1),2],[pick(3),1]])
    ];
    return list.map(o=>Object.assign(o,(ctx.exState||{})[o.id]||{}));
  }

  function render(route,ctx){
    const parts=String(route).split('/'),page=parts[0],sub=parts.slice(1).join('/');
    if(!ids.includes(page))return null;
    const esc=ctx.esc,need=ctx.need,data=ctx.data,M=data.member,S=data.shop,won=ctx.won,pv=ctx.inPreview;
    const on=id=>Boolean(data.on[id]);
    const orders=[...(ctx.orders||[]),...examples(ctx)].sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time));
    const orderOf=id=>orders.find(o=>o.id===id);
    const head=(title,desc='',extra='')=>'<header class="pg-head mb-head"><h1>'+esc(title)+'</h1>'+(desc?'<p>'+esc(desc)+'</p>':'')+extra+'</header>';
    const back=(href,label)=>'<a class="mb-back" href="'+esc(href)+'">'+icon('left')+esc(label)+'</a>';
    const empty=(ic,title,text,actions='')=>'<div class="pg-empty mb-empty">'+icon(ic,'pg-empty-i')+'<h2>'+esc(title)+'</h2>'+(text?'<p>'+esc(text)+'</p>':'')+(actions?'<div class="pg-actions">'+actions+'</div>':'')+'</div>';
    const field=(id,label,control,hint='')=>'<div class="pg-field mb-field"><label for="mb-'+id+'">'+label+'</label>'+control+(hint?'<small id="mb-h-'+id+'">'+esc(hint)+'</small>':'')+'<p class="pg-err" id="mb-e-'+id+'" hidden></p></div>';
    const input=(id,o={})=>'<input id="mb-'+id+'" name="'+id+'" type="'+(o.type||'text')+'"'+(o.auto?' autocomplete="'+o.auto+'"':'')+(o.req===false?'':' required')+' maxlength="'+(o.max||60)+'"'+
      (o.mode?' inputmode="'+o.mode+'"':'')+(o.value?' value="'+esc(o.value)+'"':'')+(o.ph?' placeholder="'+esc(o.ph)+'"':'')+(o.rule?' data-mb-rule="'+o.rule+'"':'')+(o.ro?' readonly':'')+
      ' aria-describedby="'+(o.hint?'mb-h-'+id+' ':'')+'mb-e-'+id+'"'+(o.spell===false?' spellcheck="false" autocapitalize="off"':'')+'>';
    const req='<em>필수</em>',opt='<span>(선택)</span>';
    const pwField=(id,label,auto,hint='',rule='',must=true)=>field(id,label,'<div class="mb-pw">'+input(id,{type:'password',auto,max:16,rule,hint,spell:false,req:must})+
      '<button type="button" class="mb-eye" data-mb="pw" aria-controls="mb-'+id+'" aria-pressed="false" aria-label="비밀번호 보기">'+icon('eye')+'</button></div>',hint);
    const badge=o=>'<span class="pg-badge mb-st is-'+o.status+'">'+esc(STATUS[o.status]||o.status)+'</span>'+(o.example?'<span class="pg-badge mb-ex">예시</span>':'');
    const thumb=l=>{const p=ctx.productOf(l.key)||ctx.productOf(l.id);return '<span class="mb-thumb">'+ctx.image(p&&p.image,l.name)+'</span>';};
    const lineRow=(l,extra='')=>'<li class="mb-line">'+thumb(l)+'<div><p class="mb-line-name">'+esc(l.name)+'</p>'+(l.opt?'<p class="pg-meta">'+esc(l.opt)+'</p>':'')+
      '<p class="mb-line-price"><span class="pg-meta">'+l.n+'개</span> <b>'+won(l.each*l.n)+'</b></p>'+extra+'</div></li>';
    const notice=(text,kind='')=>'<p class="mb-note'+(kind?' is-'+kind:'')+'" role="note">'+esc(text)+'</p>';
    const demo=text=>'<p class="pg-meta mb-demo">'+icon('lock')+esc(text)+'</p>';
    const socials=Object.keys(SOCIAL).filter(k=>M.social[k]);
    const snsBtn=(k,verb)=>'<button type="button" class="mb-sns is-'+k+'" data-mb="social" data-sns="'+k+'">'+
      (k==='kakao'?icon('bubble'):k==='naver'?'<span class="mb-n" aria-hidden="true">N</span>':k==='passport'?icon('globe'):'')+
      esc(SOCIAL[k])+(k==='passport'?'로 시작하기':'로 '+verb)+'</button>';
    const total=o=>o.sums.total;

    // ---- login and guest order lookup ----
    function login(mode,backRoute){
      const guestFirst=mode==='guest';
      const note=mode==='need'?notice('로그인이 필요한 화면입니다. 로그인하면 보던 화면으로 돌아갑니다.'):
        mode==='checkout'?notice('로그인하면 받은 쿠폰과 적립금을 주문에 쓸 수 있습니다.'):'';
      const snsBlock=socials.length?'<div class="mb-social">'+socials.map(k=>snsBtn(k,'로그인')).join('')+'</div>':'';
      const divider=label=>'<p class="mb-or"><span>'+esc(label)+'</span></p>';
      const form='<form class="mb-form" data-mb-form="login" data-back="'+esc(backRoute||'')+'" novalidate>'+
        field('uid','아이디',input('uid',{auto:'username',max:16,spell:false}))+
        pwField('upw','비밀번호','current-password')+
        '<label class="pg-check"><input type="checkbox" name="keep"> 아이디 저장</label>'+
        '<button type="submit" class="btn">로그인</button></form>'+
        '<nav class="mb-links" aria-label="계정 도움">'+(on('find')?'<a href="#pg/find">아이디 찾기</a><a href="#pg/find/pw">비밀번호 찾기</a>':'')+(on('join')?'<a href="#pg/join">회원가입</a>':'')+'</nav>';
      const memberPanel=M.loginFirst==='id'?form+(snsBlock?divider('간편 로그인')+snsBlock:''):(snsBlock?snsBlock+divider('또는 아이디로 로그인'):'')+form;
      const guest='<form class="mb-form" data-mb-form="guest" novalidate><p class="pg-meta">주문할 때 입력한 정보로 주문을 확인합니다.</p>'+
        field('gname','주문자 이름',input('gname',{auto:'name',max:20}))+
        field('gno','주문번호',input('gno',{max:30,spell:false,ph:'예) 20261215-0001234'}))+
        pwField('gpw','비회원 주문 비밀번호','off')+
        '<button type="submit" class="btn">주문 조회</button></form>';
      const tab=(id,label,sel)=>'<button type="button" role="tab" id="pg-tabbtn-'+id+'" aria-controls="mb-tab-'+id+'" aria-selected="'+sel+'"'+(sel?'':' tabindex="-1"')+'>'+label+'</button>';
      return {title:'로그인',html:'<div class="pg mb mb-login">'+head('로그인')+note+
        '<div class="pg-tabs mb-tabs" role="tablist" aria-label="로그인 방법">'+tab('member','회원 로그인',!guestFirst)+tab('guest','비회원 주문조회',guestFirst)+'</div>'+
        '<div id="mb-tab-member" role="tabpanel" aria-labelledby="pg-tabbtn-member"'+(guestFirst?' hidden':'')+'>'+memberPanel+
          (mode==='checkout'?'<div class="mb-guest-buy"><p>회원가입 없이도 주문할 수 있습니다. 비회원은 쿠폰과 적립금 혜택에서 빠집니다.</p><button type="button" class="btn ghost" data-mb="guest-checkout">비회원으로 주문하기</button></div>':'')+
        '</div><div id="mb-tab-guest" role="tabpanel" aria-labelledby="pg-tabbtn-guest"'+(guestFirst?'':' hidden')+'>'+guest+'</div>'+
        (socials.includes('passport')?need('쇼핑패스포트를 쓰면 개인정보 처리방침의 수집 항목에 쇼핑패스포트 항목을 추가해야 합니다 (납품 안내 참고)'):'')+
        demo('시연용 화면입니다. 입력한 아이디와 비밀번호는 저장하거나 보내지 않습니다.')+'</div>'};
    }

    if(AUTH.includes(page)&&!ctx.auth&&!(page==='orders'&&sub&&ctx.guestView===sub))return login('need',route);

    if(page==='login')return login(sub==='checkout'?'checkout':sub==='guest'?'guest':'',sub==='checkout'?'checkout':'');

    // ---- join ----
    if(page==='join'){
      if(ctx.auth)return {title:'회원가입',html:'<div class="pg mb">'+head('회원가입')+empty('user','이미 로그인했습니다','가입한 계정으로 쇼핑을 계속하세요.','<a class="btn" href="#pg/my">마이페이지</a>')+'</div>'};
      const agree=(name,label,must,terms)=>'<li><label class="pg-check"><input type="checkbox" name="'+name+'" data-mb-agree'+(must?' required data-mb-msg="필수 항목에 동의해 주세요." aria-describedby="mb-e-'+name+'"':'')+' id="mb-'+name+'"> '+
        '<span>'+(must?'<b class="mb-must">[필수]</b> ':'<span class="mb-opt">(선택)</span> ')+esc(label)+'</span></label>'+
        (terms?'<button type="button" class="mb-view" data-mb="terms" data-terms="'+terms+'" aria-label="'+esc(label)+' 내용 보기">내용 보기</button>':'')+(must?'<p class="pg-err" id="mb-e-'+name+'" hidden></p>':'')+'</li>';
      return {title:'회원가입',html:'<div class="pg mb mb-join">'+head('회원가입')+
        (M.joinPerk?'<p class="mb-perk">'+icon('ticket')+'<span><b>가입 혜택</b> '+esc(M.joinPerk)+'</span>'+(on('benefit')?'<a class="more" href="#pg/benefit">혜택 모음</a>':'')+'</p>':'<div class="mb-gap">'+need('가입 혜택 문구 (페이지 탭 → 회원 · 주문). 실제로 주는 혜택만 적습니다')+'</div>')+
        (socials.length?'<div class="mb-social">'+socials.map(k=>snsBtn(k,'가입하기')).join('')+'</div><p class="mb-or"><span>또는 아이디로 가입</span></p>':'')+
        '<form class="mb-form" data-mb-form="join" novalidate>'+
        '<fieldset class="mb-agree"><legend>약관 동의</legend><label class="pg-check mb-all"><input type="checkbox" data-mb-all> <b>전체 동의</b></label>'+
          '<p class="pg-meta">선택 항목에 동의하지 않아도 가입할 수 있습니다.</p><ul>'+
          agree('a-use','이용약관',true,'use')+agree('a-privacy','개인정보 수집·이용',true,'privacy')+(M.age14?agree('a-age','만 14세 이상입니다',true,''):'')+
          (M.marketing?agree('a-sms','쇼핑 정보 문자 받기',false,'marketing')+agree('a-mail','쇼핑 정보 이메일 받기',false,'marketing'):'')+'</ul></fieldset>'+
        '<fieldset class="mb-fields"><legend>회원 정보</legend>'+
          field('jid','아이디 '+req,input('jid',{auto:'username',max:16,rule:'id',hint:1,spell:false}),'영문 소문자와 숫자 4–16자')+
          pwField('jpw','비밀번호 '+req,'new-password','8–16자, 영문·숫자·특수문자 중 2가지 이상','pw')+
          pwField('jpw2','비밀번호 확인 '+req,'new-password','','pw2')+
          field('jname','이름 '+req,input('jname',{auto:'name',max:20}))+
          field('jphone','휴대폰 번호 '+req,input('jphone',{type:'tel',auto:'tel',mode:'tel',max:13,rule:'phone',ph:'010-0000-0000'}))+
          field('jmail','이메일 '+req,input('jmail',{type:'email',auto:'email',mode:'email',max:80,rule:'email',spell:false}))+
        '</fieldset><button type="submit" class="btn">가입하기</button></form>'+
        demo('시연용 화면입니다. 비밀번호는 저장하지 않고, 이름·연락처는 이 기기의 미리보기에만 남습니다.')+'</div>'};
    }

    // ---- find id / password ----
    if(page==='find'){
      const pw=sub==='pw';
      const tab=(id,label,sel)=>'<button type="button" role="tab" id="pg-tabbtn-'+id+'" aria-controls="mb-tab-'+id+'" aria-selected="'+sel+'"'+(sel?'':' tabindex="-1"')+'>'+label+'</button>';
      const form=kind=>'<form class="mb-form" data-mb-form="find" novalidate>'+
        '<fieldset class="mb-way"><legend>찾는 방법</legend><label class="pg-check"><input type="radio" name="way-'+kind+'" value="phone" checked data-mb-way> 휴대폰 번호</label>'+
        '<label class="pg-check"><input type="radio" name="way-'+kind+'" value="mail" data-mb-way> 이메일</label></fieldset>'+
        (kind==='pw'?field('f'+kind+'id','아이디',input('f'+kind+'id',{auto:'username',max:16,spell:false})):'')+
        field('f'+kind+'name','이름',input('f'+kind+'name',{auto:'name',max:20}))+
        '<div data-mb-way-box="phone">'+field('f'+kind+'phone','휴대폰 번호',input('f'+kind+'phone',{type:'tel',auto:'tel',mode:'tel',max:13,rule:'phone',ph:'010-0000-0000'}))+'</div>'+
        '<div data-mb-way-box="mail" hidden>'+field('f'+kind+'mail','이메일',input('f'+kind+'mail',{type:'email',auto:'email',mode:'email',max:80,rule:'email',spell:false}))+'</div>'+
        '<button type="submit" class="btn">'+(kind==='pw'?'비밀번호 찾기':'아이디 찾기')+'</button><p class="pg-done" role="status" data-mb-done></p></form>';
      return {title:'아이디·비밀번호 찾기',html:'<div class="pg mb mb-find">'+head('아이디·비밀번호 찾기')+
        '<div class="pg-tabs mb-tabs" role="tablist" aria-label="찾을 항목">'+tab('fid','아이디 찾기',!pw)+tab('fpw','비밀번호 찾기',pw)+'</div>'+
        '<div id="mb-tab-fid" role="tabpanel" aria-labelledby="pg-tabbtn-fid"'+(pw?' hidden':'')+'>'+form('id')+'</div>'+
        '<div id="mb-tab-fpw" role="tabpanel" aria-labelledby="pg-tabbtn-fpw"'+(pw?'':' hidden')+'>'+form('pw')+'</div>'+
        '<nav class="mb-links" aria-label="계정 도움"><a href="#pg/login">로그인</a>'+(on('join')?'<a href="#pg/join">회원가입</a>':'')+'</nav></div>'};
    }

    // ---- order card and detail ----
    const actions=o=>{
      const a=[],types=claimTypes(o.status);
      if(o.status==='ship'&&o.track)a.push('<button type="button" class="btn sm" data-mb="track" data-carrier="'+esc(o.track.carrier)+'" data-no="'+esc(o.track.no)+'">배송 조회</button>');
      if(types.includes('cancel')&&on('claim'))a.push('<a class="btn sm ghost" href="#pg/claim/'+esc(o.id)+'">'+(o.status==='wait'?'주문 취소':'취소 신청')+'</a>');
      if(types.includes('return')&&on('claim'))a.push('<a class="btn sm ghost" href="#pg/claim/'+esc(o.id)+'">교환·반품 신청</a>');
      if(o.status==='done'&&on('review'))a.push('<a class="btn sm ghost" href="#pg/review">후기 쓰기</a>');
      return a.length?'<div class="mb-acts">'+a.join('')+'</div>':'';
    };
    const card=o=>'<li class="mb-order" data-mb-date="'+o.date+'" data-mb-claim="'+(o.claim?1:0)+'"><div class="mb-order-top"><p><time datetime="'+o.date+'">'+dot(o.date)+'</time> <span class="pg-meta">'+esc(o.no)+'</span></p>'+
      '<a class="more" href="#pg/orders/'+esc(o.id)+'" aria-label="'+esc(o.no)+' 주문 상세">상세 '+icon('right')+'</a></div><div class="pg-badges">'+badge(o)+'</div>'+
      '<ul class="mb-lines">'+o.lines.map(l=>lineRow(l)).join('')+'</ul><p class="mb-order-sum"><span class="pg-meta">결제 금액</span> <b>'+won(total(o))+'</b></p>'+actions(o)+'</li>';
    const stepper=o=>{
      if(!STEPS.includes(o.status))return '';
      const at=STEPS.indexOf(o.status);
      return '<ol class="mb-steps" aria-label="주문 진행 단계">'+STEPS.map((s,i)=>'<li class="'+(i<at?'is-past':i===at?'is-now':'')+'"'+(i===at?' aria-current="step"':'')+'><span aria-hidden="true">'+(i<at?icon('done'):i+1)+'</span>'+esc(STATUS[s])+'</li>').join('')+'</ol>';
    };
    const sumRows=o=>{const s=o.sums;return '<dl class="mb-dl">'+
      '<div><dt>상품 금액</dt><dd>'+won(s.goods)+'</dd></div>'+(s.sale?'<div><dt>상품 할인</dt><dd class="mb-off">−'+won(s.sale)+'</dd></div>':'')+
      (s.coupon?'<div><dt>쿠폰'+(s.couponName?' ('+esc(s.couponName)+')':'')+'</dt><dd class="mb-off">−'+won(s.coupon)+'</dd></div>':'')+
      (s.points?'<div><dt>적립금</dt><dd class="mb-off">−'+won(s.points)+'</dd></div>':'')+
      '<div><dt>배송비</dt><dd>'+(s.ship?won(s.ship):'무료')+'</dd></div><div class="mb-total"><dt>결제 금액</dt><dd>'+won(s.total)+'</dd></div></dl>';};
    const bankBox=o=>o.pay==='bank'&&o.status==='wait'?'<div class="mb-bank"><p><b>입금 계좌</b> '+(M.bankInfo?esc(M.bankInfo):'계좌 정보 준비 중')+'</p><p><b>입금 기한</b> '+dot(shift(o.date,M.bankDays))+'까지</p>'+
      (M.bankInfo?'':need('무통장 입금 계좌 (페이지 탭 → 회원 · 주문)'))+'</div>':'';

    if(page==='orders'&&sub){
      const o=orderOf(sub);
      if(!o)return {title:'주문 상세',html:'<div class="pg mb">'+back(ctx.auth?'#pg/orders':'#pg/login/guest',ctx.auth?'주문 내역':'비회원 주문조회')+empty('box','주문을 찾을 수 없습니다','주문번호를 다시 확인하세요.')+'</div>'};
      const shipTo=o.ship&&o.ship.name?'<p>'+esc(o.ship.name)+' · '+esc(o.ship.phone)+'</p><p>'+esc([o.ship.zip&&'('+o.ship.zip+')',o.ship.addr1,o.ship.addr2].filter(Boolean).join(' '))+'</p>'+(o.ship.memo?'<p class="pg-meta">'+esc(o.ship.memo)+'</p>':''):
        '<p class="pg-meta">'+(o.example?'예시 주문이라 배송지가 없습니다.':'배송지 정보 없음')+'</p>';
      const claim=o.claim?'<section class="mb-box" aria-labelledby="mb-claim-h"><h2 id="mb-claim-h" class="pg-h3">'+esc(CLAIM[o.claim.type])+' 신청 내용</h2><dl class="mb-dl">'+
        '<div><dt>사유</dt><dd>'+esc(o.claim.reasonName)+'</dd></div>'+(o.claim.detail?'<div><dt>자세한 내용</dt><dd>'+esc(o.claim.detail)+'</dd></div>':'')+
        '<div><dt>신청일</dt><dd>'+dot(o.claim.at)+'</dd></div>'+(o.claim.refund!=null?'<div class="mb-total"><dt>환불 예정 금액</dt><dd>'+won(o.claim.refund)+'</dd></div>':'')+'</dl></section>':'';
      return {title:'주문 상세',html:'<div class="pg mb mb-detail">'+back(ctx.auth?'#pg/orders':'#pg/login/guest',ctx.auth?'주문 내역':'비회원 주문조회')+
        head('주문 상세','','<p class="pg-meta">'+esc(o.no)+' · '+dot(o.date)+' '+esc(o.time)+'</p><div class="pg-badges">'+badge(o)+'</div>')+stepper(o)+bankBox(o)+
        '<div class="mb-cols"><div><section class="mb-box" aria-labelledby="mb-items-h"><h2 id="mb-items-h" class="pg-h3">주문 상품 '+o.lines.length+'개</h2><ul class="mb-lines">'+o.lines.map(l=>lineRow(l)).join('')+'</ul>'+actions(o)+'</section>'+claim+
        '<section class="mb-box" aria-labelledby="mb-ship-h"><h2 id="mb-ship-h" class="pg-h3">배송지</h2>'+shipTo+'</section></div>'+
        '<section class="mb-box mb-paybox" aria-labelledby="mb-pay-h"><h2 id="mb-pay-h" class="pg-h3">결제 정보</h2>'+sumRows(o)+'<p class="pg-meta">'+esc(PAY[o.pay]||o.pay)+'</p></section></div>'+
        (on('inquiry')?'<p class="mb-help">주문에 문제가 있나요? <a href="#pg/inquiry">1:1 문의</a></p>':'')+'</div>'};
    }

    if(page==='orders'){
      const claimed=orders.filter(o=>o.claim||o.status==='cancel');
      const tab=(id,label,n,sel)=>'<button type="button" role="tab" id="pg-tabbtn-'+id+'" aria-controls="mb-tab-'+id+'" aria-selected="'+sel+'"'+(sel?'':' tabindex="-1"')+'>'+label+' <span>'+n+'</span></button>';
      const claimsFirst=sub==='claims';
      const period='<div class="pg-chips mb-period" role="group" aria-label="조회 기간">'+[['1','1개월'],['3','3개월'],['6','6개월'],['0','전체']].map(([v,l])=>'<button type="button" data-mb-period="'+v+'" aria-pressed="'+(v==='3')+'">'+l+'</button>').join('')+'</div>';
      const list=(id,items,emptyText)=>'<div id="mb-tab-'+id+'" role="tabpanel" aria-labelledby="pg-tabbtn-'+id+'"'+((id==='claims')!==claimsFirst?' hidden':'')+'>'+
        (items.length?'<ul class="mb-orders" data-mb-list>'+items.map(card).join('')+'</ul><div data-mb-none hidden>'+empty('clock','이 기간의 주문이 없습니다','조회 기간을 넓혀 보세요.')+'</div>':
          empty('box',emptyText,'',on('shop')?'<a class="btn" href="#pg/shop">상품 둘러보기</a>':''))+'</div>';
      return {title:'주문 내역',html:'<div class="pg mb mb-orders-page">'+(on('my')?back('#pg/my','마이페이지'):'')+head('주문 내역')+
        '<div class="pg-tabs mb-tabs" role="tablist" aria-label="주문 구분">'+tab('all','주문',orders.length,!claimsFirst)+tab('claims','취소·교환·반품',claimed.length,claimsFirst)+'</div>'+period+
        list('all',orders,'주문 내역이 없습니다')+list('claims',claimed,'취소·교환·반품 내역이 없습니다')+
        (pv&&orders.some(o=>o.example)?'<p class="pg-meta mb-demo">예시 주문 3건은 스튜디오 미리보기에만 보이고 납품물에는 들어가지 않습니다.</p>':'')+'</div>'};
    }

    // ---- cancel / return / exchange ----
    if(page==='claim'){
      const o=orderOf(sub);
      if(!o)return {title:'취소·교환·반품 신청',html:'<div class="pg mb">'+back('#pg/orders','주문 내역')+empty('box','주문을 찾을 수 없습니다','주문 내역에서 다시 골라 주세요.')+'</div>'};
      const types=o.claim?[]:claimTypes(o.status);
      if(!types.length)return {title:'취소·교환·반품 신청',html:'<div class="pg mb">'+back('#pg/orders/'+o.id,'주문 상세')+
        empty('box',o.claim?'이미 신청한 주문입니다':o.status==='ship'?'배송 중인 주문입니다':'신청할 수 없는 주문입니다',o.claim?'주문 상세에서 신청 내용을 확인하세요.':o.status==='ship'?'상품을 받은 뒤 교환·반품을 신청해 주세요.':'',
          '<a class="btn" href="#pg/orders/'+esc(o.id)+'">주문 상세</a>')+'</div>'};
      const fees=M.returnFee||M.exchangeFee;
      const reasonSel='<select id="mb-reason" name="reason" required data-mb-msg="사유를 고르세요." aria-describedby="mb-e-reason"><option value="">사유를 고르세요</option>'+REASONS.map(([k,l,pay])=>'<option value="'+k+'" data-pay="'+(pay?1:0)+'">'+l+'</option>').join('')+'</select>';
      const items=o.lines.map((l,i)=>'<li><label class="mb-pick"><input type="checkbox" name="item" value="'+i+'" data-each="'+l.each*l.n+'" checked> '+thumb(l)+'<span><b>'+esc(l.name)+'</b><span class="pg-meta">'+l.n+'개 · '+won(l.each*l.n)+'</span></span></label></li>').join('');
      return {title:'취소·교환·반품 신청',html:'<div class="pg mb mb-claim">'+back('#pg/orders/'+o.id,'주문 상세')+head(types[0]==='cancel'?(o.status==='wait'?'주문 취소':'취소 신청'):'교환·반품 신청','',
          '<p class="pg-meta">'+esc(o.no)+' · '+dot(o.date)+'</p>')+
        '<form class="mb-form" data-mb-form="claim" data-order="'+esc(o.id)+'" data-status="'+o.status+'" data-ship="'+(o.sums.ship||0)+'" data-return-fee="'+M.returnFee+'" data-exchange-fee="'+M.exchangeFee+'" novalidate>'+
        (types.length>1?'<fieldset class="mb-way"><legend>신청 종류</legend>'+types.map((t,i)=>'<label class="pg-check"><input type="radio" name="type" value="'+t+'"'+(i?'':' checked')+'> '+CLAIM[t]+'</label>').join('')+'</fieldset>':
          '<input type="hidden" name="type" value="'+types[0]+'">')+
        '<fieldset class="mb-items"><legend>상품 선택</legend><ul>'+items+'</ul><p class="pg-err" id="mb-e-item" hidden></p></fieldset>'+
        field('reason','사유 '+req,reasonSel)+
        field('detail','자세한 내용 '+opt,'<textarea id="mb-detail" name="detail" rows="4" maxlength="500" aria-describedby="mb-e-detail"></textarea>')+
        (types.includes('cancel')?'':'<div class="mb-box mb-cost" data-mb-cost>'+
          '<p data-mb-cost-buyer hidden>'+icon('truck')+'<span>단순 변심이나 기타 사유는 배송비를 고객이 냅니다. 반품 <b>'+won(M.returnFee)+'</b>(환불 금액에서 뺍니다), 교환 <b>'+won(M.exchangeFee)+'</b>(왕복).</span></p>'+
          '<p data-mb-cost-seller hidden>'+icon('truck')+'<span>상품 문제로 인한 교환·반품은 배송비를 쇼핑몰이 냅니다.</span></p>'+
          '<p>'+icon('pin')+'<span><b>보낼 곳</b> '+(M.returnAddr?esc(M.returnAddr):'반품 주소 준비 중')+'</span></p>'+
          (fees?'':need('반품 배송비(편도)와 교환 배송비(왕복) (페이지 탭 → 회원 · 주문)'))+(M.returnAddr?'':need('반품 받을 주소'))+'</div>')+
        '<div class="mb-refund" data-mb-refund-box><p><span>환불 예정 금액</span><b data-mb-refund>'+won(total(o))+'</b></p><p class="pg-meta">결제 수단으로 돌려 드립니다. 환불 시점은 결제 수단에 따라 다릅니다.</p></div>'+
        '<button type="submit" class="btn">신청하기</button></form>'+(o.example?demo('예시 주문입니다. 신청 결과는 이 미리보기에서만 바뀝니다.'):'')+'</div>'};
    }

    // ---- checkout ----
    if(page==='checkout'){
      // The studio preview has no cart, so it shows two example items there (marked, preview only).
      const sample=pv&&!(ctx.pending||[]).length?ctx.products.filter(p=>p.name&&!p.soldOut).slice(0,2).map(p=>[p.id,1,'once']):[];
      const lines=((ctx.pending||[]).length?ctx.pending:sample).map(([key,n,mode])=>{const p=ctx.productOf(key);if(!p)return null;const each=ctx.unit(key,mode);
        return {key,id:p.id,name:p.name,opt:[ctx.optionText(key),mode==='sub'?'정기배송':''].filter(Boolean).join(' · '),n,each,list:mode==='sub'?Math.max(p.listPrice||0,p.price):Math.max(p.listPrice||0,each)};}).filter(Boolean);
      if(!lines.length)return {title:'주문서',html:'<div class="pg mb">'+head('주문서')+empty('box','주문할 상품이 없습니다','장바구니에서 상품을 골라 주문해 주세요.',
        (on('cart')?'<a class="btn" href="#pg/cart">장바구니</a>':'')+'<a class="btn ghost" href="'+(on('shop')?'#pg/shop':'#products')+'">상품 둘러보기</a>')+'</div>'};
      const subTotal=lines.reduce((a,l)=>a+l.each*l.n,0),goods=lines.reduce((a,l)=>a+l.list*l.n,0),ship=shipFor(S,subTotal);
      const P=ctx.profile||{},guest=!ctx.auth;
      const coupons=guest?[]:(ctx.coupons||[]).map(i=>({i,c:data.benefits.coupons[i]})).filter(x=>x.c&&x.c.name);
      const pays=Object.keys(PAY).filter(k=>M.pay[k]);
      const addrs=guest?[]:(P.addrs||[]);
      const base=addrs.find(a=>a.base)||addrs[0]||null;
      const sec=(id,title,body,extra='')=>'<section class="mb-box" aria-labelledby="mb-co-'+id+'"><div class="mb-box-head"><h2 id="mb-co-'+id+'" class="pg-h3">'+title+'</h2>'+extra+'</div>'+body+'</section>';
      const json=esc(JSON.stringify({lines,goods,sale:goods-subTotal,sub:subTotal}));
      const left=
        sec('items','주문 상품 '+lines.length+'개','<ul class="mb-lines">'+lines.map(l=>lineRow(l)).join('')+'</ul>')+
        sec('buyer','주문자',field('bname','이름 '+req,input('bname',{auto:'name',max:20,value:P.name||''}))+
          field('bphone','휴대폰 번호 '+req,input('bphone',{type:'tel',auto:'tel',mode:'tel',max:13,rule:'phone',ph:'010-0000-0000',value:P.phone||''}))+
          field('bmail','이메일 '+(guest?opt:req),input('bmail',{type:'email',auto:'email',mode:'email',max:80,rule:'email',req:!guest,spell:false,value:P.email||''}))+
          (guest?pwField('gopw','비회원 주문 비밀번호 '+req,'new-password','주문 조회에 씁니다. 4–12자','gpw'):''))+
        sec('ship','배송지',(addrs.length?field('addrpick','저장한 배송지','<select id="mb-addrpick" data-mb-addrpick aria-describedby="mb-e-addrpick">'+addrs.map(a=>'<option value="'+esc(a.id)+'"'+(a===base?' selected':'')+
            ' data-name="'+esc(a.name)+'" data-phone="'+esc(a.phone)+'" data-zip="'+esc(a.zip)+'" data-addr1="'+esc(a.addr1)+'" data-addr2="'+esc(a.addr2)+'">'+esc((a.label||a.name)+(a.base?' (기본)':''))+'</option>').join('')+'<option value="">새 배송지 입력</option></select>'):'')+
          '<label class="pg-check"><input type="checkbox" data-mb-same> 주문자 정보와 같음</label>'+
          field('sname','받는 분 '+req,input('sname',{auto:'shipping name',max:20,value:base?base.name:''}))+
          field('sphone','휴대폰 번호 '+req,input('sphone',{type:'tel',auto:'shipping tel',mode:'tel',max:13,rule:'phone',ph:'010-0000-0000',value:base?base.phone:''}))+
          '<div class="mb-zip">'+field('szip','우편번호',input('szip',{auto:'shipping postal-code',mode:'numeric',max:5,req:false,value:base?base.zip:''}))+
            '<button type="button" class="btn ghost sm" data-mb="zip">주소 찾기</button></div>'+
          field('saddr1','주소 '+req,input('saddr1',{auto:'shipping address-line1',max:120,value:base?base.addr1:''}))+
          field('saddr2','상세 주소 '+opt,input('saddr2',{auto:'shipping address-line2',max:80,req:false,value:base?base.addr2:''}))+
          field('smemo','배송 요청 '+opt,'<select id="mb-smemo" name="smemo" aria-describedby="mb-e-smemo"><option value="">선택 안 함</option>'+MEMOS.map(m=>'<option>'+m+'</option>').join('')+'</select>')+
          (!guest&&!addrs.length?'<label class="pg-check"><input type="checkbox" name="saveaddr" checked> 이 배송지를 주소록에 저장</label>':''))+
        sec('discount','할인',guest?'<p class="pg-meta">쿠폰과 적립금은 회원만 쓸 수 있습니다. '+(on('login')?'<a href="#pg/login/checkout">로그인</a>':'')+'</p>':
          field('coupon','쿠폰','<select id="mb-coupon" name="coupon" data-mb-coupon aria-describedby="mb-h-coupon mb-e-coupon"><option value="" data-off="0">'+(coupons.length?'쓰지 않음':'받은 쿠폰이 없습니다')+'</option>'+
            coupons.map(({i,c})=>{const off=couponOff(c,subTotal);return '<option value="'+i+'" data-off="'+off+'"'+(off?'':' disabled')+'>'+esc(c.name+' · '+(c.amount||''))+(off?' (−'+won(off)+')':' (금액 확인 필요)')+'</option>';}).join('')+'</select>',
            coupons.length?'사용 조건은 쿠폰마다 다릅니다. 운영 쇼핑몰에서는 조건에 맞는 쿠폰만 고를 수 있습니다.':(on('points')?'혜택 모음이나 쿠폰·적립금 화면에서 쿠폰을 받을 수 있습니다.':''))+
          field('points','적립금','<input id="mb-points" type="text" value="0원" readonly aria-describedby="mb-h-points">','보유 적립금 0원 · 운영 쇼핑몰에서는 실제 보유 적립금이 표시됩니다.'))+
        sec('pay','결제 수단',pays.length?'<fieldset class="mb-pays"><legend class="sr">결제 수단 고르기</legend>'+pays.map((k,i)=>'<label class="mb-pay"><input type="radio" name="pay" value="'+k+'"'+(i?'':' checked')+' data-mb-pay> <span>'+esc(PAY[k])+'</span></label>').join('')+'</fieldset>'+
          (M.pay.bank?'<div data-mb-bank'+(pays[0]==='bank'?'':' hidden')+'>'+field('payer','입금자명 '+req,input('payer',{max:20,req:pays[0]==='bank',value:P.name||''}))+
            '<p class="pg-meta">'+(M.bankInfo?esc(M.bankInfo)+' · ':'')+'주문 후 '+M.bankDays+'일 안에 입금하지 않으면 주문이 취소됩니다.</p>'+(M.bankInfo?'':need('무통장 입금 계좌 (페이지 탭 → 회원 · 주문)'))+'</div>':''):
          need('결제 수단 (페이지 탭 → 회원 · 주문)')+'<p class="pg-meta">결제 수단을 준비 중입니다.</p>');
      const right='<section class="mb-box mb-sum" aria-labelledby="mb-co-sum"><h2 id="mb-co-sum" class="pg-h3">결제 금액</h2><dl class="mb-dl">'+
        '<div><dt>상품 금액</dt><dd>'+won(goods)+'</dd></div>'+(goods>subTotal?'<div><dt>상품 할인</dt><dd class="mb-off">−'+won(goods-subTotal)+'</dd></div>':'')+
        (guest?'':'<div data-mb-row="coupon" hidden><dt>쿠폰</dt><dd class="mb-off" data-mb-sum="coupon">−0원</dd></div>')+
        '<div><dt>배송비</dt><dd>'+(ship?won(ship):'무료')+'</dd></div><div class="mb-total"><dt>최종 결제 금액</dt><dd data-mb-sum="total">'+won(subTotal+ship)+'</dd></div></dl>'+
        '<fieldset class="mb-agree"><legend class="sr">주문 동의</legend><ul>'+
          (guest?'<li><label class="pg-check"><input type="checkbox" name="a-guest" id="mb-a-guest" required data-mb-msg="필수 항목에 동의해 주세요." aria-describedby="mb-e-a-guest"> <span><b class="mb-must">[필수]</b> 비회원 구매 개인정보 수집·이용</span></label>'+
            '<button type="button" class="mb-view" data-mb="terms" data-terms="guest" aria-label="비회원 구매 개인정보 수집·이용 내용 보기">내용 보기</button><p class="pg-err" id="mb-e-a-guest" hidden></p></li>':'')+
          '<li><label class="pg-check"><input type="checkbox" name="a-order" id="mb-a-order" required data-mb-msg="주문 내용을 확인하고 동의해 주세요." aria-describedby="mb-e-a-order"> <span><b class="mb-must">[필수]</b> 주문 상품과 결제 금액을 확인했습니다</span></label><p class="pg-err" id="mb-e-a-order" hidden></p></li></ul></fieldset>'+
        need('주문서 동의 문구와 비회원 개인정보 항목은 실제 쇼핑몰의 약관·처리방침에 맞춰 확인 필요')+
        '<button type="submit" class="btn mb-paybtn"><span data-mb-sum="btn">'+won(subTotal+ship)+'</span> 결제하기</button>'+demo('시연용 주문서입니다. 실제 결제와 배송은 일어나지 않습니다.')+'</section>';
      return {title:'주문서',html:'<div class="pg mb mb-checkout">'+head('주문서')+(sample.length?'<p class="mb-note">[미리보기] 장바구니가 비어 있어 예시 상품 '+sample.length+'개로 주문서를 보여 줍니다.</p>':'')+
        (guest&&on('login')?'<p class="mb-note">비회원으로 주문합니다. <a href="#pg/login/checkout">로그인하고 주문하기</a></p>':'')+
        '<form class="mb-form mb-co" data-mb-form="checkout" data-order="'+json+'" data-ship="'+ship+'" data-guest="'+(guest?1:0)+'" novalidate><div class="mb-co-main">'+left+'</div>'+right+
        '<div class="mb-paybar"><p><span class="pg-meta">최종 결제 금액</span><strong data-mb-sum="bar">'+won(subTotal+ship)+'</strong></p><button type="submit" class="btn">결제하기</button></div></form></div>'};
    }

    // ---- order done ----
    if(page==='done'){
      const o=orderOf(sub);
      if(!o)return {title:'주문 완료',html:'<div class="pg mb">'+head('주문 완료')+empty('box','주문 정보를 찾을 수 없습니다','주문 내역에서 확인해 주세요.',ctx.auth&&on('orders')?'<a class="btn" href="#pg/orders">주문 내역</a>':'')+'</div>'};
      const waiting=o.status==='wait';
      return {title:'주문 완료',html:'<div class="pg mb mb-done"><div class="mb-done-top">'+icon('check','mb-done-i')+'<h1>'+(waiting?'주문이 접수되었습니다':'주문이 완료되었습니다')+'</h1>'+
        '<p>'+(waiting?'입금이 확인되면 주문이 확정됩니다.':'결제가 끝났습니다. 상품 준비를 시작합니다.')+'</p><p class="mb-ono">주문번호 <b>'+esc(o.no)+'</b></p></div>'+bankBox(o)+
        '<section class="mb-box" aria-labelledby="mb-done-h"><h2 id="mb-done-h" class="pg-h3">주문 요약</h2><ul class="mb-lines">'+o.lines.map(l=>lineRow(l)).join('')+'</ul>'+sumRows(o)+'<p class="pg-meta">'+esc(PAY[o.pay]||o.pay)+'</p></section>'+
        (o.guest?notice('비회원 주문입니다. 로그인 화면의 "비회원 주문조회"에서 주문자 이름, 주문번호, 비밀번호로 확인할 수 있습니다.'):'')+
        '<div class="pg-actions mb-done-acts"><a class="btn" href="#pg/orders/'+esc(o.id)+'">주문 상세 보기</a><a class="btn ghost" href="'+(on('shop')?'#pg/shop':'#products')+'">쇼핑 계속하기</a></div>'+
        demo('시연용 주문입니다. 실제 결제와 배송은 일어나지 않습니다.')+'</div>'};
    }

    const P=ctx.profile||{};
    const tiers=data.benefits.tiers.filter(t=>t.name);
    const taken=(ctx.coupons||[]).filter(i=>data.benefits.coupons[i]&&data.benefits.coupons[i].name);

    // ---- my page ----
    if(page==='my'){
      const recentOrders=orders.filter(o=>Date.parse(o.date)>=Date.parse(shift(ctx.today,-90)));
      const counts={wait:0,ready:0,ship:0,done:0};
      recentOrders.forEach(o=>{if(o.status==='wait')counts.wait++;else if(o.status==='paid'||o.status==='ready')counts.ready++;else if(o.status==='ship')counts.ship++;else if(o.status==='done')counts.done++;});
      const step=(k,label,ic)=>'<li><a href="#pg/orders"><span class="mb-count">'+counts[k]+'</span>'+icon(ic)+'<span>'+label+'</span></a></li>';
      const tile=(href,ic,label,value)=>'<li><a href="'+href+'">'+icon(ic)+'<span>'+label+'</span><b>'+value+'</b></a></li>';
      const menu=(title,links)=>{const list=links.filter(Boolean);return list.length?'<section class="mb-menu" aria-labelledby="mb-m-'+title.length+title.charCodeAt(0)+'"><h2 id="mb-m-'+title.length+title.charCodeAt(0)+'" class="pg-h3">'+title+'</h2><ul>'+list.join('')+'</ul></section>':'';};
      const item=(href,label)=>'<li><a href="'+href+'">'+esc(label)+icon('right')+'</a></li>';
      return {title:'마이페이지',html:'<div class="pg mb mb-my"><header class="mb-hello"><div><h1>'+esc(P.name?P.name+'님':'회원님')+'</h1>'+
        (tiers.length?'<p><span class="pg-badge is-soon">'+esc(tiers[0].name)+'</span> <span class="pg-meta">가입 등급'+(tiers.length>1?' · 다음 등급 '+esc(tiers[1].name)+(tiers[1].cond?' ('+esc(tiers[1].cond)+')':''):'')+'</span></p>':need('회원 등급 (페이지 탭 → 혜택 모음)'))+
        '</div>'+(on('benefit')?'<a class="more" href="#pg/benefit">등급 혜택</a>':'')+'</header>'+
        '<ul class="mb-tiles">'+tile(on('points')?'#pg/points/pt':'#pg/my','coin','적립금','0원')+tile(on('points')?'#pg/points':'#pg/my','ticket','쿠폰',taken.length+'장')+
          (on('wish')?tile('#pg/wish','heart','관심상품',(ctx.wishCount||0)+'개'):'')+'</ul>'+
        (on('orders')?'<section class="mb-box mb-flow" aria-labelledby="mb-flow-h"><div class="mb-box-head"><h2 id="mb-flow-h" class="pg-h3">주문 처리 현황</h2><span class="pg-meta">최근 3개월</span></div>'+
          '<ol class="mb-flow-list">'+step('wait','입금 전','wallet')+step('ready','배송 준비','box')+step('ship','배송 중','truck')+step('done','배송 완료','check')+'</ol></section>'+
          '<section class="mb-recent" aria-labelledby="mb-recent-h"><div class="pg-sec-head"><h2 id="mb-recent-h" class="pg-h3">최근 주문</h2><a class="more" href="#pg/orders">전체 보기</a></div>'+
          (orders.length?'<ul class="mb-orders">'+orders.slice(0,2).map(card).join('')+'</ul>':empty('box','최근 주문이 없습니다','',on('shop')?'<a class="btn" href="#pg/shop">상품 둘러보기</a>':''))+'</section>':'')+
        '<div class="mb-menus">'+menu('쇼핑',[on('orders')&&item('#pg/orders','주문 내역'),on('orders')&&item('#pg/orders/claims','취소·교환·반품 내역'),on('wish')&&item('#pg/wish','관심상품'),on('wish')&&item('#pg/wish/recent','최근 본 상품')])+
          menu('혜택',[on('points')&&item('#pg/points','쿠폰'),on('points')&&item('#pg/points/pt','적립금'),on('benefit')&&item('#pg/benefit','혜택 모음')])+
          menu('내 정보',[on('profile')&&item('#pg/profile','회원정보 수정'),on('profile')&&item('#pg/profile/addrs','배송 주소록'),on('inquiry')&&item('#pg/inquiry','1:1 문의')])+'</div>'+
        '<button type="button" class="mb-logout" data-mb="logout">'+icon('out')+'로그아웃</button></div>'};
    }

    // ---- profile and address book ----
    if(page==='profile'){
      const addrs=P.addrs||[];
      const addrCard=a=>'<li class="mb-addr"><div><p><b>'+esc(a.label||a.name)+'</b>'+(a.base?' <span class="pg-badge is-on">기본 배송지</span>':'')+'</p><p>'+esc(a.name)+' · '+esc(a.phone)+'</p><p class="pg-meta">'+esc([a.zip&&'('+a.zip+')',a.addr1,a.addr2].filter(Boolean).join(' '))+'</p></div>'+
        '<div class="mb-addr-acts">'+(a.base?'':'<button type="button" class="btn sm ghost" data-mb="addr-base" data-id="'+esc(a.id)+'">기본으로</button>')+
        '<button type="button" class="btn sm ghost" data-mb="addr-del" data-id="'+esc(a.id)+'" aria-label="'+esc(a.label||a.name)+' 배송지 삭제">삭제</button></div></li>';
      return {title:'회원정보 수정',html:'<div class="pg mb mb-profile">'+(on('my')?back('#pg/my','마이페이지'):'')+head('회원정보 수정')+
        '<div class="mb-cols"><form class="mb-form mb-box" data-mb-form="profile" novalidate><h2 class="pg-h3">기본 정보</h2>'+
          field('pid','아이디',input('pid',{value:P.id||'(로그인한 아이디)',ro:true,req:false}))+
          field('pname','이름 '+req,input('pname',{auto:'name',max:20,value:P.name||''}))+
          field('pphone','휴대폰 번호 '+req,input('pphone',{type:'tel',auto:'tel',mode:'tel',max:13,rule:'phone',value:P.phone||'',ph:'010-0000-0000'}))+
          field('pmail','이메일 '+req,input('pmail',{type:'email',auto:'email',mode:'email',max:80,rule:'email',value:P.email||'',spell:false}))+
          '<fieldset class="mb-way"><legend>쇼핑 정보 받기 <span class="pg-meta">(선택)</span></legend><label class="pg-check"><input type="checkbox" name="msms"'+(P.mkSms?' checked':'')+'> 문자</label>'+
            '<label class="pg-check"><input type="checkbox" name="mmail"'+(P.mkEmail?' checked':'')+'> 이메일</label></fieldset>'+
          '<details class="mb-pwchange"><summary>비밀번호 바꾸기</summary>'+pwField('ppw','새 비밀번호','new-password','8–16자, 영문·숫자·특수문자 중 2가지 이상','pw-opt',false)+pwField('ppw2','새 비밀번호 확인','new-password','','pw2-opt',false)+'</details>'+
          '<button type="submit" class="btn">저장하기</button><p class="pg-done" role="status" data-mb-done></p></form>'+
        '<section class="mb-box" id="mb-addrs" aria-labelledby="mb-addr-h"><h2 id="mb-addr-h" class="pg-h3" tabindex="-1">배송 주소록 <span class="pg-meta">'+addrs.length+' / 10</span></h2>'+
          (addrs.length?'<ul class="mb-addrs">'+addrs.map(addrCard).join('')+'</ul>':'<p class="pg-meta">저장한 배송지가 없습니다.</p>')+
          (addrs.length<10?'<details class="mb-addnew"'+(addrs.length?'':' open')+'><summary>새 배송지 추가</summary><form class="mb-form" data-mb-form="addr" novalidate>'+
            field('alabel','배송지 이름 '+opt,input('alabel',{max:20,req:false,ph:'예) 집, 회사'}))+field('aname','받는 분 '+req,input('aname',{auto:'name',max:20}))+
            field('aphone','휴대폰 번호 '+req,input('aphone',{type:'tel',auto:'tel',mode:'tel',max:13,rule:'phone',ph:'010-0000-0000'}))+
            field('azip','우편번호 '+opt,input('azip',{auto:'postal-code',mode:'numeric',max:5,req:false}))+field('aaddr1','주소 '+req,input('aaddr1',{auto:'address-line1',max:120}))+
            field('aaddr2','상세 주소 '+opt,input('aaddr2',{auto:'address-line2',max:80,req:false}))+
            '<label class="pg-check"><input type="checkbox" name="abase"'+(addrs.length?'':' checked')+'> 기본 배송지로 저장</label><button type="submit" class="btn">배송지 저장</button></form></details>':'')+'</section></div>'+
        '<p class="mb-leave"><button type="button" class="more" data-mb="withdraw">회원 탈퇴</button></p>'+
        demo('시연용 화면입니다. 비밀번호는 저장하지 않고, 입력한 정보는 이 기기의 미리보기에만 남습니다.')+'</div>'};
    }

    // ---- coupons and points ----
    if(page==='points'){
      const ptFirst=sub==='pt';
      const all=data.benefits.coupons.map((c,i)=>({c,i})).filter(x=>x.c.name);
      const mine=all.filter(x=>taken.includes(x.i)),open=all.filter(x=>!taken.includes(x.i));
      const cp=({c,i},take)=>'<li class="mb-cp"><div><p class="mb-cp-amt">'+esc(c.amount||'')+'</p><p><b>'+esc(c.name)+'</b></p>'+(c.cond?'<p class="pg-meta">'+esc(c.cond)+'</p>':'')+'</div>'+
        (take?'<button type="button" class="btn sm" data-mb="coupon" data-i="'+i+'" aria-label="'+esc(c.name)+' 받기">받기</button>':'<span class="pg-badge is-on">보유</span>')+'</li>';
      const tab=(id,label,n,sel)=>'<button type="button" role="tab" id="pg-tabbtn-'+id+'" aria-controls="mb-tab-'+id+'" aria-selected="'+sel+'"'+(sel?'':' tabindex="-1"')+'>'+label+(n!=null?' <span>'+n+'</span>':'')+'</button>';
      const pointsText=String(data.benefits.points||'').split(/\n{2,}/).map(t=>'<p>'+esc(t).replace(/\n/g,'<br>')+'</p>').join('');
      return {title:'쿠폰·적립금',html:'<div class="pg mb mb-points">'+(on('my')?back('#pg/my','마이페이지'):'')+head('쿠폰·적립금')+
        '<div class="pg-tabs mb-tabs" role="tablist" aria-label="혜택 구분">'+tab('cp','쿠폰',mine.length,!ptFirst)+tab('pt','적립금',null,ptFirst)+'</div>'+
        '<div id="mb-tab-cp" role="tabpanel" aria-labelledby="pg-tabbtn-cp"'+(ptFirst?' hidden':'')+'>'+
          '<section aria-labelledby="mb-cp-mine"><h2 id="mb-cp-mine" class="pg-h3">보유 쿠폰</h2>'+(mine.length?'<ul class="mb-cps">'+mine.map(x=>cp(x,false)).join('')+'</ul>':'<p class="pg-meta mb-pad">보유한 쿠폰이 없습니다.</p>')+'</section>'+
          (all.length?(open.length?'<section aria-labelledby="mb-cp-open"><h2 id="mb-cp-open" class="pg-h3">받을 수 있는 쿠폰</h2><ul class="mb-cps">'+open.map(x=>cp(x,true)).join('')+'</ul></section>':''):need('쿠폰 (페이지 탭 → 혜택 모음)'))+
        '</div><div id="mb-tab-pt" role="tabpanel" aria-labelledby="pg-tabbtn-pt"'+(ptFirst?'':' hidden')+'>'+
          '<div class="mb-balance"><p><span>사용 가능한 적립금</span><b>0원</b></p><p class="pg-meta">운영 쇼핑몰에서는 실제 적립·사용 내역이 표시됩니다.</p></div>'+
          empty('coin','적립금 내역이 없습니다','')+
          (pointsText?'<section class="mb-box" aria-labelledby="mb-pt-rule"><h2 id="mb-pt-rule" class="pg-h3">적립금 안내</h2><div class="pg-prose">'+pointsText+'</div></section>':need('적립금 안내 (페이지 탭 → 혜택 모음)'))+
        '</div></div>'};
    }
    return null;
  }

  // Forms and buttons of a rendered member page. Tabs are switched by the page kit's mount on the same element.
  function mount(el,h){
    const root=el&&el.querySelector('.mb');
    if(!root)return;
    const $=s=>root.querySelector(s);
    const err=(input,text)=>{
      const id=(input.id||'').replace(/^mb-/,'')||input.name;
      const box=root.querySelector('#mb-e-'+id);
      input.setAttribute('aria-invalid',String(Boolean(text)));
      if(box){box.hidden=!text;box.textContent=text||'';}
    };
    const RULES={
      id:v=>/^[a-z0-9]{4,16}$/.test(v)?'':'영문 소문자와 숫자로 4–16자를 입력하세요.',
      pw:v=>v.length>=8&&v.length<=16&&[/[a-zA-Z]/,/\d/,/[^a-zA-Z\d]/].filter(r=>r.test(v)).length>=2?'':'8–16자, 영문·숫자·특수문자 중 2가지 이상을 섞어 주세요.',
      'pw-opt':v=>!v?'':RULES.pw(v),
      pw2:(v,form)=>v===(form.querySelector('[data-mb-rule=pw]')||{}).value?'':'비밀번호가 서로 다릅니다.',
      'pw2-opt':(v,form)=>v===(form.querySelector('[data-mb-rule="pw-opt"]')||{}).value?'':'비밀번호가 서로 다릅니다.',
      gpw:v=>v.length>=4&&v.length<=12?'':'4–12자로 입력하세요.',
      phone:v=>!v||/^01[016789]-?\d{3,4}-?\d{4}$/.test(v)?'':'휴대폰 번호를 확인하세요. 예) 010-1234-5678',
      email:v=>!v||/^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i.test(v)?'':'이메일 주소를 확인하세요.'
    };
    function check(input,form){
      if(input.disabled||input.closest('[hidden]'))return '';
      const v=input.type==='checkbox'?input.checked:String(input.value).trim();
      let msg='';
      if(input.required&&!v)msg=input.dataset.mbMsg||(input.tagName==='SELECT'?'항목을 고르세요.':'내용을 입력하세요.');
      else if(input.dataset.mbRule&&RULES[input.dataset.mbRule])msg=RULES[input.dataset.mbRule](String(input.value).trim(),form);
      err(input,msg);
      return msg;
    }
    function valid(form){
      let first=null;
      form.querySelectorAll('input:not([type=hidden]):not([readonly]),select,textarea').forEach(input=>{if(check(input,form)&&!first)first=input;});
      if(first){const fold=first.closest('details');if(fold)fold.open=true;first.focus();h.say('입력 내용을 확인해 주세요.');}
      return !first;
    }
    const val=(form,name)=>String((form.elements[name]||{}).value||'').trim();
    const won=n=>n.toLocaleString('ko-KR')+'원';
    // Checkout totals follow the chosen coupon.
    function totals(){
      const form=root.querySelector('[data-mb-form=checkout]');if(!form)return;
      const o=JSON.parse(form.dataset.order),sel=form.querySelector('[data-mb-coupon]');
      const off=sel?Number(sel.selectedOptions[0]?.dataset.off||0):0,total=o.sub-off+Number(form.dataset.ship);
      const row=form.querySelector('[data-mb-row=coupon]');if(row)row.hidden=!off;
      const c=form.querySelector('[data-mb-sum=coupon]');if(c)c.textContent='−'+won(off);
      form.querySelectorAll('[data-mb-sum=total],[data-mb-sum=btn],[data-mb-sum=bar]').forEach(n=>{n.textContent=won(total);});
    }
    // Claim refund and the shipping cost note follow the type, items and reason.
    function refund(){
      const form=root.querySelector('[data-mb-form=claim]');if(!form)return;
      const type=(form.querySelector('[name=type]:checked')||form.querySelector('[name=type]')).value;
      const reason=form.elements.reason.selectedOptions[0],buyer=reason&&reason.dataset.pay==='1';
      const picked=[...form.querySelectorAll('[name=item]')].filter(x=>x.checked);
      const all=form.querySelectorAll('[name=item]').length;
      const goods=picked.reduce((a,x)=>a+Number(x.dataset.each),0);
      const ship=picked.length===all&&type==='cancel'?Number(form.dataset.ship):0;
      const fee=type==='return'&&buyer?Number(form.dataset.returnFee):0;
      const box=form.querySelector('[data-mb-refund-box]');if(box)box.hidden=type==='exchange';
      const n=form.querySelector('[data-mb-refund]');if(n)n.textContent=won(Math.max(0,goods+ship-fee));
      const b=form.querySelector('[data-mb-cost-buyer]'),s=form.querySelector('[data-mb-cost-seller]');
      if(b)b.hidden=!(reason&&reason.value)||!buyer;if(s)s.hidden=!(reason&&reason.value)||buyer;
      return {type,goods,ship,fee,picked:picked.map(x=>Number(x.value)),refund:type==='exchange'?null:Math.max(0,goods+ship-fee),reason};
    }
    totals();refund();
    root.addEventListener('input',event=>{
      const t=event.target;
      if(t.getAttribute('aria-invalid')==='true')check(t,t.form);
    });
    root.addEventListener('focusout',event=>{
      const t=event.target;
      if(t.form&&t.matches('input[data-mb-rule]')&&String(t.value).trim())check(t,t.form);
    });
    root.addEventListener('change',event=>{
      const t=event.target;
      if(t.matches('[data-mb-all]')){t.closest('fieldset').querySelectorAll('[data-mb-agree]').forEach(x=>{x.checked=t.checked;if(x.required)err(x,'');});return;}
      if(t.matches('[data-mb-agree]')){const fs=t.closest('fieldset'),all=fs.querySelector('[data-mb-all]');if(all)all.checked=[...fs.querySelectorAll('[data-mb-agree]')].every(x=>x.checked);if(t.checked&&t.required)err(t,'');return;}
      if(t.matches('[data-mb-way]')){const form=t.closest('form');form.querySelectorAll('[data-mb-way-box]').forEach(b=>{b.hidden=b.dataset.mbWayBox!==t.value;b.querySelectorAll('input').forEach(i=>{i.required=!b.hidden;err(i,'');});});return;}
      if(t.matches('[data-mb-pay]')){const box=root.querySelector('[data-mb-bank]');if(box){box.hidden=t.value!=='bank';const p=box.querySelector('input');p.required=t.value==='bank';err(p,'');if(!p.value&&t.form.elements.bname)p.value=t.form.elements.bname.value;}return;}
      if(t.matches('[data-mb-coupon]')){totals();return;}
      if(t.matches('[data-mb-addrpick]')){const o=t.selectedOptions[0],form=t.form;
        [['sname','name'],['sphone','phone'],['szip','zip'],['saddr1','addr1'],['saddr2','addr2']].forEach(([f,k])=>{form.elements[f].value=t.value?o.dataset[k]||'':'';err(form.elements[f],'');});
        if(!t.value)form.elements.sname.focus();return;}
      if(t.matches('[data-mb-same]')&&t.checked){const form=t.form;form.elements.sname.value=val(form,'bname');form.elements.sphone.value=val(form,'bphone');return;}
      if(t.closest('[data-mb-form=claim]')){if(t.name==='item'){const e=root.querySelector('#mb-e-item');if(e)e.hidden=true;}refund();if(t.matches('[aria-invalid=true]'))check(t,t.form);}
    });
    root.addEventListener('submit',event=>{
      const form=event.target.closest('[data-mb-form]');
      if(!form)return;
      event.preventDefault();
      const kind=form.dataset.mbForm;
      if(kind==='claim'){
        const r=refund();
        if(!r.picked.length){const e=root.querySelector('#mb-e-item');e.hidden=false;e.textContent='신청할 상품을 하나 이상 고르세요.';form.querySelector('[name=item]').focus();return;}
      }
      if(!valid(form))return;
      if(kind==='login'){h.login({id:val(form,'uid')},form.dataset.back);return;}
      if(kind==='guest'){
        const id=h.guestFind(val(form,'gname'),val(form,'gno'),digest(val(form,'gpw')));
        const box=root.querySelector('#mb-e-gpw');
        if(!id){box.hidden=false;box.textContent='일치하는 주문이 없습니다. 이름, 주문번호, 비밀번호를 확인하세요.';form.elements.gname.focus();return;}
        return;
      }
      if(kind==='join'){
        h.login({id:val(form,'jid'),name:val(form,'jname'),phone:val(form,'jphone'),email:val(form,'jmail'),mkSms:form.elements['a-sms']?.checked||false,mkEmail:form.elements['a-mail']?.checked||false},'my','가입했습니다. 시연용이라 실제 계정은 만들어지지 않습니다.');
        return;
      }
      if(kind==='find'){form.querySelector('[data-mb-done]').textContent='시연용 화면이라 실제로 찾지 않습니다. 운영 쇼핑몰에서는 카페24 본인 확인을 거쳐 결과를 보여 줍니다.';return;}
      if(kind==='profile'){
        h.saveProfile({name:val(form,'pname'),phone:val(form,'pphone'),email:val(form,'pmail'),mkSms:form.elements.msms.checked,mkEmail:form.elements.mmail.checked});
        h.say('회원정보를 저장했습니다.'+(val(form,'ppw')?' 비밀번호는 시연용이라 바뀌지 않습니다.':''));return;
      }
      if(kind==='addr'){
        h.addr('add',{label:val(form,'alabel'),name:val(form,'aname'),phone:val(form,'aphone'),zip:val(form,'azip'),addr1:val(form,'aaddr1'),addr2:val(form,'aaddr2'),base:form.elements.abase.checked});return;
      }
      if(kind==='claim'){
        const r=refund(),detail=val(form,'detail');
        h.claim(form.dataset.order,{type:r.type,reason:r.reason.value,reasonName:r.reason.textContent,detail,items:r.picked,refund:r.refund},form.dataset.status==='wait'&&r.type==='cancel');
        return;
      }
      if(kind==='checkout'){
        const o=JSON.parse(form.dataset.order),sel=form.querySelector('[data-mb-coupon]'),opt=sel&&sel.selectedOptions[0];
        const coupon=opt?Number(opt.dataset.off||0):0,ship=Number(form.dataset.ship);
        const pay=(form.querySelector('[name=pay]:checked')||{}).value||'';
        if(!pay){h.say('결제 수단이 없어 주문할 수 없습니다.');return;}
        const guest=form.dataset.guest==='1';
        h.place({lines:o.lines,pay,guest,payer:val(form,'payer'),pw:guest?digest(val(form,'gopw')):'',
          buyer:{name:val(form,'bname'),phone:val(form,'bphone'),email:val(form,'bmail')},
          ship:{name:val(form,'sname'),phone:val(form,'sphone'),zip:val(form,'szip'),addr1:val(form,'saddr1'),addr2:val(form,'saddr2'),memo:val(form,'smemo')},
          saveAddr:Boolean(form.elements.saveaddr&&form.elements.saveaddr.checked),coupon:sel&&sel.value!==''?Number(sel.value):null,
          sums:{goods:o.goods,sale:o.sale,coupon,couponName:coupon&&opt?opt.textContent.split(' · ')[0]:'',points:0,ship,total:o.sub-coupon+ship}});
      }
    });
    root.addEventListener('click',event=>{
      const b=event.target.closest('[data-mb]');
      if(!b)return;
      const act=b.dataset.mb;
      if(act==='pw'){const input=root.querySelector('#'+b.getAttribute('aria-controls')),show=input.type==='password';input.type=show?'text':'password';
        b.setAttribute('aria-pressed',String(show));b.setAttribute('aria-label',show?'비밀번호 숨기기':'비밀번호 보기');b.innerHTML=icon(show?'eyeOff':'eye');return;}
      if(act==='social'){h.login({},root.querySelector('[data-mb-form=login]')?.dataset.back||'',SOCIAL[b.dataset.sns]+' 로그인을 시연했습니다. 실제 연결은 카페24 간편 로그인 설정으로 합니다.');return;}
      if(act==='guest-checkout'){h.guestCheckout();return;}
      if(act==='logout'){h.logout();return;}
      if(act==='terms'){const names={use:'이용약관',privacy:'개인정보 수집·이용',marketing:'쇼핑 정보 수신',guest:'비회원 구매 개인정보 수집·이용'};
        h.open(names[b.dataset.terms]||'약관',h.inPreview?'<p class="need">[콘텐츠 필요] 카페24 관리자에 등록한 '+escHtml(names[b.dataset.terms]||'약관')+' 전문이 이 자리에 나옵니다.</p>':'<p>운영 쇼핑몰에서는 등록된 약관 전문이 이 자리에 나옵니다.</p>',b);return;}
      if(act==='track'){h.open('배송 조회','<dl class="mb-dl"><div><dt>택배사</dt><dd>'+escHtml(b.dataset.carrier)+'</dd></div><div><dt>송장번호</dt><dd>'+escHtml(b.dataset.no)+'</dd></div></dl>'+
        '<p>예시 정보입니다. 운영 쇼핑몰에서는 택배사 배송 조회 화면으로 연결됩니다.</p>',b);return;}
      if(act==='zip'){h.say('운영 쇼핑몰에서는 카페24 주소 검색 창이 열립니다. 시연에서는 주소를 직접 입력하세요.');root.querySelector('#mb-szip')?.focus();return;}
      if(act==='coupon'){h.coupon(Number(b.dataset.i));return;}
      if(act==='addr-del'||act==='addr-base'){h.addr(act==='addr-del'?'del':'base',{id:b.dataset.id});return;}
      if(act==='withdraw'){h.open('회원 탈퇴','<p>탈퇴하면 이 계정의 적립금, 쿠폰, 주문 내역을 더 볼 수 없습니다. 운영 쇼핑몰에서는 카페24 회원 탈퇴 화면에서 진행합니다.</p>'+
        '<div class="dialog-actions"><button type="button" class="btn" data-action="mb-withdraw">탈퇴하기 (시연)</button><button type="button" class="btn ghost" data-action="close">취소</button></div>',b);return;}
    });
    // Order period chips on the orders page.
    root.addEventListener('click',event=>{
      const c=event.target.closest('[data-mb-period]');
      if(!c)return;
      c.parentElement.querySelectorAll('[data-mb-period]').forEach(x=>x.setAttribute('aria-pressed',String(x===c)));
      period(Number(c.dataset.mbPeriod));
    });
    function period(months){
      const today=h.today,from=months?Date.parse(today)-months*30*864e5:0;
      root.querySelectorAll('[data-mb-list]').forEach(list=>{
        let n=0;
        list.querySelectorAll('.mb-order').forEach(li=>{const hide=Date.parse(li.dataset.mbDate)<from;li.hidden=hide;if(!hide)n++;});
        const none=list.parentElement.querySelector('[data-mb-none]');if(none)none.hidden=n>0;
      });
    }
    if(root.querySelector('[data-mb-period]'))period(3);
    if(h.focus){const t=root.querySelector(h.focus);if(t)t.focus();}
  }

  const css=`
.mb [hidden]{display:none!important}
.mb .sr,.mb .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.mb-i{width:20px;height:20px;flex:none}
.mb-login,.mb-join,.mb-find{max-width:440px}
.mb-claim{max-width:640px}
.mb-done{max-width:640px}
.mb-back{display:inline-flex;align-items:center;gap:4px;min-height:44px;color:var(--muted);text-decoration:none;font-size:.9375rem;margin-bottom:4px}
.mb-back:hover{color:var(--ink)}
.mb-back .mb-i{width:18px;height:18px}
.mb-tabs{margin-bottom:20px}
.mb-tabs [role=tab]{flex:1;justify-content:center}
.mb .mb-note{padding:12px 14px;border-radius:var(--rSm);background:var(--wash);font-size:.9375rem;margin:0 0 16px}
.mb-note a{color:var(--ink);font-weight:600}
.mb .mb-demo{display:flex;align-items:center;gap:6px;margin-top:20px}
.mb-demo .mb-i{width:16px;height:16px}
.mb-form{display:grid;gap:16px}
.mb-form .btn{width:100%}
.mb-field{margin:0}
.mb fieldset{border:0;margin:0;padding:0;min-width:0}
.mb legend{font-weight:700;margin-bottom:8px;padding:0}
.mb-pw{position:relative}
.mb-pw input{padding-right:52px!important}
.mb-eye{all:unset;cursor:pointer;position:absolute;right:2px;top:50%;transform:translateY(-50%);display:grid;place-items:center;width:44px;height:44px;color:var(--muted);border-radius:var(--rSm)}
.mb-eye:focus-visible{outline:3px solid var(--focus);outline-offset:-3px}
.mb-social{display:grid;gap:8px}
.mb-gap{margin:0 0 20px}
.mb-gap:empty{display:none}
.mb-sns{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;min-height:52px;padding:0 16px;border-radius:var(--rBtn);font-weight:700;text-align:center;border:1px solid var(--line);background:var(--surface);color:var(--ink)}
.mb-sns:focus-visible{outline:3px solid var(--focus);outline-offset:2px}
.mb-sns.is-kakao{background:#FEE500;border-color:#FEE500;color:#191919}
.mb-sns.is-naver{background:#03C75A;border-color:#03C75A;color:#fff}
.mb-sns.is-apple{background:#000;border-color:#000;color:#fff}
.mb-n{font:900 1.0625rem/1 Arial,sans-serif}
.mb .mb-or{display:flex;align-items:center;gap:12px;margin:20px 0 16px;color:var(--muted);font-size:.875rem}
.mb-or::before,.mb-or::after{content:"";flex:1;border-top:1px solid var(--line)}
.mb-links{display:flex;justify-content:center;flex-wrap:wrap;margin-top:8px}
.mb-links a{display:inline-flex;align-items:center;min-height:44px;padding:0 12px;color:var(--muted);font-size:.9375rem;text-decoration:none}
.mb-links a+a{border-left:1px solid var(--line)}
.mb-links a:hover{color:var(--ink);text-decoration:underline}
.mb-guest-buy{margin-top:24px;padding:16px;border:1px solid var(--line);border-radius:var(--rMd);display:grid;gap:12px;font-size:.9375rem}
.mb-guest-buy p{margin:0;color:var(--muted)}
.mb-guest-buy .btn{width:100%}
.mb .mb-perk{display:flex;align-items:center;gap:10px;padding:14px 16px;border-radius:var(--rMd);background:var(--wash);margin:0 0 20px}
.mb-perk span{flex:1}
.mb-perk .mb-i{color:var(--accent)}
.mb-agree{border:1px solid var(--line)!important;border-radius:var(--rMd);padding:16px!important;background:var(--surface)}
.mb-agree legend{float:left;width:100%;margin-bottom:4px}
.mb-agree ul{list-style:none;margin:8px 0 0;padding:0;clear:both}
.mb-agree li{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0 8px;border-top:1px solid var(--line)}
.mb-agree li .pg-err{flex-basis:100%;margin:0 0 8px}
.mb-all{width:100%;padding-bottom:4px}
.mb-agree>.pg-meta{margin:0;clear:both}
.mb-must{color:var(--danger);font-weight:700}
.mb-agree li .pg-check{flex:1 1 200px;align-items:flex-start;padding:10px 0}
.mb-agree li .pg-check input{flex:none;margin-top:2px}
.mb-sum .mb-agree li:first-child{border-top:0}
.mb-opt{color:var(--muted)}
.mb-view{all:unset;cursor:pointer;min-height:44px;display:inline-flex;align-items:center;padding:0 4px;color:var(--muted);font-size:.875rem;text-decoration:underline}
.mb-view:focus-visible{outline:3px solid var(--focus)}
.mb-fields{display:grid;gap:16px}
.mb-way{display:flex;flex-wrap:wrap;gap:0 20px}
.mb-way legend{width:100%}
.mb-box{border:1px solid var(--line);border-radius:var(--rMd);background:var(--surface);padding:clamp(16px,3vw,24px);display:grid;gap:14px;align-content:start}
.mb-box+.mb-box{margin-top:16px}
.mb-box-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px}
.mb-lines{list-style:none;margin:0;padding:0;display:grid}
.mb-line{display:grid;grid-template-columns:64px minmax(0,1fr);gap:12px;padding:12px 0;border-top:1px solid var(--line)}
.mb-line:first-child{border-top:0;padding-top:0}
.mb-line p{margin:0}
.mb-line-name{font-weight:600}
.mb-line-price b{font-weight:700}
.mb-thumb{display:block;width:64px;aspect-ratio:1;border-radius:var(--rSm);overflow:hidden;background:var(--wash)}
.mb-thumb img{width:100%;height:100%;object-fit:cover;display:block}
.mb-thumb .ph{width:100%;height:100%;font-size:0}
.mb-dl{margin:0;display:grid;gap:8px}
.mb-dl>div{display:flex;justify-content:space-between;gap:16px}
.mb-dl dt{color:var(--muted)}
.mb-dl dd{margin:0;text-align:right;font-variant-numeric:tabular-nums}
.mb-off{color:var(--danger)}
.mb-total{border-top:1px solid var(--line);padding-top:12px;margin-top:4px;align-items:baseline}
.mb-total dt{color:var(--ink);font-weight:700}
.mb-total dd{font-size:1.25rem;font-weight:800}
.mb-orders{list-style:none;margin:0;padding:0;display:grid;gap:12px}
.mb-order{border:1px solid var(--line);border-radius:var(--rMd);background:var(--surface);padding:16px;display:grid;gap:10px}
.mb-order-top{display:flex;align-items:center;justify-content:space-between;gap:12px}
.mb-order-top p{margin:0;font-weight:700}
.mb-order-top .more{display:inline-flex;align-items:center;gap:2px;min-height:44px;font-size:.875rem}
.mb-order-top .mb-i{width:16px;height:16px}
.mb-order-sum{margin:0;display:flex;justify-content:space-between;border-top:1px solid var(--line);padding-top:10px}
.mb-acts{display:flex;flex-wrap:wrap;gap:8px}
.mb-acts .btn{flex:1 1 120px}
@media(min-width:768px){.mb-acts{justify-content:flex-end}.mb-acts .btn{flex:0 0 auto;min-width:160px}}
.mb-st.is-wait,.mb-st.is-cancel-req,.mb-st.is-return-req,.mb-st.is-exchange-req{background:var(--surface);color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink)}
.mb-st.is-paid,.mb-st.is-ready,.mb-st.is-ship{background:var(--accent);color:var(--onAccent)}
.mb-st.is-done,.mb-st.is-cancel{background:var(--wash);color:var(--muted)}
.mb-ex{background:transparent;color:var(--muted);box-shadow:inset 0 0 0 1px var(--line)}
.mb-period{margin-bottom:16px}
.mb-steps{list-style:none;margin:0 0 20px;padding:0;display:grid;grid-template-columns:repeat(5,1fr);gap:4px;counter-reset:s}
.mb-steps li{display:grid;justify-items:center;gap:6px;text-align:center;font-size:.75rem;color:var(--muted);position:relative}
.mb-steps li span{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;border:1px solid var(--line);background:var(--surface);font-weight:700;position:relative;z-index:1}
.mb-steps li+li::before{content:"";position:absolute;top:14px;right:50%;width:100%;border-top:1px solid var(--line)}
.mb-steps .is-past span{background:var(--wash);color:var(--ink)}
.mb-steps .is-past span .mb-i{width:16px;height:16px}
.mb-steps .is-now{color:var(--ink);font-weight:700}
.mb-steps .is-now span{background:var(--accent);border-color:var(--accent);color:var(--onAccent)}
.mb-bank{padding:14px 16px;border-radius:var(--rMd);background:var(--wash);margin-bottom:16px;display:grid;gap:4px}
.mb-bank p{margin:0}
.mb-cols{display:grid;gap:16px;align-items:start}
.mb-cols>.mb-box+.mb-box{margin-top:0}
.mb .mb-help{margin-top:20px;color:var(--muted)}
.mb-help a{display:inline-flex;align-items:center;min-height:44px;color:var(--ink);font-weight:600}
.mb-pick{display:grid;grid-template-columns:auto 56px minmax(0,1fr);align-items:center;gap:12px;min-height:44px;padding:10px 0;cursor:pointer}
.mb-pick input{width:20px;height:20px;accent-color:var(--accent)}
.mb-pick .mb-thumb{width:56px}
.mb-pick>span:last-child{display:grid}
.mb-items ul{list-style:none;margin:0;padding:0}
.mb-items li+li{border-top:1px solid var(--line)}
.mb-cost p{display:flex;gap:10px;margin:0;font-size:.9375rem}
.mb-cost .mb-i{color:var(--muted)}
.mb-refund{display:grid;gap:4px;padding:16px;border-radius:var(--rMd);background:var(--wash)}
.mb-refund p{margin:0}
.mb-refund p:first-child{display:flex;justify-content:space-between;align-items:baseline;font-weight:700}
.mb-refund b{font-size:1.25rem}
.mb-co{gap:16px}
.mb-co-main{display:grid;gap:16px;min-width:0}
.mb-co-main .mb-box+.mb-box{margin-top:0}
.mb-co .pg-meta a{display:inline-flex;align-items:center;min-height:44px;text-decoration:underline}
.mb-zip{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:end}
.mb-zip .btn{width:auto;min-height:48px}
.mb-zip .pg-err{grid-column:1/-1}
.mb-pays{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px}
.mb-pay{display:flex;align-items:center;gap:8px;min-height:52px;padding:0 14px;border:1px solid var(--line);border-radius:var(--rSm);background:var(--page);cursor:pointer;font-weight:600}
.mb-pay:has(input:checked){border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink)}
.mb-pay input{width:20px;height:20px;accent-color:var(--accent)}
.mb-pay:focus-within{outline:3px solid var(--focus);outline-offset:2px}
.mb-sum .mb-agree{padding:12px!important}
.mb-sum .need{margin:0}
.mb-paybtn{width:100%}
.mb-paybar{display:none}
.mb-done-top{display:grid;justify-items:center;text-align:center;gap:8px;padding:clamp(24px,5vw,40px) 0 24px}
.mb-done-top h1{font-size:clamp(1.375rem,4vw,1.75rem)}
.mb-done-top p{margin:0;color:var(--muted)}
.mb-done-i{width:56px;height:56px;color:var(--accent)}
.mb .mb-ono{margin-top:8px!important;color:var(--ink)!important}
.mb-done-acts{margin-top:20px;display:grid;grid-template-columns:1fr;gap:8px}
.mb-done-acts .btn{width:100%}
.mb-hello{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:12px;padding-bottom:20px}
.mb-hello>div{flex:1 1 240px;min-width:0}
.mb .mb-hello p{margin:8px 0 0;display:flex;flex-wrap:wrap;align-items:center;gap:6px}
.mb-tiles{list-style:none;margin:0 0 16px;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr));gap:8px}
.mb-tiles a{display:grid;justify-items:start;gap:4px;padding:14px;border:1px solid var(--line);border-radius:var(--rMd);background:var(--surface);color:var(--ink);text-decoration:none;min-height:44px}
.mb-tiles a:hover{border-color:var(--ink)}
.mb-tiles span{font-size:.8125rem;color:var(--muted)}
.mb-tiles b{font-size:1.125rem}
.mb-tiles .mb-i{color:var(--accent)}
.mb-flow-list{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,1fr)}
.mb-flow-list a{display:grid;justify-items:center;gap:4px;padding:8px 0;color:var(--muted);text-decoration:none;font-size:.8125rem;min-height:44px}
.mb-flow-list li+li a{border-left:1px solid var(--line)}
.mb-count{font-size:1.375rem;font-weight:800;color:var(--ink)}
.mb-flow-list .mb-i{display:none}
.mb-recent{margin-top:28px}
.mb-menus{display:grid;gap:8px;margin-top:28px}
.mb-menu h2{padding:12px 0 4px;color:var(--muted);font-size:.875rem}
.mb-menu ul{list-style:none;margin:0;padding:0}
.mb-menu a{display:flex;align-items:center;justify-content:space-between;min-height:52px;border-bottom:1px solid var(--line);color:var(--ink);text-decoration:none;font-weight:600}
.mb-menu a .mb-i{width:18px;height:18px;color:var(--muted)}
.mb-logout{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:8px;min-height:48px;margin-top:20px;color:var(--muted)}
.mb-logout:focus-visible,.mb-menu a:focus-visible,.mb-tiles a:focus-visible,.mb-flow-list a:focus-visible{outline:3px solid var(--focus);outline-offset:2px}
.mb-addrs{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.mb-addr{display:grid;gap:10px;padding:14px;border:1px solid var(--line);border-radius:var(--rSm);background:var(--page)}
.mb-addr p{margin:0}
.mb-addr-acts{display:flex;gap:8px}
.mb-addnew summary,.mb-pwchange summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:700}
.mb-addnew[open] summary,.mb-pwchange[open] summary{margin-bottom:12px}
.mb-pwchange{display:grid;gap:12px}
.mb-pwchange .mb-field+.mb-field{margin-top:12px}
.mb .mb-leave{margin-top:24px;text-align:right}
.mb-leave .more{min-height:44px;color:var(--muted)}
.mb-cps{list-style:none;margin:0 0 24px;padding:0;display:grid;gap:10px}
.mb-cp{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px;border:1px dashed var(--line);border-radius:var(--rMd);background:var(--surface)}
.mb-cp p{margin:0}
.mb-cp-amt{font-size:1.25rem;font-weight:800;color:var(--accent)}
.mb-points h2{margin-bottom:10px}
.mb .mb-pad{margin:0 0 24px}
.mb-balance{display:grid;gap:6px;padding:18px;border-radius:var(--rMd);background:var(--wash);margin-bottom:8px}
.mb-balance p{margin:0}
.mb-balance p:first-child{display:flex;justify-content:space-between;align-items:baseline}
.mb-balance b{font-size:1.375rem}
.mb .pg-empty{padding:32px 16px}
@media (max-width:1023px){
  .mb-checkout{padding-bottom:84px}
  .mb-sum .mb-paybtn{display:none}
  .mb-paybar{position:fixed;left:0;right:0;bottom:0;z-index:30;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:10px 16px calc(10px + env(safe-area-inset-bottom));background:var(--page);border-top:1px solid var(--line);box-shadow:0 -4px 16px rgba(0,0,0,.06)}
  .mb-paybar p{margin:0;display:grid;line-height:1.25}
  .mb-paybar strong{font-size:1.1875rem}
  .mb-paybar .btn{width:auto;min-width:150px}
  body:has(.mb-paybar) .shop-foot{padding-bottom:120px}
}
@media (min-width:640px){
  .mb-done-acts{grid-template-columns:1fr 1fr}
  .mb-addr{grid-template-columns:1fr auto;align-items:center}
  .mb-flow-list .mb-i{display:block;color:var(--muted)}
}
@media (min-width:1024px){
  .mb-co{grid-template-columns:minmax(0,1fr) 360px;align-items:start;gap:32px}
  .mb-sum{position:sticky;top:96px}
  .mb-cols{grid-template-columns:minmax(0,1fr) 340px}
  .mb-profile .mb-cols{grid-template-columns:1fr 1fr}
  .mb-detail .mb-paybox{position:sticky;top:96px}
}
`;
  return {ids,AUTH,PAY,SOCIAL,STATUS,render,mount,css,digest};
}
if(typeof module==='object'&&module.exports)module.exports=StudioMemberKit;
else{globalThis.StudioMemberKit=StudioMemberKit;globalThis.StudioMember=StudioMemberKit();}
