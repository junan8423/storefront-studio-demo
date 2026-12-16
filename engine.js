(function (root) {
  'use strict';
  // Detail sections live in sections.js; engine.build() embeds the same kit into the store page.
  const sectionKit=typeof root.StudioSectionKit==='function'?root.StudioSectionKit:typeof require==='function'?require('./sections.js'):null;
  const kit=sectionKit?sectionKit():null;
  const promoKitSource=typeof root.StudioPromoKit==='function'?root.StudioPromoKit:typeof require==='function'?require('./promo.js'):null;
  const pageKitSource=typeof root.StudioPageKit==='function'?root.StudioPageKit:typeof require==='function'?require('./pages.js'):null;
  const pageKit=pageKitSource?pageKitSource():null;
  const shopKitSource=typeof root.StudioShopKit==='function'?root.StudioShopKit:typeof require==='function'?require('./shop.js'):null;
  const shopKit=shopKitSource?shopKitSource():null;
  const memberKitSource=typeof root.StudioMemberKit==='function'?root.StudioMemberKit:typeof require==='function'?require('./member.js'):null;
  const memberKit=memberKitSource?memberKitSource():null;
  const infoKitSource=typeof root.StudioInfoKit==='function'?root.StudioInfoKit:typeof require==='function'?require('./info.js'):null;
  const infoKit=infoKitSource?infoKitSource():null;
  const bannerKitSource=typeof root.StudioBannerKit==='function'?root.StudioBannerKit:typeof require==='function'?require('./banner.js'):null;
  // 3번 content pipeline requests and applied originals (creative.js). Studio-only data, never in the store page.
  const creativeKitSource=typeof root.StudioCreativeKit==='function'?root.StudioCreativeKit:typeof require==='function'?require('./creative.js'):null;
  const creativeKit=creativeKitSource?creativeKitSource():null;
  const bannerKit=bannerKitSource?bannerKitSource():null;
  // Colour roles: page (bg), surface, wash (surface-muted), ink (text), muted, line (border), accent (primary).
  // Derived in tokens(): onAccent, accentHover, focus, danger, success.
  const palettes = {
    sage:     {name:'세이지 그린', colors:['#f6f7f2','#ffffff','#e4eadb','#1e2a22','#535f56','#c9d1c1','#2e5a3f']},
    clear:    {name:'클리어 블루', colors:['#ffffff','#f7fafd','#eaf1f8','#0f1b2a','#4a5a6e','#d3dde8','#0b5cad']},
    commerce: {name:'모노 커머스', colors:['#ffffff','#ffffff','#f2f4f6','#191f28','#5b6470','#dde1e6','#191f28']},
    sale:     {name:'세일 옐로', colors:['#ffffff','#ffffff','#ffe14d','#111111','#4d4d4d','#d9d9d9','#c4001a']},
    stone:    {name:'스톤 페이퍼', colors:['#f2f0eb','#fbfaf7','#e2ded5','#22201c','#5c5850','#cfc9bd','#2f4858']},
    gallery:  {name:'갤러리 그레이', colors:['#ececea','#f7f7f5','#dcdcd8','#141414','#575757','#bdbdb8','#141414']},
    tech:     {name:'테크 틸', colors:['#f5f7f9','#ffffff','#e6ecf1','#13202b','#4e5d6b','#c5d0da','#0c6b59']},
    amber:    {name:'앰버 데일리', colors:['#ffffff','#fffaf2','#ffebc7','#24190a','#5e5040','#eadfcb','#a04a00']},
    blush:    {name:'블러시 버건디', colors:['#fbf6f5','#ffffff','#f2e1df','#2a1a1e','#6b5358','#e2cccb','#8a1c3f']},
    olive:    {name:'올리브 공방', colors:['#faf8f2','#ffffff','#ede9d8','#24231b','#5c5a4c','#d9d4bf','#55560f']},
    // Earlier themes stay valid for saved projects. Missing roles are derived.
    botanical:{name:'보태니컬 · 세이지 (이전)', legacy:true, colors:['#faf9f1',,'#e8edda','#222f26',,,'#254731']},
    aquatic:  {name:'워터리 · 블루 (이전)', legacy:true, colors:['#f7fbfe',,'#e0eff5','#18313f',,,'#174e6c']},
    atelier:  {name:'아틀리에 · 피치 (이전)', legacy:true, colors:['#fdf8f3',,'#f5e5dc','#3d2b29',,,'#763e43']},
    mono:     {name:'미니멀 · 흑백 (이전)', legacy:true, colors:['#ffffff',,'#f2f2f2','#161616',,,'#181818']},
    night:    {name:'나이트 · 골드 (이전)', legacy:true, colors:['#14151b',,'#242630','#fbfbff',,,'#f2c77c']},
    clay:     {name:'내추럴 · 테라코타 (이전)', legacy:true, colors:['#fffbf5',,'#f2e7db','#302722',,,'#913d24']}
  };
  const roles=['page','surface','wash','ink','muted','line','accent'];
  const fonts={
    pretendard:{label:'Pretendard',stack:'"Pretendard Variable",Pretendard,system-ui,"Malgun Gothic",sans-serif',weight:760,
      href:'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css'},
    suit:{label:'SUIT',stack:'"SUIT Variable",SUIT,system-ui,"Malgun Gothic",sans-serif',weight:760,
      href:'https://cdn.jsdelivr.net/gh/sun-typeface/SUIT@2/fonts/variable/woff2/SUIT-Variable.css'},
    wanted:{label:'원티드 산스',stack:'"Wanted Sans Variable","Wanted Sans","Pretendard Variable",Pretendard,system-ui,"Malgun Gothic",sans-serif',weight:720,
      href:'https://cdn.jsdelivr.net/gh/wanteddev/wanted-sans@v1.0.3/packages/wanted-sans/fonts/webfonts/variable/split/WantedSansVariable.min.css'},
    plex:{label:'IBM Plex Sans KR',stack:'"IBM Plex Sans KR",Pretendard,system-ui,"Malgun Gothic",sans-serif',weight:600,google:'IBM+Plex+Sans+KR:wght@400;500;600'},
    noto:{label:'Noto Sans KR',stack:'"Noto Sans KR","Malgun Gothic",system-ui,sans-serif',weight:700,google:'Noto+Sans+KR:wght@400;500;700'},
    dodum:{label:'고운돋움',stack:'"Gowun Dodum",Pretendard,"Malgun Gothic",sans-serif',weight:400,google:'Gowun+Dodum'},
    blackhan:{label:'검은고딕 (Black Han Sans)',stack:'"Black Han Sans",Pretendard,"Malgun Gothic",sans-serif',weight:400,google:'Black+Han+Sans',display:true},
    gowun:{label:'고운바탕 (명조)',stack:'"Gowun Batang","Noto Serif KR",Batang,serif',weight:700,google:'Gowun+Batang:wght@400;700'},
    hahmlet:{label:'함렛 (명조)',stack:'Hahmlet,"Noto Serif KR",Batang,serif',weight:600,google:'Hahmlet:wght@400;600;700'},
    myeongjo:{label:'나눔명조 (명조)',stack:'"Nanum Myeongjo","Noto Serif KR",Batang,serif',weight:700,google:'Nanum+Myeongjo:wght@400;700'},
    book:{label:'Noto Serif KR (명조)',stack:'"Noto Serif KR",Batang,serif',weight:600,google:'Noto+Serif+KR:wght@400;600'},
    editorial:{label:'Playfair Display (명조)',stack:'"Playfair Display","Noto Serif KR",Batang,serif',weight:500,google:'Playfair+Display:wght@400;500&family=Noto+Serif+KR:wght@400;600'},
    inter:{label:'Inter',stack:'Inter,"Pretendard Variable",Pretendard,system-ui,"Malgun Gothic",sans-serif',weight:700,google:'Inter:wght@400;600;700'},
    system:{label:'시스템 고딕',stack:'system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif',weight:700},
    custom:{label:'브랜드 웹폰트',stack:'"StudioBrand",system-ui,"Malgun Gothic",sans-serif',weight:600}
  };
  const hex=value=>typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value);
  function luminance(color){
    return color.slice(1).match(/../g).reduce((sum,v,i)=>{
      const s=parseInt(v,16)/255;
      return sum+[.2126,.7152,.0722][i]*(s<=.04045?s/12.92:((s+.055)/1.055)**2.4);
    },0);
  }
  function contrast(a,b){
    const l=luminance(a),r=luminance(b);
    return (Math.max(l,r)+.05)/(Math.min(l,r)+.05);
  }
  function mix(a,b,amount){
    const pa=a.slice(1).match(/../g).map(v=>parseInt(v,16)),pb=b.slice(1).match(/../g).map(v=>parseInt(v,16));
    return '#'+pa.map((v,i)=>Math.round(v+(pb[i]-v)*amount).toString(16).padStart(2,'0')).join('');
  }
  function fontRule(data,src=data.fontData){
    return data.fontData?'@font-face{font-family:StudioBrand;src:url("'+src+'") format("woff2");font-display:swap;}':'';
  }
  const stages = ['draft','review','delivered'];
  // Each template is a different kind of store, not a variation of one home page.
  const templates=[
    {id:'launch',name:'브랜드 런칭',use:'신규 D2C 브랜드',description:'큰 사진과 브랜드 한 문장으로 시작해 대표 상품 3개와 브랜드 이야기로 이어집니다.',
      defaults:{theme:'sage',typeface:'wanted',bodyFont:'pretendard',rounded:'square',density:'regular'},fields:[]},
    {id:'landing',name:'단일 상품 랜딩',use:'주력 상품 하나 · 광고 유입',description:'상품 한 개의 가격과 구매 버튼을 첫 화면에 두고, 특징·사용법·질문을 읽는 동안 구매 영역이 따라옵니다.',
      defaults:{theme:'clear',typeface:'pretendard',bodyFont:'pretendard',rounded:'round',density:'regular'},fields:['leadProduct']},
    {id:'mall',name:'카테고리 몰',use:'상품 수가 많은 종합몰',description:'검색창과 카테고리 탭, 정렬로 많은 상품을 빠르게 좁혀 봅니다. 할인율과 품절이 목록에서 바로 보입니다.',
      defaults:{theme:'commerce',typeface:'suit',bodyFont:'suit',rounded:'soft',density:'compact'},fields:[]},
    {id:'sale',name:'기획전 · 세일',use:'시즌 행사 · 쿠폰',description:'행사 기간과 남은 날, 쿠폰 받기를 첫 화면에 크게 두고 할인율이 큰 상품부터 보여줍니다.',
      defaults:{theme:'sale',typeface:'pretendard',bodyFont:'pretendard',rounded:'square',density:'compact'},fields:['eventStart','eventEnd','coupon']},
    {id:'editorial',name:'에디토리얼',use:'라이프스타일 · 브랜드 저널',description:'사진과 글을 먼저 읽고, 글 옆에 따라오는 제품 목록에서 바로 상세로 이동합니다.',
      defaults:{theme:'stone',typeface:'suit',bodyFont:'pretendard',rounded:'square',density:'regular'},fields:[]},
    {id:'lookbook',name:'룩북 갤러리',use:'패션 · 리빙',description:'크기가 다른 사진을 격자로 엮고 글은 최소로 둡니다. 사진 아래 상품명과 가격에서 상세로 이동합니다.',
      defaults:{theme:'gallery',typeface:'inter',bodyFont:'pretendard',rounded:'square',density:'compact'},fields:[]},
    {id:'spec',name:'사양 · 가격표',use:'전자 · 식품 · 규격품',description:'규격, 판매가, 단위 가격을 표로 정렬하고 최대 세 상품을 골라 나란히 비교합니다.',
      defaults:{theme:'tech',typeface:'plex',bodyFont:'plex',rounded:'soft',density:'compact'},fields:[]},
    {id:'subscribe',name:'정기배송',use:'소모품 · 구독',description:'상품과 배송 주기, 수량을 고르면 회차별 금액과 할인이 바로 계산됩니다.',
      defaults:{theme:'amber',typeface:'pretendard',bodyFont:'pretendard',rounded:'round',density:'regular'},fields:['cycles','subscribeDiscount','subscribeNote']},
    {id:'gift',name:'선물 큐레이션',use:'선물 세트 · 명절',description:'가격대 버튼으로 선물을 고르고, 포장과 메시지 카드 안내를 함께 보여줍니다.',
      defaults:{theme:'blush',typeface:'wanted',bodyFont:'pretendard',rounded:'soft',density:'regular'},fields:['giftNote']},
    {id:'local',name:'소상공인 원페이지',use:'공방 · 베이커리 · 매장',description:'소개, 상품, 오시는 길, 문의를 한 페이지에 담고 위쪽 메뉴로 바로 이동합니다.',
      defaults:{theme:'olive',typeface:'pretendard',bodyFont:'pretendard',rounded:'soft',density:'regular'},fields:['address','hours','phone','mapUrl']}
  ];
  // Industries change what a product needs to say: section labels, the legally required
  // product information (상품 정보 고시), purchase options and which templates suit it.
  const infoLabels={expiry:'사용기한 또는 개봉 후 사용기간',madeIn:'제조국',maker:'제조자 · 수입자',caution:'사용 시 주의사항',
    origin:'원재료와 원산지',shelfLife:'소비기한',storage:'보관 방법',allergen:'알레르기 유발 성분',
    material:'소재 · 혼용률',care:'세탁 · 관리 방법',sizeGuide:'사이즈표',dimension:'크기 · 무게',
    model:'모델명',cert:'KC 인증 번호',power:'정격전압 · 소비전력',released:'출시 연월',warranty:'품질보증 기준 · A/S 연락처',
    // Health functional food: the e-commerce product notice items (상품정보제공고시 건강기능식품) plus the ad review number.
    function:'기능정보 (식약처 인정 기능성 내용)',intake:'섭취량 · 섭취 방법',hfCaution:'섭취 시 주의사항 · 부작용 발생 가능성',nutrition:'영양정보',
    materials:'원료명 및 함량',packUnit:'포장 단위별 내용물의 용량(중량) · 수량',makerAddr:'제조업소의 명칭과 소재지',safety:'소비자 안전을 위한 주의사항',
    gmo:'유전자변형건강기능식품 표시',csPhone:'소비자 상담 관련 전화번호',reviewNo:'표시 · 광고 심의번호'};
  // Fixed wording the law asks for on every health functional food (질병의 예방·치료를 위한 의약품이 아니라는 표현).
  const hfNotDrug='본 제품은 질병의 예방 및 치료를 위한 의약품이 아닙니다.';
  const hfImported='수입식품안전관리 특별법에 따른 수입신고를 필함';
  const infoKeys=Object.keys(infoLabels);
  const industries={
    beauty:{style:'editorial',detail:['story-a','story-b','basic-a'],label:'뷰티',volume:'용량',templates:['launch','landing','subscribe','gift'],options:[],
      sections:{description:'제품 소개',ingredients:'주요 성분과 특징',concerns:'이런 분께 권해요',texture:'제형과 사용감',application:'사용 방법',routine:'함께 쓰는 순서',faq:'자주 묻는 질문'},
      info:['expiry','madeIn','maker','caution']},
    food:{style:'band',detail:['use-a','story-a','basic-b'],label:'식품',volume:'내용량',templates:['subscribe','gift','local','spec'],options:[],
      sections:{description:'상품 소개',ingredients:'원재료와 특징',concerns:'이렇게 즐겨요',texture:'맛과 식감',application:'보관과 섭취 방법',routine:'함께 먹으면 좋은 것',faq:'자주 묻는 질문'},
      info:['origin','shelfLife','storage','allergen','maker']},
    fashion:{style:'editorial',detail:['gallery-a','gallery-b','basic-b'],label:'패션',volume:'핏 · 구성',templates:['lookbook','mall','sale','editorial'],options:['사이즈','색상'],
      sections:{description:'상품 소개',ingredients:'소재와 특징',concerns:'이런 분께 권해요',texture:'핏과 착용감',application:'세탁과 관리',routine:'코디 제안',faq:'자주 묻는 질문'},
      info:['material','care','sizeGuide','madeIn','maker']},
    living:{style:'editorial',detail:['use-b','gallery-b','story-b'],label:'리빙',volume:'크기 · 용량',templates:['editorial','launch','gift','lookbook'],options:['색상'],
      sections:{description:'상품 소개',ingredients:'소재와 특징',concerns:'이런 공간에 어울려요',texture:'질감과 사용감',application:'사용과 관리 방법',routine:'함께 쓰면 좋은 것',faq:'자주 묻는 질문'},
      info:['material','dimension','care','madeIn','maker']},
    tech:{style:'mix',detail:['basic-b','story-b','basic-a'],label:'전자 · 가전',volume:'규격',templates:['spec','landing','mall','sale'],options:['색상'],
      sections:{description:'상품 소개',ingredients:'주요 사양과 특징',concerns:'이런 분께 권해요',texture:'사용 환경',application:'연결과 사용 방법',routine:'구성품',faq:'자주 묻는 질문'},
      info:['model','cert','power','dimension','released','madeIn','warranty']},
    health:{style:'mix',detail:['basic-b','story-a','use-a'],label:'건강기능식품',volume:'내용량 · 섭취 기간',templates:['subscribe','landing','launch','spec'],options:[],
      sections:{description:'제품 소개',ingredients:'원료와 함량',concerns:'이런 분께 권해요',texture:'제형과 섭취감',application:'섭취 방법',routine:'함께 챙기면 좋은 것',faq:'자주 묻는 질문'},
      info:['function','intake','hfCaution','nutrition','materials','packUnit','shelfLife','storage','makerAddr','safety','gmo','csPhone','reviewNo'],
      // Products marked 일반식품 in a health store follow the food notice and food wording rules.
      foodInfo:['origin','shelfLife','storage','allergen','maker']},
    other:{detail:['basic-a','basic-b','story-a'],label:'기타',volume:'용량 또는 규격',templates:['launch','mall','local'],options:[],
      sections:{description:'상품 소개',ingredients:'주요 특징',concerns:'이런 분께 권해요',texture:'사용감',application:'사용 방법',routine:'함께 쓰면 좋은 것',faq:'자주 묻는 질문'},
      info:['madeIn','maker','caution']}
  };
  // Which notice keys a product uses: health stores mix 건강기능식품 and 일반식품.
  const isHf=(industry,product)=>industry==='health'&&(!product||product.foodType!=='food');
  function infoFor(industry,product){
    const kind=industries[industry]||industries.other;
    return industry==='health'&&product&&product.foodType==='food'?kind.foodInfo:kind.info;
  }
  // Required health labels still empty, per product. The review number is reported on its own because
  // the label items alone need no review, but any other ad copy on the page does.
  function healthCheck(project){
    if(project.industry!=='health')return [];
    const phone=(project.pages&&project.pages.cs&&project.pages.cs.phone)||project.phone;
    return (project.products||[]).filter(p=>p.name).map(p=>{
      const hf=p.foodType!=='food';
      const keys=infoFor('health',p).filter(k=>k!=='reviewNo'&&!(k==='csPhone'&&phone));
      return {id:p.id,name:p.name,hf,missing:keys.filter(k=>!p[k]).map(k=>infoLabels[k]),review:hf&&!p.reviewNo,
        ads:(p.sections||[]).length+Object.keys(industries.health.sections).filter(k=>p[k]).length};
    });
  }
  // Detail page layouts: four concepts, each with an A and a B way of reading the same product.
  // guide lists the block titles a new block suggests, in order.
  const detailTemplates=[
    {id:'basic-a',concept:'기본형',name:'기본 A · 나란히',description:'사진과 구매 영역을 나란히 두고 설명을 아래로 이어 씁니다. 상품이 많은 몰에 맞습니다.',guide:['핵심 특징','사용 방법','함께 보면 좋은 정보']},
    {id:'basic-b',concept:'기본형',name:'기본 B · 탭',description:'구매 영역 아래 상세 정보, 상품 정보 고시, 배송·교환, 리뷰 탭이 상단에 붙어 따라옵니다.',guide:['핵심 특징','사용 방법','구성품']},
    {id:'story-a',concept:'스토리형',name:'스토리 A · 긴 세로',description:'가운데 한 줄 폭으로 사진, 제목, 본문을 차례로 읽는 긴 상세페이지입니다.',guide:['한 문장으로 말하는 이 상품','고객이 겪는 불편','이렇게 해결합니다','특징 하나','특징 둘','특징 셋','이런 장면에서 써요','구성과 사양']},
    {id:'story-b',concept:'스토리형',name:'스토리 B · 지그재그',description:'사진과 글이 좌우로 번갈아 나오며 특징을 하나씩 짚습니다.',guide:['첫 번째 특징','두 번째 특징','세 번째 특징','네 번째 특징']},
    {id:'gallery-a',concept:'갤러리형',name:'갤러리 A · 세로 사진',description:'사진을 세로로 쌓고 구매 영역이 스크롤을 따라옵니다. 모바일에서는 사진을 옆으로 넘깁니다.',guide:['착용·사용 사진','디테일','다른 각도','연출 사진']},
    {id:'gallery-b',concept:'갤러리형',name:'갤러리 B · 큰 사진과 썸네일',description:'큰 사진 하나와 썸네일 줄로 사진을 바꿔 보고, 아래 격자에서 설명을 함께 봅니다.',guide:['디테일','다른 각도','연출 사진','크기 비교']},
    {id:'use-a',concept:'활용형',name:'활용 A · 단계',description:'번호를 붙인 순서대로 사진과 설명을 보여줍니다. 레시피와 사용법에 맞습니다.',guide:['준비하기','만들기','곁들이기','마무리']},
    {id:'use-b',concept:'활용형',name:'활용 B · 상황',description:'아침에, 선물로, 여행에서처럼 쓰는 상황별 카드로 보여줍니다.',guide:['아침에','선물로','여행에서','함께 쓰면']}
  ];
  const detailIds=detailTemplates.map(t=>t.id);
  // Detail styles: how the sections look (bands, type weight, cards or rules). Each industry has a default.
  const detailStyles=[
    {id:'basic',name:'기본',description:'섹션을 흰 바탕에 카드로 나열합니다. 이전 화면과 같습니다.'},
    {id:'band',name:'브랜드 밴드',description:'브랜드색 띠와 연한 띠가 번갈아 나오고, 굵은 큰 글자와 숫자로 핵심을 보여 줍니다.'},
    {id:'editorial',name:'에디토리얼',description:'카드 대신 가는 선으로 나누고, 차분한 굵기의 제목과 넉넉한 여백으로 읽힙니다.'},
    {id:'mix',name:'밴드 + 에디토리얼',description:'근거 · 보장은 진한 띠와 큰 숫자로, 목록 · 원료 · 가격은 가는 선으로 정리합니다.'}
  ];
  const styleIds=detailStyles.map(t=>t.id);
  // Ad creative and landing A/B settings (ads tab). Work data only: never part of the store HTML.
  function normalizeAds(source){
    const s=source&&typeof source==='object'?source:{};
    const text=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
    const link=v=>{const t=text(v,500);try{const u=new URL(t);return u.protocol==='https:'||u.protocol==='http:'?u.href:'';}catch{return '';}};
    return {product:text(s.product,40),layout:['photo','split','type'].includes(s.layout)?s.layout:'photo',
      headline:text(s.headline,60),sub:text(s.sub,90),cta:text(s.cta,16),
      showCta:s.showCta===true,showPrice:s.showPrice!==false,showBrand:s.showBrand!==false,
      bTemplate:detailIds.includes(s.bTemplate)?s.bTemplate:'',bLead:text(s.bLead,120),
      storeUrl:link(s.storeUrl),urlA:link(s.urlA),urlB:link(s.urlB),campaign:text(s.campaign,60),
      pixel:/^\d{10,20}$/.test(String(s.pixel||''))?String(s.pixel):''};
  }
  // Saved projects using the earlier ten templates open with the closest new one.
  const legacyTemplates={classic:'launch',panorama:'launch',spotlight:'landing',browse:'mall',journal:'editorial',
    list:'spec',mosaic:'lookbook',collection:'gift',guide:'landing',compare:'spec'};
  const briefKeys=['audience','goal','personality','evidence','mobile','avoid','notes','captures','direction','alternative','assumptions'];
  const referenceKeys=['source','take','omit'];
  const checkCount=10;
  function normalizeBrief(value){
    const fields=(keys,source,max)=>Object.fromEntries(keys.map(key=>[key,clean(source?.[key],max)]));
    const date=clean(value?.statusDate,10);
    return {...fields(briefKeys,value,800),
      status:value?.status==='confirmed'?'confirmed':'proposed',statusDate:/^\d{4}-\d{2}-\d{2}$/.test(date)?date:'',
      references:Array.from({length:3},(_,i)=>fields(referenceKeys,value?.references?.[i],500)),
      checks:Array.from({length:checkCount},(_,i)=>value?.checks?.[i]===true)};
  }
  function tokens(input){
    const palette=(palettes[input.theme]||palettes.sage).colors;
    const base={};
    roles.forEach((key,i)=>{base[key]=hex(input.colors?.[key])?input.colors[key].toLowerCase():palette[i];});
    base.surface=base.surface||base.page;
    if(!base.muted){
      base.muted=mix(base.ink,base.page,.28);
      if(contrast(base.muted,base.page)<4.6)base.muted=base.ink;
    }
    base.line=base.line||mix(base.ink,base.page,.78);
    const dark=luminance(base.page)<.2;
    const onAccent=contrast(base.accent,'#ffffff')>=contrast(base.accent,'#000000')?'#ffffff':'#000000';
    const heading=input.typeface==='sans'?fonts[input.bodyFont]||fonts.pretendard:
      input.typeface==='serif'?{stack:'Georgia,"Batang",serif',weight:500}:fonts[input.typeface]||fonts.pretendard;
    const radius=({square:[0,0,0,0],soft:[4,8,12,8],round:[8,16,24,999]})[input.rounded]||[0,0,0,0];
    return {...base,onAccent,
      accentHover:mix(base.accent,onAccent==='#ffffff'?'#000000':'#ffffff',.14),
      focus:contrast(base.accent,base.page)>=3?base.accent:base.ink,
      danger:dark?'#ff8a7a':'#b42318',success:dark?'#7ad7a4':'#1e7a46',
      heading:heading.stack,headingWeight:String(heading.weight),
      body:(fonts[input.bodyFont]||fonts.pretendard).stack,
      bodySize:({small:'.9375rem',large:'1.125rem'})[input.bodyScale]||'1rem',
      titleScale:({small:'.875',large:'1.125'})[input.titleScale]||'1',
      rSm:radius[0]+'px',rMd:radius[1]+'px',rLg:radius[2]+'px',rBtn:radius[3]+'px',
      space:input.density==='compact'?'12px':'20px'};
  }
  function fontLinks(input){
    const keys=new Set([input.bodyFont,input.typeface==='sans'?input.bodyFont:input.typeface]);
    const google=[...keys].map(key=>fonts[key]?.google).filter(Boolean);
    const direct=[...keys].map(key=>fonts[key]?.href).filter(Boolean);
    return (google.length?'<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'+
      '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family='+google.join('&family=')+'&display=swap">':'')+
      direct.map(href=>'<link rel="stylesheet" href="'+href+'">').join('');
  }
  const detailFields = ['description','ingredients','concerns','texture','application','routine','faq'];
  const imagePattern = /^data:image\/(?:png|jpe?g|webp);base64,[a-z0-9+/]+=*$/i;
  const clean = (value,max=240) => typeof value==='string' ? value.trim().slice(0,max) : '';
  const photo = value => typeof value==='string' && value.length<=2800000 && imagePattern.test(value) ? value : '';
  const integer = (value,max) => Number.isSafeInteger(Number(value)) ? Math.max(0,Math.min(max,Number(value))) : 0;
  const id = value => typeof value==='string' && /^[a-z0-9][a-z0-9-]{0,59}$/i.test(value) ? value : '';
  const day = value => typeof value==='string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !isNaN(Date.parse(value)) ? value : '';
  function normalize(input={}) {
    const source=input && typeof input==='object'?input:{};
    const products=Array.isArray(source.products)?source.products.slice(0,40):[];
    const seen=new Set();
    const fontData=typeof source.fontData==='string'&&source.fontData.length<5600000&&/^data:font\/woff2;base64,d09GM[g-v][A-Za-z0-9+/]+=*$/.test(source.fontData)?source.fontData:'';
    const validFont=key=>typeof key==='string'&&Object.hasOwn(fonts,key)&&(key!=='custom'||fontData);
    const template=legacyTemplates[source.template]||source.template;
    const map=clean(source.mapUrl,500);
    const history=Array.isArray(source.history)?source.history.slice(-40).map(entry=>({date:day(entry?.date),text:clean(entry?.text,160)})).filter(entry=>entry.date&&entry.text):[];
    // Projects saved before detail styles: sections left on 'none' follow the new style.
    const legacyStyle=!styleIds.includes(source.detailStyle);
    // Fonts: templates used serif and handwriting faces by default until 2026-12-15. Projects that still carry
    // one of those old defaults (or no valid choice) move once to the template's sans default; picks made by hand later stay.
    const tpl=templates.find(t=>t.id===template)||templates[0];
    const oldFace={launch:'gowun',sale:'blackhan',editorial:'hahmlet',lookbook:'editorial',gift:'myeongjo',local:'dodum'};
    const fontRev=source.fontRev===2;
    const pickedFace=['sans','serif'].includes(source.typeface)||validFont(source.typeface)?source.typeface:'';
    const typeface=!pickedFace||(!fontRev&&(pickedFace==='serif'||pickedFace===oldFace[tpl.id]))?tpl.defaults.typeface:pickedFace;
    const bodyFont=!validFont(source.bodyFont)||(!fontRev&&source.bodyFont==='book')?tpl.defaults.bodyFont:source.bodyFont;
    const out={
      id:id(source.id), brand:clean(source.brand,60), client:clean(source.client,80),
      project:clean(source.project,80), stage:stages.includes(source.stage)?source.stage:'draft',
      theme:Object.hasOwn(palettes,source.theme)?source.theme:'sage', estimate:integer(source.estimate,1000000000),
      brief:normalizeBrief(source.brief),
      template:templates.some(t=>t.id===template)?template:'launch',
      industry:Object.hasOwn(industries,source.industry)?source.industry:'beauty',
      detailTemplate:detailIds.includes(source.detailTemplate)?source.detailTemplate:'basic-a',
      detailStyle:styleIds.includes(source.detailStyle)?source.detailStyle:(industries[source.industry]||industries.beauty).style||'mix',
      colors:Object.fromEntries(roles.filter(key=>hex(source.colors?.[key])).map(key=>[key,source.colors[key].toLowerCase()])),
      fontData,bodyFont,fontRev:2,
      bodyScale:['small','large'].includes(source.bodyScale)?source.bodyScale:'normal',
      titleScale:['small','large'].includes(source.titleScale)?source.titleScale:'normal',
      typeface,
      rounded:['soft','round'].includes(source.rounded)?source.rounded:'square',
      cafeSequence:integer(source.cafeSequence,99999)||1,
      density:source.density==='compact'?'compact':'regular',cta:clean(source.cta,24),
      mobileOrder:source.mobileOrder==='copy'?'copy':'image',
      headline:clean(source.headline,160), introduction:clean(source.introduction,1200),
      story:clean(source.story,2200), shipping:clean(source.shipping,1800),
      promotion:clean(source.promotion,400), hero:photo(source.hero), storyImage:photo(source.storyImage),
      business:clean(source.business,600),
      leadProduct:id(source.leadProduct),
      eventStart:day(source.eventStart),eventEnd:day(source.eventEnd),coupon:clean(source.coupon,60),
      cycles:clean(source.cycles,60)||'2주, 4주, 8주',subscribeDiscount:integer(source.subscribeDiscount,90),subscribeNote:clean(source.subscribeNote,600),
      giftNote:clean(source.giftNote,600),
      address:clean(source.address,160),hours:clean(source.hours,400),phone:/^[0-9+\-() ]{0,20}$/.test(clean(source.phone,20))?clean(source.phone,20):'',
      mapUrl:/^https:\/\/[^\s"'<>]+$/i.test(map)?map:'',
      history,
      ads:normalizeAds(source.ads),
      feedback:Array.isArray(source.feedback)?source.feedback.slice(-300).map(x=>x&&typeof x==='object'?{id:clean(x.id,40),at:clean(x.at,40),author:clean(x.author,40),
        where:clean(x.where,200),width:integer(x.width,10000),text:clean(x.text,1000),done:x.done===true}:null).filter(x=>x&&x.id&&x.text):[],
      updated:clean(source.updated,40), products:products.map((entry,index)=>{
        const product=entry && typeof entry==='object'?entry:{};
        let productId=id(product.id)||'product-'+(index+1);
        while(seen.has(productId)) productId='p-'+index+'-'+seen.size+'-'+productId.slice(-20);
        seen.add(productId);
        const details=Object.fromEntries(detailFields.map(key=>[key,clean(product[key],1600)]));
        const info=Object.fromEntries(infoKeys.map(key=>[key,clean(product[key],600)]));
        const sections=(kit?kit.normalizeList(product.sections,product.blocks):[]).map(x=>legacyStyle&&x.bg==='none'?{...x,bg:'auto'}:x);
        const opt1=clean(product.opt1,20),opt1Values=clean(product.opt1Values,300),opt2=clean(product.opt2,20),opt2Values=clean(product.opt2Values,300);
        const price=integer(product.price,100000000),listPrice=integer(product.listPrice,100000000);
        return {id:productId,name:clean(product.name,100),category:clean(product.category,60),
          volume:clean(product.volume,60),price,listPrice:listPrice>price?listPrice:0,image:photo(product.image),
          soldOut:product.soldOut===true,benefit:clean(product.benefit,100),opt1,opt1Values,opt2,opt2Values,sections,
          foodType:product.foodType==='food'?'food':'hf',imported:product.imported===true,...details,...info};
      })
    };
    out.banners=bannerKit?bannerKit.normalize(source.banners,{clean,id}):[];
    out.bannerSizes=bannerKit?bannerKit.normalizeSizes(source.bannerSizes,{clean,id}):[];
    if(creativeKit)out.creative=creativeKit.normalize(source.creative,{clean,id});
    out.pages=pageKit?pageKit.normalize(source.pages,{clean,photo,day,id,productIds:out.products.map(p=>p.id),sections:list=>kit?kit.normalizeList(list):[]}):{};
    return out;
  }

  // Runs inside the generated page. Everything it needs comes in config.
  function storefront(config) {
    const d=document;
    const root=d.getElementById('storefront');
    const modal=d.getElementById('shop-dialog');
    const toast=d.getElementById('shop-status');
    const T=config.template;
    const key='studio-cart-'+(config.id||'preview');
    const inPreview=location.protocol==='about:';
    const items=config.products;
    let previewRoute=inPreview?config.startRoute||'':'';
    let cart={},selected=null,qty=1,opener=null,order=[],toastTimer;
    let query='',category='',sort='default',band='',compare=[],buyMode='once',cycleIndex=0,planId='',couponTaken=false,promoHidden=false;
    const find=id=>items.find(p=>p.id===id);
    const productOf=key=>find(String(key).split('::')[0]);
    const optionText=key=>String(key).split('::')[1]||'';
    const store={get(name){try{return localStorage.getItem(key+name);}catch{return null;}},set(name,value){try{localStorage.setItem(key+name,value);}catch{}}};
    try{
      const saved=JSON.parse(store.get('')||'{}');
      for(const [k,n] of Object.entries(saved)){const p=find(String(k).split('::')[0]);if(p&&!p.soldOut&&Number.isInteger(n)&&n>0&&n<=99)cart[k]=n;}
    }catch{}
    // Wishlist, recently viewed and recent search words stay on this device (demo); Cafe24 keeps them per member.
    const listOf=(name,max)=>{try{const v=JSON.parse(store.get(name)||'[]');return Array.isArray(v)?v.filter(x=>typeof x==='string').slice(0,max):[];}catch{return [];}};
    let wish=listOf('-wish',60).filter(id=>find(id)),recent=listOf('-recent',20).filter(id=>find(id)),shopQuery='';
    // Member demo state: login flag, profile (never a password), placed orders, received coupons and the order being written.
    // The studio preview decides the login state itself so it survives re-renders while editing.
    const json=(name,fallback)=>{try{const v=JSON.parse(store.get(name)||'null');return v==null?fallback:v;}catch{return fallback;}};
    let auth=inPreview?config.previewAuth===true:store.get('-auth')==='1';
    let profile=json('-profile',{});if(!profile||typeof profile!=='object'||Array.isArray(profile))profile={};
    if(!Array.isArray(profile.addrs))profile.addrs=[];
    let placed=json('-orders',[]);if(!Array.isArray(placed))placed=[];
    placed=placed.filter(o=>o&&typeof o==='object'&&typeof o.id==='string'&&Array.isArray(o.lines)&&o.sums);
    let couponsTaken=json('-cps',[]);if(!Array.isArray(couponsTaken))couponsTaken=[];
    let pending=json('-co',[]);if(!Array.isArray(pending))pending=[];
    pending=pending.filter(x=>Array.isArray(x)&&productOf(x[0])&&Number.isInteger(x[1]));
    let guestView='',guestCheckout=false;
    const exState={};
    const unpicked=new Set();
    promoHidden=store.get('-promo')===new Date().toDateString();
    couponTaken=store.get('-coupon')==='1';
    const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const won=value=>value.toLocaleString('ko-KR')+'원';
    const count=()=>Object.values(cart).reduce((sum,value)=>sum+value,0);
    const available=items.filter(p=>!p.soldOut);
    const cycles=config.cycles.split(',').map(x=>x.trim()).filter(Boolean).slice(0,4);
    const rate=p=>p.listPrice>p.price?Math.round((1-p.price/p.listPrice)*100):0;
    // Shown only inside the studio preview so missing content is visible while editing, never in the delivered page.
    const need=text=>inPreview?'<p class="need">[콘텐츠 필요] '+esc(text)+'</p>':'';
    const kind=config.industryInfo;
    const sections=Object.entries(kind.sections);
    // Option lists, e.g. 사이즈: S, M, L. Each needs a choice before the product goes to the cart.
    const optionsOf=p=>[[p.opt1,p.opt1Values],[p.opt2,p.opt2Values]].filter(([n,v])=>n&&v)
      .map(([name,values])=>({name,values:values.split(',').map(x=>x.trim()).filter(Boolean).slice(0,12)})).filter(o=>o.values.length);
    let chosen=[];
    // Object particle: 사이즈를, 색상을.
    const obj=word=>{const c=String(word).trim().slice(-1).charCodeAt(0);return word+(c>=0xac00&&c<=0xd7a3&&(c-0xac00)%28?'을':'를');};
    const icons={
      menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
      search:'<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/>',
      bag:'<path d="M5.5 8h13l-1 12h-11z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>',
      account:'<circle cx="12" cy="8" r="3.2"/><path d="M5 20a7 7 0 0 1 14 0"/>',
      chat:'<path d="M12 4a8 8 0 0 0-8 7.5 7 7 0 0 0 3 5.5L6 20l4-1.3a8 8 0 1 0 2-14.7Z"/>',
      close:'<path d="m6 6 12 12M18 6 6 18"/>',minus:'<path d="M6 12h12"/>',plus:'<path d="M6 12h12M12 6v12"/>'
    };
    const icon=name=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>';
    const tool=(action,label,picture)=>'<button type="button" class="icon" data-action="'+action+'" aria-label="'+(action==='cart'?label+' '+count():label)+'">'+icon(picture)+(action==='cart'?'<span class="badge" data-count>'+count()+'</span>':'')+'</button>';
    const image=(source,label,lazy=true)=>source?'<img src="'+source+'" alt="'+esc(label)+'">':
      '<div class="ph" role="img" aria-label="이미지 미등록"><span>이미지 미등록</span></div>';
    const btn=(action,label,extra='')=>'<button type="button" class="btn" data-action="'+action+'"'+extra+'>'+label+'</button>';
    function price(p,size=''){
      const r=rate(p);
      return '<p class="price '+size+'">'+(r?'<s><span class="sr">정가 </span>'+won(p.listPrice)+'</s> <em><span class="sr">할인율 </span>'+r+'%</em> ':'')+
        '<b><span class="sr">판매가 </span>'+won(p.price)+'</b>'+(p.soldOut?' <span class="sold">품절</span>':'')+'</p>';
    }
    const card=(p,lazy=true)=>'<article class="card'+(p.soldOut?' is-sold':'')+'"><a href="#p/'+esc(p.id)+'" data-product>'+
      '<div class="card-media">'+image(p.image,p.name,lazy)+(rate(p)&&!p.soldOut?'<span class="tag">'+rate(p)+'%</span>':'')+(p.soldOut?'':eventBadge(p))+'</div>'+
      '<div class="card-body">'+(p.category?'<small>'+esc(p.category)+'</small>':'')+'<h3>'+esc(p.name)+'</h3>'+price(p)+
      (p.benefit?'<p class="benefit">'+esc(p.benefit)+'</p>':'')+'</div></a></article>';
    const grid=(list,cls='')=>list.length?'<div class="grid '+cls+'">'+list.map(p=>card(p)).join('')+'</div>':'<p class="empty">등록된 상품이 없습니다.</p>';
    const story=()=>config.story?'<section class="story" id="story" aria-labelledby="story-title">'+(config.storyImage?'<div class="story-media">'+image(config.storyImage,config.brand+' 브랜드 이야기')+'</div>':'')+
      '<div class="story-copy"><h2 id="story-title">브랜드 이야기</h2>'+paragraphs(config.story)+'</div></section>':'';
    const paragraphs=text=>String(text).split(/\n{2,}/).map(part=>'<p>'+esc(part)+'</p>').join('');
    const head=(title,id,link)=>'<div class="sec-head"><h2 id="'+id+'">'+title+'</h2>'+(link||'')+'</div>';
    const cta=(href,label,cls='btn')=>'<a class="'+cls+'" href="'+href+'" data-primary>'+esc(label)+'</a>';

    function header(){
      const cart=tool('cart','장바구니','bag');
      if(T==='mall')return '<header class="shop-head mall-head"><a href="#" class="wordmark">'+esc(config.brand)+'</a>'+
        '<form class="mall-search" role="search" data-search><label class="sr" for="mall-q">상품 검색</label><input id="mall-q" type="search" placeholder="상품명이나 유형으로 검색" value="'+esc(query)+'" autocomplete="off">'+
        '<button type="submit" class="icon" aria-label="검색">'+icon('search')+'</button></form><div class="tools">'+tool('account','마이페이지','account')+cart+'</div></header>';
      if(T==='local')return '<header class="shop-head local-head"><a href="#" class="wordmark">'+esc(config.brand)+'</a>'+
        '<nav aria-label="페이지 안 메뉴"><a href="#about">소개</a><a href="#products">상품</a><a href="#visit">오시는 길</a></nav><div class="tools">'+cart+'</div></header>';
      if(T==='lookbook')return '<header class="shop-head look-head"><a href="#" class="wordmark">'+esc(config.brand)+'</a>'+
        '<nav aria-label="주요 메뉴"><a href="#products">전체 사진</a>'+(config.story?'<a href="#story">이야기</a>':'')+'</nav><div class="tools">'+tool('search','검색','search')+cart+'</div></header>';
      if(T==='landing')return '<header class="shop-head land-head"><a href="#" class="wordmark">'+esc(config.brand)+'</a><div class="tools">'+tool('menu','전체 메뉴','menu')+cart+'</div></header>';
      return '<header class="shop-head"><div class="tools">'+tool('menu','전체 메뉴','menu')+'</div><a href="#" class="wordmark">'+esc(config.brand)+'</a><div class="tools">'+
        tool('search','검색','search')+tool('account','마이페이지','account')+cart+'</div></header>';
    }
    function pageLinks(){
      return [['brand','브랜드'],['event','이벤트'],['benefit','혜택'],['review','리뷰'],['notice','공지사항'],['faq','자주 묻는 질문'],['cs','고객센터']].filter(([id])=>pageOn(id)).map(([id,name])=>['#pg/'+id,name]);
    }
    function bizBlock(){
      const P=config.pages||{},cs={phone:(P.cs&&P.cs.phone)||config.phone,email:P.cs&&P.cs.email};
      const html=infoKit&&P.biz?infoKit.footerBiz(P.biz,cs,esc):'';
      if(!html)return config.business?'<p class="biz">'+esc(config.business)+'</p>':need('사업자 정보(상호, 대표자, 사업자등록번호, 통신판매업 신고번호, 주소, 고객센터)');
      const miss=infoKit.BIZ_NEEDED.filter(([k])=>!P.biz[k]).map(([,v])=>v);
      return html+(miss.length?need('사업자 정보 빈 칸: '+miss.join(', ')+' (페이지 탭 → 브랜드 · 법정 표기)'):'');
    }
    function legalLinks(){
      const L=[['terms','이용약관'],['privacy','개인정보 처리방침'],['guide','이용 안내']].filter(([id])=>pageOn(id));
      return L.length?'<nav class="foot-legal" aria-label="약관과 정책">'+L.map(([id,n])=>'<a href="#pg/'+id+'"'+(id==='privacy'?' class="is-strong"':'')+'>'+esc(n)+'</a>').join('')+'</nav>':'';
    }
    function footer(){
      const links=pageLinks();
      return '<footer class="shop-foot">'+(links.length?'<nav class="foot-nav" aria-label="쇼핑몰 안내">'+links.map(([href,name])=>'<a href="'+href+'">'+esc(name)+'</a>').join('')+'</nav>':'')+'<div><strong class="wordmark">'+esc(config.brand)+'</strong>'+
        bizBlock()+legalLinks()+
        '</div><p class="demo-note">스토어 미리보기입니다. 주문과 상담은 시연용이며 실제 결제가 일어나지 않습니다.</p></footer>';
    }

    // Home pages, one per template.
    function launch(){
      const picks=items.slice(0,3);
      return '<section class="hero'+(config.mobileOrder==='copy'?' copy-first':'')+'"><div class="hero-copy"><h1>'+esc(config.headline||config.brand)+'</h1>'+
        (config.introduction?'<p class="lede">'+esc(config.introduction)+'</p>':'')+cta('#picks',config.cta||'대표 상품 보기')+'</div>'+
        '<div class="hero-media">'+image(config.hero,config.brand+' 대표 이미지',false)+'</div></section>'+
        '<section class="picks" id="picks" aria-labelledby="picks-title">'+head('대표 상품','picks-title','<a class="more" href="#products">전체 상품</a>')+grid(picks,'g3')+'</section>'+
        story()+(items.length>3?'<section id="products" aria-labelledby="all-title">'+head('전체 상품','all-title')+grid(items,'g4')+'</section>':'<span id="products"></span>');
    }
    function lead(){return find(config.leadProduct)||available[0]||items[0];}
    function buyBox(p,where){
      const sold=p.soldOut;
      return '<div class="buybox" data-where="'+where+'">'+(kind.health?'<p class="hf-tag'+(p.foodType==='food'?' is-food':'')+'">'+(p.foodType==='food'?'일반식품':'건강기능식품')+'</p>':'')+(p.category?'<small>'+esc(p.category)+'</small>':'')+
        (where==='detail'?'<h1 class="buy-name" id="pdp-title">'+esc(p.name)+'</h1>':'<h2 class="buy-name">'+esc(p.name)+'</h2>')+(p.volume?'<p class="muted">'+esc(p.volume)+'</p>':'')+(where==='detail'?hfLine(p):'')+price(p,'lg')+
        (p.benefit?'<p class="benefit">'+esc(p.benefit)+'</p>':'')+
        (T==='sale'&&config.coupon?'<p class="coupon-note">'+esc(config.coupon)+(couponTaken?' · 받은 쿠폰':'')+'</p>':'')+
        (sold?'':optionFields(p,where))+
        (T==='subscribe'&&!sold?subscribeChoice(p):'')+
        (sold?'<button type="button" class="btn" disabled>품절</button><a class="text-link" href="#products">다른 상품 보기</a>':
        stepper()+'<p class="total">총 상품 금액 <strong data-total>'+won(unitPrice(p)*qty)+'</strong></p>'+
        '<div class="buy-actions">'+btn('add','장바구니 담기',' data-id="'+esc(p.id)+'"')+btn('buy',buyMode==='sub'?'정기배송 신청':'구매하기',' data-id="'+esc(p.id)+'" data-buy data-primary')+'</div>')+'</div>';
    }
    function optionFields(p,where){
      const list=optionsOf(p);
      if(!list.length)return '';
      return '<div class="options">'+list.map((o,i)=>'<label class="field">'+esc(o.name)+'<select data-option="'+i+'" aria-describedby="opt-msg-'+where+'"><option value="">'+esc(o.name)+' 선택</option>'+
        o.values.map(v=>'<option'+(chosen[i]===v?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>').join('')+
        '<p class="opt-msg" id="opt-msg-'+where+'"></p></div>';
    }
    // Returns false and points at the first missing choice when an option is not picked yet.
    function ready(p){
      const list=optionsOf(p);
      const missing=list.findIndex((o,i)=>!chosen[i]);
      if(missing<0)return true;
      const select=d.querySelector('.buybox [data-option="'+missing+'"]');
      const message=obj(list[missing].name)+' 선택하세요.';
      if(select){
        select.setAttribute('aria-invalid','true');
        const note=d.getElementById(select.getAttribute('aria-describedby'));
        if(note)note.textContent=message;
        select.scrollIntoView({block:'center',behavior:'auto'});
        select.focus({preventScroll:true});
      }else{go('#p/'+p.id);}
      say(message);
      return false;
    }
    const keyOf=p=>optionsOf(p).length?p.id+'::'+chosen.slice(0,optionsOf(p).length).join(' / '):p.id;
    function stepper(){
      return '<div class="stepper" role="group" aria-label="수량"><button type="button" class="icon" data-step="-1" aria-label="수량 줄이기">'+icon('minus')+'</button>'+
        '<output data-qty aria-live="polite">'+qty+'</output><button type="button" class="icon" data-step="1" aria-label="수량 늘리기">'+icon('plus')+'</button></div>';
    }
    function unitPrice(p){
      return buyMode==='sub'&&T==='subscribe'?Math.round(p.price*(100-config.subscribeDiscount)/100):p.price;
    }
    function subscribeChoice(){
      return '<fieldset class="choice"><legend>구매 방식</legend>'+
        '<label><input type="radio" name="buy-mode" value="once"'+(buyMode==='once'?' checked':'')+'>1회 구매</label>'+
        '<label><input type="radio" name="buy-mode" value="sub"'+(buyMode==='sub'?' checked':'')+'>정기배송'+(config.subscribeDiscount?' '+config.subscribeDiscount+'% 할인':'')+'</label></fieldset>'+
        (buyMode==='sub'&&cycles.length?'<label class="field">배송 주기<select data-cycle>'+cycles.map((c,i)=>'<option value="'+i+'"'+(i===cycleIndex?' selected':'')+'>'+esc(c)+'마다</option>').join('')+'</select></label>':'');
    }
    function faq(text){
      const parts=String(text).split(/\n{2,}/).map(block=>block.split('\n'));
      return parts.map(([q,...a])=>a.length?'<details><summary>'+esc(q)+'</summary><p>'+esc(a.join('\n'))+'</p></details>':'<p>'+esc(q)+'</p>').join('');
    }
    function detailSections(p){
      return sections.filter(([field])=>p[field]).map(([field,label],i)=>'<section class="info" aria-labelledby="info-'+i+'"><h2 id="info-'+i+'">'+label+'</h2>'+
        (field==='faq'?faq(p[field]):paragraphs(p[field]))+'</section>').join('')+notice(p)+shipping();
    }
    function shipping(){
      return '<section class="info" id="d-ship" aria-labelledby="ship-title"><h2 id="ship-title">배송 · 교환 · 반품</h2>'+(config.shipping?paragraphs(config.shipping):need('배송비, 출고일, 교환·반품 조건'))+'</section>';
    }
    // Health functional food: the recognised function in one line under the name, and the review number.
    const hf=p=>kind.health&&p.foodType!=='food';
    function hfLine(p){
      if(!hf(p))return '';
      const first=String(p.function||'').split(/\n|,|·/)[0].trim();
      return first?'<p class="hf-func"><span>식약처 인정 기능성</span> '+esc(first)+(String(p.function).trim()!==first?' 외':'')+'</p>':need('기능정보 (식약처 인정 기능성 내용)');
    }
    const hfReview=p=>hf(p)?(p.reviewNo?'<p class="hf-review">건강기능식품 표시 · 광고 심의필 · 심의번호 '+esc(p.reviewNo)+'</p>':need('표시 · 광고 심의번호 (상세 문구는 광고 심의 대상입니다)')):'';
    function hfNotice(p){
      const v=k=>p[k]?esc(p[k]).replace(/\n/g,'<br>'):'';
      const rows=[['제품명',esc(p.name)],['제조업소의 명칭과 소재지',v('makerAddr')],
        ['소비기한 및 보관 방법',[v('shelfLife'),v('storage')].filter(Boolean).join('<br>')],['포장 단위별 내용물의 용량(중량) · 수량',v('packUnit')||esc(p.volume||'')],
        ['원료명 및 함량',v('materials')],['영양정보',v('nutrition')],['기능정보',v('function')],
        ['섭취량 · 섭취 방법 · 섭취 시 주의사항 및 부작용 발생 가능성',[v('intake'),v('hfCaution')].filter(Boolean).join('<br>')],
        ['질병의 예방 및 치료를 위한 의약품이 아니라는 표현',esc(kind.notDrug)],['소비자 안전을 위한 주의사항',v('safety')],
        ['유전자변형건강기능식품 표시',v('gmo')]].concat(p.imported?[['수입 건강기능식품 표시',esc(kind.imported)]]:[]).concat([['소비자 상담 관련 전화번호',v('csPhone')||esc(kind.csPhone)]]);
      const shown=rows.filter(([,x])=>x||inPreview);
      return '<section class="info notice hf-notice" id="d-notice" aria-labelledby="notice-title"><h2 id="notice-title">상품 정보 고시</h2>'+hfReview(p)+'<dl>'+
        shown.map(([label,x])=>'<div><dt>'+esc(label)+'</dt><dd>'+(x||need(label))+'</dd></div>').join('')+'</dl></section>';
    }
    function notice(p){
      if(hf(p))return hfNotice(p);
      const list=kind.health&&p.foodType==='food'?kind.foodInfo:kind.info;
      const rows=list.filter(([k])=>k!=='sizeGuide'&&(p[k]||inPreview));
      const guide=list.some(([k])=>k==='sizeGuide')&&(p.sizeGuide||inPreview)?
        '<section class="info" aria-labelledby="size-title"><h2 id="size-title">사이즈표</h2>'+(p.sizeGuide?'<p class="size-guide">'+esc(p.sizeGuide)+'</p>':need('치수별 실측 사이즈'))+'</section>':'';
      return guide+(rows.length?'<section class="info notice" id="d-notice" aria-labelledby="notice-title"><h2 id="notice-title">상품 정보 고시</h2><dl>'+
        rows.map(([k,label])=>'<div><dt>'+esc(label)+'</dt><dd>'+(p[k]?esc(p[k]):need(label))+'</dd></div>').join('')+'</dl></section>':'');
    }
    function landing(){
      const p=lead();
      if(!p)return '<p class="empty">등록된 상품이 없습니다.</p>';
      selected=p;
      const others=items.filter(x=>x.id!==p.id).slice(0,4);
      return '<div class="land"><section class="land-hero"><div class="land-copy"><h1>'+esc(config.headline||p.name)+'</h1>'+(config.introduction?'<p class="lede">'+esc(config.introduction)+'</p>':'')+'</div>'+
        '<div class="land-media">'+image(config.hero||p.image,config.hero?config.brand+' 대표 이미지':p.name,false)+'</div></section>'+
        '<aside class="land-buy" id="buy" aria-label="구매">'+buyBox(p,'landing')+'</aside>'+
        '<div class="land-info">'+detailSections(p)+'</div>'+
        (others.length?'<section class="land-more" id="products" aria-labelledby="more-title">'+head('함께 보는 상품','more-title')+grid(others,'g4')+'</section>':'<span id="products"></span>')+
        '</div>'+fixedBuy(p);
    }
    function fixedBuy(p){
      return '<div class="fixed-buy"><p><span class="sr">총 상품 금액 </span><strong data-total>'+won(unitPrice(p)*qty)+'</strong></p>'+
        (p.soldOut?'<button type="button" class="btn" disabled>품절</button>':btn('buy','구매하기',' data-id="'+esc(p.id)+'" data-primary data-buy'))+'</div>';
    }
    function filtered(){
      const q=query.trim().toLowerCase().replace(/\s/g,'');
      let list=items.filter(p=>(!category||p.category===category)&&(p.name+p.category).toLowerCase().replace(/\s/g,'').includes(q));
      if(band)list=list.filter(p=>bandOf(p)===band);
      const by={low:(a,b)=>a.price-b.price,high:(a,b)=>b.price-a.price,rate:(a,b)=>rate(b)-rate(a),unit:(a,b)=>(unit(a)?.value??1e12)-(unit(b)?.value??1e12)}[sort];
      return by?[...list].sort(by):list;
    }
    const categories=[...new Set(items.map(p=>p.category).filter(Boolean))];
    function mall(){
      const banner='<section class="mall-banner">'+(config.hero?'<div class="banner-media">'+image(config.hero,config.brand+' 기획 배너',false)+'</div>':'')+
        '<div class="banner-copy"><h1>'+esc(config.headline||config.brand)+'</h1>'+(config.introduction?'<p>'+esc(config.introduction)+'</p>':'')+cta('#products',config.cta||'상품 둘러보기')+'</div></section>';
      return banner+'<nav class="cat-tabs" aria-label="카테고리">'+['',...categories].map((c,i)=>'<button type="button" data-category="'+i+'" aria-pressed="'+(c===category)+'">'+esc(c||'전체')+'</button>').join('')+'</nav>'+
        '<section id="products" aria-labelledby="mall-title"><div class="toolbar"><h2 id="mall-title"><span data-count-list>'+filtered().length+'</span>개 상품</h2>'+
        sortSelect([['default','추천순'],['low','낮은 가격순'],['high','높은 가격순'],['rate','할인율순']])+'</div><div data-list aria-live="polite">'+mallList()+'</div></section>'+story();
    }
    const sortSelect=options=>'<label class="sort"><span class="sr">정렬</span><select data-sort>'+options.map(([v,t])=>'<option value="'+v+'"'+(v===sort?' selected':'')+'>'+t+'</option>').join('')+'</select></label>';
    function mallList(){
      const list=filtered();
      return list.length?grid(list,'g-mall'):'<div class="empty"><p>조건에 맞는 상품이 없습니다.</p><button type="button" class="btn" data-action="reset">검색 조건 지우기</button></div>';
    }
    function dateParts(value){
      const date=new Date(value+'T00:00:00');
      return {date,label:(date.getMonth()+1)+'.'+date.getDate(),weekday:['일','월','화','수','목','금','토'][date.getDay()]};
    }
    function sale(){
      const start=config.eventStart&&dateParts(config.eventStart),end=config.eventEnd&&dateParts(config.eventEnd);
      const today=new Date();today.setHours(0,0,0,0);
      let left='';
      if(start&&today<start.date)left=Math.round((start.date-today)/864e5)+'일 뒤 시작';
      else if(end&&today>end.date)left='행사가 끝났습니다';
      else if(end)left=(end.date-today?'종료까지 '+Math.round((end.date-today)/864e5)+'일':'오늘 마감');
      const discounted=items.filter(p=>rate(p)).sort((a,b)=>rate(b)-rate(a));
      const rest=items.filter(p=>!rate(p));
      return '<section class="sale-hero"><div class="sale-copy">'+
        (start&&end?'<p class="period"><span class="sr">행사 기간 </span>'+start.label+'<small>('+start.weekday+')</small> – '+end.label+'<small>('+end.weekday+')</small></p>':need('행사 시작일과 종료일'))+
        '<h1>'+esc(config.headline||config.brand)+'</h1>'+(config.introduction?'<p class="lede">'+esc(config.introduction)+'</p>':'')+
        (left?'<p class="left">'+left+'</p>':'')+'</div>'+
        (config.coupon?'<div class="ticket"><div><strong>'+esc(config.coupon)+'</strong><small>받은 쿠폰은 주문서에서 적용됩니다.</small></div>'+
          '<button type="button" class="btn" data-action="coupon" data-primary'+(couponTaken?' aria-disabled="true"':'')+'>'+(couponTaken?'받은 쿠폰':'쿠폰 받기')+'</button></div>':
          need('쿠폰 문구')+cta('#products','할인 상품 보기'))+'</section>'+
        '<section id="products" aria-labelledby="deal-title">'+head(discounted.length?'할인 상품':'행사 상품','deal-title')+grid(discounted.length?discounted:items,'g4 deal')+'</section>'+
        (discounted.length&&rest.length?'<section aria-labelledby="rest-title">'+head('함께 보는 상품','rest-title')+grid(rest,'g4')+'</section>':'');
    }
    function editorial(){
      const products=items.slice(0,4);
      const text=config.story?String(config.story).split(/\n{2,}/):[];
      const inline=products.slice(0,2).map(p=>'<li><a href="#p/'+esc(p.id)+'" data-product>'+image(p.image,p.name)+'<span><b>'+esc(p.name)+'</b>'+won(p.price)+'</span></a></li>').join('');
      return '<article class="essay"><header class="essay-head"><div class="essay-media">'+image(config.storyImage||config.hero,config.brand+' 화보',false)+'</div>'+
        '<div class="essay-title"><h1>'+esc(config.headline||config.brand)+'</h1>'+(config.introduction?'<p class="dek">'+esc(config.introduction)+'</p>':'')+
        cta('#essay-products',config.cta||'글에 나온 제품','text-link')+'</div></header>'+
        '<div class="essay-body"><div class="essay-text">'+(text.length?'<p>'+esc(text[0])+'</p>'+(inline?'<ul class="inline-products" aria-label="이 글의 제품">'+inline+'</ul>':'')+text.slice(1).map(t=>'<p>'+esc(t)+'</p>').join(''):need('브랜드 이야기 본문'))+'</div>'+
        '<aside class="essay-products" id="essay-products" aria-labelledby="ep-title"><h2 id="ep-title">글에 나온 제품</h2><ol>'+
        products.map(p=>'<li><a href="#p/'+esc(p.id)+'" data-product>'+image(p.image,p.name)+'<span><b>'+esc(p.name)+'</b>'+price(p)+'</span></a></li>').join('')+'</ol></aside></div></article>'+
        '<section id="products" aria-labelledby="all-title">'+head('전체 상품','all-title')+grid(items,'g3')+'</section>';
    }
    function lookbook(){
      const frames=[];
      if(config.hero)frames.push({src:config.hero,alt:config.brand+' 대표 사진',caption:config.headline||config.brand});
      items.forEach((p,i)=>{
        frames.push({p});
        if(i===2&&config.storyImage)frames.push({src:config.storyImage,alt:config.brand+' 이야기 사진',caption:'브랜드 이야기',href:'#story'});
      });
      const shapes=['wide','tall','sq','sq','tall','wide','sq','tall'];
      return '<section class="look-intro"><h1>'+esc(config.headline||config.brand)+'</h1>'+(config.introduction?'<p>'+esc(config.introduction)+'</p>':'')+
        cta('#products',config.cta||'사진 둘러보기','text-link')+'</section>'+
        '<section id="products" class="looks" aria-label="사진 목록">'+frames.map((f,i)=>{
          const shape=shapes[i%shapes.length];
          if(f.p)return '<figure class="look '+shape+(f.p.soldOut?' is-sold':'')+'"><a href="#p/'+esc(f.p.id)+'" data-product>'+image(f.p.image,f.p.name,i>1)+
            '<figcaption><span>'+esc(f.p.name)+'</span>'+price(f.p)+'</figcaption></a></figure>';
          return '<figure class="look '+shape+'">'+(f.href&&config.story?'<a href="'+f.href+'">':'<div>')+image(f.src,f.alt,i>1)+'<figcaption><span>'+esc(f.caption)+'</span></figcaption>'+(f.href&&config.story?'</a>':'</div>')+'</figure>';
        }).join('')+'</section>'+story();
    }
    function unit(p){
      if(!p.volume||/[+x×]/i.test(p.volume))return null;
      const m=p.volume.replace(/,/g,'').match(/(\d+(?:\.\d+)?)\s*(ml|mL|kg|g|L|l|매|개|정)/);
      if(!m)return null;
      let amount=Number(m[1]),u=m[2];
      if(!amount)return null;
      if(/^kg$/i.test(u)){amount*=1000;u='g';}
      if(u==='L'||u==='l'){amount*=1000;u='mL';}
      if(/^ml$/i.test(u))u='mL';
      const per=['매','개','정'].includes(u)?1:u==='g'&&amount>=1000||u==='mL'&&amount>=1000?100:10;
      return {value:p.price/amount*per,label:per+' '+u+'당'};
    }
    function spec(){
      return '<section class="spec-head"><div><h1>'+esc(config.headline||config.brand)+'</h1>'+(config.introduction?'<p class="lede">'+esc(config.introduction)+'</p>':'')+'</div>'+
        cta('#products',config.cta||'사양표 보기')+'</section>'+
        '<section id="products" aria-labelledby="spec-title"><div class="toolbar"><div><h2 id="spec-title">전체 사양표</h2><p class="muted">최대 3개를 골라 나란히 비교할 수 있습니다.</p></div>'+
        sortSelect([['default','등록순'],['low','판매가 낮은순'],['high','판매가 높은순'],...(items.some(unit)?[['unit','단위 가격 낮은순']]:[])])+'</div><div data-list>'+specTable()+'</div>'+
        '<div class="compare-tray" data-tray'+(compare.length?'':' hidden')+'><p><span data-compare-count>'+compare.length+'</span>개 선택</p>'+
        btn('compare','선택 상품 비교')+'<button type="button" class="text-link" data-action="clear-compare">선택 해제</button></div></section>'+story();
    }
    function specTable(){
      const list=filtered();
      if(!list.length)return '<p class="empty">등록된 상품이 없습니다.</p>';
      const unitCol=items.some(unit);
      return '<table class="spec-table"><caption class="sr">상품별 유형, '+esc(kind.volume)+', 판매가'+(unitCol?', 단위 가격':'')+'</caption><thead><tr><th scope="col"><span class="sr">비교 선택</span></th><th scope="col">상품</th><th scope="col">유형</th><th scope="col">'+esc(kind.volume)+'</th>'+
        '<th scope="col" aria-sort="'+(sort==='low'?'ascending':sort==='high'?'descending':'none')+'">판매가</th>'+(unitCol?'<th scope="col" aria-sort="'+(sort==='unit'?'ascending':'none')+'">단위 가격</th>':'')+'<th scope="col"><span class="sr">담기</span></th></tr></thead><tbody>'+
        list.map(p=>{
          const u=unit(p),checked=compare.includes(p.id);
          return '<tr'+(p.soldOut?' class="is-sold"':'')+'><td class="pick"><label><input type="checkbox" data-compare="'+esc(p.id)+'"'+(checked?' checked':'')+(!checked&&compare.length>=3?' disabled':'')+'><span class="sr">'+esc(p.name)+' 비교에 추가</span></label></td>'+
            '<th scope="row"><a href="#p/'+esc(p.id)+'" data-product>'+image(p.image,'')+'<span>'+esc(p.name)+'</span></a></th>'+
            '<td data-label="유형">'+esc(p.category||'—')+'</td><td data-label="'+esc(kind.volume)+'">'+esc(p.volume||'—')+'</td><td data-label="판매가">'+price(p)+'</td>'+
            (unitCol?'<td data-label="단위 가격">'+(u?'<span class="unit">'+u.label+' '+won(Math.round(u.value))+'</span>':'—')+'</td>':'')+
            '<td class="add">'+(p.soldOut?'<button type="button" class="btn sm" disabled>품절</button>':btn('add','담기',' data-id="'+esc(p.id)+'" data-quick aria-label="'+esc(p.name)+' 장바구니에 담기"').replace('class="btn"','class="btn sm"'))+'</td></tr>';
        }).join('')+'</tbody></table>';
    }
    function subscribe(){
      const p=find(planId)||available[0];
      if(p)planId=p.id;
      return '<section class="sub-hero'+(config.mobileOrder==='copy'?' copy-first':'')+'"><div class="hero-copy"><h1>'+esc(config.headline||config.brand)+'</h1>'+(config.introduction?'<p class="lede">'+esc(config.introduction)+'</p>':'')+
        cta('#plan',config.cta||'정기배송 구성하기')+'</div><div class="hero-media">'+image(config.hero,config.brand+' 대표 이미지',false)+'</div></section>'+
        '<section class="steps" aria-labelledby="steps-title"><h2 id="steps-title">정기배송은 이렇게 받아요</h2><ol>'+
        '<li><b>상품 고르기</b><span>필요한 상품과 수량을 고릅니다.</span></li><li><b>배송 주기 정하기</b><span>'+(cycles.length?esc(cycles.join(', '))+' 중에서 고릅니다.':'주기를 고릅니다.')+'</span></li>'+
        '<li><b>주기마다 받기</b><span>'+(config.subscribeNote?esc(config.subscribeNote):'변경·해지 조건은 운영 정책에 따릅니다.')+'</span></li></ol>'+(config.subscribeNote?'':need('정기배송 변경·건너뛰기·해지 조건'))+'</section>'+
        '<section class="plan" id="plan" aria-labelledby="plan-title"><h2 id="plan-title">정기배송 구성</h2>'+(p?'<div class="plan-grid"><div class="plan-pick">'+
        '<fieldset><legend>상품</legend><div class="plan-products">'+available.map(x=>'<label class="plan-product"><input type="radio" name="plan-product" value="'+esc(x.id)+'"'+(x.id===planId?' checked':'')+'>'+
          image(x.image,'')+'<span><b>'+esc(x.name)+'</b>'+won(x.price)+'</span></label>').join('')+'</div></fieldset>'+
        (cycles.length?'<fieldset><legend>배송 주기</legend><div class="segments">'+cycles.map((c,i)=>'<label><input type="radio" name="plan-cycle" value="'+i+'"'+(i===cycleIndex?' checked':'')+'><span>'+esc(c)+'</span></label>').join('')+'</div></fieldset>':'')+
        '<div class="plan-qty"><span id="plan-qty-label">수량</span>'+stepper()+'</div></div><div class="plan-summary" data-plan aria-live="polite">'+planSummary()+'</div></div>':'<p class="empty">정기배송할 수 있는 상품이 없습니다.</p>')+'</section>'+
        '<section id="products" aria-labelledby="once-title">'+head('한 번만 사기','once-title')+grid(items,'g4')+'</section>';
    }
    function planSummary(){
      const p=find(planId);
      if(!p)return '';
      const base=p.price*qty,discount=Math.round(base*config.subscribeDiscount/100);
      return '<h3>회차별 결제 예정 금액</h3><dl><div><dt>상품</dt><dd>'+esc(p.name)+' × '+qty+'</dd></div>'+
        (cycles.length?'<div><dt>배송 주기</dt><dd>'+esc(cycles[cycleIndex])+'마다</dd></div>':'')+
        '<div><dt>상품 금액</dt><dd>'+won(base)+'</dd></div>'+(discount?'<div><dt>정기배송 할인 '+config.subscribeDiscount+'%</dt><dd>−'+won(discount)+'</dd></div>':'')+
        '<div class="sum"><dt>1회 결제</dt><dd>'+won(base-discount)+'</dd></div></dl>'+(discount?'':need('정기배송 할인율 (없으면 0으로 두세요)'))+
        btn('subscribe','정기배송 신청');
    }
    const bandOf=p=>p.price<30000?'a':p.price<50000?'b':'c';
    function gift(){
      const bands=[['a','3만 원 미만'],['b','3만 ~ 5만 원'],['c','5만 원 이상']].map(([k,t])=>[k,t,items.filter(p=>bandOf(p)===k).length]).filter(b=>b[2]);
      return '<section class="gift-hero"><div class="hero-copy"><h1>'+esc(config.headline||config.brand)+'</h1>'+(config.introduction?'<p class="lede">'+esc(config.introduction)+'</p>':'')+
        cta('#products',config.cta||'선물 고르기')+'</div><div class="hero-media">'+image(config.storyImage||config.hero,config.brand+' 선물 사진',false)+'</div></section>'+
        '<section id="products" aria-labelledby="band-title"><h2 id="band-title">가격대로 고르기</h2><div class="bands" role="group" aria-label="가격대">'+
        [['','전체',items.length],...bands].map(([k,t,n])=>'<button type="button" data-band="'+k+'" aria-pressed="'+(band===k)+'"><b>'+t+'</b><span>'+n+'개</span></button>').join('')+
        '</div><div data-list aria-live="polite">'+grid(filtered(),'g3')+'</div></section>'+
        '<section class="gift-note" aria-labelledby="note-title"><h2 id="note-title">선물 포장과 메시지 카드</h2>'+(config.giftNote?paragraphs(config.giftNote):need('포장 방법, 비용, 메시지 카드 작성 방법'))+'</section>'+story();
    }
    function local(){
      const tel=config.phone.replace(/[^0-9+]/g,'');
      return '<section class="local-hero" id="about"><div class="hero-copy"><h1>'+esc(config.headline||config.brand)+'</h1>'+(config.introduction?'<p class="lede">'+esc(config.introduction)+'</p>':'')+
        '<div class="hero-actions">'+cta('#visit','오시는 길')+'<a class="btn ghost" href="#products">'+esc(config.cta||'상품 보기')+'</a></div></div>'+
        '<div class="hero-media">'+image(config.hero,config.brand+' 매장 사진',false)+'</div></section>'+
        '<section id="products" aria-labelledby="menu-title">'+head('상품','menu-title')+(items.length?'<ul class="menu-list">'+items.map(p=>'<li'+(p.soldOut?' class="is-sold"':'')+'><a href="#p/'+esc(p.id)+'" data-product>'+image(p.image,'')+
          '<span class="menu-name"><b>'+esc(p.name)+'</b>'+(p.volume?'<small>'+esc(p.volume)+'</small>':'')+'</span>'+price(p)+'</a></li>').join('')+'</ul>':'<p class="empty">등록된 상품이 없습니다.</p>')+'</section>'+
        story()+
        '<section class="visit" id="visit" aria-labelledby="visit-title"><h2 id="visit-title">오시는 길</h2><dl>'+
        // Rows without content are left out of the delivered page; the preview marks them instead.
        [['주소',config.address&&esc(config.address),'매장 주소'],['영업시간',config.hours&&paragraphs(config.hours),'요일별 영업시간과 휴무일'],
         ['전화',tel&&'<a href="tel:'+esc(tel)+'">'+esc(config.phone)+'</a>','전화번호']]
          .filter(([,value])=>value||inPreview).map(([label,value,missing])=>'<div><dt>'+label+'</dt><dd>'+(value||need(missing))+'</dd></div>').join('')+'</dl>'+
        (config.address||config.hours||tel?'':'<p class="muted">매장 정보는 준비 중입니다.</p>')+
        (config.mapUrl?'<a class="btn" href="'+esc(config.mapUrl)+'" target="_blank" rel="noopener noreferrer">지도에서 보기<span class="sr"> (새 창)</span></a>':need('지도 링크 (https 주소)'))+'</section>';
    }
    const homes={launch,landing,mall,sale,editorial,lookbook,spec,subscribe,gift,local};

    // Product detail pages. config.detailTemplate picks one of eight layouts; all keep the
    // buy box, options, mobile buy bar, product information and delivery terms.
    // Sections come from sections.js. Free sections set to follow the template are grouped and drawn
    // in the template's own layout, so projects made before sections existed look the same.
    const kit=typeof StudioSectionKit==='function'?StudioSectionKit():null;
    const sxContext={esc,preview:inPreview,src:x=>x,cta:label=>selected&&!selected.soldOut?btn('buy',esc(label),' data-id="'+esc(selected.id)+'"'):''};
    const legacyOf=p=>(p.sections||[]).filter(s=>s.type==='free'&&s.v==='auto'&&(s.title||s.text||s.image));
    const hasFlow=p=>(p.sections||[]).some(s=>kit&&(kit.hasContent(s)||inPreview));
    const styleClass=config.detailStyle&&config.detailStyle!=='basic'?'sxs sxs-'+config.detailStyle:'sxs-basic';
    function flow(p,legacy){
      let out=hfReview(p).replace('class="need"','class="need hf-top"'),run=[];
      const list=kit?kit.arrange(p.sections||[],config.detailStyle):p.sections||[];
      const flush=()=>{if(run.length){out+=legacy(run);run=[];}};
      list.forEach((s,i)=>{
        if(s.type==='free'&&s.v==='auto'){if(s.title||s.text||s.image)run.push(s);return;}
        flush();if(kit)out+=kit.render(s,sxContext,i);
      });
      flush();
      return '<div class="'+styleClass+'">'+out+'</div>';
    }
    const blockImage=(b,p,i)=>b.image?image(b.image,b.title||p.name+' 상세 사진 '+(i+1)):'';
    const blockCopy=(b,level='h2')=>(b.title?'<'+level+'>'+esc(b.title)+'</'+level+'>':'')+(b.text?paragraphs(b.text):'');
    const noBlocks=()=>need('상세 섹션을 상품 탭에서 추가하세요. 업종 추천 구성으로 한 번에 깔 수 있습니다.');
    const review='<section class="info" id="d-review" aria-labelledby="review-title"><h2 id="review-title">리뷰</h2><p>등록된 리뷰가 없습니다.</p></section>';
    function related(p){
      const others=items.filter(x=>x.id!==p.id).slice(0,4);
      return others.length?'<section class="related" aria-labelledby="related-title">'+head('함께 보는 상품','related-title')+grid(others,'g4')+'</section>':'';
    }
    const top=(p,media,cls='')=>'<a class="crumb" href="#products">전체 상품</a><section class="pdp'+cls+'" aria-labelledby="pdp-title">'+media+
      '<div class="pdp-info">'+buyBox(p,'detail')+'</div></section>';
    const mainMedia=p=>'<div class="pdp-media">'+image(p.image,p.name,false)+'</div>';
    const plain=list=>list.map((b,i)=>'<section class="info d-plain">'+(b.image?'<figure>'+blockImage(b,selected||{},i)+'</figure>':'')+blockCopy(b)+'</section>').join('');
    const body=(p,lead='')=>'<div class="pdp-body">'+lead+detailSections(p)+review+'</div>'+related(p);
    const shotsOf=p=>[{src:p.image,alt:p.name},...legacyOf(p).filter(b=>b.image).map((b,i)=>({src:b.image,alt:b.title||p.name+' 사진 '+(i+2)}))];
    const details={
      'basic-a':p=>top(p,mainMedia(p))+body(p,hasFlow(p)?flow(p,plain):noBlocks()),
      'basic-b':p=>{
        const notes=notice(p);
        return top(p,mainMedia(p))+'<nav class="d-tabs" aria-label="상세 정보 메뉴"><a href="#d-info" aria-current="true">상세 정보</a>'+
          (notes.includes('id="d-notice"')?'<a href="#d-notice">상품 정보</a>':'')+'<a href="#d-ship">배송 · 교환</a><a href="#d-review">리뷰</a></nav>'+
          '<div class="pdp-body"><div id="d-info">'+(hasFlow(p)?flow(p,plain):noBlocks())+sections.filter(([field])=>p[field]).map(([field,label],i)=>'<section class="info" aria-labelledby="info-'+i+'"><h2 id="info-'+i+'">'+label+'</h2>'+
          (field==='faq'?faq(p[field]):paragraphs(p[field]))+'</section>').join('')+'</div>'+notes+shipping()+review+'</div>'+related(p);
      },
      'story-a':p=>top(p,mainMedia(p))+(hasFlow(p)?flow(p,list=>'<div class="d-long">'+list.map((b,i)=>'<section class="d-scene">'+(b.image?'<figure>'+blockImage(b,p,i)+'</figure>':'')+
          '<div class="d-copy">'+blockCopy(b)+'</div></section>').join('')+'</div>'):noBlocks())+body(p),
      'story-b':p=>top(p,mainMedia(p))+(hasFlow(p)?flow(p,list=>'<div class="d-zigzag">'+list.map((b,i)=>'<section class="d-row'+(b.image?'':' no-image')+'">'+(b.image?'<figure>'+blockImage(b,p,i)+'</figure>':'')+
          '<div class="d-copy">'+blockCopy(b)+'</div></section>').join('')+'</div>'):noBlocks())+body(p),
      'gallery-a':p=>{
        const shots=shotsOf(p);
        return top(p,'<div class="d-gallery" role="group" aria-label="'+esc(p.name)+' 사진 '+shots.length+'장">'+shots.map((x,i)=>'<figure>'+image(x.src,x.alt,i>0)+'</figure>').join('')+'</div>',' d-gal-a')+
          (hasFlow(p)?flow(p,list=>{const notes=list.filter(b=>b.text);return notes.length?'<div class="pdp-body d-notes">'+notes.map(b=>'<section class="info">'+blockCopy(b)+'</section>').join('')+'</div>':'';}):noBlocks())+body(p);
      },
      'gallery-b':p=>{
        const shots=shotsOf(p);
        const viewer='<div class="d-viewer"><div class="pdp-media d-main">'+image(shots[0].src,shots[0].alt,false)+'</div>'+
          (shots.length>1?'<div class="d-thumbs" role="group" aria-label="사진 고르기">'+shots.map((x,i)=>'<button type="button" data-shot="'+i+'" data-alt="'+esc(x.alt)+'" aria-pressed="'+(i===0)+'" aria-label="사진 '+(i+1)+' 크게 보기">'+
          image(x.src,'')+'</button>').join('')+'</div>':'')+'</div>';
        return top(p,viewer,' d-gal-b')+(hasFlow(p)?flow(p,list=>'<div class="d-mosaic">'+list.map((b,i)=>'<figure class="'+(b.image?'':'no-image')+'">'+blockImage(b,p,i)+
          (b.title||b.text?'<figcaption>'+blockCopy(b)+'</figcaption>':'')+'</figure>').join('')+'</div>'):noBlocks())+body(p);
      },
      'use-a':p=>top(p,mainMedia(p))+(hasFlow(p)?flow(p,list=>'<section class="d-steps" aria-label="순서대로 보기"><ol>'+
          list.map((b,i)=>'<li>'+(b.image?'<figure>'+blockImage(b,p,i)+'</figure>':'')+'<div><span class="d-num" aria-hidden="true">'+(i+1)+'</span>'+blockCopy(b,'h3')+'</div></li>').join('')+'</ol></section>'):noBlocks())+body(p),
      'use-b':p=>top(p,mainMedia(p))+(hasFlow(p)?flow(p,list=>'<section class="d-cases" aria-label="이럴 때 좋아요"><div class="d-cards">'+
          list.map((b,i)=>'<article class="d-card">'+(b.image?'<figure>'+blockImage(b,p,i)+'</figure>':'')+'<div>'+blockCopy(b,'h3')+'</div></article>').join('')+'</div></section>'):noBlocks())+body(p)
    };
    function detail(p){
      return (details[config.detailTemplate]||details['basic-a'])(p)+fixedBuy(p);
    }
    const pageKit=typeof StudioPageKit==='function'?StudioPageKit():null;
    const promoKit=typeof StudioPromoKit==='function'?StudioPromoKit():null;
    const bannerKit=typeof StudioBannerKit==='function'?StudioBannerKit():null;
    // Quick banners (DESIGN.md 21) show only inside their time window; the newest start wins.
    const liveBanners=()=>bannerKit&&Array.isArray(config.banners)?bannerKit.live(config.banners).sort((a,b)=>(b.start||'').localeCompare(a.start||'')):[];
    // Live events with a generated key visual: the strip banner and the product badges come from them.
    const liveEvents=()=>promoKit&&config.pages&&Array.isArray(config.pages.events)?config.pages.events.filter(e=>e.title&&e.promo&&promoKit.has(e.promo)&&(!e.start||e.start<=today)&&(!e.end||e.end>=today)):[];
    const eventBadge=p=>{const e=liveEvents().find(x=>x.promo.badge&&x.products.includes(p.id));return e?promoKit.badge(e,esc):'';};
    const shopKit=typeof StudioShopKit==='function'?StudioShopKit():null;
    const memberKit=typeof StudioMemberKit==='function'?StudioMemberKit():null;
    const infoKit=typeof StudioInfoKit==='function'?StudioInfoKit():null;
    const lineUnit=(key,mode)=>{const p=productOf(key);return mode==='sub'?Math.round(p.price*(100-config.subscribeDiscount)/100):p.price;};
    const current=()=>(inPreview?previewRoute:location.hash).slice(1);
    const onCart=()=>current()==='pg/cart';
    const now=new Date(),today=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
    const pageOn=id=>pageKit&&config.pages&&config.pages.on&&config.pages.on[id];
    function pageView(route){
      if(!pageKit||!config.pages||!config.pages.on)return null;
      return pageKit.render(route,{esc,need,inPreview,today,image,card,kit,data:config.pages,brand:config.brand,products:items,phone:config.phone,hours:config.hours})||
        (shopKit?shopKit.render(route,{esc,need,inPreview,today,image,card,price,won,data:config.pages,products:items,wish,recent,query:shopQuery,
          cart:Object.entries(cart),picked:Object.keys(cart).filter(k=>!unpicked.has(k)),productOf,optionText}):null)||
        (memberKit?memberKit.render(route,{esc,need,inPreview,today,image,won,data:config.pages,products:items,productOf,optionText,unit:lineUnit,auth,profile,orders:placed,exState,
          guestView,pending,coupons:couponsTaken,wishCount:wish.length}):null)||
        (infoKit?infoKit.render(route,{esc,need,inPreview,image,data:config.pages,shipping:config.shipping,
          brandInfo:{name:config.brand,headline:config.headline,introduction:config.introduction,story:config.story,storyImage:config.storyImage,address:config.address,hours:config.hours}}):null);
    }
    // Re-renders the current page in place (cart and wishlist edits) and puts focus back where it was.
    function rerender(selector){
      const y=window.scrollY;
      render(false);
      window.scrollTo(0,y);
      const el=selector&&d.querySelector(selector);
      if(el&&!el.disabled)el.focus({preventScroll:true});else d.getElementById('main').focus({preventScroll:true});
    }
    const sel=value=>CSS.escape(String(value));
    function toggleWish(id,trigger){
      const p=find(id);if(!p)return;
      const had=wish.includes(id);
      wish=had?wish.filter(x=>x!==id):[id,...wish].slice(0,60);
      store.set('-wish',JSON.stringify(wish));
      if(current()==='pg/wish'){rerender('[data-action="wish"][data-id="'+sel(id)+'"]');if(!d.activeElement||d.activeElement===d.getElementById('main'))d.querySelector('#sh-tabbtn-wish')?.focus();}
      else d.querySelectorAll('[data-action="wish"][data-id="'+sel(id)+'"]').forEach(b=>b.setAttribute('aria-pressed',String(!had)));
      say(had?'관심상품에서 뺐습니다. '+p.name:'관심상품에 담았습니다. '+p.name);
    }
    const saveMember=()=>{store.set('-profile',JSON.stringify(profile));store.set('-orders',JSON.stringify(placed.slice(0,30)));store.set('-cps',JSON.stringify(couponsTaken));store.set('-co',JSON.stringify(pending));};
    const clock=()=>{const t=new Date();return String(t.getHours()).padStart(2,'0')+':'+String(t.getMinutes()).padStart(2,'0');};
    const memberHelpers={
      inPreview,today,say,open:(title,body,source)=>open(title,body,source),
      login(data,back,message){
        auth=true;if(!inPreview)store.set('-auth','1');
        for(const k of ['id','name','phone','email'])if(data&&data[k])profile[k]=String(data[k]).slice(0,80);
        if(data&&'mkSms' in data){profile.mkSms=Boolean(data.mkSms);profile.mkEmail=Boolean(data.mkEmail);}
        saveMember();
        go(back?'#pg/'+back:pageOn('my')?'#pg/my':'#');
        say(message||'로그인했습니다. 시연용이라 실제 계정은 확인하지 않습니다.');
      },
      logout(){auth=false;guestView='';if(!inPreview)store.set('-auth','');go('#');say('로그아웃했습니다.');},
      guestFind(name,no,pw){
        const o=placed.find(x=>x.guest&&x.buyer&&x.buyer.name===name&&x.no===no&&x.pw===pw);
        if(!o)return '';
        guestView=o.id;go('#pg/orders/'+o.id);return o.id;
      },
      guestCheckout(){guestCheckout=true;go('#pg/checkout');},
      place(o){
        const t=new Date(),id=today.replace(/-/g,'')+'-'+String(Math.floor(Math.random()*1e7)).padStart(7,'0');
        const order={id,no:id,date:today,time:clock(),status:o.pay==='bank'?'wait':'paid',pay:o.pay,guest:o.guest,pw:o.pw,payer:o.payer,buyer:o.buyer,ship:o.ship,lines:o.lines,sums:o.sums};
        placed=[order,...placed].slice(0,30);
        if(o.saveAddr&&auth&&!profile.addrs.length&&o.ship.name)profile.addrs.push({id:'ad'+t.getTime().toString(36),label:'',...o.ship,base:true});
        if(o.coupon!=null)couponsTaken=couponsTaken.filter(i=>i!==o.coupon);
        pending.forEach(([k])=>{delete cart[k];unpicked.delete(k);});
        pending=[];guestCheckout=false;guestView=o.guest?id:guestView;
        saveCart();saveMember();
        go('#pg/done/'+id);
      },
      claim(id,c,now){
        const status=c.type==='cancel'?(now?'cancel':'cancel-req'):c.type+'-req';
        const patch={status,claim:{...c,at:today}};
        const o=placed.find(x=>x.id===id);
        if(o){Object.assign(o,patch);saveMember();}else exState[id]=patch;
        go('#pg/orders/'+id);
        say(({cancel:now?'주문을 취소했습니다.':'취소 신청을 접수했습니다.',return:'반품 신청을 접수했습니다.',exchange:'교환 신청을 접수했습니다.'})[c.type]+' 시연용이라 실제로 처리되지 않습니다.');
      },
      saveProfile(p){Object.assign(profile,p);saveMember();rerender('[data-mb-form=profile] button[type=submit]');},
      addr(action,a){
        if(action==='add'&&profile.addrs.length<10){const fresh={id:'ad'+Date.now().toString(36),...a};if(fresh.base||!profile.addrs.length){profile.addrs.forEach(x=>{x.base=false;});fresh.base=true;}profile.addrs.push(fresh);say('배송지를 저장했습니다.');}
        if(action==='del'){const gone=profile.addrs.find(x=>x.id===a.id);profile.addrs=profile.addrs.filter(x=>x.id!==a.id);if(gone&&gone.base&&profile.addrs[0])profile.addrs[0].base=true;say('배송지를 지웠습니다.');}
        if(action==='base')profile.addrs.forEach(x=>{x.base=x.id===a.id;});
        saveMember();rerender('#mb-addr-h');
      },
      coupon(i){if(!couponsTaken.includes(i))couponsTaken.push(i);saveMember();rerender('#pg-tabbtn-cp');say('쿠폰을 받았습니다. 시연용이라 실제로 발급되지 않습니다.');}
    };
    function withdraw(){auth=false;profile={addrs:[]};couponsTaken=[];if(!inPreview)store.set('-auth','');saveMember();go('#');say('탈퇴를 시연했습니다. 이 기기에 남은 회원 정보를 지웠습니다.');}
    function render(focusMain=false){
      const target=(inPreview?previewRoute:location.hash).slice(1);
      const product=target.startsWith('p/')?find(target.slice(2)):null;
      const page=!product&&target.startsWith('pg/')?pageView(target.slice(3)):null;
      selected=product;qty=1;chosen=[];
      if(product){recent=[product.id,...recent.filter(x=>x!==product.id)].slice(0,20);store.set('-recent',JSON.stringify(recent));}
      if(!product&&T!=='subscribe')buyMode='once';
      if(modal.open)modal.close();
      // Strip banner (mall-design-expert 20 §7): one message, closable for the day, never a load-time popup.
      const stripBanner=liveBanners().find(b=>b.strip);
      const stripEvent=stripBanner?null:liveEvents().find(e=>e.promo.strip);
      const stripText=stripBanner?bannerKit.stripText(stripBanner):stripEvent?promoKit.stripText(stripEvent):config.promotion;
      const ribbon=stripText&&!promoHidden?'<div class="pv-strip" role="region" aria-label="행사 안내">'+(stripBanner&&stripBanner.url?'<a href="'+esc(stripBanner.url)+'"'+(/^https?:/.test(stripBanner.url)?' rel="noopener"':'')+'>'+esc(stripText)+'</a>':stripEvent&&pageOn('event')?'<a href="#pg/event/'+esc(stripEvent.id)+'">'+esc(stripText)+'</a>':
        '<button type="button" class="pv-strip-t" data-action="promo">'+esc(stripText)+'</button>')+'<button type="button" data-action="hide-strip" aria-label="띠 배너 닫기">×</button></div>':'';
      root.innerHTML='<a class="skip" href="#main">본문으로 이동</a>'+ribbon+header()+
        '<main id="main" tabindex="-1" class="'+(product?'is-detail':page?'is-page':'is-home')+'">'+(product?detail(product):page?page.html:(()=>{const b=liveBanners().find(x=>x.main),ph=b&&b.image&&find(b.image);return b?bannerKit.mainHtml(b,esc,ph&&ph.image):'';})()+homes[T]())+'</main>'+footer()+
        (T==='local'?'':'<button type="button" class="chat" data-action="chat" aria-label="고객 상담 안내">'+icon('chat')+'</button>');
      d.title=(product?product.name+' · ':page?page.title+' · ':'')+config.brand;
      if(page&&shopKit)shopKit.mount(d.getElementById('main'),{recentQ:list=>{if(Array.isArray(list)){store.set('-q',JSON.stringify(list.slice(0,10)));return list;}return listOf('-q',10);},setQuery:q=>{shopQuery=q;}});
      if(page)pageKit.mount(d.getElementById('main'),{say,shipping:source=>open('배송 · 교환 안내','<p>'+esc(config.shipping||'배송과 교환 안내를 준비 중입니다.').replace(/\n/g,'<br>')+'</p>',source)});
      if(page&&memberKit)memberKit.mount(d.getElementById('main'),memberHelpers);
      if(page&&infoKit)infoKit.mount(d.getElementById('main'));
      if(product&&typeof StudioSectionKit==='function')StudioSectionKit().motion(d.getElementById('main'));
      const deep=target==='pg/profile/addrs'&&d.getElementById('mb-addr-h');
      const anchor=deep||['products','story','visit','about','plan','picks','buy','essay-products'].includes(target)&&d.getElementById(target);
      if(anchor)anchor.scrollIntoView();
      else window.scrollTo(0,0);
      if(deep)deep.focus({preventScroll:true});
      else if(focusMain)d.getElementById('main').focus({preventScroll:true});
    }
    function refreshList(){
      const list=d.querySelector('[data-list]');
      if(!list)return;
      list.innerHTML=T==='spec'?specTable():T==='gift'?grid(filtered(),'g3'):mallList();
      const n=d.querySelector('[data-count-list]');
      if(n)n.textContent=filtered().length;
    }
    function refreshTotals(){
      const p=selected||find(planId);
      d.querySelectorAll('[data-qty]').forEach(el=>{el.textContent=qty;});
      if(p)d.querySelectorAll('[data-total]').forEach(el=>{el.textContent=won(unitPrice(p)*qty);});
      const plan=d.querySelector('[data-plan]');
      if(plan&&T==='subscribe'&&!selected)plan.innerHTML=planSummary();
    }
    function say(message){
      clearTimeout(toastTimer);
      toast.textContent=message;
      toast.dataset.show='true';
      toastTimer=setTimeout(()=>{toast.dataset.show='false';},2600);
    }
    function open(title,body,source){
      if(!modal.open)opener=source;
      modal.querySelector('h2').textContent=title;
      modal.querySelector('.dialog-body').innerHTML=body;
      if(!modal.open)modal.showModal();
      (modal.querySelector('input[type=search]')||modal.querySelector('.close')).focus();
    }
    const lines=list=>'<ul class="lines">'+list.map(([key,n,mode])=>{
      const p=productOf(key),opt=optionText(key);
      const each=mode==='sub'?Math.round(p.price*(100-config.subscribeDiscount)/100):p.price;
      return '<li><a href="#p/'+esc(p.id)+'">'+esc(p.name)+(opt?'<small>'+esc(opt)+'</small>':'')+'</a><span>'+n+'개'+(mode==='sub'?' · 정기배송':'')+'</span><strong>'+won(each*n)+'</strong></li>';
    }).join('')+'</ul>';
    function cartView(source){
      const entries=Object.entries(cart);
      if(entries.length&&pageOn('cart')){open('장바구니에 담았습니다',lines(entries)+'<div class="dialog-actions"><a class="btn" href="#pg/cart">장바구니 보기</a>'+btn('close','계속 쇼핑하기').replace('class="btn"','class="btn ghost"')+'</div>',source);return;}
      open('장바구니',entries.length?lines(entries)+'<ul class="cart-edit">'+entries.map(([id])=>'<li><button type="button" data-action="remove" data-id="'+esc(id)+'">'+esc(productOf(id).name+(optionText(id)?' ('+optionText(id)+')':''))+' 빼기</button></li>').join('')+'</ul>'+btn('checkout','주문서 보기'):
        '<p>장바구니가 비어 있습니다.</p><a class="btn" href="#products">상품 보러 가기</a>',source);
    }
    function begin(list,source){
      if(pageOn('checkout')){
        pending=list.map(([k,n,mode])=>[k,n,mode||'once']);saveMember();
        go(!auth&&!guestCheckout&&pageOn('login')?'#pg/login/checkout':'#pg/checkout');
        return;
      }
      order=list;
      const total=list.reduce((sum,[id,n,mode])=>sum+(mode==='sub'?Math.round(productOf(id).price*(100-config.subscribeDiscount)/100):productOf(id).price)*n,0);
      const sub=list.find(x=>x[2]==='sub');
      open('모의 주문서',lines(list)+(sub&&cycles.length?'<p>배송 주기 '+esc(cycles[cycleIndex])+'마다</p>':'')+
        (T==='sale'&&couponTaken&&config.coupon?'<p>보유 쿠폰 '+esc(config.coupon)+' · 실제 할인은 운영 연동 후 적용됩니다.</p>':'')+
        '<p class="sum">상품 금액 <strong>'+won(total)+'</strong></p><p class="muted">실제 결제나 배송 요청은 일어나지 않습니다.</p>'+btn('finish','모의 주문 완료'),source);
    }
    function saveCart(){
      store.set('',JSON.stringify(cart));
      d.querySelectorAll('[data-count]').forEach(el=>{el.textContent=count();el.parentElement.setAttribute('aria-label','장바구니 '+count());});
    }
    function search(value){
      const q=value.trim().toLowerCase().replace(/\s/g,'');
      const found=items.filter(p=>(p.name+' '+p.category).toLowerCase().replace(/\s/g,'').includes(q));
      modal.querySelector('.search-results').innerHTML=found.length?'<ul class="lines">'+found.map(p=>'<li><a href="#p/'+esc(p.id)+'">'+esc(p.name)+'</a><span>'+esc(p.category)+'</span><strong>'+won(p.price)+'</strong></li>').join('')+'</ul>':'<p>검색 결과가 없습니다. 다른 단어로 찾아보세요.</p>';
    }
    function compareView(source){
      const list=compare.map(find).filter(Boolean);
      const rows=[['유형',p=>esc(p.category||'—')],[kind.volume,p=>esc(p.volume||'—')],['판매가',p=>price(p)],['단위 가격',p=>{const u=unit(p);return u?u.label+' '+won(Math.round(u.value)):'—';}],
        [kind.sections.ingredients,p=>esc(p.ingredients||'—')],...kind.info.filter(([k])=>k!=='sizeGuide').slice(0,2).map(([k,label])=>[label,p=>esc(p[k]||'—')]),['혜택',p=>esc(p.benefit||'—')]];
      open('상품 비교','<div class="compare-wrap"><table class="compare"><thead><tr><th scope="col"><span class="sr">항목</span></th>'+list.map(p=>'<th scope="col"><a href="#p/'+esc(p.id)+'">'+esc(p.name)+'</a></th>').join('')+'</tr></thead><tbody>'+
        rows.map(([label,fn])=>'<tr><th scope="row">'+label+'</th>'+list.map(p=>'<td>'+fn(p)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>',source);
    }
    const promo=source=>{const bn=liveBanners().find(x=>x.strip),e=bn?null:liveEvents().find(x=>x.promo.strip);open('이벤트 안내','<p>'+esc(bn?bannerKit.stripText(bn):e?promoKit.stripText(e):config.promotion)+'</p>'+(bn&&bannerKit.conditionLine(bn)?'<p>'+esc(bannerKit.conditionLine(bn))+'</p>':'')+(e&&e.summary?'<p>'+esc(e.summary)+'</p>':'')+btn('hide-promo','오늘 하루 보지 않기'),source);};
    function add(p,n,source,quick){
      if(!p||p.soldOut)return;
      if(quick&&optionsOf(p).length){go('#p/'+p.id);say(obj(optionsOf(p).map(o=>o.name).join(', '))+' 고른 뒤 담아 주세요.');return;}
      if(!ready(p))return;
      const key=keyOf(p);
      cart[key]=Math.min(99,(cart[key]||0)+n);
      saveCart();
      if(quick)say('장바구니에 담았습니다. '+p.name);
      else cartView(source);
    }
    function go(href){
      if(modal.open)modal.close();
      if(inPreview){previewRoute=href==='#'?'':href;render(true);}
      else if(location.hash===href||(href==='#'&&!location.hash))render(true);
      else location.hash=href;
    }
    d.addEventListener('click',event=>{
      const link=event.target.closest('a[href^="#"]');
      if(link){
        const href=link.getAttribute('href');
        event.preventDefault();
        if(href==='#main'){d.getElementById('main').focus();return;}
        const target=href.slice(1);
        const inPage=target&&!target.startsWith('p/')&&d.getElementById(target)&&(!d.querySelector('main.is-detail')||target.startsWith('d-'));
        if(modal.open)modal.close();
        if(inPage){
          if(link.closest('.d-tabs'))link.closest('.d-tabs').querySelectorAll('a').forEach(a=>a.toggleAttribute('aria-current',a===link));
          d.getElementById(target).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
          const goal=d.getElementById(target);
          if(!goal.hasAttribute('tabindex'))goal.setAttribute('tabindex','-1');
          goal.focus({preventScroll:true});
          return;
        }
        go(href);return;
      }
      const shot=event.target.closest('[data-shot]');
      if(shot){
        const main=d.querySelector('.d-main img'),pick=shot.querySelector('img');
        if(main&&pick){main.src=pick.src;main.alt=shot.dataset.alt||'';}
        d.querySelectorAll('[data-shot]').forEach(b=>b.setAttribute('aria-pressed',String(b===shot)));
        return;
      }
      const control=event.target.closest('[data-category],[data-band],[data-step]');
      if(control){
        if(control.dataset.step){
          qty=Math.max(1,Math.min(10,qty+Number(control.dataset.step)));
          refreshTotals();return;
        }
        if(control.dataset.category!==undefined)category=categories[Number(control.dataset.category)-1]||'';
        if(control.dataset.band!==undefined)band=control.dataset.band;
        d.querySelectorAll('[data-category],[data-band]').forEach(b=>b.setAttribute('aria-pressed',String(b===control)));
        refreshList();return;
      }
      const trigger=event.target.closest('[data-action]');
      if(!trigger)return;
      const action=trigger.dataset.action;
      const target=productOf(trigger.dataset.id||'')||selected;
      if(action==='close')modal.close();
      if(action==='menu')open('전체 메뉴','<nav class="shop-menu" aria-label="전체 메뉴"><a href="#">홈</a><a href="'+(pageOn('shop')?'#pg/shop':'#products')+'">전체 상품</a>'+
        [['best','베스트'],['new','신상품'],['wish','관심상품']].filter(([id])=>pageOn(id)).map(([id,name])=>'<a href="#pg/'+id+'">'+name+'</a>').join('')+(config.story?'<a href="#story">브랜드 이야기</a>':'')+
        (pageOn('my')?'<a href="#pg/my">'+(auth?'마이페이지':'로그인')+'</a>':pageOn('login')&&!auth?'<a href="#pg/login">로그인</a>':'')+(auth&&pageOn('orders')?'<a href="#pg/orders">주문 내역</a>':'')+
        pageLinks().map(([href,name])=>'<a href="'+href+'">'+esc(name)+'</a>').join('')+(pageOn('cs')?'':btn('chat','고객센터'))+'</nav>',trigger);
      if(action==='search'){open('상품 검색','<label for="shop-search">상품명 또는 유형</label><input id="shop-search" type="search" autocomplete="off"><div class="search-results" aria-live="polite"></div>',trigger);search('');}
      if(action==='account'){if(pageOn('my'))go('#pg/my');else if(pageOn('login'))go('#pg/login');else open('마이페이지','<p>회원 로그인과 주문 조회는 운영 연동 후 제공됩니다.</p>',trigger);}
      if(action==='mb-withdraw')withdraw();
      if(action==='chat')open('고객 상담','<p>'+esc(config.shipping||'상담 채널과 운영시간을 준비 중입니다.')+'</p>',trigger);
      if(action==='promo')promo(trigger);
      if(action==='hide-promo'){store.set('-promo',new Date().toDateString());modal.close();}
      if(action==='hide-strip'){store.set('-promo',new Date().toDateString());promoHidden=true;trigger.closest('.pv-strip')?.remove();root.querySelector('header a,header button')?.focus?.();}
      if(action==='cart'){if(pageOn('cart'))go('#pg/cart');else cartView(trigger);}
      if(action==='remove'){const k=trigger.dataset.id,keys=Object.keys(cart),i=keys.indexOf(k);delete cart[k];unpicked.delete(k);saveCart();
        if(onCart()){const next=keys[i+1]||keys[i-1];rerender(next?'[data-action="remove"][data-id="'+sel(next)+'"]':'');say('장바구니에서 뺐습니다.');}else cartView(trigger);}
      if(action==='cart-qty'&&cart[trigger.dataset.id]){const k=trigger.dataset.id,step=Number(trigger.dataset.delta);cart[k]=Math.max(1,Math.min(99,cart[k]+step));saveCart();
        rerender('[data-action="cart-qty"][data-id="'+sel(k)+'"][data-delta="'+step+'"]');}
      if(action==='cart-del'){const gone=Object.keys(cart).filter(k=>!unpicked.has(k));if(!gone.length)return;gone.forEach(k=>{delete cart[k];});unpicked.clear();saveCart();rerender('[data-cart-all]');say('선택한 상품 '+gone.length+'개를 뺐습니다.');}
      if(action==='checkout-picked'){const list=Object.entries(cart).filter(([k])=>!unpicked.has(k));if(list.length)begin(list,trigger);}
      if(action==='wish')toggleWish(trigger.dataset.id,trigger);
      if(action==='recent-clear'){recent=[];store.set('-recent','[]');rerender('#sh-tabbtn-recent');}
      if(action==='reset'){query='';category='';const q=d.getElementById('mall-q');if(q){q.value='';q.focus();}
        d.querySelectorAll('[data-category]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category==='0')));refreshList();}
      if(action==='coupon'&&!couponTaken){couponTaken=true;store.set('-coupon','1');trigger.textContent='받은 쿠폰';trigger.setAttribute('aria-disabled','true');say('쿠폰을 받았습니다. 주문서에서 적용됩니다.');}
      if(action==='add')add(target,trigger.hasAttribute('data-quick')?1:qty,trigger,trigger.hasAttribute('data-quick'));
      if(action==='buy'&&target&&!target.soldOut&&ready(target))begin([[keyOf(target),qty,buyMode==='sub'&&T==='subscribe'?'sub':'once']],trigger);
      if(action==='subscribe'&&find(planId))begin([[planId,qty,'sub']],trigger);
      if(action==='checkout'&&count())begin(Object.entries(cart),trigger);
      if(action==='compare'&&compare.length)compareView(trigger);
      if(action==='clear-compare'){compare=[];refreshList();updateTray();}
      if(action==='finish'&&order.length){order=[];open('모의 주문 완료','<p>주문서와 완료 화면까지 확인했습니다.</p>'+btn('close','쇼핑 계속하기'),trigger);}
    });
    function updateTray(){
      const tray=d.querySelector('[data-tray]');
      if(!tray)return;
      tray.hidden=!compare.length;
      tray.querySelector('[data-compare-count]').textContent=compare.length;
    }
    d.addEventListener('submit',event=>{
      if(!event.target.matches('[data-search]'))return;
      event.preventDefault();
      if(pageOn('search')){shopQuery=query.trim();go('#pg/search');return;}
      if(selected){go('#');}
      d.getElementById('products')?.scrollIntoView();
    });
    d.addEventListener('input',event=>{
      const el=event.target;
      if(el.id==='shop-search')search(el.value);
      if(el.id==='mall-q'){query=el.value;if(!selected)refreshList();}
    });
    d.addEventListener('change',event=>{
      const el=event.target;
      if(el.matches('[data-cart-pick]')){if(el.checked)unpicked.delete(el.dataset.cartPick);else unpicked.add(el.dataset.cartPick);rerender('[data-cart-pick="'+sel(el.dataset.cartPick)+'"]');return;}
      if(el.matches('[data-cart-all]')){if(el.checked)unpicked.clear();else Object.keys(cart).forEach(k=>unpicked.add(k));rerender('[data-cart-all]');return;}
      if(el.matches('[data-sort]')){sort=el.value;refreshList();d.querySelector('[data-sort]').focus();return;}
      if(el.matches('[data-compare]')){
        compare=el.checked?[...compare,el.dataset.compare].slice(0,3):compare.filter(x=>x!==el.dataset.compare);
        refreshList();updateTray();
        d.querySelector('[data-compare="'+CSS.escape(el.dataset.compare)+'"]')?.focus();return;
      }
      if(el.name==='buy-mode'){buyMode=el.value;const box=el.closest('.buybox');const p=selected;
        box.outerHTML=buyBox(p,box.dataset.where);d.querySelector('input[name=buy-mode][value='+buyMode+']').focus();refreshTotals();return;}
      if(el.matches('[data-option]')){
        chosen[Number(el.dataset.option)]=el.value;
        if(el.value){el.removeAttribute('aria-invalid');const note=d.getElementById(el.getAttribute('aria-describedby'));if(note)note.textContent='';}
        return;
      }
      if(el.matches('[data-cycle]'))cycleIndex=Number(el.value);
      if(el.name==='plan-cycle'){cycleIndex=Number(el.value);refreshTotals();}
      if(el.name==='plan-product'){planId=el.value;refreshTotals();}
    });
    modal.addEventListener('keydown',event=>{
      if(event.key==='Escape'&&event.target.type==='search'){event.preventDefault();modal.close();}
      if(event.key==='Enter'&&event.target.id==='shop-search'&&pageOn('search')){event.preventDefault();shopQuery=event.target.value.trim().slice(0,60);go('#pg/search');}
    });
    modal.addEventListener('click',event=>{if(event.target===modal)modal.close();});
    modal.addEventListener('close',()=>{if(opener?.isConnected)opener.focus({preventScroll:true});opener=null;});
    window.addEventListener('hashchange',()=>render(true));
    // The studio asks the preview to show the section being edited. Only a section index is accepted.
    if(inPreview)window.addEventListener('message',event=>{
      if(event.source!==parent||!event.data||!Number.isInteger(event.data.sx))return;
      d.querySelector('[data-sx="'+event.data.sx+'"]')?.scrollIntoView({block:'start'});
    });
    render();
  }

  const css=`
*,*::before,*::after{box-sizing:border-box}
html{background:var(--page);color:var(--ink);font:var(--bodySize)/1.65 var(--body);-webkit-text-size-adjust:100%;scroll-padding-top:16px;scroll-padding-bottom:96px}
body{margin:0;overflow-wrap:anywhere;word-break:keep-all;font-variant-numeric:tabular-nums;font-synthesis:none}
button,input,select{font:inherit;color:inherit}
button{cursor:pointer}
a{color:inherit;text-decoration:none}
h1,h2,h3,p,figure,ol,ul,dl,dd{margin:0}
ol,ul{padding:0;list-style:none}
h1,h2,h3{font-family:var(--heading);font-weight:var(--headingWeight);line-height:1.25;text-wrap:balance}
h1{font-size:calc(clamp(2rem,5vw,4rem)*var(--titleScale));letter-spacing:-.015em}
h2{font-size:calc(clamp(1.375rem,2.4vw,2rem)*var(--titleScale))}
h3{font-size:1.0625rem}
p{white-space:pre-line}
img{display:block;width:100%;height:100%;object-fit:cover}
:focus-visible{outline:3px solid var(--focus);outline-offset:3px}
main{display:block;max-width:1320px;margin:auto;padding:0 clamp(16px,4vw,48px) 96px}
main>section,.land-main>section,.pdp-body>section{margin-top:clamp(48px,7vw,96px)}
.sr,.skip:not(:focus){position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.skip:focus{position:fixed;top:8px;left:8px;z-index:20;background:var(--page);padding:12px 16px}
.muted{color:var(--muted)}
.lede{font-size:1.0625rem;color:var(--muted);max-width:52ch;margin-top:16px}
.ribbon{display:block;width:100%;min-height:44px;border:0;background:var(--wash);color:var(--ink);padding:10px 16px;font-size:.875rem}
.shop-head{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;min-height:64px;padding:8px clamp(8px,3vw,40px);background:var(--page);border-bottom:1px solid var(--line)}
.shop-head>.tools:last-child{justify-content:end}
.land-head{grid-template-columns:1fr auto}
.land-head .wordmark{text-align:left}
.wordmark{display:inline-flex;align-items:center;justify-content:center;min-height:44px}
.shop-foot .wordmark{min-height:0}
.land-head .wordmark,.t-mall .wordmark,.look-head .wordmark,.local-head .wordmark{justify-content:flex-start;padding-inline:8px}
.tools{display:flex;align-items:center}
.wordmark{font-family:var(--heading);font-weight:var(--headingWeight);font-size:clamp(1.25rem,2.5vw,1.625rem);letter-spacing:.06em;line-height:1.2;text-align:center}
.icon{position:relative;display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;border:0;background:transparent;border-radius:var(--rBtn)}
.icon:hover{background:var(--wash)}
.badge{position:absolute;top:4px;right:2px;min-width:18px;height:18px;padding:0 4px;border-radius:9px;background:var(--accent);color:var(--onAccent);font:600 .6875rem/18px var(--body);text-align:center}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:12px 22px;border:1px solid var(--accent);border-radius:var(--rBtn);background:var(--accent);color:var(--onAccent);font-weight:600;text-align:center;transition:background-color .15s ease-out}
.btn:hover{background:var(--accentHover);border-color:var(--accentHover)}
.btn:active{transform:translateY(1px)}
.btn:disabled,.btn[aria-disabled=true]{background:var(--wash);border-color:var(--line);color:var(--muted);cursor:default;transform:none}
.btn.ghost,[data-action=add].btn{background:transparent;color:var(--ink);border-color:var(--ink)}
.btn.ghost:hover,[data-action=add].btn:hover{background:var(--wash)}
.btn.sm{min-height:44px;padding:8px 14px;font-size:.9375rem}
.text-link{display:inline-flex;align-items:center;min-height:44px;color:var(--accent);font-weight:600;text-decoration:underline;text-underline-offset:5px;border:0;background:none;padding:0}
.ph{display:grid;place-items:center;width:100%;height:100%;min-height:120px;background:var(--wash);color:var(--muted);font-size:.875rem}
.need{border:1px dashed var(--muted);border-radius:var(--rSm);padding:10px 12px;margin:12px 0;color:var(--muted);font-size:.875rem;background:var(--surface)}
.sec-head{display:flex;align-items:baseline;justify-content:space-between;gap:16px;margin-bottom:20px}
.more{display:inline-flex;align-items:center;min-height:44px;color:var(--muted);text-decoration:underline;text-underline-offset:4px}
.grid{display:grid;gap:calc(var(--space)*1.6) var(--space)}
.g3{grid-template-columns:repeat(3,minmax(0,1fr))}
.g4{grid-template-columns:repeat(4,minmax(0,1fr))}
.card>a{display:flex;flex-direction:column;height:100%}
.card-media{position:relative;aspect-ratio:1;overflow:hidden;border-radius:var(--rMd);background:var(--wash)}
.card-body{display:flex;flex-direction:column;gap:2px;padding-top:12px;flex:1}
.card small{color:var(--muted);font-size:.8125rem}
.card h3{font-family:var(--body);font-weight:600;font-size:1rem;line-height:1.45}
.card .price{padding-top:4px}
.card:hover h3{text-decoration:underline;text-underline-offset:3px}
.is-sold .card-media img,.is-sold>a>img{opacity:.55}
.tag{position:absolute;left:8px;top:8px;background:var(--danger);color:#fff;font-weight:700;font-size:.8125rem;padding:2px 8px;border-radius:var(--rSm)}
.price{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 6px}
.price b{font-weight:700}
.price s{color:var(--muted);font-size:.875em}
.price em{font-style:normal;font-weight:700;color:var(--danger)}
.price.lg b{font-size:1.625rem}
.sold{display:inline-block;font-size:.8125rem;font-weight:600;color:var(--muted);border:1px solid var(--line);padding:0 6px;border-radius:var(--rSm)}
.benefit{color:var(--accent);font-size:.875rem;font-weight:600}
.empty{padding:40px 16px;text-align:center;color:var(--muted)}
.empty .btn{margin-top:12px}
.story{display:grid;grid-template-columns:1fr 1fr;align-items:center;background:var(--wash);border-radius:var(--rLg);overflow:hidden}
.story:not(:has(.story-media)){grid-template-columns:1fr}
.story-media{height:100%;min-height:320px}
.story-copy{padding:clamp(24px,5vw,72px)}
.story-copy p{margin-top:16px;max-width:56ch}
.crumb{display:inline-flex;align-items:center;min-height:44px;margin-top:8px;color:var(--muted);text-decoration:underline;text-underline-offset:4px}
.pdp{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:clamp(24px,5vw,72px);align-items:start;margin-top:8px}
.pdp-media{aspect-ratio:1;border-radius:var(--rLg);overflow:hidden;background:var(--wash)}
.buybox{display:grid;gap:8px;align-content:start}
.buybox small{color:var(--muted)}
.hf-tag{display:inline-block;width:fit-content;align-self:flex-start;margin:0 8px 4px 0;padding:2px 10px;border:1px solid var(--accent);border-radius:999px;color:var(--accent);font-size:.8125rem;font-weight:700;line-height:1.6}
.hf-tag.is-food{border-color:var(--line);color:var(--muted);font-weight:600}
.hf-func{margin:8px 0;padding:10px 12px;border-radius:var(--rSm);background:var(--wash);font-size:.9375rem;line-height:1.55}
.hf-func span{display:block;color:var(--accent);font-size:.8125rem;font-weight:700}
.hf-review{margin:0 0 12px;color:var(--muted);font-size:.875rem}
.pdp-body>.hf-review,#d-info>.hf-review{padding:12px 0;border-bottom:1px solid var(--line)}
.hf-notice dd{min-width:0;overflow-wrap:anywhere}
@media (max-width:599px){.notice.hf-notice dl div{grid-template-columns:1fr;gap:4px}}
.buy-name{font-size:calc(clamp(1.5rem,3vw,2.25rem)*var(--titleScale))}
.buybox .btn{width:100%}
.buy-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
.stepper{display:inline-flex;align-items:center;border:1px solid var(--line);border-radius:var(--rBtn);width:max-content;margin-top:8px}
.stepper output{min-width:40px;text-align:center;font-weight:600}
.total{display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid var(--line);padding-top:12px;margin-top:8px}
.total strong{font-size:1.25rem}
.coupon-note{color:var(--danger);font-weight:600;font-size:.9375rem}
.choice{border:0;padding:0;margin:8px 0 0;display:grid;gap:8px}
.choice legend{font-weight:600;margin-bottom:6px}
.choice label{display:flex;align-items:center;gap:10px;min-height:48px;padding:0 14px;border:1px solid var(--line);border-radius:var(--rMd);cursor:pointer}
.choice label:has(:checked){border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}
.choice input,.plan input[type=radio]{accent-color:var(--accent);width:18px;height:18px}
.field{display:grid;gap:6px;font-weight:600;margin-top:8px}
.field select{min-height:48px;border:1px solid var(--ink);border-radius:var(--rMd);background:var(--surface);padding:8px 12px;font-weight:400}
.pdp-body{max-width:820px;margin-inline:auto}
.is-detail .sx{max-width:880px;margin-inline:auto}
.is-detail>.sx:first-of-type,.pdp+.sx{margin-top:clamp(56px,8vw,104px)}
/* Detail layouts. Shared: related products and in-page sections under the sticky tabs. */
.related{margin-top:clamp(40px,6vw,80px)}
.is-detail [id^="d-"]{scroll-margin-top:72px}
.d-plain figure{margin-bottom:16px;border-radius:var(--rMd);overflow:hidden;background:var(--wash)}
.d-plain figure img{height:auto;max-height:560px;object-fit:contain}
/* Basic B: tabs that stick to the top while reading */
.d-tabs{position:sticky;top:0;z-index:4;display:flex;margin-top:clamp(32px,5vw,64px);background:var(--page);border-bottom:1px solid var(--line);overflow-x:auto;scrollbar-width:none}
.d-tabs a{flex:1 0 auto;display:flex;align-items:center;justify-content:center;min-height:52px;padding:0 16px;color:var(--muted);font-weight:600;border-bottom:2px solid transparent;margin-bottom:-1px;white-space:nowrap}
.d-tabs a[aria-current]{color:var(--ink);border-bottom-color:var(--ink)}
.d-tabs a:hover{color:var(--ink)}
.d-tabs+.pdp-body{margin-top:24px}
/* Story A: one centred column, picture then words */
.d-long{max-width:760px;margin:clamp(48px,8vw,112px) auto 0;display:grid;gap:clamp(48px,8vw,104px)}
.d-scene figure{border-radius:var(--rLg);overflow:hidden;background:var(--wash)}
.d-scene figure img{height:auto;aspect-ratio:4/3}
.d-scene .d-copy{max-width:600px;margin:28px auto 0;text-align:center}
.d-scene .d-copy:only-child{margin-top:0}
.d-scene h2{font-size:calc(clamp(1.5rem,3.4vw,2.375rem)*var(--titleScale));margin-bottom:14px}
.d-scene p{color:var(--muted);font-size:1.0625rem}
.d-copy p+p{margin-top:12px}
/* Story B: picture and words swap sides on each row */
.d-zigzag{display:grid;gap:clamp(40px,6vw,88px);margin-top:clamp(48px,8vw,112px)}
.d-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(24px,5vw,72px);align-items:center}
.d-row:nth-child(even) figure{order:2}
.d-row.no-image{grid-template-columns:minmax(0,720px)}
.d-row figure{border-radius:var(--rLg);overflow:hidden;aspect-ratio:5/4;background:var(--wash)}
.d-row h2{font-size:calc(clamp(1.375rem,2.6vw,2rem)*var(--titleScale));margin-bottom:12px}
.d-row p{color:var(--muted)}
/* Gallery A: stacked photos, buy box follows */
.d-gal-a{grid-template-columns:minmax(0,1.25fr) minmax(0,.75fr)}
.d-gallery{display:grid;gap:8px}
.d-gallery figure{background:var(--wash);border-radius:var(--rMd);overflow:hidden}
.d-gallery img{height:auto;aspect-ratio:4/5}
.d-gal-a .pdp-info{position:sticky;top:16px}
.d-notes{margin-top:clamp(32px,5vw,64px)}
/* Gallery B: one large photo, thumbnails, then a mosaic with notes */
.d-viewer{display:grid;gap:10px;min-width:0}
.d-thumbs{display:flex;gap:8px;overflow-x:auto;padding:3px}
.d-thumbs button{flex:0 0 72px;width:72px;height:72px;padding:0;border:1px solid var(--line);border-radius:var(--rSm);overflow:hidden;background:var(--wash)}
.d-thumbs button[aria-pressed=true]{outline:2px solid var(--ink);outline-offset:1px}
.d-mosaic{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(24px,3vw,40px) var(--space);margin-top:clamp(48px,7vw,96px)}
.d-mosaic figure{display:grid;gap:14px;align-content:start}
.d-mosaic figure>img,.d-mosaic figure>.ph{height:auto;aspect-ratio:4/3;border-radius:var(--rMd)}
.d-mosaic h2{margin-bottom:4px;font-size:calc(1.25rem*var(--titleScale))}
.d-mosaic figcaption p{color:var(--muted)}
/* Use A: numbered steps */
.d-steps,.d-cases{margin-top:clamp(48px,7vw,96px)}
.d-steps>h2,.d-cases>h2{margin-bottom:24px}
.d-steps ol{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:var(--space)}
.d-steps li{display:grid;gap:14px;align-content:start}
.d-steps figure{border-radius:var(--rMd);overflow:hidden;aspect-ratio:4/3;background:var(--wash)}
.d-num{display:inline-grid;place-items:center;width:32px;height:32px;border-radius:50%;background:var(--accent);color:var(--onAccent);font-weight:700;margin-bottom:10px}
.d-steps h3{margin-bottom:6px}
.d-steps p{color:var(--muted)}
/* Use B: situation cards */
.d-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:var(--space)}
.d-card{display:grid;align-content:start;background:var(--surface);border:1px solid var(--line);border-radius:var(--rLg);overflow:hidden}
.d-card figure{aspect-ratio:3/2;background:var(--wash)}
.d-card>div{padding:20px}
.d-card h3{margin-bottom:6px}
.d-card p{color:var(--muted)}
.info{border-top:1px solid var(--line);padding-top:24px}
.options{display:grid;gap:4px;margin:12px 0 4px}
.field select[aria-invalid=true]{border-color:var(--danger);box-shadow:inset 0 0 0 1px var(--danger)}
.opt-msg{color:var(--danger);font-size:.875rem;min-height:0}
.opt-msg:empty{display:none}
.notice dl{display:grid}
.notice dl div{display:grid;grid-template-columns:minmax(112px,32%) minmax(0,1fr);gap:16px;padding:12px 0;border-bottom:1px solid var(--line)}
.notice dt{font-weight:600}
.notice dd{color:var(--muted)}
.size-guide{font-variant-numeric:tabular-nums;white-space:pre-wrap}
.lines a small{display:block;color:var(--muted);text-decoration:none;font-size:.875rem}
.info h2{font-size:1.25rem;margin-bottom:12px}
.info p+p{margin-top:12px}
.info details{border-bottom:1px solid var(--line)}
.info summary{min-height:48px;display:flex;align-items:center;cursor:pointer;font-weight:600}
.info details p{padding-bottom:16px;color:var(--muted)}
.fixed-buy{display:none}
.shop-foot{display:flex;flex-wrap:wrap;justify-content:space-between;gap:16px 40px;padding:40px clamp(16px,4vw,48px) 56px;background:var(--wash);color:var(--ink);font-size:.875rem}
#main:focus{outline:none}
.foot-nav{flex-basis:100%;display:flex;flex-wrap:wrap;gap:0 4px;margin:-8px 0 8px;padding-bottom:16px;border-bottom:1px solid var(--line)}
.foot-nav a{display:inline-flex;align-items:center;min-height:44px;padding:0 12px 0 0;color:var(--ink);font-weight:600}
.foot-nav a:hover{text-decoration:underline;text-underline-offset:3px}
.shop-foot .wordmark{display:block;text-align:left;font-size:1.125rem}
.biz{margin-top:8px;color:var(--muted);max-width:60ch}
.biz span{display:inline-block;margin-right:12px}
.biz a{color:var(--ink);text-decoration:underline;text-underline-offset:3px}
.foot-legal{display:flex;flex-wrap:wrap;gap:0 16px;margin-top:8px}
.foot-legal a{display:inline-flex;align-items:center;min-height:44px;color:var(--muted)}
.foot-legal a.is-strong{color:var(--ink);font-weight:700}
.foot-legal a:hover{text-decoration:underline;text-underline-offset:3px}
.demo-note{color:var(--muted);max-width:44ch}
.chat{position:fixed;right:16px;bottom:16px;z-index:5;display:grid;place-items:center;width:52px;height:52px;border-radius:50%;border:1px solid var(--line);background:var(--surface);color:var(--ink);box-shadow:0 6px 20px rgb(0 0 0 / .12)}
#shop-status{position:fixed;left:50%;bottom:24px;z-index:30;transform:translate(-50%,16px);opacity:0;pointer-events:none;max-width:min(92vw,420px);background:var(--ink);color:var(--page);padding:12px 18px;border-radius:var(--rMd);font-size:.9375rem;transition:opacity .2s ease-out,transform .2s ease-out}
#shop-status[data-show=true]{opacity:1;transform:translate(-50%,0)}
body:has(.fixed-buy) #shop-status{bottom:96px}
dialog{border:0;border-radius:var(--rLg);background:var(--page);color:var(--ink);padding:20px;width:min(94vw,520px);max-height:86vh;overflow:auto;box-shadow:0 20px 60px rgb(0 0 0 / .25)}
dialog::backdrop{background:rgb(0 0 0 / .45)}
dialog header{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}
dialog h2{font-size:1.25rem}
.close{display:grid;place-items:center;min-width:44px;min-height:44px;border:0;background:none;border-radius:var(--rBtn)}
dialog input[type=search]{display:block;width:100%;min-height:48px;margin:8px 0 16px;padding:8px 12px;border:1px solid var(--ink);border-radius:var(--rMd);background:var(--surface)}
.dialog-body>*+*{margin-top:12px}
.lines li{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:12px;align-items:center;min-height:48px;border-bottom:1px solid var(--line);padding:6px 0}
.lines a{text-decoration:underline;text-underline-offset:3px}
.lines strong{white-space:nowrap}
.cart-edit li{display:inline-block;margin-right:8px}
.dialog-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:16px}
.dialog-actions .btn{width:100%}
.cart-edit button{min-height:44px;border:0;background:none;color:var(--muted);text-decoration:underline;text-underline-offset:3px;padding:0 4px}
.dialog-body .sum{display:flex;justify-content:space-between;font-size:1.125rem}
.shop-menu{display:grid}
.shop-menu a,.shop-menu button{display:flex;align-items:center;min-height:52px;border:0;border-bottom:1px solid var(--line);background:none;padding:0;font-size:1.0625rem;text-align:left;border-radius:0;color:var(--ink);justify-content:flex-start;font-weight:400}
.compare-wrap{overflow-x:auto}
.compare{border-collapse:collapse;width:100%;font-size:.9375rem}
.compare th,.compare td{border-bottom:1px solid var(--line);padding:10px 8px;text-align:left;vertical-align:top;min-width:120px}
.compare thead a{text-decoration:underline;text-underline-offset:3px}

/* 1. Brand launch: an oversized headline beside one photograph. */
.t-launch .hero{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:clamp(24px,5vw,80px);align-items:center;margin-top:clamp(24px,4vw,56px)}
.t-launch .hero h1{font-size:calc(clamp(2.5rem,6.4vw,5.5rem)*var(--titleScale));line-height:1.12;max-width:11ch}
.t-launch .hero .btn{margin-top:32px}
.t-launch .hero-media{aspect-ratio:4/5;max-height:760px;overflow:hidden;border-radius:var(--rLg)}
.t-launch .picks .card-media{aspect-ratio:4/5}

/* 2. Single product landing: content on the left, a purchase panel that follows on the right. */
.t-landing .land{display:grid;grid-template-columns:minmax(0,1fr) 380px;column-gap:clamp(24px,4vw,64px);align-items:start}
.t-landing .land-hero{grid-column:1;margin-top:32px}
.t-landing .land-media{aspect-ratio:16/10;border-radius:var(--rLg);overflow:hidden;background:var(--wash);margin-top:28px}
.t-landing .land-copy h1{font-size:calc(clamp(2rem,4.4vw,3.5rem)*var(--titleScale));letter-spacing:-.03em;max-width:18ch}
.t-landing .land-info{grid-column:1;margin-top:56px;display:grid;gap:40px}
.t-landing .land-more{grid-column:1;margin-top:72px}
.t-landing .land-buy{grid-column:2;grid-row:1/span 3;position:sticky;top:24px;margin-top:32px;padding:24px;border:1px solid var(--line);border-radius:var(--rLg);background:var(--surface)}

/* 3. Category mall: search in the header, sticky category tabs, a dense grid. */
.t-mall .mall-head{grid-template-columns:auto minmax(0,1fr) auto;gap:clamp(8px,3vw,40px)}
.t-mall .wordmark{text-align:left;letter-spacing:.02em}
.mall-search{display:flex;align-items:center;max-width:560px;width:100%;justify-self:center;border:1.5px solid var(--ink);border-radius:var(--rBtn);padding-left:16px;background:var(--surface)}
.mall-search input{flex:1;min-width:0;min-height:44px;border:0;background:transparent;outline:0}
.mall-search:focus-within{outline:3px solid var(--focus);outline-offset:2px}
.mall-banner{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.6fr);margin-top:20px;background:var(--wash);border-radius:var(--rLg);overflow:hidden;min-height:260px}
.mall-banner .banner-media{order:2;max-height:340px}
.mall-banner .banner-copy{padding:clamp(20px,4vw,48px);align-self:center}
.t-mall .mall-banner h1{font-size:calc(clamp(1.625rem,3.2vw,2.5rem)*var(--titleScale))}
.mall-banner p{margin:8px 0 20px;color:var(--muted)}
.cat-tabs{position:sticky;top:0;z-index:4;display:flex;gap:8px;overflow-x:auto;margin:24px calc(clamp(16px,4vw,48px)*-1) 0;padding:12px clamp(16px,4vw,48px);background:var(--page);border-bottom:1px solid var(--line);scrollbar-width:none}
.cat-tabs button,.bands button{flex:none;min-height:44px;padding:8px 16px;border:1px solid var(--line);border-radius:var(--rBtn);background:var(--surface);font-weight:600}
.cat-tabs button[aria-pressed=true],.bands button[aria-pressed=true]{background:var(--ink);border-color:var(--ink);color:var(--page)}
.t-mall #products{margin-top:16px}
.toolbar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px}
.toolbar h2{font-size:1.0625rem;font-family:var(--body)}
.sort select{min-height:44px;border:1px solid var(--line);border-radius:var(--rMd);background:var(--surface);padding:6px 10px}
.g-mall{grid-template-columns:repeat(5,minmax(0,1fr))}
.t-mall .card h3{font-weight:500;font-size:.9375rem;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.t-mall .card .price b{font-size:1.0625rem}

/* 4. Sale: the period in giant numerals and a ticket-shaped coupon. */
.t-sale main{padding-top:0}
.sale-hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(280px,360px);gap:24px 48px;align-items:end;padding:clamp(28px,5vw,64px);background:var(--wash)}
.t-sale .sale-hero{margin-top:0}
.period{font-family:var(--heading);font-size:calc(clamp(2.5rem,7vw,6rem)*var(--titleScale));line-height:1;letter-spacing:-.02em;white-space:nowrap}
.period small{font-size:.32em;margin-left:4px;vertical-align:.9em;font-family:var(--body);font-weight:600}
.t-sale .sale-hero h1{font-size:calc(clamp(1.5rem,3.4vw,2.5rem)*var(--titleScale));margin-top:16px}
.t-sale .lede{color:var(--ink)}
.left{display:inline-block;margin-top:16px;background:var(--ink);color:var(--page);padding:4px 12px;font-weight:700}
.ticket{display:grid;gap:12px;background:var(--surface);padding:20px;border:2px dashed var(--ink);border-radius:var(--rMd);position:relative}
.ticket strong{display:block;font-size:1.25rem;line-height:1.35}
.ticket small{color:var(--muted)}
.t-sale .deal .card-body small{display:none}
.t-sale .deal .price em{font-size:1.375rem;font-family:var(--heading);font-weight:var(--headingWeight)}

/* 5. Editorial: an essay with its products following alongside. */
.essay-head{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,.7fr);gap:clamp(24px,4vw,56px);align-items:end;margin-top:clamp(24px,4vw,48px)}
.essay-media{aspect-ratio:3/2;overflow:hidden;border-radius:var(--rLg)}
.t-editorial .essay-title h1{font-size:calc(clamp(2.25rem,5vw,4.25rem)*var(--titleScale));line-height:1.18}
.dek{margin:20px 0 8px;font-size:1.125rem;line-height:1.75;color:var(--muted)}
.essay-body{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:clamp(32px,6vw,96px);margin-top:clamp(40px,6vw,80px);align-items:start}
.essay-text{max-width:62ch;font-size:1.0625rem;line-height:1.9}
.essay-text>p+p{margin-top:1.2em}
.essay-text>p:first-child::first-letter{font-family:var(--heading);font-size:3.2em;float:left;line-height:.9;margin:.06em .12em 0 0;color:var(--accent)}
.inline-products{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:32px 0;padding:16px 0;border-block:1px solid var(--line)}
.inline-products a,.essay-products a{display:grid;grid-template-columns:72px 1fr;gap:12px;align-items:center;min-height:72px;font-size:.9375rem;line-height:1.5}
.inline-products img,.essay-products img,.inline-products .ph,.essay-products .ph{aspect-ratio:1;height:auto;min-height:0;border-radius:var(--rSm)}
.inline-products b,.essay-products b{display:block;font-family:var(--body);font-weight:600}
.essay-products{position:sticky;top:24px}
.essay-products h2{font-size:1.125rem;padding-bottom:12px;border-bottom:1px solid var(--ink)}
.essay-products li{border-bottom:1px solid var(--line);padding:12px 0}
.essay-products a:hover b{text-decoration:underline}

/* 6. Lookbook: a varied photo grid, captions only. */
.look-intro{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto;gap:24px;align-items:end;margin-top:clamp(24px,4vw,48px)}
.t-lookbook .look-intro h1{font-size:calc(clamp(2rem,4.5vw,3.75rem)*var(--titleScale));font-weight:600;letter-spacing:-.025em}
.look-intro p{color:var(--muted);max-width:40ch}
.look-head{grid-template-columns:auto 1fr auto}
.look-head .wordmark{text-align:left;letter-spacing:.24em;text-transform:uppercase}
.look-head nav{display:flex;gap:8px;justify-content:center}
.look-head nav a,.local-head nav a{display:inline-flex;align-items:center;min-height:44px;padding:0 10px}
.look-head nav a:hover,.local-head nav a:hover{text-decoration:underline;text-underline-offset:5px}
.looks{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));grid-auto-flow:dense;gap:clamp(8px,1.4vw,16px)}
.t-lookbook .looks{margin-top:32px}
.look a,.look>div{display:flex;flex-direction:column;height:100%}
.look img,.look .ph{flex:1;min-height:0;height:auto}
.look.wide{grid-column:span 4;aspect-ratio:16/10}
.look.tall{grid-column:span 2;grid-row:span 2}
.look.sq{grid-column:span 2;aspect-ratio:1/1.12}
.look figcaption{display:flex;justify-content:space-between;gap:8px;padding:8px 0 4px;font-size:.875rem}
.look figcaption .price{flex:none;font-size:.875rem}
.look a:hover span{text-decoration:underline}
.t-lookbook .card-media,.t-lookbook .story{border-radius:0}

/* 7. Spec sheet: a sortable table with unit prices and a compare tray. */
.spec-head{display:flex;justify-content:space-between;align-items:end;gap:24px;margin-top:32px;padding-bottom:24px;border-bottom:2px solid var(--ink)}
.t-spec .spec-head h1{font-size:calc(clamp(1.75rem,3.6vw,2.75rem)*var(--titleScale))}
.t-spec #products{margin-top:32px}
.spec-table{width:100%;border-collapse:collapse;background:var(--surface);font-size:.9375rem}
.spec-table thead th{position:sticky;top:0;background:var(--wash);text-align:left;font-weight:600;font-size:.8125rem;color:var(--muted);padding:10px 12px;white-space:nowrap}
.spec-table td,.spec-table tbody th{border-bottom:1px solid var(--line);padding:8px 12px;text-align:left;font-weight:400}
.spec-table tbody th a{display:grid;grid-template-columns:52px 1fr;gap:12px;align-items:center;min-height:52px;font-weight:600}
.spec-table tbody th img,.spec-table tbody th .ph{width:52px;height:52px;min-height:0;border-radius:var(--rSm)}
.spec-table tbody th a:hover span{text-decoration:underline}
.spec-table tbody tr:hover{background:var(--page)}
.spec-table .pick label{display:grid;place-items:center;width:44px;height:44px;cursor:pointer}
.spec-table .pick input{width:20px;height:20px;accent-color:var(--accent)}
.spec-table .price{flex-wrap:nowrap;white-space:nowrap}
.unit{font-family:var(--body);color:var(--muted);white-space:nowrap}
.spec-table .add{text-align:right}
.compare-tray{position:sticky;bottom:16px;z-index:5;display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:16px;padding:12px 16px;background:var(--ink);color:var(--page);border-radius:var(--rMd)}
.compare-tray[hidden]{display:none}
.compare-tray p{flex:1;font-weight:600}
.compare-tray .btn{background:var(--page);color:var(--ink);border-color:var(--page)}
.compare-tray .text-link{color:var(--page)}

/* 8. Subscription: a plan builder with a live summary. */
.sub-hero,.gift-hero,.local-hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(24px,5vw,72px);align-items:center;margin-top:clamp(24px,4vw,56px)}
.sub-hero .hero-media,.gift-hero .hero-media,.local-hero .hero-media{aspect-ratio:4/3;border-radius:var(--rLg);overflow:hidden}
.sub-hero .btn,.gift-hero .btn{margin-top:28px}
.t-subscribe .sub-hero h1{letter-spacing:-.03em}
.steps ol{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:20px;counter-reset:step}
.steps li{counter-increment:step;padding:20px;background:var(--surface);border:1px solid var(--line);border-radius:var(--rLg)}
.steps li::before{content:counter(step);display:grid;place-items:center;width:36px;height:36px;border-radius:50%;background:var(--accent);color:var(--onAccent);font-weight:700;margin-bottom:12px}
.steps b{display:block;font-size:1.0625rem}
.steps span{display:block;color:var(--muted);margin-top:4px;white-space:pre-line}
.plan-grid{display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:clamp(20px,4vw,48px);margin-top:20px;align-items:start}
.plan fieldset{border:0;padding:0;margin:0 0 24px}
.plan legend{font-weight:700;margin-bottom:10px}
.plan-products{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px}
.plan-product{display:grid;grid-template-columns:auto 56px 1fr;gap:12px;align-items:center;padding:10px 14px;border:1px solid var(--line);border-radius:var(--rMd);background:var(--surface);cursor:pointer;min-height:76px;font-size:.9375rem}
.plan-product img,.plan-product .ph{width:56px;height:56px;min-height:0;border-radius:var(--rSm)}
.plan-product b{display:block;font-weight:600}
.plan-product:has(:checked),.segments label:has(:checked) span{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}
.segments{display:flex;flex-wrap:wrap;gap:8px}
.segments label{position:relative;cursor:pointer}
.segments input{position:absolute;opacity:0;inset:0}
.segments span{display:inline-flex;align-items:center;min-height:48px;padding:0 20px;border:1px solid var(--line);border-radius:var(--rBtn);background:var(--surface);font-weight:600}
.segments input:focus-visible+span{outline:3px solid var(--focus);outline-offset:2px}
.plan-qty{display:flex;align-items:center;gap:16px;font-weight:700}
.plan-qty .stepper{margin:0}
.plan-summary{position:sticky;top:24px;padding:24px;background:var(--wash);border-radius:var(--rLg)}
.plan-summary h3{font-family:var(--body);font-size:1rem;margin-bottom:12px}
.plan-summary dl div{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid var(--line)}
.plan-summary dt{color:var(--muted)}
.plan-summary .sum{border:0;font-size:1.25rem;font-weight:700}
.plan-summary .sum dt{color:var(--ink)}
.plan-summary .btn{width:100%;margin-top:12px}

/* 9. Gift: price bands as large buttons. */
.t-gift .gift-hero h1{font-size:calc(clamp(2.25rem,5.4vw,4.5rem)*var(--titleScale));line-height:1.2}
.t-gift .gift-hero .hero-media{aspect-ratio:1;border-radius:50% 50% var(--rLg) var(--rLg)}
.bands{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:20px 0 28px}
.bands button{display:grid;gap:2px;min-height:76px;padding:12px 16px;text-align:left}
.bands b{font-size:1.0625rem}
.bands span{font-size:.875rem;font-weight:400;opacity:.85}
.gift-note{padding:clamp(24px,4vw,48px);background:var(--wash);border-radius:var(--rLg)}
.gift-note p{margin-top:12px;max-width:60ch}
.t-gift .card-media{aspect-ratio:4/5}

/* 10. Local one-page: in-page menu, product list, directions. */
.local-head{grid-template-columns:auto 1fr auto}
.local-head .wordmark{text-align:left;letter-spacing:.02em}
.local-head nav{display:flex;justify-content:center;gap:4px}
.hero-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:28px}
.menu-list{border-top:2px solid var(--ink)}
.menu-list a{display:grid;grid-template-columns:64px minmax(0,1fr) auto;gap:16px;align-items:center;min-height:80px;padding:8px 0;border-bottom:1px solid var(--line)}
.menu-list img,.menu-list .ph{width:64px;height:64px;min-height:0;border-radius:var(--rMd)}
.menu-name b{display:block;font-weight:600}
.menu-name small{color:var(--muted)}
.menu-list a:hover b{text-decoration:underline}
.visit{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:16px 24px;align-items:end;padding:clamp(24px,4vw,48px);background:var(--wash);border-radius:var(--rLg)}
.visit h2{grid-column:1/-1}
.visit dl{display:grid;gap:12px}
.visit dl div{display:grid;grid-template-columns:88px 1fr;gap:12px}
.visit dt{font-weight:700}
.visit dd a{text-decoration:underline;text-underline-offset:4px}

@media (max-width:1100px){
  .g-mall{grid-template-columns:repeat(4,minmax(0,1fr))}
  .t-landing .land{grid-template-columns:minmax(0,1fr) 320px}
  .essay-body{grid-template-columns:minmax(0,1fr) 260px}
  .bands{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media (max-width:860px){
  .g4,.g-mall{grid-template-columns:repeat(3,minmax(0,1fr))}
  .t-landing .land{grid-template-columns:1fr}
  .t-landing .land-buy{grid-column:1;grid-row:auto;position:static}
  .t-landing .land-media{aspect-ratio:2/1}
  .essay-head,.essay-body{grid-template-columns:1fr}
  .essay-products{position:static}
  .plan-grid{grid-template-columns:1fr}
  .plan-summary{position:static}
  .look-intro{grid-template-columns:1fr}
  .spec-head{flex-direction:column;align-items:start}
}
@media (max-width:680px){
  .shop-head{min-height:56px;padding-inline:4px}
  main{padding-inline:16px}
  .g3,.g4,.g-mall{grid-template-columns:repeat(2,minmax(0,1fr))}
  .story,.pdp,.sub-hero,.gift-hero,.local-hero,.mall-banner{grid-template-columns:1fr}
  .story-media{min-height:0;aspect-ratio:3/2}
  .pdp-media{border-radius:var(--rMd);max-height:52svh;aspect-ratio:auto;height:min(92vw,52svh)}
  .pdp-media img{object-fit:contain}
  .d-row,.d-row.no-image,.d-mosaic{grid-template-columns:1fr}
  .d-row:nth-child(even) figure{order:0}
  .d-long{gap:48px}
  .d-scene figure{margin-inline:-16px;border-radius:0}
  .d-scene h2{font-size:calc(1.625rem*var(--titleScale))}
  .d-gallery{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;margin-inline:-16px;padding-inline:16px;scrollbar-width:none}
  .d-gallery figure{flex:0 0 84%;scroll-snap-align:center}
  .d-gallery figure:only-child{flex-basis:100%}
  .d-gallery img{aspect-ratio:1}
  .d-gal-a .pdp-info{position:static}
  .d-tabs{margin-inline:-16px;padding-inline:8px}
  .d-tabs a{flex:0 0 auto;padding:0 12px}
  .d-scene .d-copy{text-align:left}
  .pdp .buy-actions,.pdp .stepper,.pdp .total,.t-landing .land-buy .buy-actions{display:none}
  .fixed-buy{display:flex;align-items:center;justify-content:space-between;gap:12px;position:fixed;inset-inline:0;bottom:0;z-index:6;padding:10px 16px calc(10px + env(safe-area-inset-bottom));background:var(--page);border-top:1px solid var(--line)}
  .fixed-buy strong{font-size:1.125rem}
  .fixed-buy .btn{flex:0 1 220px}
  body:has(.fixed-buy) .chat{bottom:88px}
  body:has(.fixed-buy) .shop-foot{padding-bottom:120px}
  .t-launch .hero{grid-template-columns:1fr;gap:20px;margin-top:16px}
  .t-launch .hero-media,.sub-hero .hero-media,.local-hero .hero-media{order:-1;aspect-ratio:4/3}
  .t-launch .hero.copy-first .hero-media,.sub-hero.copy-first .hero-media{order:0}
  .t-launch .hero h1{font-size:calc(2.5rem*var(--titleScale))}
  .t-launch .hero .btn{margin-top:20px;width:100%}
  .t-landing .land-hero{margin-top:16px;display:flex;flex-direction:column-reverse}
  .t-landing .land-media{aspect-ratio:4/3;margin:0 0 16px}
  .t-landing .land-copy h1{font-size:calc(1.75rem*var(--titleScale))}
  .t-landing .lede{margin-top:8px;font-size:1rem}
  .t-landing .land-buy{padding:16px;margin-top:16px}
  .t-landing .land-buy .btn[data-buy]{display:none}
  .t-mall .mall-head{grid-template-columns:1fr auto;padding:8px 12px 12px}
  .t-mall .mall-search{grid-column:1/-1;grid-row:2;max-width:none}
  .mall-banner{min-height:0;margin-top:12px}
  .mall-banner .banner-media{order:0;aspect-ratio:16/7;max-height:none}
  .mall-banner .banner-copy{padding:16px}
  .t-mall .card-body{padding-top:8px}
  .cat-tabs{margin-top:12px;padding-block:8px}
  .mall-banner .btn{min-height:44px;padding:8px 16px}
  .mall-banner p{margin:4px 0 12px}
  .sale-hero{grid-template-columns:1fr;gap:16px;margin:0 -16px;padding:28px 16px}
  .period{font-size:calc(clamp(2rem,10.5vw,3rem)*var(--titleScale))}
  .ticket{grid-template-columns:1fr auto;align-items:center;padding:14px}
  .ticket strong{font-size:1.0625rem}
  .essay-head{gap:16px;margin-top:12px}
  .t-editorial .essay-title h1{font-size:calc(2.125rem*var(--titleScale))}
  .dek{margin-top:12px;font-size:1rem}
  .inline-products{grid-template-columns:1fr}
  .look-head nav{display:none}
  .looks{grid-template-columns:repeat(2,minmax(0,1fr))}
  .look.wide{grid-column:span 2}
  .look.tall{grid-column:span 1;grid-row:span 2}
  .look.sq{grid-column:span 1}
  .look figcaption{flex-direction:column;gap:0;font-size:.8125rem}
  .spec-table,.spec-table tbody,.spec-table tr,.spec-table td,.spec-table tbody th{display:block}
  .spec-table thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  .spec-table tr{position:relative;display:grid;grid-template-columns:1fr 1fr;padding:12px 0;border-bottom:1px solid var(--line);background:transparent}
  .spec-table td,.spec-table tbody th{border:0;padding:2px 0}
  .spec-table tbody th{grid-column:1/-1;padding-right:48px}
  .spec-table td[data-label]::before{content:attr(data-label);display:block;font-size:.75rem;color:var(--muted)}
  .spec-table .pick{position:absolute;right:0;top:12px;padding:0}
  .spec-table .add{grid-column:1/-1;text-align:left;margin-top:8px}
  .spec-table .add .btn{width:100%}
  .spec-table{background:transparent}
  .steps ol{grid-template-columns:1fr}
  .steps li{display:grid;grid-template-columns:36px 1fr;gap:0 14px;padding:14px 16px}
  .steps li::before{grid-row:span 2;margin:0}
  .bands{gap:8px}
  .bands button{min-height:64px;padding:10px 12px}
  .t-gift .gift-hero .hero-media{order:-1;aspect-ratio:4/3;border-radius:var(--rLg)}
  .gift-hero .btn,.sub-hero .btn{width:100%;margin-top:20px}
  .local-head{grid-template-columns:1fr auto}
  .local-head nav{grid-column:1/-1;grid-row:2;justify-content:flex-start;overflow-x:auto;margin-top:-4px}
  .hero-actions .btn{flex:1}
  .visit{grid-template-columns:1fr}
  .visit dl div{grid-template-columns:72px 1fr}
  .visit .btn{width:100%}
  .buy-actions{grid-template-columns:1fr}
}
@media (max-width:380px){
  .g-mall,.g3,.g4{gap:16px 10px}
  .wordmark{font-size:1.125rem}
}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
`;
  function build(input,options={}) {
    const normalized=normalize(input);
    const {client,project,estimate,stage,updated,brief,fontData,cafeSequence,history,feedback,ads,bannerSizes,creative,...data}=normalized;
    data.banners=(data.banners||[]).filter(b=>b.end&&(b.strip||b.main)).map(({sizes,utm,campaign,created,...b})=>b);
    data.brand=data.brand||'내 스토어';
    data.products=data.products.filter(product=>product.name);
    data.startRoute=typeof options.route!=='string'?'':/^#p\/[a-z0-9-]{1,60}$/i.test(options.route)&&data.products.some(x=>'#p/'+x.id===options.route)?options.route:
      /^#pg\/[a-z]{2,12}(\/[a-z0-9-]{1,60})?$/i.test(options.route)?options.route:'';
    data.previewAuth=options.auth===true;
    const kind=industries[data.industry];
    data.industryInfo={volume:kind.volume,sections:kind.sections,info:kind.info.map(key=>[key,infoLabels[key]]),
      health:data.industry==='health',foodInfo:(kind.foodInfo||[]).map(key=>[key,infoLabels[key]]),notDrug:hfNotDrug,imported:hfImported,
      csPhone:(data.pages&&data.pages.cs&&data.pages.cs.phone)||data.phone||''};
    const t=tokens(data);
    const vars=Object.entries(t).map(([key,value])=>'--'+key+':'+value+';').join('');
    const json=JSON.stringify(data).replace(/</g,'\\u003c');
    return '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
      '<meta name="theme-color" content="'+t.page+'">'+
      (data.introduction?'<meta name="description" content="'+String(data.introduction).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';').replace(/\s+/g,' ').slice(0,150)+'">':'')+
      '<link rel="icon" href="data:,"><title>'+data.brand.replace(/[<&]/g,'')+'</title>'+fontLinks(data)+'<style>'+fontRule(normalized)+':root{'+vars+'color-scheme:'+(luminance(t.page)<.2?'dark':'light')+'}'+css+(kit?kit.css:'')+(pageKit?pageKit.css:'')+(shopKit?shopKit.css:'')+(memberKit?memberKit.css:'')+(infoKit?infoKit.css:'')+(bannerKit?bannerKit.css:'')+'</style></head>'+
      '<body class="t-'+data.template+'"><div id="storefront"></div><p id="shop-status" role="status" aria-live="polite"></p>'+
      '<dialog id="shop-dialog" aria-labelledby="dialog-title"><header><h2 id="dialog-title"></h2><button type="button" class="close" data-action="close" aria-label="닫기"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></header><div class="dialog-body"></div></dialog>'+
      '<script>'+(sectionKit?'var StudioSectionKit='+sectionKit.toString()+';':'')+(promoKitSource?'var StudioPromoKit='+promoKitSource.toString()+';':'')+(pageKitSource?'var StudioPageKit='+pageKitSource.toString()+';':'')+(shopKitSource?'var StudioShopKit='+shopKitSource.toString()+';':'')+(memberKitSource?'var StudioMemberKit='+memberKitSource.toString()+';':'')+(infoKitSource?'var StudioInfoKit='+infoKitSource.toString()+';':'')+(bannerKitSource?'var StudioBannerKit='+bannerKitSource.toString()+';':'')+'('+storefront.toString()+')('+json+');</script></body></html>';
  }
  const api={infoFor,healthCheck,isHf,hfNotDrug,hfImported,normalize,build,tokens,sections:kit,pages:pageKit,shop:shopKit,member:memberKit,info:infoKit,templates,detailTemplates,detailStyles,palettes,fonts,fontLinks,industries,infoLabels,legacyTemplates,contrast,fontRule,checkCount};
  if(typeof module==='object'&&module.exports) module.exports=api;
  else root.StorefrontStudio=api;
})(globalThis);
