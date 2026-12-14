'use strict';
// Shopping pages: product list by category, search, best, new arrivals, full cart, wishlist and recently viewed.
// Self-contained so the built storefront can embed this source next to the page kit.
// Cart, wishlist and recent items live in the storefront; this kit renders them and wires list filtering.
// Cafe24 runs these screens with its own default pages, so there is no static (Cafe24 HTML) mode here.
function StudioShopKit(){
  const SORTS={rec:'추천순',new:'신상품순',low:'낮은 가격순',high:'높은 가격순',review:'후기 많은 순'};
  const PER=12;
  const ICON={
    heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
    bag:'<path d="M5.5 8h13l-1 12h-11z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>',
    search:'<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/>',
    filter:'<path d="M4 6h16M7 12h10M10 18h4"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>',
    clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    truck:'<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/>',
    minus:'<path d="M6 12h12"/>',plus:'<path d="M6 12h12M12 6v12"/>'
  };
  const icon=(name,cls='')=>'<svg class="sh-i'+(cls?' '+cls:'')+'" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICON[name]+'</svg>';
  const escHtml=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const ids=['shop','search','best','new','cart','wish'];
  // Short money labels for filter bands: 20000 -> 2만, 15000 -> 1.5만, 8000 -> 8,000.
  const man=n=>n>=10000?(Math.round(n/1000)/10).toString().replace(/\.0$/,'')+'만':n.toLocaleString('ko-KR');
  function bands(prices){
    if(prices.length<4)return [];
    const min=Math.min(...prices),max=Math.max(...prices);
    if(max-min<6000)return [];
    const unit=max>=100000?10000:1000;
    const nice=n=>Math.max(unit,Math.round(n/unit)*unit);
    const a=nice(min+(max-min)/3),b=nice(min+(max-min)*2/3);
    if(a>=b)return [];
    return [[0,a,man(a)+' 원 미만'],[a,b,man(a)+'–'+man(b)+' 원'],[b,0,man(b)+' 원 이상']];
  }

  function render(route,ctx){
    const [page,sub]=String(route).split('/');
    if(!ids.includes(page))return null;
    const esc=ctx.esc,need=ctx.need,data=ctx.data,S=data.shop,items=ctx.products,today=ctx.today,won=ctx.won;
    const named=items.filter(p=>p.name);
    const wish=new Set(ctx.wish||[]);
    const arrival=p=>S.arrivals[p.id]||'';
    const days=(a,b)=>Math.round((Date.parse(a)-Date.parse(b))/864e5);
    const isNew=p=>{const a=arrival(p);return Boolean(a&&a<=today&&days(today,a)<S.newDays);};
    const rank=p=>S.best.indexOf(p.id)+1;
    const reviews={};
    if(!data.review.app)for(const r of data.review.items)if(r.real&&r.product&&r.text)reviews[r.product]=(reviews[r.product]||0)+1;
    const sorts=Object.entries(SORTS).filter(([k])=>k!=='review'||Object.keys(reviews).length);
    const cats=[...new Set(named.map(p=>p.category).filter(Boolean))];
    const pageLink=id=>data.on[id]?'#pg/'+id:id==='shop'?'#products':'';
    const shopHref=pageLink('shop');
    const head=(title,desc,extra='')=>'<header class="pg-head sh-head"><h1>'+esc(title)+'</h1>'+(desc?'<p>'+esc(desc)+'</p>':'')+extra+'</header>';
    const empty=(ic,title,text,actions='')=>'<div class="pg-empty sh-empty">'+icon(ic,'pg-empty-i')+'<h2>'+esc(title)+'</h2>'+(text?'<p>'+esc(text)+'</p>':'')+(actions?'<div class="pg-actions">'+actions+'</div>':'')+'</div>';
    const heart=p=>data.on.wish?'<button type="button" class="sh-heart" data-action="wish" data-id="'+esc(p.id)+'" aria-pressed="'+wish.has(p.id)+'" aria-label="관심상품 '+esc(p.name)+'">'+icon('heart')+'</button>':'';
    const flags=(p,showRank)=>{
      const r=showRank?rank(p):0,f=[];
      if(r)f.push('<span class="sh-rank" aria-label="베스트 '+r+'위">'+r+'</span>');
      if(isNew(p))f.push('<span class="sh-flag">NEW</span>');
      return f.length?'<div class="sh-flags">'+f.join('')+'</div>':'';
    };
    // One product in a grid. Data attributes drive filtering and sorting in mount().
    const item=(p,i,o={})=>'<li class="sh-item'+(p.soldOut?' is-sold':'')+'" data-sh-item data-order="'+i+'" data-price="'+p.price+'" data-sale="'+(p.listPrice>p.price?1:0)+'" data-sold="'+(p.soldOut?1:0)+'"'+
      ' data-new="'+(isNew(p)?1:0)+'" data-arrival="'+(arrival(p).replace(/-/g,'')||0)+'" data-reviews="'+(reviews[p.id]||0)+'" data-cat="'+esc(p.category||'')+'" data-text="'+esc((p.name+' '+(p.category||'')).toLowerCase())+'">'+
      ctx.card(p)+flags(p,o.rank)+heart(p)+(o.buy?'<div class="sh-buy">'+(p.soldOut?'<button type="button" class="btn sm" disabled>품절</button>':
        '<button type="button" class="btn sm ghost" data-action="add" data-quick data-id="'+esc(p.id)+'">장바구니 담기</button>')+'</div>':'')+'</li>';
    const grid=(list,o={})=>'<ul class="sh-grid"'+(o.list?' data-sh-list'+(o.per?' data-sh-per="'+o.per+'"':''):'')+'>'+list.map((p,i)=>item(p,i,o)).join('')+'</ul>';
    const sortSelect=(value,label='정렬')=>'<label class="sh-sort"><span class="sr">'+label+'</span><select data-sh-sort>'+sorts.map(([k,v])=>'<option value="'+k+'"'+(k===value?' selected':'')+'>'+v+'</option>').join('')+'</select></label>';
    const picks=()=>{const best=S.best.map(id=>named.find(p=>p.id===id)).filter(p=>p&&!p.soldOut);
      return best.length?['베스트 상품',best.slice(0,4)]:['추천 상품',named.filter(p=>!p.soldOut).slice(0,4)];};
    const pickBlock=(id)=>{const [title,list]=picks();return list.length?'<section class="sh-picks" aria-labelledby="'+id+'"><h2 id="'+id+'" class="pg-h3">'+title+'</h2>'+grid(list,{rank:title==='베스트 상품'})+'</section>':'';};
    const terms=String(S.keywords||'').split(',').map(x=>x.trim()).filter(Boolean).slice(0,10);
    const termChips=label=>terms.length?'<div class="sh-terms"><h2 class="pg-h3">'+label+'</h2><div class="pg-chips" role="group" aria-label="'+esc(label)+'">'+terms.map(t=>'<button type="button" data-sh-term="'+esc(t)+'">'+esc(t)+'</button>').join('')+'</div></div>':
      need('추천 검색어 (페이지 탭 → 상품 진열)');

    if(page==='shop'){
      const ci=/^c\d{1,2}$/.test(sub||'')?Number(sub.slice(1))-1:-1,cat=cats[ci]||'';
      const list=cat?named.filter(p=>p.category===cat):named;
      const priceBands=bands(list.map(p=>p.price));
      const anyNew=list.some(isNew),anySale=list.some(p=>p.listPrice>p.price),anySold=list.some(p=>p.soldOut);
      const nav=cats.length>1?'<nav class="sh-cats" aria-label="상품 분류"><a href="#pg/shop"'+(cat?'':' aria-current="page"')+'>전체</a>'+cats.map((c,i)=>
        '<a href="#pg/shop/c'+(i+1)+'"'+(c===cat?' aria-current="page"':'')+'>'+esc(c)+'</a>').join('')+'</nav>':'';
      const filters='<aside class="sh-side" id="sh-side" aria-labelledby="sh-side-title"><div class="sh-side-head"><h2 id="sh-side-title">필터</h2><button type="button" class="sh-x" data-sh-close aria-label="필터 닫기">'+icon('close')+'</button></div>'+
        '<form class="sh-filters" data-sh-filters>'+(priceBands.length?'<fieldset><legend>가격</legend><label class="sh-opt"><input type="radio" name="sh-price" value="" checked>전체</label>'+
          priceBands.map(([lo,hi,label])=>'<label class="sh-opt"><input type="radio" name="sh-price" value="'+lo+'-'+hi+'" data-label="'+esc(label)+'">'+esc(label)+'</label>').join('')+'</fieldset>':'')+
        (anySale||anyNew||anySold?'<fieldset><legend>조건</legend>'+(anySale?'<label class="sh-opt"><input type="checkbox" name="sh-sale" data-label="할인 중">할인 중</label>':'')+
          (anyNew?'<label class="sh-opt"><input type="checkbox" name="sh-new" data-label="신상품">신상품</label>':'')+
          (anySold?'<label class="sh-opt"><input type="checkbox" name="sh-instock" data-label="품절 제외">품절 제외</label>':'')+'</fieldset>':'')+
        '<div class="sh-side-foot"><button type="button" class="btn ghost" data-sh-reset>초기화</button><button type="button" class="btn" data-sh-close><span data-sh-count>'+list.length+'</span>개 상품 보기</button></div></form></aside>';
      const hasFilters=priceBands.length||anySale||anyNew||anySold;
      return {title:cat||'전체 상품',html:'<div class="pg sh sh-list">'+head(cat||'전체 상품','',  '<p class="sh-total"><span data-sh-count>'+list.length+'</span>개 상품</p>')+nav+
        (list.length?'<div class="sh-layout'+(hasFilters?'':' no-side')+'">'+(hasFilters?filters:'')+'<div class="sh-main"><div class="sh-bar">'+
          (hasFilters?'<button type="button" class="sh-filter-btn" data-sh-open aria-expanded="false" aria-controls="sh-side">'+icon('filter')+'필터<span class="sh-n" data-sh-active-n hidden></span></button>':'<span></span>')+sortSelect(S.sort)+'</div>'+
          '<div class="sh-active" data-sh-active hidden></div>'+grid(list,{list:true,per:PER})+
          '<div data-sh-none hidden>'+empty('search','조건에 맞는 상품이 없습니다','필터를 줄이거나 초기화해 보세요.','<button type="button" class="btn" data-sh-reset>필터 초기화</button>')+'</div>'+
          '<div class="sh-more" data-sh-more-wrap hidden><p class="pg-meta" data-sh-shown aria-live="polite"></p><button type="button" class="btn ghost" data-sh-more>더 보기</button></div></div></div>':
          need('상품 (상품 탭에서 추가)')+empty('bag','등록된 상품이 없습니다','',''))+'</div>'};
    }
    if(page==='search'){
      const q=String(ctx.query||'').slice(0,60);
      const [pickTitle,pickList]=picks();
      return {title:'검색',html:'<div class="pg sh sh-search">'+head('검색','')+
        '<form class="sh-q" role="search" data-sh-search><label class="sr" for="sh-q">상품 검색</label><input id="sh-q" type="search" value="'+esc(q)+'" placeholder="상품명이나 유형으로 검색" autocomplete="off" enterkeyhint="search" maxlength="60">'+
        '<button type="button" class="sh-x" data-sh-clear aria-label="검색어 지우기"'+(q?'':' hidden')+'>'+icon('close')+'</button><button type="submit" class="btn">검색</button></form>'+
        '<div data-sh-idle'+(q?' hidden':'')+'><section class="sh-recent" data-sh-recent hidden aria-labelledby="sh-recent-title"><div class="pg-sec-head"><h2 id="sh-recent-title" class="pg-h3">최근 검색어</h2><button type="button" class="more" data-sh-recent-clear>전체 삭제</button></div><ul class="sh-recent-list" data-sh-recent-list></ul></section>'+
          termChips('추천 검색어')+(pickList.length?'<section class="sh-picks" aria-labelledby="sh-idle-picks"><h2 id="sh-idle-picks" class="pg-h3">'+pickTitle+'</h2>'+grid(pickList,{rank:pickTitle==='베스트 상품'})+'</section>':'')+'</div>'+
        '<div data-sh-results'+(q?'':' hidden')+'><div class="sh-bar"><h2 class="sh-res" aria-live="polite" data-sh-res-title></h2>'+sortSelect('rec')+'</div>'+grid(named,{list:true,per:PER})+
          '<div class="sh-more" data-sh-more-wrap hidden><p class="pg-meta" data-sh-shown aria-live="polite"></p><button type="button" class="btn ghost" data-sh-more>더 보기</button></div>'+
          '<div class="sh-none" data-sh-none hidden><div class="sh-none-msg">'+icon('search','pg-empty-i')+'<h2><span data-sh-q></span> 검색 결과가 없습니다</h2>'+
          '<ul class="sh-tips"><li>철자가 맞는지 확인해 보세요.</li><li>단어 수를 줄이거나 더 넓은 낱말로 찾아보세요.</li><li>띄어쓰기를 바꿔 보세요.</li></ul></div>'+termChips('이런 검색어는 어떠세요')+pickBlock('sh-none-picks')+'</div></div></div>'};
    }
    if(page==='best'){
      const list=S.best.map(id=>named.find(p=>p.id===id)).filter(Boolean);
      const bc=[...new Set(list.map(p=>p.category).filter(Boolean))];
      return {title:'베스트',html:'<div class="pg sh sh-best">'+head('베스트','',S.bestNote?'<p class="sh-basis">'+esc(S.bestNote)+'</p>':'')+
        (S.bestNote?'':need('순위 기준 (예: 최근 30일 판매량, 매주 월요일 갱신). 기준 없이 순위를 붙이지 않습니다.'))+
        (list.length?(bc.length>1?'<div class="pg-chips" role="group" aria-label="분류별 보기"><button type="button" aria-pressed="true" data-sh-chip="">전체</button>'+bc.map(c=>'<button type="button" aria-pressed="false" data-sh-chip="'+esc(c)+'">'+esc(c)+'</button>').join('')+'</div>':'')+
          grid(list,{list:true,rank:true}):need('베스트 순서 (페이지 탭 → 상품 진열에서 상품을 순서대로 고르기)')+
          empty('bag','베스트 상품을 준비하고 있습니다','',shopHref?'<a class="btn" href="'+shopHref+'">전체 상품 보기</a>':''))+'</div>'};
    }
    if(page==='new'){
      const list=named.filter(p=>arrival(p)&&arrival(p)<=today).sort((a,b)=>arrival(b).localeCompare(arrival(a)));
      const groups=[];
      for(const p of list){const a=arrival(p),g=groups.find(x=>x[0]===a);if(g)g[1].push(p);else groups.push([a,[p]]);}
      const label=a=>{const [y,m,dd]=a.split('-').map(Number);return (y!==Number(today.slice(0,4))?y+'년 ':'')+m+'월 '+dd+'일 입고';};
      return {title:'신상품',html:'<div class="pg sh sh-new">'+head('신상품','새로 들어온 상품을 입고일 순서로 보여 드립니다.')+
        (groups.length?groups.map(([a,g],i)=>'<section aria-labelledby="sh-new-'+i+'"><h2 id="sh-new-'+i+'" class="sh-date">'+label(a)+' <span>'+g.length+'</span></h2>'+grid(g)+'</section>').join(''):
          need('상품별 입고일 (페이지 탭 → 상품 진열)')+empty('clock','새로 들어온 상품이 없습니다','',shopHref?'<a class="btn" href="'+shopHref+'">전체 상품 보기</a>':''))+'</div>'};
    }
    if(page==='cart'){
      const lines=(ctx.cart||[]).map(([key,n])=>[key,n,ctx.productOf(key)]).filter(([,,p])=>p);
      const picked=new Set(ctx.picked||[]),chosen=lines.filter(([k])=>picked.has(k));
      const sum=chosen.reduce((a,[,n,p])=>a+p.price*n,0),list=chosen.reduce((a,[,n,p])=>a+Math.max(p.listPrice,p.price)*n,0);
      const fee=S.shipFee,free=S.freeOver,ship=!chosen.length?0:free&&sum>=free?0:fee;
      if(!lines.length){
        return {title:'장바구니',html:'<div class="pg sh sh-cart">'+head('장바구니','')+(ctx.inPreview?'<p class="need">[미리보기] 미리보기에서 상품을 담으면 장바구니 목록 화면을 확인할 수 있습니다.</p>':'')+
          empty('bag','장바구니가 비어 있습니다','마음에 드는 상품을 담아 보세요.',(shopHref?'<a class="btn" href="'+shopHref+'">계속 쇼핑하기</a>':'')+
          (data.on.wish&&wish.size?'<a class="btn ghost" href="#pg/wish">관심상품 '+wish.size+'개 보기</a>':''))+pickBlock('sh-cart-picks')+'</div>'};
      }
      const bar=fee&&free?'<div class="sh-free" role="status">'+icon('truck')+'<div><p>'+(sum>=free?'무료배송 조건을 채웠습니다.':'<strong>'+won(free-sum)+'</strong> 더 담으면 무료배송')+'</p>'+
        '<span class="sh-meter" aria-hidden="true"><i style="width:'+Math.min(100,Math.round(sum/free*100))+'%"></i></span></div></div>':'';
      const row=([key,n,p])=>{const opt=ctx.optionText(key),label=p.name+(opt?' '+opt:'');
        return '<li class="sh-line"><label class="sh-pick"><input type="checkbox" data-cart-pick="'+esc(key)+'"'+(picked.has(key)?' checked':'')+'><span class="sr">'+esc(label)+' 선택</span></label>'+
        '<a class="sh-thumb" href="#p/'+esc(p.id)+'" tabindex="-1" aria-hidden="true">'+ctx.image(p.image,'')+'</a>'+
        '<div class="sh-line-body"><a class="sh-line-name" href="#p/'+esc(p.id)+'">'+esc(p.name)+'</a>'+(opt?'<p class="pg-meta">'+esc(opt)+'</p>':'')+ctx.price(p)+
        '<div class="sh-line-foot"><div class="sh-step" role="group" aria-label="'+esc(label)+' 수량"><button type="button" data-action="cart-qty" data-id="'+esc(key)+'" data-delta="-1" aria-label="수량 빼기"'+(n<=1?' disabled':'')+'>'+icon('minus')+'</button>'+
        '<output aria-live="polite">'+n+'</output><button type="button" data-action="cart-qty" data-id="'+esc(key)+'" data-delta="1" aria-label="수량 더하기"'+(n>=99?' disabled':'')+'>'+icon('plus')+'</button></div>'+
        '<strong class="sh-line-sum">'+won(p.price*n)+'</strong></div></div>'+
        '<button type="button" class="sh-x sh-del" data-action="remove" data-id="'+esc(key)+'" aria-label="'+esc(label)+' 삭제">'+icon('close')+'</button></li>';};
      const all=chosen.length===lines.length;
      return {title:'장바구니',html:'<div class="pg sh sh-cart">'+head('장바구니','','<p class="sh-total">'+lines.length+'개 상품</p>')+bar+
        '<div class="sh-cart-grid"><section aria-label="담은 상품"><div class="sh-cart-bar"><label class="sh-opt"><input type="checkbox" data-cart-all'+(all?' checked':'')+'>전체 선택 <span class="pg-meta">'+chosen.length+'/'+lines.length+'</span></label>'+
        '<button type="button" class="more" data-action="cart-del"'+(chosen.length?'':' disabled')+'>선택 삭제</button></div><ul class="sh-lines">'+lines.map(row).join('')+'</ul></section>'+
        '<aside class="sh-sum" aria-labelledby="sh-sum-title"><h2 id="sh-sum-title" class="pg-h3">주문 예상 금액</h2><dl>'+
        '<div><dt>상품 금액</dt><dd>'+won(list)+'</dd></div>'+(list>sum?'<div><dt>할인</dt><dd class="sh-off">−'+won(list-sum)+'</dd></div>':'')+
        '<div><dt>배송비</dt><dd>'+(fee||free?(ship?won(ship):'무료'):'주문서에서 확인')+'</dd></div>'+
        '<div class="sh-sum-total"><dt>결제 예정 금액</dt><dd>'+won(sum+ship)+'</dd></div></dl>'+(fee||free?'':need('배송비와 무료배송 기준 금액 (페이지 탭 → 상품 진열)'))+
        '<p class="pg-meta">쿠폰과 적립금은 주문서에서 적용합니다.</p>'+
        '<div class="sh-sum-actions"><button type="button" class="btn" data-action="checkout-picked"'+(chosen.length?'':' disabled')+'>선택 상품 주문 ('+chosen.length+')</button>'+
        '<button type="button" class="btn ghost" data-action="checkout">전체 주문</button></div>'+(shopHref?'<a class="more" href="'+shopHref+'">계속 쇼핑하기</a>':'')+'</aside></div>'+
        '<div class="sh-paybar"><p><span class="pg-meta">결제 예정</span><strong>'+won(sum+ship)+'</strong></p><button type="button" class="btn" data-action="checkout-picked"'+(chosen.length?'':' disabled')+'>주문하기 ('+chosen.length+')</button></div></div>'};
    }
    if(page==='wish'){
      const w=(ctx.wish||[]).map(id=>named.find(p=>p.id===id)).filter(Boolean);
      const r=(ctx.recent||[]).map(id=>named.find(p=>p.id===id)).filter(Boolean);
      const recentFirst=sub==='recent';
      const panel=(id,list,body)=>'<div class="pg-panel" id="sh-tab-'+id+'" role="tabpanel" aria-labelledby="sh-tabbtn-'+id+'"'+((id==='recent')!==recentFirst?' hidden':'')+'>'+body+'</div>';
      const tabBtn=(id,label,n)=>{const on=(id==='recent')===recentFirst;return '<button type="button" role="tab" id="sh-tabbtn-'+id+'" aria-controls="sh-tab-'+id+'" aria-selected="'+on+'"'+(on?'':' tabindex="-1"')+'>'+label+' <span>'+n+'</span></button>';};
      return {title:'관심상품',html:'<div class="pg sh sh-wish">'+head('관심상품','')+
        '<div class="pg-tabs" role="tablist" aria-label="상품 모아 보기">'+tabBtn('wish','관심상품',w.length)+tabBtn('recent','최근 본 상품',r.length)+'</div>'+
        panel('wish',w,w.length?grid(w,{buy:true}):empty('heart','관심상품이 없습니다','상품의 하트를 누르면 이곳에 모입니다.',shopHref?'<a class="btn" href="'+shopHref+'">상품 둘러보기</a>':''))+
        panel('recent',r,r.length?'<div class="sh-panel-bar"><p class="pg-meta">최근 본 순서 · 최대 20개</p><button type="button" class="more" data-action="recent-clear">전체 삭제</button></div>'+grid(r,{buy:true}):
          empty('clock','최근 본 상품이 없습니다','상품을 둘러보면 이곳에 기록됩니다.',shopHref?'<a class="btn" href="'+shopHref+'">상품 둘러보기</a>':''))+
        '<p class="pg-meta sh-device">관심상품과 최근 본 상품은 이 기기에 저장됩니다. 운영 쇼핑몰에서는 회원 계정에 저장됩니다.</p></div>'};
    }
    return null;
  }

  // Filtering, sorting and paging of the rendered grid. Listeners live on the page element, so a new render drops them.
  function mount(el,h){
    const root=el&&el.querySelector('.sh');
    if(!root)return;
    const list=root.querySelector('[data-sh-list]');
    const st={price:'',sale:false,fresh:false,instock:false,chip:'',query:'',sort:root.querySelector('[data-sh-sort]')?.value||'rec',shown:Number(list?.dataset.shPer)||0};
    const per=Number(list?.dataset.shPer)||0;
    const isSearch=root.classList.contains('sh-search');
    const items=list?[...list.querySelectorAll('[data-sh-item]')]:[];
    items.forEach(li=>{const h3=li.querySelector('h3');if(h3)h3.dataset.name=h3.textContent;});
    const norm=s=>String(s||'').toLowerCase().replace(/\s+/g,'');
    function match(li){
      const d=li.dataset,[lo,hi]=st.price?st.price.split('-').map(Number):[0,0];
      if(st.price&&(Number(d.price)<lo||(hi&&Number(d.price)>=hi)))return false;
      if(st.sale&&d.sale!=='1')return false;
      if(st.fresh&&d.new!=='1')return false;
      if(st.instock&&d.sold==='1')return false;
      if(st.chip&&d.cat!==st.chip)return false;
      if(isSearch&&(!st.query||!norm(d.text).includes(norm(st.query))))return false;
      return true;
    }
    const order={rec:(a,b)=>a.dataset.order-b.dataset.order,new:(a,b)=>b.dataset.arrival-a.dataset.arrival||a.dataset.order-b.dataset.order,
      low:(a,b)=>a.dataset.price-b.dataset.price,high:(a,b)=>b.dataset.price-a.dataset.price,review:(a,b)=>b.dataset.reviews-a.dataset.reviews||a.dataset.order-b.dataset.order};
    function highlight(){
      if(!isSearch)return;
      const q=st.query.trim();
      items.forEach(li=>{const h3=li.querySelector('h3');if(!h3)return;const name=h3.dataset.name;const i=q?name.toLowerCase().indexOf(q.toLowerCase()):-1;
        h3.innerHTML=i<0?escHtml(name):escHtml(name.slice(0,i))+'<mark>'+escHtml(name.slice(i,i+q.length))+'</mark>'+escHtml(name.slice(i+q.length));});
    }
    function apply(){
      if(!list)return;
      const sorted=[...items].sort(order[st.sort]||order.rec);
      sorted.forEach(li=>list.appendChild(li));
      const hits=sorted.filter(match);
      items.forEach(li=>{li.hidden=true;});
      hits.forEach((li,i)=>{li.hidden=per?i>=st.shown:false;});
      root.querySelectorAll('[data-sh-count]').forEach(n=>{n.textContent=hits.length;});
      const none=root.querySelector('[data-sh-none]');if(none)none.hidden=hits.length>0||(isSearch&&!st.query);
      const more=root.querySelector('[data-sh-more-wrap]');
      if(more){more.hidden=!per||hits.length<=st.shown;const n=root.querySelector('[data-sh-shown]');if(n)n.textContent=Math.min(st.shown,hits.length)+' / '+hits.length+'개 표시';}
      if(isSearch){
        root.querySelector('[data-sh-idle]').hidden=Boolean(st.query);
        const res=root.querySelector('[data-sh-results]');res.hidden=!st.query;
        const title=root.querySelector('[data-sh-res-title]');if(title)title.innerHTML='<q>'+escHtml(st.query)+'</q> 검색 결과 <b>'+hits.length+'</b>개';
        const qn=root.querySelector('[data-sh-q]');if(qn)qn.textContent='‘'+st.query+'’';
        const bar=res.querySelector('.sh-bar .sh-sort');if(bar)bar.hidden=!hits.length;
        highlight();
      }
      chips();
    }
    // Active filter chips above the grid, each one removable.
    function chips(){
      const box=root.querySelector('[data-sh-active]'),badge=root.querySelector('[data-sh-active-n]');
      if(!box)return;
      const form=root.querySelector('[data-sh-filters]'),on=[];
      if(st.price)on.push(['price',form.querySelector('input[name=sh-price]:checked').dataset.label]);
      if(st.sale)on.push(['sale','할인 중']);if(st.fresh)on.push(['fresh','신상품']);if(st.instock)on.push(['instock','품절 제외']);
      box.hidden=!on.length;
      box.innerHTML=on.map(([k,label])=>'<button type="button" data-sh-drop="'+k+'" aria-label="'+escHtml(label)+' 필터 빼기">'+escHtml(label)+icon('close')+'</button>').join('')+(on.length?'<button type="button" class="more" data-sh-reset>초기화</button>':'');
      if(badge){badge.hidden=!on.length;badge.textContent=on.length;}
    }
    function readForm(){
      const form=root.querySelector('[data-sh-filters]');if(!form)return;
      st.price=form.querySelector('input[name=sh-price]:checked')?.value||'';
      st.sale=Boolean(form.querySelector('input[name=sh-sale]')?.checked);st.fresh=Boolean(form.querySelector('input[name=sh-new]')?.checked);st.instock=Boolean(form.querySelector('input[name=sh-instock]')?.checked);
      st.shown=per;apply();
    }
    function reset(){
      const form=root.querySelector('[data-sh-filters]');if(form){form.reset();readForm();}
    }
    // Bottom sheet below 1024px; a plain sidebar above it.
    const side=root.querySelector('#sh-side'),opener=root.querySelector('[data-sh-open]');
    const sheet=()=>Boolean(side)&&matchMedia('(max-width:1023px)').matches;
    function openSheet(){
      if(!side)return;
      side.dataset.open='true';side.setAttribute('role','dialog');side.setAttribute('aria-modal','true');opener.setAttribute('aria-expanded','true');
      root.insertAdjacentHTML('beforeend','<div class="sh-scrim" data-sh-close></div>');
      side.querySelector('input,button').focus();
    }
    function closeSheet(){
      if(!side||side.dataset.open!=='true')return;
      delete side.dataset.open;side.removeAttribute('role');side.removeAttribute('aria-modal');opener.setAttribute('aria-expanded','false');
      root.querySelector('.sh-scrim')?.remove();opener.focus();
    }
    // Recent search words (this device only).
    function recentList(){
      const box=root.querySelector('[data-sh-recent]');if(!box)return;
      const words=h.recentQ();
      box.hidden=!words.length;
      root.querySelector('[data-sh-recent-list]').innerHTML=words.map(w=>'<li><button type="button" data-sh-term="'+escHtml(w)+'">'+icon('clock')+escHtml(w)+'</button><button type="button" class="sh-x" data-sh-forget="'+escHtml(w)+'" aria-label="'+escHtml(w)+' 검색어 지우기">'+icon('close')+'</button></li>').join('');
    }
    function search(q,record=true){
      const input=root.querySelector('#sh-q');
      st.query=String(q||'').trim().slice(0,60);st.shown=per;
      if(input&&input.value!==st.query)input.value=st.query;
      root.querySelector('[data-sh-clear]').hidden=!st.query;
      if(record&&st.query)h.recentQ([st.query,...h.recentQ().filter(w=>w!==st.query)].slice(0,10));
      h.setQuery(st.query);
      apply();recentList();
    }
    if(isSearch){st.query=String(root.querySelector('#sh-q').value||'').trim();recentList();if(st.query&&!h.recentQ().includes(st.query))h.recentQ([st.query,...h.recentQ()].slice(0,10));}
    apply();
    root.addEventListener('change',event=>{
      const t=event.target;
      if(t.matches('[data-sh-sort]')){st.sort=t.value;st.shown=per;apply();return;}
      if(t.closest('[data-sh-filters]'))readForm();
    });
    root.addEventListener('submit',event=>{
      if(event.target.matches('[data-sh-filters]')){event.preventDefault();return;}
      if(!event.target.matches('[data-sh-search]'))return;
      event.preventDefault();search(event.target.querySelector('input').value);
      root.querySelector('[data-sh-res-title]')?.focus?.();
    });
    root.addEventListener('input',event=>{
      if(event.target.id==='sh-q'){root.querySelector('[data-sh-clear]').hidden=!event.target.value;if(!event.target.value)search('',false);}
    });
    root.addEventListener('keydown',event=>{
      if(event.key==='Escape'&&side?.dataset.open==='true'){event.preventDefault();closeSheet();return;}
      if(event.key==='Tab'&&side?.dataset.open==='true'){
        const f=[...side.querySelectorAll('input,button')].filter(x=>!x.disabled&&x.offsetParent!==null);
        if(event.shiftKey&&document.activeElement===f[0]){event.preventDefault();f[f.length-1].focus();}
        else if(!event.shiftKey&&document.activeElement===f[f.length-1]){event.preventDefault();f[0].focus();}
        return;
      }
      const tab=event.target.closest('[role=tab]');
      if(tab&&['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){
        const tabs=[...root.querySelectorAll('[role=tab]')],i=tabs.indexOf(tab);
        const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(i+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
        event.preventDefault();selectTab(tabs[next],true);
      }
    });
    function selectTab(tab,focus){
      root.querySelectorAll('[role=tab]').forEach(t=>{const on=t===tab;t.setAttribute('aria-selected',String(on));t.tabIndex=on?0:-1;root.querySelector('#'+t.getAttribute('aria-controls')).hidden=!on;});
      if(focus)tab.focus();
    }
    root.addEventListener('click',event=>{
      const t=event.target;
      const tab=t.closest('[role=tab]');if(tab){selectTab(tab,false);return;}
      if(t.closest('[data-sh-open]')){sheet()?openSheet():side?.querySelector('input')?.focus();return;}
      if(t.closest('[data-sh-close]')){closeSheet();return;}
      if(t.closest('[data-sh-reset]')){reset();if(sheet()&&side.dataset.open!=='true')opener?.focus();return;}
      const drop=t.closest('[data-sh-drop]');
      if(drop){const form=root.querySelector('[data-sh-filters]'),k=drop.dataset.shDrop;
        if(k==='price')form.querySelector('input[name=sh-price][value=""]').checked=true;else form.querySelector('input[name=sh-'+({sale:'sale',fresh:'new',instock:'instock'}[k])+']').checked=false;
        readForm();(root.querySelector('[data-sh-drop]')||opener||list)?.focus();return;}
      const more=t.closest('[data-sh-more]');
      if(more){const before=st.shown;st.shown+=per;apply();list.querySelectorAll('[data-sh-item]:not([hidden])')[before]?.querySelector('a')?.focus();return;}
      const chip=t.closest('[data-sh-chip]');
      if(chip){st.chip=chip.dataset.shChip;chip.parentElement.querySelectorAll('[data-sh-chip]').forEach(b=>b.setAttribute('aria-pressed',String(b===chip)));apply();return;}
      const term=t.closest('[data-sh-term]');
      if(term){search(term.dataset.shTerm);root.querySelector('#sh-q')?.focus();return;}
      const forget=t.closest('[data-sh-forget]');
      if(forget){h.recentQ(h.recentQ().filter(w=>w!==forget.dataset.shForget));recentList();(root.querySelector('[data-sh-forget]')||root.querySelector('#sh-q')).focus();return;}
      if(t.closest('[data-sh-recent-clear]')){h.recentQ([]);recentList();root.querySelector('#sh-q').focus();return;}
      if(t.closest('[data-sh-clear]')){search('',false);root.querySelector('#sh-q').focus();}
    });
  }

  const css=`
.sh [hidden]{display:none!important}
.sh .sh-head{grid-template-columns:1fr auto;align-items:end}
.sh .sh-head>p:not(.sh-total):not(.sh-basis){grid-column:1/-1}
.sh-total{color:var(--muted);font-size:.9375rem}
.sh-total span{color:var(--ink);font-weight:700}
.sh-basis{grid-column:1/-1;color:var(--muted);font-size:.875rem}
.sh-i{flex:none;width:1.25em;height:1.25em}
.sh-cats{display:flex;gap:8px;overflow-x:auto;margin:0 0 8px;padding:4px 2px 12px;scrollbar-width:none}
.sh-cats::-webkit-scrollbar{display:none}
.sh-cats a{flex:none;display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border:1px solid var(--line);border-radius:999px;font-size:.9375rem;background:var(--surface)}
.sh-cats a[aria-current]{background:var(--ink);border-color:var(--ink);color:var(--page);font-weight:600}
.sh-layout{display:grid;gap:24px}
.sh-main{min-width:0}
.sh-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}
.sh-filter-btn{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 14px;border:1px solid var(--line);border-radius:var(--rBtn);background:var(--surface);color:var(--ink);font-weight:600}
.sh-n{min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:var(--accent);color:var(--onAccent);font-size:.75rem;line-height:20px;text-align:center}
.sh-sort select{min-height:44px;padding:0 36px 0 12px;border:1px solid var(--line);border-radius:var(--rSm);background:var(--surface);color:var(--ink);font:inherit;font-size:.9375rem}
.sh-active{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:16px}
.sh-active button:not(.more){display:inline-flex;align-items:center;gap:4px;min-height:36px;padding:0 10px 0 12px;border:0;border-radius:999px;background:var(--wash);color:var(--ink);font-size:.875rem}
.sh-active .sh-i{width:16px;height:16px}
.sh-active .more{min-height:36px;border:0;background:none;font-size:.875rem}
.sh-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:28px 12px}
.sh-item{position:relative;display:flex;flex-direction:column}
.sh-item[hidden]{display:none}
.sh-item .card{flex:1}
.sh-item .tag{display:none}
.sh-item.is-sold .card-media{opacity:.55}
.sh-flags{position:absolute;top:8px;left:8px;display:flex;gap:4px;pointer-events:none}
.sh-flag,.sh-rank{display:inline-grid;place-items:center;min-height:24px;padding:0 7px;border-radius:var(--rSm);font-size:.75rem;font-weight:700;letter-spacing:.02em}
.sh-flag{background:var(--surface);color:var(--ink);border:1px solid var(--line)}
.sh-rank{min-width:30px;min-height:30px;background:var(--ink);color:var(--page);font-size:.9375rem}
.sh-heart{position:absolute;top:2px;right:2px;display:grid;place-items:center;width:44px;height:44px;border:0;border-radius:50%;background:transparent;color:var(--ink)}
.sh-heart .sh-i{width:24px;height:24px;padding:3px;box-sizing:content-box;border-radius:50%;background:color-mix(in srgb,var(--surface) 82%,transparent)}
.sh-heart[aria-pressed=true]{color:var(--danger)}
.sh-heart[aria-pressed=true] path{fill:currentColor}
.sh-heart:focus-visible{outline:3px solid var(--focus);outline-offset:-3px}
.sh-buy{padding-top:10px}
.sh-buy .btn{width:100%}
.sh-more{display:grid;justify-items:center;gap:10px;margin-top:32px}
.sh-more .btn{min-width:200px}
.sh-side{display:none}
.sh-side-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}
.sh-side-head h2{font-size:1.125rem}
.sh-filters fieldset{border:0;margin:0;padding:16px 0;border-top:1px solid var(--line);display:grid;gap:2px}
.sh-filters legend{font-weight:700;padding:0 0 8px;float:left;width:100%}
.sh-opt{display:flex;align-items:center;gap:10px;min-height:44px;cursor:pointer}
.sh-opt input{width:20px;height:20px;margin:0;accent-color:var(--accent)}
.sh-side-foot{display:grid;grid-template-columns:1fr 2fr;gap:8px;padding-top:16px}
.sh-x{display:grid;place-items:center;width:44px;height:44px;border:0;background:none;color:var(--muted);border-radius:50%}
.sh-x:hover{background:var(--wash);color:var(--ink)}
.sh-scrim{position:fixed;inset:0;z-index:40;background:rgba(0,0,0,.4)}
@media (max-width:1023px){
  .sh-side[data-open]{display:block;position:fixed;left:0;right:0;bottom:0;z-index:41;max-height:min(80vh,640px);overflow:auto;padding:16px 20px calc(16px + env(safe-area-inset-bottom));background:var(--page);border-radius:var(--rLg) var(--rLg) 0 0;box-shadow:0 -8px 32px rgba(0,0,0,.18)}
  .sh-side-foot{position:sticky;bottom:0;background:var(--page)}
}
@media (min-width:1024px){
  .sh-layout{grid-template-columns:220px minmax(0,1fr);gap:40px}
  .sh-layout.no-side{grid-template-columns:minmax(0,1fr)}
  .sh-side{display:block;align-self:start;position:sticky;top:96px}
  .sh-side .sh-x,.sh-side-foot .btn:last-child{display:none}
  .sh-side-foot{grid-template-columns:1fr}
  .sh-filter-btn{display:none}
  .sh-bar{justify-content:flex-end}
}
@media (min-width:640px){.sh-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:36px 16px}}
@media (min-width:640px){.sh-picks .sh-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:28px 12px}}
@media (min-width:1200px){.sh-list .sh-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.sh-best .sh-grid,.sh-new .sh-grid,.sh-wish .sh-grid,.sh-search .sh-grid,.sh-cart .sh-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
.sh-q{display:flex;align-items:center;gap:8px;padding:6px 6px 6px 16px;border:1.5px solid var(--ink);border-radius:var(--rBtn);background:var(--surface);max-width:720px}
.sh-q:focus-within{outline:3px solid var(--focus);outline-offset:2px}
.sh-q input{flex:1;min-width:0;min-height:44px;border:0;background:transparent;color:var(--ink);font:inherit;font-size:1.0625rem;outline:0}
.sh-q input::-webkit-search-cancel-button{display:none}
.sh-q .btn{min-height:44px;padding:8px 18px}
.sh-search [data-sh-idle],.sh-search [data-sh-results]{margin-top:28px}
.sh-search [data-sh-idle]>*+*{margin-top:32px}
.sh-recent .pg-sec-head .more{border:0;background:none;font-size:.875rem}
.sh-recent-list{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:4px 8px}
.sh-recent-list li{display:flex;align-items:center;border:1px solid var(--line);border-radius:999px;padding-left:4px;background:var(--surface)}
.sh-recent-list button:first-child{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 4px 0 8px;border:0;background:none;color:var(--ink)}
.sh-recent-list .sh-i{width:16px;height:16px;color:var(--muted)}
.sh-recent-list .sh-x{width:36px;height:36px}
.sh-terms .pg-chips{margin-top:0}
.sh-res{font-family:var(--body);font-size:1.0625rem;font-weight:500}
.sh-res q{quotes:"‘" "’";font-weight:700}
.sh-res b{color:var(--accent)}
.sh mark{background:color-mix(in srgb,var(--accent) 18%,transparent);color:inherit;padding:0 1px;border-radius:2px}
.sh-none{display:grid;gap:32px}
.sh-none-msg{display:grid;justify-items:center;text-align:center;gap:12px;padding:40px 16px;border-radius:var(--rLg);background:var(--wash)}
.sh-none-msg h2{font-size:1.25rem}
.sh-tips{margin:0;padding:0;list-style:none;color:var(--muted);font-size:.9375rem;display:grid;gap:4px}
.sh-date{display:flex;align-items:baseline;gap:8px;padding-bottom:12px;margin-bottom:16px!important;border-bottom:1px solid var(--ink)}
.sh-date span{font-family:var(--body);font-size:.875rem;color:var(--muted);font-weight:500}
.sh-best .pg-chips{margin-bottom:20px}
.sh-free{display:flex;align-items:center;gap:12px;padding:14px 16px;margin-bottom:20px;border-radius:var(--rMd);background:var(--wash)}
.sh-free>div{flex:1;display:grid;gap:8px}
.sh-free strong{color:var(--accent)}
.sh-meter{display:block;height:6px;border-radius:3px;background:var(--surface);overflow:hidden}
.sh-meter i{display:block;height:100%;background:var(--accent)}
.sh-cart-grid{display:grid;gap:28px}
.sh-cart .sh-cart-grid>section{margin-top:0}
.sh-cart-bar{display:flex;align-items:center;justify-content:space-between;padding-bottom:8px;border-bottom:1px solid var(--ink)}
.sh-cart-bar .more{border:0;background:none}
.sh-cart-bar .more:disabled{opacity:.45;text-decoration:none}
.sh-lines{list-style:none;margin:0;padding:0}
.sh-line{position:relative;display:grid;grid-template-columns:auto 72px minmax(0,1fr);gap:12px;padding:18px 40px 18px 0;border-bottom:1px solid var(--line)}
.sh-pick{display:grid;place-items:center;width:28px;height:44px;margin-left:-4px}
.sh-pick input,.sh-cart-bar input{width:20px;height:20px;margin:0;accent-color:var(--accent)}
.sh-thumb{display:block;aspect-ratio:1;border-radius:var(--rSm);overflow:hidden;background:var(--wash)}
.sh-thumb img{width:100%;height:100%;object-fit:cover}
.sh-thumb .ph{min-height:0}
.sh-line-body{display:grid;gap:4px;min-width:0}
.sh-line-name{font-weight:600;line-height:1.4}
.sh-line .price{font-size:.875rem}
.sh-line-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px;margin-top:6px}
.sh-step{display:inline-flex;align-items:center;border:1px solid var(--line);border-radius:var(--rSm)}
.sh-step button{display:grid;place-items:center;width:40px;height:40px;border:0;background:none;color:var(--ink)}
.sh-step button:disabled{color:var(--line)}
.sh-step .sh-i{width:18px;height:18px}
.sh-step output{min-width:32px;text-align:center;font-weight:600}
.sh-line-sum{font-size:1.0625rem;white-space:nowrap}
.sh-del{position:absolute;top:8px;right:-6px}
.sh-sum{display:grid;gap:14px;align-content:start;padding:20px;border:1px solid var(--line);border-radius:var(--rLg);background:var(--surface)}
.sh-sum dl{margin:0;display:grid;gap:10px}
.sh-sum dl div{display:flex;justify-content:space-between;gap:12px}
.sh-sum dt{color:var(--muted)}
.sh-sum dd{margin:0;font-weight:600}
.sh-off{color:var(--danger)}
.sh-sum-total{padding-top:12px;border-top:1px solid var(--line)}
.sh-sum-total dt{color:var(--ink);font-weight:700}
.sh-sum-total dd{font-size:1.375rem;font-weight:800}
.sh-sum-actions{display:grid;gap:8px}
.sh-sum-actions .btn{width:100%}
.sh-sum>.more{justify-self:center}
.sh-paybar{display:none}
.sh-picks{margin-top:48px!important}
.sh-panel-bar{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
.sh-panel-bar .more{border:0;background:none}
.sh-wish .pg-panel{margin-top:20px}
.sh-device{margin-top:40px;display:block}
@media (max-width:1023px){
  body:has(.sh-paybar) .shop-foot{padding-bottom:120px}
  .sh-sum .sh-sum-actions{display:none}
  .sh-paybar{position:fixed;left:0;right:0;bottom:0;z-index:30;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:10px 16px calc(10px + env(safe-area-inset-bottom));background:var(--page);border-top:1px solid var(--line);box-shadow:0 -4px 16px rgba(0,0,0,.06)}
  .sh-paybar p{display:grid;line-height:1.25}
  .sh-paybar strong{font-size:1.1875rem}
  .sh-paybar .btn{min-width:150px}
}
@media (min-width:1024px){
  .sh-cart-grid{grid-template-columns:minmax(0,1fr) 340px;gap:40px;align-items:start}
  .sh-sum{position:sticky;top:96px}
  .sh-line{grid-template-columns:auto 104px minmax(0,1fr)}
}
@media (prefers-reduced-motion:no-preference){.sh-meter i{transition:width .3s ease-out}}
`;
  return {ids,SORTS,PER,render,mount,css,bands};
}
if(typeof module==='object'&&module.exports)module.exports=StudioShopKit;
else{globalThis.StudioShopKit=StudioShopKit;globalThis.StudioShop=StudioShopKit();}
