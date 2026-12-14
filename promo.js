'use strict';
// Promotion kit: generated key visuals, coupon card, stacked benefits, date calendar, strip banner text,
// the "3-second" check and the end-of-event countdown. Self-contained so the built storefront and the
// Cafe24 export can embed this source next to the page kit. Design rules: mall-design-expert references/20.
function StudioPromoKit(){
  const PURPOSES={
    season:{name:'시즌 세일',look:'title',cta:'세일 상품 보기'},
    coupon:{name:'쿠폰',look:'number',cta:'쿠폰 받기'},
    notice:{name:'혜택 공지',look:'number',cta:'혜택 보기'},
    new:{name:'신규 유입',look:'product',cta:'지금 보기'},
    launch:{name:'신제품',look:'product',cta:'자세히 보기'},
    repeat:{name:'재구매 · 멤버십',look:'calendar',cta:'혜택 확인하기'}
  };
  const LOOKS={
    number:{name:'숫자 타이포',hint:'혜택 숫자 하나를 화면의 주인공으로'},
    title:{name:'행사명 타이포',hint:'행사명을 큰 글자로, 혜택은 두 번째 줄'},
    product:{name:'제품 대형 컷',hint:'제품 사진이 화면 대부분, 한 줄 가치 제안'},
    season:{name:'시즌 인사',hint:'계절 인사가 헤드라인, 혜택은 보조'},
    last:{name:'마감',hint:'언제까지와 얼마, 두 가지만'},
    calendar:{name:'날짜별 혜택 달력',hint:'기간이 긴 행사, 날짜마다 혜택'},
    price:{name:'구성별 가격표',hint:'정가 취소선과 행사가를 표로'}
  };
  const LIMIT={benefits:4,days:14};
  const hex=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
  const lum=c=>c.slice(1).match(/../g).reduce((s,v,i)=>{const x=parseInt(v,16)/255;return s+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4);},0);
  const contrast=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((m,n)=>n-m);return (x+.05)/(y+.05);};
  const onColor=c=>contrast(c,'#ffffff')>=contrast(c,'#111111')?'#ffffff':'#111111';

  function normalize(raw,h){
    const s=raw&&typeof raw==='object'?raw:{};
    const c=(v,n)=>h.clean(v,n);
    const purpose=Object.hasOwn(PURPOSES,s.purpose)?s.purpose:'season';
    return {
      purpose,look:Object.hasOwn(LOOKS,s.look)?s.look:PURPOSES[purpose].look,
      kicker:c(s.kicker,30),hero:c(s.hero,16),heroLabel:c(s.heroLabel,20),headline:c(s.headline,40),
      min:c(s.min,30),stack:['yes','no'].includes(s.stack)?s.stack:'',limit:c(s.limit,30),
      cta:c(s.cta,14),color:hex(s.color)?s.color.toLowerCase():'',badge:c(s.badge,10),final:c(s.final,60),
      benefits:(Array.isArray(s.benefits)?s.benefits:[]).slice(0,LIMIT.benefits).map(b=>({t:c(b?.t,12),v:c(b?.v,16)})),
      days:(Array.isArray(s.days)?s.days:[]).slice(0,LIMIT.days).map(d=>({d:h.day(d?.d),t:c(d?.t,24)})).filter(d=>d.d||d.t),
      layout:s.layout==='compact'?'compact':'full',strip:s.strip===true,countdown:s.countdown===true
    };
  }
  const has=p=>!!(p&&(p.hero||p.headline||p.kicker));
  const md=d=>d?Number(d.slice(5,7))+'.'+Number(d.slice(8,10)):'';
  const period=e=>!(e.start||e.end)?'':e.start&&e.start===e.end?md(e.start)+' 하루':(md(e.start)||'')+(e.end?(e.start?' – ':'')+md(e.end)+(e.start?'':'까지'):' 부터');
  function conditions(e){
    const p=e.promo||{};
    return [period(e),p.min,p.stack==='yes'?'중복 적용 가능':p.stack==='no'?'중복 적용 불가':'',p.limit].filter(Boolean);
  }
  const conditionLine=e=>conditions(e).join(' · ');
  const joiner=p=>p.stack==='no'?'또는':'+';
  const cta=e=>(e.promo&&e.promo.cta)||PURPOSES[(e.promo&&e.promo.purpose)||'season'].cta;
  // Days from today to the end date (0 = ends today). null without an end date.
  function left(e,today){
    if(!e.end)return null;
    return Math.round((Date.parse(e.end)-Date.parse(today))/864e5);
  }
  const countdownOn=(e,today)=>{const n=left(e,today);return !!(e.promo&&e.promo.countdown&&n!==null&&n>=0&&n<=1&&!(e.start&&e.start>today));};
  // One short line: event name, hero number, end date (mall-design-expert 20 §7).
  const stripText=e=>{const p=e.promo||{};return [(p.kicker||e.title||'')+(p.hero?' '+p.hero:''),e.end?md(e.end)+'까지':''].filter(Boolean).join(' · ');};

  // ---- markup ----
  function style(p){
    if(!p.color)return '';
    return ' style="--pv:'+p.color+';--pv-on:'+onColor(p.color)+'"';
  }
  function heroValue(esc,v){
    // Split "45%" or "10,000원" so the unit sits smaller next to the number.
    const m=/^([^\d]*)([\d][\d,.]*)(.*)$/.exec(v||'');
    return m?esc(m[1])+'<b>'+esc(m[2])+'</b>'+(m[3]?'<small>'+esc(m[3])+'</small>':''):'<b>'+esc(v)+'</b>';
  }
  function countdownHtml(esc,e,today){
    if(!countdownOn(e,today))return '';
    const n=left(e,today);
    return '<p class="pv-count" data-pv-end="'+esc(e.end)+'T23:59:59"><span>'+(n===0?'오늘':'내일')+' 23:59 마감</span><b data-pv-clock aria-hidden="true"></b></p>';
  }
  function stackHtml(esc,e){
    const p=e.promo;if(!p.benefits.some(b=>b.v))return '';
    const j=joiner(p);
    return '<div class="pv-stack-wrap"><ul class="pv-stack" aria-label="혜택 구성'+(p.stack==='no'?' (하나만 적용)':'')+'">'+
      p.benefits.filter(b=>b.v).map((b,i)=>(i?'<li class="pv-join" aria-hidden="true">'+esc(j)+'</li>':'')+'<li class="pv-ben"><span>'+(i?'<span class="sr">'+(p.stack==='no'?'또는 ':'더하기 ')+'</span>':'')+esc(b.t||'혜택')+'</span><b>'+esc(b.v)+'</b></li>').join('')+'</ul>'+
      (p.final?'<p class="pv-final">'+esc(p.final)+'</p>':'')+
      (p.stack==='no'?'<p class="pv-note">위 혜택은 함께 적용되지 않습니다. 한 가지만 적용됩니다.</p>':'')+'</div>';
  }
  function calendarHtml(esc,e,today){
    const days=e.promo.days.filter(d=>d.d).sort((a,b)=>a.d<b.d?-1:1);
    if(!days.length)return '';
    const wk=['일','월','화','수','목','금','토'];
    return '<ol class="pv-cal" aria-label="날짜별 혜택">'+days.map(d=>{
      const w=new Date(d.d+'T00:00:00').getDay(),cls=d.d===today?' is-today':d.d<today?' is-past':'';
      return '<li class="pv-day'+cls+'"><span class="pv-date"><b>'+md(d.d)+'</b><small>'+wk[w]+'</small></span><span class="pv-what">'+esc(d.t||'혜택')+'</span>'+(d.d===today?'<em>오늘</em>':'')+'</li>';}).join('')+'</ol>';
  }
  function priceHtml(esc,e,ctx){
    const list=(e.products||[]).map(id=>(ctx.products||[]).find(p=>p.id===id)).filter(p=>p&&p.price);
    if(!list.length)return '';
    const won=n=>Number(n).toLocaleString('ko-KR')+'원';
    return '<table class="pv-price"><caption class="sr">구성별 행사 가격</caption><thead><tr><th scope="col">구성</th><th scope="col">정가</th><th scope="col">행사가</th></tr></thead><tbody>'+
      list.map(p=>'<tr><th scope="row">'+esc(p.name)+'</th><td>'+(p.listPrice?'<s>'+won(p.listPrice)+'</s>':'—')+'</td><td><b>'+won(p.price)+'</b>'+
        (p.listPrice?' <span class="pv-rate"><span class="sr">할인율 </span>'+Math.round((1-p.price/p.listPrice)*100)+'%</span>':'')+'</td></tr>').join('')+'</tbody></table>';
  }
  // Key visual. opts: {href, image (src html), compact, today}
  function kv(e,ctx,opts={}){
    const esc=ctx.esc,p=e.promo,today=opts.today||ctx.today,look=p.look;
    const cond=conditionLine(e);
    const kick=p.kicker?'<p class="pv-kicker">'+esc(p.kicker)+'</p>':'';
    const hero=p.hero?'<p class="pv-hero">'+heroValue(esc,p.hero)+(p.heroLabel?'<span class="pv-hero-l">'+esc(p.heroLabel)+'</span>':'')+'</p>':'';
    const head=p.headline?'<h1 class="pv-head">'+esc(p.headline)+'</h1>':'<h1 class="pv-head">'+esc(e.title||'이벤트')+'</h1>';
    const condP=cond?'<p class="pv-cond">'+esc(cond)+'</p>':'';
    const button=opts.href?'<a class="pv-cta" href="'+esc(opts.href)+'">'+esc(cta(e))+'</a>':'';
    const count=ctx.static?'':countdownHtml(esc,e,today); // a static export would freeze the clock
    let body;
    if(look==='title')body='<p class="pv-title">'+esc(p.kicker||e.title||'')+'</p>'+(p.hero?'<p class="pv-hero is-line">'+heroValue(esc,p.hero)+(p.heroLabel?'<span class="pv-hero-l">'+esc(p.heroLabel)+'</span>':'')+'</p>':'')+
      (p.headline?'<h1 class="pv-head">'+esc(p.headline)+'</h1>':'<h1 class="sr">'+esc(e.title||'이벤트')+'</h1>');
    else if(look==='season')body='<p class="pv-greet">'+esc(p.kicker||e.title||'')+'</p>'+head+(p.hero?'<p class="pv-sub">'+esc(p.hero+(p.heroLabel?' '+p.heroLabel:''))+'</p>':'');
    else if(look==='last'){const n=left(e,today);
      body='<p class="pv-last">'+(n===0?'오늘 마감':n===1?'내일 마감':n!==null&&n>1?'D-'+n:'마감 임박')+'</p>'+hero+'<h1 class="sr">'+esc(e.title||'이벤트')+'</h1>';}
    else if(look==='product')body=kick+head+(p.hero?'<p class="pv-pill">'+esc(p.hero+(p.heroLabel?' '+p.heroLabel:''))+'</p>':'');
    else body=kick+hero+head;
    // Desktop only for type-led looks: the photo fills the empty half, the number stays the single hero.
    const media=look==='product'?'<div class="pv-media">'+(opts.image||'')+'</div>':opts.image&&['number','title','season','last'].includes(look)?'<div class="pv-media pv-side" aria-hidden="true">'+opts.image+'</div>':'';
    const extra=look==='calendar'?calendarHtml(esc,e,today):look==='price'?priceHtml(esc,e,ctx):'';
    return '<section class="pv pv--'+look+(media&&look!=='product'?' has-side':'')+'"'+style(p)+' aria-label="'+esc(e.title||'이벤트')+' 행사 안내">'+media+
      '<div class="pv-copy">'+body+(look==='last'?'':condP)+(look==='last'&&cond&&!count?'<p class="pv-cond">'+esc(conditions(e)[0]||'')+'</p>':'')+count+button+'</div>'+extra+'</section>';
  }
  // Coupon card: the coupon itself is the hero; how to get it stays on the same card.
  function coupon(e,ctx,buttonHtml){
    const esc=ctx.esc,p=e.promo;
    // The coupon's own value: a benefit named like a coupon, else the hero number of a coupon event.
    const own=p.benefits.find(b=>b.v&&/쿠폰|coupon/i.test(b.t));
    const value=own?own.v:p.purpose==='coupon'?p.hero:'',label=own?own.t:p.heroLabel||'쿠폰';
    if(!buttonHtml&&!value)return '';
    const cond=conditionLine(e);
    return '<div class="pv-coupon"'+style(p)+'><div class="pv-coupon-v">'+(value?'<p class="pv-hero">'+heroValue(esc,value)+'</p>':'<p class="pv-hero"><b>쿠폰</b></p>')+
      '<span>'+esc(label)+'</span></div><div class="pv-coupon-c"><strong>'+esc(label+(value?' '+value:''))+'</strong>'+
      (cond?'<p>'+esc(cond)+'</p>':'')+(buttonHtml||'')+'</div></div>';
  }
  function badge(e,esc){return e.promo&&e.promo.badge?'<span class="pv-badge"'+style(e.promo)+'>'+esc(e.promo.badge)+'</span>':'';}

  // ---- 3-second check (mall-design-expert 20 §10) ----
  function check(e,today,opt={}){
    const p=e.promo,out=[];
    if(!has(p))return [{level:'info',text:'키비주얼 문구(행사명 · 주인공 숫자 · 헤드라인)를 입력하면 배너가 자동으로 그려집니다.'}];
    const add=(level,text)=>out.push({level,text});
    if(!p.hero&&['number','last','title'].includes(p.look))add('warn','주인공 숫자가 없습니다. 할인율 · 가격 · 쿠폰 금액 중 하나를 가장 크게 두세요.');
    if(p.hero&&p.look==='product'&&p.kicker&&p.kicker.length>14)add('info','제품 컷형은 제품이 주인공입니다. 행사명은 짧게 두세요.');
    if(p.headline.length>18)add('warn','헤드라인이 '+p.headline.length+'자입니다. 모바일에서 두 줄을 넘을 수 있습니다(18자 이내 권장).');
    if(!e.end)add('warn','종료일이 없습니다. "언제까지"가 3초 안에 읽혀야 합니다.');
    if(p.benefits.filter(b=>b.v).length>1&&!p.stack)add('warn','혜택이 여러 개입니다. 중복 적용 여부를 정하세요. 정하지 않으면 더한 것처럼 보일 수 있습니다.');
    if(p.stack==='no'&&p.benefits.filter(b=>b.v).length>1)add('info','중복 적용 불가: 혜택 사이를 "또는"으로 표시합니다.');
    if(p.cta&&!/(기|요|자)$/.test(p.cta))add('warn','버튼 문구를 동사형으로 바꾸세요: "'+p.cta+'" → 예) 쿠폰 받기, 지금 보기');
    if(p.countdown){const n=left(e,today);
      if(n===null)add('warn','카운트다운은 종료일이 있어야 보입니다.');
      else if(n>1)add('info','카운트다운은 마감 1~2일 전(종료 '+md(e.end)+')부터만 보입니다. 지금은 숨겨집니다.');}
    if(p.look==='product'&&!opt.hasImage)add('warn','제품 컷형인데 배너 사진과 대상 상품 사진이 없습니다.');
    if(p.look==='calendar'&&!p.days.some(d=>d.d))add('warn','달력형인데 날짜별 혜택이 없습니다.');
    if(p.look==='price'&&!(e.products||[]).length)add('warn','가격표형인데 대상 상품이 없습니다.');
    if(p.color&&contrast(p.color,onColor(p.color))<4.5)add('warn','키 컬러와 글자 대비가 '+contrast(p.color,onColor(p.color)).toFixed(2)+':1입니다(4.5 이상 권장).');
    if(!(e.caution||'').trim())add('warn','유의사항이 비어 있습니다. 지급 시점, 조기 종료, 중복 사용 조건을 적으세요.');
    (opt.wording||[]).forEach(w=>add('warn','[규제 확인 필요] '+w));
    return out;
  }

  // Countdown in the store; the static export keeps the "23:59 마감" text.
  function mount(root){
    if(!root)return;
    const clocks=[...root.querySelectorAll('[data-pv-end]')];
    if(!clocks.length)return;
    const two=n=>String(n).padStart(2,'0');
    const tick=()=>{let live=0;clocks.forEach(el=>{const ms=new Date(el.dataset.pvEnd).getTime()-Date.now(),b=el.querySelector('[data-pv-clock]');
      if(!b)return;if(ms<=0){b.textContent='종료';return;}live++;
      const s=Math.floor(ms/1000),h=Math.floor(s/3600);b.textContent=(h>=24?Math.floor(h/24)+'일 ':'')+two(h%24)+':'+two(Math.floor(s/60)%60)+':'+two(s%60);});
      if(live&&root.isConnected)setTimeout(tick,1000);};
    tick();
  }

  const css=`
.pv{--pv:var(--accent);--pv-on:var(--onAccent);position:relative;display:grid;gap:20px;overflow:hidden;border-radius:var(--rLg);background:var(--pv);color:var(--pv-on);padding:clamp(28px,6vw,56px) clamp(22px,5vw,56px);isolation:isolate}
.pv-copy{display:grid;gap:10px;justify-items:start;align-content:center;min-width:0}
.pv-kicker{font-weight:800;font-size:.9375rem;letter-spacing:-.01em;opacity:.92}
.pv-hero{display:flex;align-items:baseline;flex-wrap:wrap;gap:2px 10px;margin:0;line-height:.9}
.pv-hero b{font:900 clamp(4.5rem,24vw,9rem)/.9 var(--heading);letter-spacing:-.06em}
.pv-hero small{font:800 clamp(2rem,10vw,3.75rem)/1 var(--heading);letter-spacing:-.04em}
.pv-hero-l{align-self:center;font:800 clamp(1.125rem,4.6vw,1.5rem)/1.2 var(--heading)}
.pv-hero.is-line b{font-size:clamp(3rem,15vw,5.5rem)}
.pv-head{margin:4px 0 0;font:800 clamp(1.375rem,5.6vw,2.25rem)/1.25 var(--heading);letter-spacing:-.03em;color:inherit;text-wrap:balance}
.pv-cond{display:inline-flex;flex-wrap:wrap;gap:4px;margin-top:4px;padding:6px 12px;border-radius:999px;background:color-mix(in srgb,var(--pv-on) 14%,transparent);font-size:.875rem;font-weight:700}
.pv-cta{display:inline-flex;align-items:center;justify-content:center;min-height:48px;margin-top:10px;padding:0 24px;border-radius:var(--rMd);background:var(--pv-on);color:var(--pv);font-weight:800;font-size:1rem;text-decoration:none}
.pv-cta:hover{opacity:.92}.pv-cta:focus-visible{outline:3px solid var(--pv-on);outline-offset:3px}
.pv-title{margin:0;font:900 clamp(3rem,16vw,7rem)/.95 var(--heading);letter-spacing:-.05em;text-wrap:balance}
.pv-greet{margin:0;font:800 clamp(2.5rem,12vw,5rem)/1 var(--heading);letter-spacing:-.04em}
.pv-sub{font-weight:800;font-size:1.125rem}
.pv-last{margin:0;display:inline-block;padding:6px 14px;border-radius:999px;background:var(--pv-on);color:var(--pv);font-weight:900;font-size:1.125rem}
.pv-pill{display:inline-block;padding:6px 14px;border-radius:999px;background:var(--pv-on);color:var(--pv);font-weight:800}
.pv--product{padding:0;background:var(--wash);color:var(--ink);gap:0}
.pv--product .pv-media img,.pv--product .pv-media .ph{display:block;width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:0}
.pv--product .pv-copy{padding:24px clamp(22px,5vw,48px) 32px}
.pv--product .pv-kicker{color:var(--muted)}
.pv--product .pv-pill{background:var(--pv);color:var(--pv-on)}
.pv--product .pv-cond{background:var(--surface);color:var(--ink)}
.pv--product .pv-cta{background:var(--pv);color:var(--pv-on)}
.pv-side{display:none}
.pv-count{display:flex;align-items:center;gap:10px;margin-top:6px;font-weight:700}
.pv-count b{font:800 1.5rem/1 var(--heading);font-variant-numeric:tabular-nums;min-width:6ch;letter-spacing:-.02em}
.pv-cal{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px}
.pv-day{position:relative;display:grid;gap:6px;padding:12px;border-radius:var(--rMd);background:color-mix(in srgb,var(--pv-on) 12%,transparent)}
.pv-day.is-today{background:var(--pv-on);color:var(--pv)}
.pv-day.is-past{opacity:.55}
.pv-date b{font:900 1.375rem/1 var(--heading);letter-spacing:-.03em}.pv-date small{margin-left:4px;font-weight:700;font-size:.75rem}
.pv-what{font-weight:700;font-size:.875rem;line-height:1.35}
.pv-day em{position:absolute;top:10px;right:10px;font-style:normal;font-size:.6875rem;font-weight:800;padding:2px 6px;border-radius:999px;background:var(--pv);color:var(--pv-on)}
.pv-price{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;background:var(--surface);color:var(--ink);border-radius:var(--rMd);overflow:hidden;font-size:.9375rem}
.pv-price th,.pv-price td{padding:12px 14px;border-bottom:1px solid var(--line);text-align:left}
.pv-price thead th{font-size:.8125rem;color:var(--muted);font-weight:700}
.pv-price td{white-space:nowrap}.pv-price td:last-child{text-align:right}
@media (max-width:480px){.pv-price{font-size:.8125rem}.pv-price th,.pv-price td{padding:10px 8px}.pv-price b{font-size:.9375rem}}.pv-price s{color:var(--muted)}
.pv-price b{font-weight:900;font-size:1.0625rem}.pv-rate{color:var(--pv);font-weight:900;margin-left:4px}
.pv-coupon{--pv:var(--accent);--pv-on:var(--onAccent);display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.3fr);border-radius:var(--rLg);overflow:hidden;border:2px solid var(--pv);background:var(--surface)}
.pv-coupon-v{position:relative;display:grid;align-content:center;justify-items:start;gap:6px;padding:22px clamp(16px,4vw,28px);background:var(--pv);color:var(--pv-on)}
.pv-coupon-v::after{content:"";position:absolute;top:10px;bottom:10px;right:-1px;border-right:3px dotted var(--surface)}
.pv-coupon-v .pv-hero b{font-size:clamp(2.75rem,12vw,4.5rem)}
.pv-coupon-v .pv-hero small{font-size:clamp(1.25rem,5vw,1.75rem)}
.pv-coupon-v span{font-weight:800;font-size:.9375rem}
.pv-coupon-c{display:grid;align-content:center;gap:8px;padding:20px clamp(16px,4vw,28px)}
.pv-coupon-c strong{font:800 1.125rem/1.35 var(--heading)}
.pv-coupon-c p{color:var(--muted);font-size:.875rem;font-weight:600}
.pv-coupon-c .btn{justify-self:start}
.pv-stack-wrap{display:grid;gap:10px}
.pv-stack{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.pv-ben{display:grid;gap:2px;justify-items:center;min-width:88px;padding:14px 16px;border-radius:var(--rMd);background:var(--wash);text-align:center}
.pv-ben span{font-size:.8125rem;font-weight:700;color:var(--muted)}
.pv-ben b{font:900 1.5rem/1.1 var(--heading);letter-spacing:-.03em;color:var(--ink)}
.pv-join{font:900 1.25rem/1 var(--heading);color:var(--muted)}
.pv-final{font-weight:800;font-size:1rem}
.pv-note{font-size:.8125rem;color:var(--muted)}
.pv-badge{--pv:var(--accent);--pv-on:var(--onAccent);position:absolute;left:8px;bottom:8px;z-index:1;padding:3px 8px;border-radius:999px;background:var(--pv);color:var(--pv-on);font-size:.75rem;font-weight:800;line-height:1.4}
.pv-strip{display:flex;align-items:center;justify-content:center;gap:4px;min-height:44px;padding:0 4px 0 12px;background:var(--ink);color:var(--page);font-size:.8125rem;font-weight:700}
.pv-strip a,.pv-strip-t{flex:1;min-width:0;display:block;line-height:44px;min-height:44px;color:inherit;text-decoration:none;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pv-strip a:hover{text-decoration:underline}
.pv-strip-t{padding:0;border:0;background:transparent;color:inherit;font:inherit;cursor:pointer;text-align:center}
.pv-strip button[data-action=hide-strip]{flex:none;display:grid;place-items:center;width:44px;height:44px;border:0;border-radius:0;background:transparent;color:inherit;font-size:1.125rem;cursor:pointer;transition:background-color .15s}
.pv-strip button[data-action=hide-strip]:hover{background:color-mix(in srgb,var(--page) 16%,transparent)}
.pv-strip button:focus-visible,.pv-strip a:focus-visible{outline:2px solid var(--page);outline-offset:-3px}
@media (min-width:760px){
  .pv{grid-template-columns:minmax(0,1fr)}
  .pv--product{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);align-items:center}
  .pv--product .pv-media img,.pv--product .pv-media .ph{aspect-ratio:4/3.4}
  .pv--calendar,.pv--price{grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);align-items:center}
  .pv.has-side{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);align-items:center;column-gap:clamp(24px,4vw,56px)}
  .pv.has-side .pv-side{display:block;order:2;align-self:stretch}
  .pv-side img,.pv-side .ph{display:block;width:100%;height:100%;min-height:280px;max-height:420px;object-fit:cover;border-radius:var(--rMd)}
}
@media (max-width:420px){.pv-coupon{grid-template-columns:1fr}.pv-coupon-v::after{display:none}}
`;
  return {PURPOSES,LOOKS,LIMIT,normalize,has,conditions,conditionLine,cta,left,countdownOn,stripText,kv,coupon,stackHtml,calendarHtml,badge,check,mount,css,onColor,contrast};
}
if(typeof module==='object'&&module.exports)module.exports=StudioPromoKit;
else{globalThis.StudioPromoKit=StudioPromoKit;}
