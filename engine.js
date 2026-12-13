(function (root) {
  'use strict';
  const styles = {
    botanical: ['#faf9f1','#e8edda','#254731','#222f26'],
    aquatic: ['#f7fbfe','#e0eff5','#174e6c','#18313f'],
    atelier: ['#fdf8f3','#f5e5dc','#763e43','#3d2b29'],
    mono: ['#ffffff','#f2f2f2','#181818','#161616'],
    night: ['#14151b','#242630','#f2c77c','#fbfbff'],
    clay: ['#fffbf5','#f2e7db','#913d24','#302722']
  };
  const fonts={
    pretendard:'"Pretendard Variable",Pretendard,system-ui,"Malgun Gothic",sans-serif',
    suit:'"SUIT Variable",SUIT,system-ui,"Malgun Gothic",sans-serif',
    noto:'"Noto Sans KR","Malgun Gothic",system-ui,sans-serif',
    book:'"Noto Serif KR","Batang",serif',
    editorial:'"Playfair Display",Georgia,"Noto Serif KR","Batang",serif',
    inter:'Inter,Pretendard,system-ui,"Malgun Gothic",sans-serif',
    system:'system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif',
    custom:'"StudioBrand",system-ui,"Malgun Gothic",sans-serif'
  };
  const roles=['page','wash','accent','ink'];
  const hex=value=>typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value);
  function contrast(a,b){
    const light=color=>color.slice(1).match(/../g).reduce((sum,v,i)=>{
      const s=parseInt(v,16)/255;
      return sum+[.2126,.7152,.0722][i]*(s<=.04045?s/12.92:((s+.055)/1.055)**2.4);
    },0);
    const l=light(a),r=light(b);
    return (Math.max(l,r)+.05)/(Math.min(l,r)+.05);
  }
  function fontRule(data,src=data.fontData){
    return data.fontData?'@font-face{font-family:StudioBrand;src:url("'+src+'") format("woff2");font-display:swap;}':'';
  }
  const stages = ['draft','review','delivered'];
  const templates=[
    ['classic','브랜드 기본형','메인 이미지와 소개를 나란히 놓고 상품과 브랜드 이야기로 이어집니다.','botanical','serif'],
    ['panorama','캠페인','화면을 채우는 사진 위에 메시지와 행동 버튼을 강조합니다.','atelier','serif'],
    ['spotlight','대표 상품','첫 상품의 가격과 혜택을 보여주고 상세 화면에 바로 연결합니다.','aquatic','sans','soft'],
    ['browse','카테고리 숍','상품명 검색과 유형 필터로 원하는 상품을 빠르게 찾습니다.','aquatic','sans','soft','compact'],
    ['journal','브랜드 저널','잡지처럼 사진과 이야기를 먼저 읽고 관련 상품을 둘러봅니다.','atelier','serif'],
    ['list','가격 리스트','규격과 판매가를 한 줄씩 대조하고 가격순으로 정렬합니다.','botanical','sans','square','compact'],
    ['mosaic','룩북','크기가 다른 상품 사진을 조합하고 사진에서 상세로 이동합니다.','atelier','sans','square','compact'],
    ['collection','컬렉션','가로로 넘기는 상품 진열대에서 컬렉션을 탐색합니다.','botanical','serif','soft'],
    ['guide','사용 가이드','상품별 사용법과 특징을 펼쳐 읽고 구매로 이어갑니다.','botanical','sans','soft'],
    ['compare','두 상품 비교','두 상품을 직접 골라 규격과 가격, 특징을 비교합니다.','aquatic','sans']
  ].map(([id,name,description,theme,typeface,rounded='square',density='regular'])=>
    ({id,name,description,defaults:{theme,typeface,rounded,density}}));
  const briefKeys=['audience','goal','personality','evidence','mobile','avoid','notes','captures'];
  const referenceKeys=['source','take','omit'];
  function normalizeBrief(value){
    const fields=(keys,source)=>Object.fromEntries(keys.map(key=>[key,clean(source?.[key],500)]));
    return {...fields(briefKeys,value),
      references:Array.from({length:3},(_,i)=>fields(referenceKeys,value?.references?.[i])),
      checks:Array.from({length:8},(_,i)=>value?.checks?.[i]===true)};
  }
  function tokens(input){
    const [page,wash,accent,ink]=roles.map((key,i)=>hex(input.colors?.[key])?input.colors[key]:styles[input.theme][i]);
    const onAccent=contrast(accent,'#ffffff')>=contrast(accent,'#000000')?'#ffffff':'#000000';
    return {page,wash,accent,ink,onAccent,
      heading:input.typeface==='sans'?'var(--body)':fonts[input.typeface]||'Georgia,"Batang",serif',
      body:fonts[input.bodyFont]||fonts.pretendard,
      bodySize:({small:'.9375rem',large:'1.125rem'})[input.bodyScale]||'1rem',
      titleScale:({small:'.875',large:'1.125'})[input.titleScale]||'1',
      radius:input.rounded==='soft'?'12px':'0px',space:input.density==='compact'?'12px':'20px',
      shadow:'0 12px 40px #12182126',focus:accent,muted:ink};
  }
  const detailFields = ['description','ingredients','concerns','texture','application','routine','faq'];
  const imagePattern = /^data:image\/(?:png|jpe?g|webp);base64,[a-z0-9+/]+=*$/i;
  const clean = (value,max=240) => typeof value==='string' ? value.trim().slice(0,max) : '';
  const photo = value => typeof value==='string' && value.length<=2800000 && imagePattern.test(value) ? value : '';
  const integer = (value,max) => Number.isSafeInteger(Number(value)) ? Math.max(0,Math.min(max,Number(value))) : 0;
  const id = value => typeof value==='string' && /^[a-z0-9][a-z0-9-]{0,59}$/i.test(value) ? value : '';
  function normalize(input={}) {
    const source=input && typeof input==='object'?input:{};
    const products=Array.isArray(source.products)?source.products.slice(0,20):[];
    const seen=new Set();
    const fontData=typeof source.fontData==='string'&&source.fontData.length<5600000&&/^data:font\/woff2;base64,d09GM[g-v][A-Za-z0-9+/]+=*$/.test(source.fontData)?source.fontData:'';
    const validFont=key=>typeof key==='string'&&Object.hasOwn(fonts,key)&&(key!=='custom'||fontData);
    return {
      id:id(source.id), brand:clean(source.brand,60), client:clean(source.client,80),
      project:clean(source.project,80), stage:stages.includes(source.stage)?source.stage:'draft',
      theme:Object.hasOwn(styles,source.theme)?source.theme:'botanical', estimate:integer(source.estimate,1000000000),
      brief:normalizeBrief(source.brief),
      template:templates.some(t=>t.id===source.template)?source.template:'classic',
      colors:Object.fromEntries(roles.filter(key=>hex(source.colors?.[key])).map(key=>[key,source.colors[key]])),
      fontData,bodyFont:validFont(source.bodyFont)?source.bodyFont:'pretendard',
      bodyScale:['small','large'].includes(source.bodyScale)?source.bodyScale:'normal',
      titleScale:['small','large'].includes(source.titleScale)?source.titleScale:'normal',
      typeface:source.typeface==='sans'||validFont(source.typeface)?source.typeface:'serif',rounded:source.rounded==='soft'?'soft':'square',
      cafeSequence:integer(source.cafeSequence,99999)||1,
      density:source.density==='compact'?'compact':'regular',cta:clean(source.cta,24),
      mobileOrder:source.mobileOrder==='copy'?'copy':'image',
      headline:clean(source.headline,160), introduction:clean(source.introduction,1200),
      story:clean(source.story,2200), shipping:clean(source.shipping,1800),
      promotion:clean(source.promotion,400), hero:photo(source.hero), storyImage:photo(source.storyImage),
      updated:clean(source.updated,40), products:products.map((entry,index)=>{
        const product=entry && typeof entry==='object'?entry:{};
        let productId=id(product.id)||'product-'+(index+1);
        while(seen.has(productId)) productId='p-'+index+'-'+seen.size+'-'+productId.slice(-20);
        seen.add(productId);
        const details=Object.fromEntries(detailFields.map(key=>[key,clean(product[key],1600)]));
        return {id:productId,name:clean(product.name,100),category:clean(product.category,60),
          volume:clean(product.volume,60),price:integer(product.price,100000000),image:photo(product.image),
          soldOut:product.soldOut===true,benefit:clean(product.benefit,100),...details};
      })
    };
  }

  function storefront(config) {
    const d=document;
    const element=d.getElementById('storefront');
    const modal=d.getElementById('shop-dialog');
    const status=d.getElementById('shop-status');
    const storageKey='studio-cart-'+(config.id||'preview');
    const promoKey=storageKey+'-promo';
    let previewRoute='';
    const inPreview=location.protocol==='about:';
    let cart={};
    let order=[];
    let quantity=1;
    let selected=null;
    let opener=null;
    let promoHidden=false;
    try {
      const saved=JSON.parse(localStorage.getItem(storageKey)||'{}');
      for(const product of config.products) {
        if(!product.soldOut && Number.isInteger(saved[product.id]) && saved[product.id]>0 && saved[product.id]<=99) cart[product.id]=saved[product.id];
      }
      promoHidden=localStorage.getItem(promoKey)===new Date().toDateString();
    } catch {}
    const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const won=value=>value.toLocaleString('ko-KR')+'원';
    const count=()=>Object.values(cart).reduce((sum,value)=>sum+value,0);
    const sections=[['description','제품 소개'],['ingredients','주요 성분과 특징'],['concerns','피부 고민별 추천'],['texture','제형과 발림성'],['application','사용 방법'],['routine','스킨케어 루틴'],['faq','자주 묻는 질문']];
    const icons={
      menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
      search:'<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/>',
      bag:'<rect x="5" y="8" width="14" height="12" rx="1.5"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>',
      account:'<circle cx="12" cy="8" r="3.2"/><path d="M5 20a7 7 0 0 1 14 0"/>',
      chat:'<path d="M12 4a8 8 0 0 0-8 7.5 7 7 0 0 0 3 5.5L6 20l4-1.3a8 8 0 1 0 2-14.7Z"/><path d="M8 12h8"/>'
    };
    const icon=name=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">'+icons[name]+'</svg>';
    const tool=(action,label,picture)=>'<button class="icon" data-action="'+action+'" aria-label="'+label+'">'+icon(picture)+(action==='cart'?'<span>'+count()+'</span>':'')+'</button>';
    const image=(source,label)=>source?'<img src="'+source+'" alt="'+esc(label)+'">':'<div class="image-empty" role="img" aria-label="이미지 미등록">이미지 미등록</div>';
    const find=id=>config.products.find(product=>product.id===id);
    const button=(action,label)=>'<button class="action" data-action="'+action+'">'+label+'</button>';
    const card=product=>'<article class="card"><a href="#p/'+product.id+'">'+image(product.image,product.name)+'<small>'+esc(product.category)+'</small><h3>'+esc(product.name)+'</h3><strong>'+won(product.price)+(product.soldOut?' · 품절':'')+'</strong></a></article>';
    const layout=config.template;
    const items=config.products;
    let query='',category='',sort='default';
    const pair=[0,1];
    const categories=[...new Set(items.map(p=>p.category).filter(Boolean))];
    const price=p=>won(p.price)+(p.soldOut?' · 품절':'');
    const row=(p,index)=>'<article class="card"><a href="#p/'+p.id+'">'+image(p.image,p.name)+
      '<div><small>'+esc([p.category,p.volume].filter(Boolean).join(' · '))+'</small><h3>'+esc(p.name)+'</h3></div>'+
      '<strong>'+price(p)+'</strong></a>'+
      (layout==='guide'?'<details'+(index===0?' open':'')+'><summary>상품 가이드</summary>'+
        [p.benefit,p.description,p.application,p.routine,p.faq].filter(Boolean).map(text=>'<p>'+esc(text)+'</p>').join('')+
        '<a href="#p/'+p.id+'">상세 정보 보기 →</a></details>':'')+'</article>';
    function visibleItems(){
      const result=items.filter(p=>(!category||category===p.category)&&
        (p.name+' '+p.category).toLowerCase().includes(query.trim().toLowerCase()));
      if(sort!=='default')result.sort((a,b)=>(a.price-b.price)*(sort==='low'?1:-1));
      return result;
    }
    function comparison(){
      return pair.map((i,n)=>{
        const p=items[i];
        return '<article class="card"><label>상품 '+(n+1)+'<select data-pair="'+n+'">'+
          items.map((item,j)=>'<option value="'+j+'"'+(i===j?' selected':'')+'>'+esc(item.name)+'</option>').join('')+
          '</select></label><a href="#p/'+p.id+'">'+image(p.image,p.name)+'<h3>'+esc(p.name)+'</h3><strong>'+price(p)+'</strong></a>'+
          '<dl>'+[['규격',p.volume],['상품 유형',p.category],['혜택',p.benefit],['특징',p.ingredients||p.description]].map(([key,val])=>
            '<dt>'+key+'</dt><dd>'+esc(val||'미등록')+'</dd>').join('')+'</dl></article>';
      }).join('');
    }
    function listing(){
      if(!items.length)return '<p>등록된 상품이 없습니다.</p>';
      if(layout==='compare'&&items.length>1)return comparison();
      return visibleItems().map(['list','guide'].includes(layout)?row:card).join('')||
        '<div class="no-match"><p>조건에 맞는 상품이 없습니다.</p><button class="action" data-clear>조건 초기화</button></div>';
    }
    function tools(){
      if(layout==='browse')return '<input id="filter-products" type="search" aria-label="상품명 또는 유형 검색" placeholder="상품명 또는 유형 검색" value="'+esc(query)+'">'+
        '<div class="filters">'+['',...categories].map((name,i)=>'<button data-filter="'+i+'" aria-pressed="'+(name===category)+'">'+esc(name||'전체')+'</button>').join('')+'</div>';
      if(layout==='list')return '<select id="sort-products" aria-label="상품 정렬">'+
        [['default','기본 순서'],['low','낮은 가격순'],['high','높은 가격순']].map(([value,text])=>
          '<option value="'+value+'"'+(value===sort?' selected':'')+'>'+text+'</option>').join('')+'</select>';
      if(layout==='collection'&&items.length>1)return '<div class="slide-buttons"><button data-slide="-1" aria-label="이전 상품">←</button><button data-slide="1" aria-label="다음 상품">→</button></div>';
      return '';
    }
    function home() {
      const lead=layout==='spotlight'&&items[0];
      const headline='<h1>'+esc(config.headline||config.brand)+'</h1>';
      const description='<p>'+esc(config.introduction)+'</p>';
      const action='<a class="action" href="#products">'+esc(config.cta||'상품 보기')+'</a>';
      const photo=image(config.hero,config.brand+' 캠페인');
      const focus=lead?'<h2>'+esc(lead.name)+'</h2><p>'+esc(lead.volume)+'</p><strong class="large-price">'+price(lead)+'</strong>'+
        (lead.benefit?'<p>'+esc(lead.benefit)+'</p>':'')+'<a class="action" href="#p/'+lead.id+'">상품 상세 보기</a>':'';
      const hero='<section class="shop-hero '+config.mobileOrder+'"><div>'+headline+
        (lead?focus:description)+action+'</div>'+(lead?image(lead.image||config.hero,lead.name):photo)+'</section>';
      const story=config.story?'<section class="story" id="story">'+(config.storyImage?image(config.storyImage,config.brand+' 브랜드 이야기'):'')+
        '<div><h2>브랜드 이야기</h2><p>'+esc(config.story)+'</p></div></section>':'';
      const comparisonMode=layout==='compare'&&items.length>1;
      const title=comparisonMode?'상품 비교':layout==='guide'?'상품별 사용 가이드':'전체 상품';
      const catalog='<section class="catalog" id="products"><div class="catalog-head"><h2>'+title+'</h2>'+tools()+'</div>'+
        '<div class="cards" id="product-grid" aria-live="polite">'+listing()+'</div>'+
        (comparisonMode?'<h2 class="all-title">전체 상품</h2><div class="cards">'+items.map(card).join('')+'</div>':'')+'</section>';
      const extra=lead?'<section class="feature-about">'+(config.hero?photo:'')+description+'</section>':'';
      if(layout==='journal')return hero+story+catalog;
      if(layout==='collection')return '<div class="shelf">'+hero+catalog+'</div>'+story;
      return hero+extra+catalog+story;
    }
    function updateGrid(){
      d.getElementById('product-grid').innerHTML=listing();
    }
    function detail(product) {
      const sold='<button class="action" disabled>품절</button>';
      return '<a class="breadcrumb" href="#products">전체 상품</a><section class="pdp">'+image(product.image,product.name)+
        '<div><small>'+esc(product.category)+'</small><h1>'+esc(product.name)+'</h1><p>'+esc(product.volume)+'</p><strong class="large-price">'+won(product.price)+'</strong>'+
        (product.benefit?'<p class="benefit">'+esc(product.benefit)+'</p>':'')+
        (product.soldOut?sold:'<label for="shop-option">구성 선택</label><select id="shop-option"><option value="1">단품</option><option value="2">2개 구성</option></select>'+
        '<p>총 상품 금액 <strong id="shop-total">'+won(product.price)+'</strong></p><div class="purchase">'+button('add','장바구니 담기')+button('buy','구매하기')+'</div>')+'</div></section>'+
        '<div class="detail-body">'+sections.filter(([key])=>product[key]).map(([key,label])=>
          '<section><h2>'+label+'</h2><p>'+esc(product[key])+'</p></section>').join('')+
        '<section><h2>상품 정보 및 배송·교환</h2><p>'+esc(product.name)+(product.volume?' · '+esc(product.volume):'')+'</p><p>'+esc(config.shipping||'배송·교환 정보는 운영 준비 중입니다.')+'</p></section>'+
        '<section><h2>리뷰</h2><p>등록된 고객 리뷰가 없습니다.</p></section>'+
        '<section><h2>함께 보는 상품</h2><div class="cards">'+config.products.filter(item=>item.id!==product.id).map(card).join('')+'</div></section></div>'+
        '<div class="fixed-buy"><strong id="fixed-total">'+won(product.price)+'</strong>'+(product.soldOut?sold:button('add','장바구니')+button('buy','구매하기'))+'</div>';
    }
    function render() {
      const target=(inPreview?previewRoute:location.hash).slice(1);
      selected=target.startsWith('p/')?find(target.slice(2)):null;
      quantity=1;
      if(modal.open) modal.close();
      element.innerHTML='<a class="skip" href="#main">본문으로 이동</a>'+
        (config.promotion?'<button class="shop-ribbon" data-action="promo">'+esc(config.promotion)+'</button>':'')+
        '<header class="shop-head"><div>'+tool('menu','전체 메뉴','menu')+'</div><a href="#" class="wordmark">'+esc(config.brand)+'</a><div>'+
        tool('search','검색','search')+tool('account','마이페이지','account')+tool('cart','장바구니','bag')+'</div></header>'+
        '<main id="main" class="'+(selected?'detail':'layout-'+layout)+'" tabindex="-1">'+(selected?detail(selected):home())+'</main>'+
        '<footer><strong>'+esc(config.brand)+'</strong><p>스토어 미리보기 · 주문과 상담은 시연용입니다.</p></footer>'+
        '<button class="chat" data-action="chat" aria-label="상담 안내">'+icon('chat')+'</button>';
      document.title=(selected?selected.name+' · ':'')+config.brand;
      if(['products','story'].includes(target)) d.getElementById(target)?.scrollIntoView();
      else window.scrollTo(0,0);
    }
    function open(title,body,source) {
      if(!modal.open) opener=source;
      modal.querySelector('h2').textContent=title;
      modal.querySelector('.dialog-body').innerHTML=body;
      if(!modal.open) modal.showModal();
      (modal.querySelector('input[type=search]')||modal.querySelector('.close')).focus();
    }
    const lineItems=ids=>ids.map(([id,qty])=>{
      const product=find(id);
      return '<li><a href="#p/'+id+'">'+esc(product.name)+'</a><span>'+qty+'개</span><strong>'+won(product.price*qty)+'</strong></li>';
    }).join('');
    function cartView(source) {
      const entries=Object.entries(cart);
      open('장바구니',entries.length?'<ul class="lines">'+lineItems(entries)+'</ul>'+
        '<ul class="cart-edit">'+entries.map(([id])=>'<li><button data-action="remove" data-id="'+id+'">'+esc(find(id).name)+' 삭제</button></li>').join('')+'</ul>'+button('checkout','주문서 보기'):'<p>장바구니가 비어 있습니다.</p>',source);
    }
    function begin(lines,source) {
      order=lines;
      const total=lines.reduce((sum,[id,qty])=>sum+find(id).price*qty,0);
      open('모의 주문서','<ul class="lines">'+lineItems(lines)+'</ul><p>상품 금액 '+won(total)+'</p><p>실제 결제나 배송 요청은 발생하지 않습니다.</p>'+button('finish','모의 주문 완료'),source);
    }
    function saveCart() {
      try {localStorage.setItem(storageKey,JSON.stringify(cart));} catch {}
      element.querySelector('[data-action="cart"] span').textContent=count();
    }
    const search=value=>{
      const query=value.trim().toLowerCase().replace(/\s/g,'');
      const found=config.products.filter(x=>(x.name+' '+x.category).toLowerCase().replace(/\s/g,'').includes(query));
      modal.querySelector('.search-results').innerHTML=found.length?'<ul class="lines">'+lineItems(found.map(x=>[x.id,1]))+'</ul>':'<p>검색 결과가 없습니다.</p>';
    };
    const promo=source=>open('이벤트 안내','<p>'+esc(config.promotion)+'</p>'+button('hide-promo','오늘 하루 보지 않기'),source);
    d.addEventListener('click',event=>{
      const control=event.target.closest('[data-filter],[data-slide],[data-clear]');
      if(control){
        if(control.hasAttribute('data-slide')){
          const grid=d.getElementById('product-grid');
          const step=grid.children[1].offsetLeft-grid.children[0].offsetLeft;
          const next=grid.scrollLeft+Number(control.dataset.slide)*step;
          grid.scrollLeft=next<0?grid.scrollWidth:next>grid.scrollWidth-grid.clientWidth+1&&grid.scrollLeft>=grid.scrollWidth-grid.clientWidth-1?0:next;
          return;
        }
        category=categories[Number(control.dataset.filter)-1]||'';
        if(control.hasAttribute('data-clear')){
          const input=d.getElementById('filter-products');
          query=input.value='';input.focus();
        }
        d.querySelectorAll('[data-filter]').forEach((b,i)=>b.setAttribute('aria-pressed',String(category===(categories[i-1]||''))));
        updateGrid();return;
      }
      const link=event.target.closest('a');
      const href=link?.getAttribute('href');
      if(href?.startsWith('#')){
        event.preventDefault();
        if(modal.open) modal.close();
        if(href==='#main') d.getElementById('main').focus();
        else if(inPreview){previewRoute=href;render();}
        else if(location.hash===href) render();
        else location.hash=href;
      }
      const trigger=event.target.closest('[data-action]');
      if(!trigger) return;
      const action=trigger.dataset.action;
      if(action==='skip') d.getElementById('main').focus();
      if(action==='close') modal.close();
      if(action==='menu') open('전체 메뉴','<nav class="shop-menu"><a href="#products">전체 상품</a>'+(config.story?'<a href="#story">브랜드 이야기</a>':'')+button('chat','고객센터')+'</nav>',trigger);
      if(action==='search') {open('상품 검색','<label for="shop-search">상품명 또는 유형</label><input id="shop-search" type="search" autocomplete="off"><div class="search-results" aria-live="polite"></div>',trigger);search('');}
      if(action==='account') open('마이페이지','<p>회원 로그인과 주문 조회는 운영 연동 이후 제공됩니다.</p>',trigger);
      if(action==='chat') open('고객 상담','<p>'+esc(config.shipping||'상담 채널과 운영시간을 준비 중입니다.')+'</p>',trigger);
      if(action==='promo') promo(trigger);
      if(action==='hide-promo') {try{localStorage.setItem(promoKey,new Date().toDateString());}catch{} modal.close();}
      if(action==='cart') cartView(trigger);
      if(action==='remove') {delete cart[trigger.dataset.id];saveCart();cartView(trigger);}
      if(action==='add'&&selected&&!selected.soldOut) {
        cart[selected.id]=Math.min(99,(cart[selected.id]||0)+quantity);
        saveCart();
        status.textContent=selected.name+' 장바구니에 담음';
        cartView(trigger);
      }
      if(action==='buy'&&selected&&!selected.soldOut) begin([[selected.id,quantity]],trigger);
      if(action==='checkout'&&count()) begin(Object.entries(cart),trigger);
      if(action==='finish'&&order.length) {
        order=[];
        open('모의 주문 완료','<p>주문서 표시와 완료 화면을 확인했습니다.</p>'+button('close','쇼핑 계속하기'),trigger);
      }
    });
    d.addEventListener('input',event=>{
      if(event.target.id==='shop-search')search(event.target.value);
      if(event.target.id==='filter-products'){query=event.target.value;updateGrid();}
    });
    d.addEventListener('change',event=>{
      if(event.target.id==='sort-products'){sort=event.target.value;updateGrid();return;}
      if(event.target.hasAttribute('data-pair')){
        const side=Number(event.target.dataset.pair),next=Number(event.target.value);
        if(pair[1-side]===next)pair[1-side]=pair[side];
        pair[side]=next;
        updateGrid();d.querySelectorAll('[data-pair]')[side].focus({preventScroll:true});return;
      }
      if(event.target.id!=='shop-option'||!selected) return;
      quantity=Number(event.target.value);
      for(const id of ['shop-total','fixed-total']) d.getElementById(id).textContent=won(selected.price*quantity);
    });
    modal.addEventListener('keydown',event=>{
      if(event.key==='Escape'&&event.target.type==='search'){event.preventDefault();modal.close();}
    });
    modal.addEventListener('close',()=>{if(opener?.isConnected) opener.focus({preventScroll:true});opener=null;});
    window.addEventListener('hashchange',render);
    render();
    if(config.promotion&&!inPreview&&!promoHidden&&!location.hash) promo(element.querySelector('.shop-ribbon'));
  }

  const css='*,*::before,*::after{box-sizing:border-box}html{background:var(--page);color:var(--ink);font:16px/1.65 system-ui,"Malgun Gothic",sans-serif;scroll-padding-top:20px}body{margin:0}button,input,select{font:inherit;color:inherit}button,a,input,select{outline-offset:4px}button{cursor:pointer}a{color:inherit;text-decoration:none}h1,h2,h3,p{margin:0}h1,h2{word-break:keep-all;overflow-wrap:anywhere}h2{font-size:clamp(1.5rem,3vw,2.3rem)}main{max-width:1340px;padding:0 4% 80px;margin:auto}p{white-space:pre-line;overflow-wrap:anywhere}img,.image-empty{display:block;width:100%;height:100%;object-fit:cover}.image-empty{background:var(--wash);display:grid;place-items:center;color:var(--ink);letter-spacing:.03em}.shop-ribbon{display:block;width:100%;background:var(--wash);border:0;padding:9px 15px}.shop-head{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:12px max(4%,16px);background:var(--page);min-height:68px;border-bottom:1px solid #9993}.shop-head>div:last-child{display:flex;justify-content:end}.wordmark{font:600 clamp(1.25rem,3vw,2rem)/1.2 Georgia,serif;letter-spacing:.07em;overflow-wrap:anywhere;text-align:center}.icon,.chat{background:transparent;border:0;display:inline-flex;align-items:center;justify-content:center;min-width:42px;min-height:42px}.icon span{font-size:.7rem}.shop-hero{display:grid;grid-template-columns:.87fr 1.13fr;min-height:min(68vh,580px);margin-top:22px;background:var(--wash)}.shop-hero>div:first-child,.story>div{padding:clamp(26px,5vw,74px);align-self:center}.shop-hero h1{font-family:Georgia,"Batang",serif;font-weight:500;font-size:clamp(2rem,5vw,4.25rem);line-height:1.16;margin-bottom:16px;white-space:pre-line}.shop-hero p{margin-bottom:24px}.shop-hero img,.shop-hero .image-empty{min-height:290px;max-height:650px}.action{display:inline-flex;align-items:center;justify-content:center;padding:10px 16px;min-height:44px;background:var(--accent);border:1px solid var(--accent);color:white}.catalog,.story,.detail-body{margin-top:clamp(36px,7vw,88px)}.cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:18px}.card a{display:block}.card img,.card .image-empty{aspect-ratio:1;height:auto;margin-bottom:8px}.card small,.pdp small{color:var(--accent)}.card h3{font-size:1rem;overflow-wrap:anywhere}.story{background:var(--wash);display:flex;align-items:center}.story img{width:50%;aspect-ratio:1.4}.story p{margin-top:12px}.breadcrumb{display:inline-block;margin:16px 0}.pdp{display:grid;grid-template-columns:1fr .9fr;gap:clamp(24px,5vw,80px)}.pdp img,.pdp .image-empty{aspect-ratio:1;height:auto}.pdp h1{font-size:clamp(1.6rem,4vw,3.4rem);line-height:1.2;margin:10px 0}.pdp label,.pdp select{display:block;margin:10px 0}.pdp select{padding:8px;border:1px solid #8887;background:var(--page);width:100%}.large-price{display:block;font-size:1.45rem;margin:10px 0}.purchase{display:flex;gap:8px;flex-wrap:wrap;margin-top:15px}.detail-body>section{border-top:1px solid #9994;padding:clamp(22px,4vw,46px) 0}.detail-body p{max-width:68ch;margin-top:12px}.fixed-buy{display:none}footer{padding:28px 4%;background:var(--wash)}.chat{position:fixed;bottom:18px;right:18px;background:#fee500;border:1px solid #baaa00;border-radius:50%;z-index:2;color:#242014}dialog{border:1px solid #9a9a9a55;background:var(--page);color:var(--ink);padding:20px;width:min(95vw,500px);max-height:85vh;overflow:auto}dialog::backdrop{background:#17252266}dialog header{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px}dialog .close{border:0;background:none;padding:8px;font-size:1.6rem}dialog input{display:block;width:100%;margin:8px 0 14px;padding:8px}.dialog-body>p,.dialog-body>.action{margin-top:12px}.lines,.cart-edit{list-style:none;margin:0;padding:0}.lines li{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:10px;border-bottom:1px solid #9994;padding:8px 0}.cart-edit{margin:6px 0 12px}.cart-edit button{border:0;background:none;text-decoration:underline}.shop-menu{display:grid;gap:12px}.sr,.skip:not(:focus){position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden}.skip:focus{position:absolute;top:4px;left:4px;z-index:4;background:var(--page);padding:8px}@media(max-width:680px){.shop-head{grid-template-columns:auto minmax(0,1fr) auto;padding-inline:8px}.icon{min-width:35px}.shop-hero,.pdp{grid-template-columns:1fr}.shop-hero img,.shop-hero .image-empty{min-height:0;max-height:360px;aspect-ratio:1.35}.shop-hero img,.shop-hero>.image-empty{grid-row:1}.cards{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.story{display:block}.story img{width:100%}.fixed-buy{display:flex;align-items:center;justify-content:space-between;gap:6px;position:fixed;bottom:0;inset-inline:0;padding:8px;background:var(--page);border-top:1px solid #9996;z-index:3}.fixed-buy button{padding-inline:8px}body:has(.fixed-buy) .chat{bottom:66px}body:has(.fixed-buy) footer{padding-bottom:78px}}';
  const designCss=`
    html{font:100%/1.65 var(--body);scroll-padding-bottom:96px}
    body{overflow-wrap:anywhere;word-break:keep-all;font-variant-numeric:tabular-nums}
    :focus-visible{outline:3px solid var(--focus);outline-offset:3px}
    h1,h2{line-height:1.25;text-wrap:balance}
    .shop-hero h1{font-family:var(--heading);font-size:clamp(2rem,4.5vw,4rem);line-height:1.23}
    .shop-hero>div:first-child,.story>div{padding:clamp(var(--space),4vw,calc(var(--space)*3))}
    .shop-hero img,.shop-hero>.image-empty{min-width:0}
    .shop-hero,.story,.card img,.image-empty,.pdp img,dialog,.action,select,input{border-radius:var(--radius)}
    .shop-hero,.story{overflow:hidden}
    .shop-hero>*,.pdp>*,.story>*,.shop-head>*{min-width:0}
    .cards{gap:var(--space)}
    .card a{display:flex;flex-direction:column;height:100%}
    .card h3{font-size:1.125rem;line-height:1.4;margin-block:4px}
    .card strong{margin-top:auto}
    .icon,.chat,.close,.shop-menu a,.cart-edit button,.shop-ribbon,.pdp select{min-height:44px;min-width:44px}
    .shop-menu a{display:flex;align-items:center}
    dialog{box-shadow:var(--shadow)}
    .action:hover{filter:brightness(1.16)}
    .action:active{filter:brightness(.85)}
    .action:disabled{background:var(--wash);color:var(--ink);cursor:default;filter:none}
    [data-action=add]{color:var(--accent);background:var(--page)}
    .pdp select,dialog input{border:1px solid var(--ink);background:var(--page)}
    .benefit{color:var(--accent);font-weight:600;margin-block:8px}
    .lines strong{white-space:nowrap}
    .chat{background:var(--page);color:var(--ink);border-color:var(--ink)}
    @media(min-width:681px) and (max-width:1000px){
      .shop-hero{min-height:0}
      .shop-hero img,.shop-hero>.image-empty{min-height:360px;object-position:65% center}
    }
    @media(max-width:680px){
      .shop-hero.copy img,.shop-hero.copy>.image-empty{grid-row:2}
      .shop-hero{min-height:0;margin-top:var(--space)}
      .shop-hero img,.shop-hero>.image-empty{height:auto;aspect-ratio:1.45}
      .shop-hero h1{margin-bottom:12px}
      .pdp{gap:12px}
      .pdp img,.pdp>.image-empty{width:auto;height:min(82vw,36svh);max-width:100%;justify-self:center}
      .pdp h1,.large-price{margin-block:4px}
      .purchase{display:none}
      .pdp .action:disabled{display:none}
      .fixed-buy{padding-bottom:calc(8px + env(safe-area-inset-bottom));flex-wrap:wrap;font-size:.9375rem}
      body:has(.fixed-buy) footer{padding-bottom:calc(136px + env(safe-area-inset-bottom))}
      body:has(.fixed-buy) .chat{position:static;float:right;margin:-124px 12px 0 0}
      .lines li{grid-template-columns:1fr auto}.lines a{grid-column:1/-1}
    }
    .catalog-head{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px}
    .catalog-head>*{min-width:0;max-width:100%}
    .catalog-head :is(input,button,select),[data-pair]{border-radius:var(--radius);border:1px solid var(--ink);background:var(--page);padding:8px 12px;min-height:44px}
    .catalog-head button{min-width:44px}
    .layout-panorama{max-width:none;padding-inline:0}
    .layout-panorama :is(.catalog,.story){margin-inline:auto;width:min(92%,1260px)}
    .layout-panorama .shop-hero{position:relative;margin-top:0;min-height:clamp(450px,70svh,780px);display:flex;align-items:end;background:var(--ink);border-radius:0}
    .layout-panorama .shop-hero>div:first-child{position:relative;z-index:1;color:white;background:#101710c9;align-self:end;width:min(600px,94%);margin:4%;padding:clamp(20px,3vw,44px);border-radius:var(--radius)}
    .layout-panorama .shop-hero>:last-child{position:absolute;inset:0;width:100%;height:100%;max-height:none;min-height:0;object-position:65% center}
    .layout-panorama .action{background:var(--page);color:var(--ink);border:0}
    .layout-spotlight .shop-hero{direction:rtl;min-height:0;background:transparent;align-items:center}
    .layout-spotlight .shop-hero>*{direction:ltr}
    .layout-spotlight .shop-hero>:last-child{height:min(58vh,510px);min-height:0;border-radius:var(--radius);object-fit:contain;background:var(--wash)}
    .layout-spotlight .shop-hero h1{font-size:1.125rem;font-weight:600;color:var(--accent)}
    .layout-spotlight .shop-hero h2{font:600 clamp(1.7rem,4vw,3.75rem)/1.2 var(--heading);margin-bottom:12px}
    .layout-spotlight .shop-hero p{margin:4px 0 12px}
    .layout-spotlight .action+.action{background:transparent;color:var(--accent);border:0;text-decoration:underline}
    .feature-about{margin-top:32px;text-align:center}
    .feature-about img{height:clamp(180px,30vw,400px);margin-bottom:16px;border-radius:var(--radius)}
    :is(.layout-browse,.layout-list,.layout-compare,.layout-mosaic,.layout-guide) .shop-hero{min-height:0;align-items:center;grid-template-columns:minmax(0,2fr) minmax(0,1fr);margin-top:16px}
    :is(.layout-browse,.layout-list,.layout-compare,.layout-mosaic,.layout-guide) .shop-hero>div:first-child{padding:clamp(16px,2vw,32px)}
    :is(.layout-browse,.layout-list,.layout-compare,.layout-mosaic,.layout-guide) .shop-hero>:last-child{position:relative;min-height:0;height:100%;max-height:280px;object-position:68% 50%}
    :is(.layout-browse,.layout-list,.layout-compare,.layout-mosaic,.layout-guide) .shop-hero h1{font-size:clamp(1.7rem,3.5vw,3rem);margin-bottom:8px}
    :is(.layout-browse,.layout-list,.layout-compare,.layout-mosaic,.layout-guide) .shop-hero p{margin-bottom:12px}
    :is(.layout-browse,.layout-list,.layout-compare,.layout-mosaic,.layout-guide) .catalog{margin-top:24px}
    .layout-browse .shop-hero{background:var(--accent);color:var(--onAccent)}
    .layout-browse .action{color:var(--accent);background:var(--onAccent)}
    .layout-browse .catalog-head input{width:min(100%,400px)}
    .filters{width:100%;display:flex;gap:8px;flex-wrap:wrap}
    .filters button{border-radius:24px;max-width:100%}
    .filters button[aria-pressed=true]{background:var(--accent);color:var(--onAccent)}
    .no-match{grid-column:1/-1;padding:24px;text-align:center}
    .no-match p{margin-bottom:12px}
    .layout-journal .shop-hero{background:transparent;min-height:0;grid-template-columns:1fr;gap:20px}
    .layout-journal .shop-hero>div:first-child{display:grid;grid-template-columns:1.3fr 1fr;gap:12px 5%;align-items:center;padding:16px 0}
    .layout-journal .shop-hero h1{grid-row:span 2;margin:0;font-size:clamp(2rem,5vw,5rem)}
    .layout-journal .shop-hero p{margin:0}
    .layout-journal .shop-hero .action,.layout-mosaic .action,.layout-list .action{justify-self:start;padding:0;color:var(--accent);background:var(--page);border:0;text-decoration:underline;text-underline-offset:6px}
    .layout-journal .shop-hero>:last-child{height:clamp(280px,37vw,560px);min-height:0;object-position:center 60%}
    .layout-journal .story{background:transparent;flex-direction:row-reverse;border-bottom:1px solid var(--ink);padding-bottom:36px;margin-top:36px}
    .layout-journal .story img{border-radius:var(--radius);width:40%}
    .layout-list .shop-hero,.layout-mosaic .shop-hero{background:transparent;border-bottom:1px solid var(--ink);padding-bottom:12px}
    .layout-list .shop-hero>div:first-child,.layout-mosaic .shop-hero>div:first-child{padding:0 12px 0 0}
    .layout-list .shop-hero>:last-child{max-height:156px;border-radius:var(--radius)}
    :is(.layout-list,.layout-guide) .cards{grid-template-columns:minmax(0,1fr);gap:0}
    :is(.layout-list,.layout-guide) .card{border-top:1px solid var(--ink);padding-block:var(--space)}
    :is(.layout-list,.layout-guide) .card a{display:grid;height:auto;grid-template-columns:clamp(64px,9vw,104px) 1fr auto;align-items:center;gap:var(--space)}
    :is(.layout-list,.layout-guide) .card :is(img,.image-empty,.image-empty,strong){margin:0}
    :is(.layout-list,.layout-guide) .image-empty{font-size:.8125rem;text-align:center}
    .layout-mosaic .shop-hero{display:flex;flex-direction:row-reverse;gap:24px;justify-content:start;border:0}
    .layout-mosaic .shop-hero>:last-child{width:32%;height:180px;border-radius:var(--radius)}
    .layout-mosaic .cards{grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-flow:dense}
    .layout-mosaic .card:nth-child(3n+1){grid-row:span 2}
    .layout-mosaic .card a{position:relative;min-height:clamp(170px,26vw,370px);justify-content:end;align-items:start;padding:var(--space);isolation:isolate}
    .layout-mosaic .card:nth-child(3n+1) a{min-height:clamp(320px,50vw,760px)}
    .layout-mosaic .card :is(img,.image-empty){position:absolute;inset:0;height:100%;margin:0;z-index:-1}
    .layout-mosaic .card :is(small,h3,strong){background:var(--page);padding-inline:8px;margin:0;max-width:100%}
    .layout-mosaic .card:only-child{grid-column:1/-1}
    .shelf{display:grid;grid-template-columns:minmax(0,32fr) minmax(0,68fr);gap:4%;align-items:center;margin-top:32px}
    .shelf .shop-hero{display:flex;flex-direction:column-reverse;margin:0;min-height:0}
    .shelf .shop-hero>div:first-child{padding:var(--space);width:100%}
    .shelf .shop-hero>:last-child{height:clamp(150px,20vw,290px);min-height:0}
    .shelf .shop-hero h1{font-size:clamp(1.75rem,3vw,3rem)}
    .shelf .catalog{min-width:0;margin-top:0}
    .shelf .cards{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;padding:6px 6px 20px;scroll-padding:6px}
    .shelf .card{flex:0 0 44%;scroll-snap-align:start}
    .shelf .card img{aspect-ratio:4/5}
    .slide-buttons{display:flex;gap:8px}
    .layout-guide{max-width:1120px}
    .layout-guide .shop-hero{grid-template-columns:1fr 1fr}
    .layout-guide .cards{counter-reset:step}
    .layout-guide .card{position:relative;padding-left:clamp(44px,7vw,100px);counter-increment:step}
    .layout-guide .card:before{content:counter(step,decimal-leading-zero);position:absolute;left:0;font:500 clamp(1.5rem,4vw,3rem) Georgia,serif;color:var(--accent)}
    .layout-guide details{margin-top:12px;background:var(--wash);padding:0 16px;border-radius:var(--radius)}
    .layout-guide summary{cursor:pointer;padding-block:10px;min-height:44px;font-weight:600}
    .layout-guide details a{display:inline-flex;padding-block:12px;text-decoration:underline}
    .layout-guide details p+p{margin-top:8px}
    .layout-compare{max-width:1060px}
    .layout-compare .shop-hero{grid-template-columns:1fr 2fr;background:transparent;border-bottom:1px solid var(--ink);padding-bottom:12px}
    .layout-compare .shop-hero>:last-child{grid-row:1;grid-column:1;border-radius:var(--radius)}
    .layout-compare #product-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
    .layout-compare #product-grid a{height:auto}
    .layout-compare #product-grid img{object-fit:contain;max-height:300px;background:var(--wash)}
    .layout-compare label{display:block;font-size:.875rem;font-weight:600}
    [data-pair]{width:100%;margin:6px 0 12px;font-size:1rem}
    .layout-compare dt{border-top:1px solid var(--ink);padding-top:8px;font-weight:600}
    .layout-compare dd{margin:4px 0 12px}
    .all-title{margin-top:40px}
    @media(min-width:681px){
      .layout-mosaic .card:not(:nth-child(3n+1)) img{object-fit:contain;background:var(--wash)}
    }
    @media(max-width:680px){
      .layout-panorama .shop-hero{min-height:64svh}
      .layout-panorama .shop-hero.copy>div:first-child{align-self:start}
      .layout-spotlight .shop-hero>:last-child{height:30svh}
      :is(.layout-browse,.layout-list,.layout-compare,.layout-guide,.layout-journal) .shop-hero{grid-template-columns:1fr}
      :is(.layout-browse,.layout-list,.layout-compare,.layout-guide,.layout-journal) .shop-hero>:last-child{height:128px;grid-column:auto;grid-row:1}
      :is(.layout-browse,.layout-list,.layout-compare,.layout-guide,.layout-journal) .shop-hero.copy>:last-child{grid-row:2}
      .layout-journal .shop-hero>div:first-child{display:block;padding:0}
      .layout-journal .shop-hero>:last-child{height:220px}
      .layout-journal .shop-hero p{margin-top:12px}
      .layout-journal .story img{width:100%}
      .layout-mosaic .shop-hero,.shelf .shop-hero{flex-direction:column-reverse;gap:12px}
      .layout-mosaic .shop-hero.copy,.shelf .shop-hero.copy{flex-direction:column}
      .layout-mosaic .shop-hero>:last-child,.shelf .shop-hero>:last-child{width:100%;height:140px;min-height:0}
      .layout-mosaic .cards{grid-auto-flow:row}
      .layout-mosaic .card:nth-child(3n+1){grid-column:span 2;grid-row:auto}
      .layout-mosaic .card a{padding:8px}
      .layout-mosaic .card:nth-child(3n+1) a{min-height:270px}
      .layout-mosaic .card h3{font-size:1rem}
      .layout-list .shop-hero,.layout-compare .shop-hero{gap:12px}
      .layout-compare .shop-hero>div:first-child{padding:0}
      :is(.layout-list,.layout-guide) .card a{grid-template-columns:72px minmax(0,1fr);gap:4px 12px}
      :is(.layout-list,.layout-guide) .card :is(img,.image-empty){grid-row:span 2}
      .shelf{display:block;margin:16px 0 0}
      .shelf .catalog{margin-top:24px}
      .shelf .card{flex-basis:72%}
    }
    body{font-size:var(--bodySize)}
    .action{color:var(--onAccent)}
    :is(.shop-hero,hgroup,.pdp) h1,.wordmark,h2{font-family:var(--heading)}
    .shop-hero h1,.pdp h1,.catalog h2,.story h2,.detail-body h2,.layout-spotlight .shop-hero h2{zoom:var(--titleScale)}
    .shop-ribbon{color:var(--ink)}
    .layout-browse .shop-hero .action{color:var(--accent)}
    .layout-panorama .shop-hero .action{color:var(--ink)}
    .layout-spotlight .shop-hero .action+.action{color:var(--accent)}
    .action[data-action=add]{color:var(--accent)}
  `;
  function build(input) {
    const normalized=normalize(input);
    const {client,project,estimate,stage,updated,brief,fontData,cafeSequence,...data}=normalized;
    data.brand=data.brand||'내 스토어';
    data.products=data.products.filter(product=>product.name);
    const vars=Object.entries(tokens(data)).map(([key,value])=>'--'+key+':'+value+';').join('');
    const json=JSON.stringify(data).replace(/</g,'\\u003c');
    return '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
      '<title>스토어 미리보기</title><style>'+fontRule(normalized)+':root{'+vars+'}'+css+designCss+'</style></head>'+
      '<body><div id="storefront"></div><span id="shop-status" class="sr" aria-live="polite"></span>'+
      '<dialog id="shop-dialog" aria-labelledby="dialog-title"><header><h2 id="dialog-title"></h2><button class="close" data-action="close" aria-label="닫기">×</button></header><div class="dialog-body"></div></dialog>'+
      '<script>('+storefront.toString()+')('+json+');</script></body></html>';
  }
  const api={normalize,build,tokens,templates,contrast,fontRule};
  if(typeof module==='object'&&module.exports) module.exports=api;
  else root.StorefrontStudio=api;
})(globalThis);

