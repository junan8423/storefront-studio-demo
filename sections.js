// Detail page sections: the catalogue of section types, their fields, normalisation, HTML and CSS.
// StudioSectionKit is self-contained on purpose: engine.build() embeds its source into the store page,
// and the Cafe24 export calls the same render() so the preview and the delivered HTML match.
function StudioSectionKit(){
  'use strict';
  const groups=[
    ['intro','도입'],['trust','신뢰'],['empathy','공감'],['proof','근거'],['diff','차별점'],
    ['use','사용 · 스펙'],['review','후기'],['decide','구매 결정'],['info','정보 · 법정 표시']
  ];
  // f: section fields with their labels. i: item fields with their labels. need: evidence that must be filled.
  // v: shapes. start: empty rows added with a new section. max: row limit.
  const T=(id,group,name,desc,o)=>({id,group,name,desc,f:{},i:null,v:{a:'기본'},max:12,start:3,need:[],title:'',...o});
  const SRC={source:'출처 (기관 · 자료명)',period:'기간 · 대상'};
  const types=[
    T('hero','intro','첫인상 배너','상세 맨 위에서 상품을 한 장면과 한 문장으로 소개합니다.',
      {f:{kicker:'작은 머리말',title:'큰 문장',text:'보조 문장',image:'대표 사진'},v:{a:'사진 위 글',b:'글 다음 사진',c:'좌우 나눔'}}),
    T('summary','intro','한눈에 요약','바쁜 고객을 위해 핵심만 먼저 정리합니다.',
      {title:'이것만 보셔도 됩니다',f:{title:'제목',text:'설명'},i:{t:'핵심 내용',d:'보충 설명'},max:6,v:{a:'체크 상자',b:'번호 카드',c:'큰 문장과 목록'}}),
    T('notice','intro','혜택 · 공지 띠','이번 달 혜택, 출고 안내처럼 먼저 알릴 내용입니다.',
      {f:{title:'제목',text:'설명',period:'기간'},i:{t:'혜택',d:'조건'},max:4,start:2,v:{a:'가로 띠',b:'쿠폰 모양',c:'목록'}}),
    T('video','intro','동영상','유튜브 영상으로 사용 장면을 보여줍니다.',
      {f:{title:'제목',text:'설명',url:'유튜브 주소',image:'영상 대신 쓸 사진 · GIF'},v:{a:'넓게',b:'글과 나란히'}}),

    T('stats','trust','수치 띠','누적 판매, 재구매율처럼 숫자로 보여주는 신뢰입니다. 기간과 출처를 함께 적습니다.',
      {f:{kicker:'작은 머리말',title:'제목',...SRC},i:{n:'숫자',m:'단위',t:'설명',d:'보충'},max:4,need:['source','period'],v:{a:'3열 숫자',b:'큰 숫자 하나',c:'카드'}}),
    T('awards','trust','수상 · 선정','수상 이력과 선정 결과입니다. 주최 기관과 연도를 적습니다.',
      {f:{title:'제목',a:'큰 문구 (예: 4년 연속 대상)',source:'확인 자료'},i:{t:'상 이름',m:'연도',d:'주최 기관',image:'상패 · 로고'},max:6,start:2,need:['source'],v:{a:'월계관 배지',b:'연도 목록',c:'카드',d:'연도 배지 그래픽'}}),
    T('press','trust','언론 · 방송 소개','기사, 방송, 매체에 소개된 내용입니다.',
      {f:{title:'제목'},i:{t:'매체',d:'기사 제목 · 인용',m:'날짜',image:'로고'},max:8,start:2,v:{a:'로고 줄',b:'인용 카드'}}),
    T('people','trust','함께하는 사람','협업한 전문가, 선수, 창업자처럼 사람을 소개합니다. 건강기능식품은 전문가 추천 표현을 쓰지 않습니다.',
      {f:{title:'제목',text:'설명'},i:{t:'이름',m:'소속 · 역할',d:'한마디',image:'사진'},max:6,start:1,v:{a:'프로필 카드',b:'큰 인용'}}),
    T('authentic','trust','정품 · 공식 판매처','정품 확인 방법과 공식 판매처를 안내합니다.',
      {title:'정품은 공식 판매처에서 구매하세요',f:{title:'제목',text:'설명'},i:{t:'판매처',d:'안내'},max:6,start:2,v:{a:'인증 상자',b:'주의 띠'}}),

    T('pains','empathy','이런 고민 있나요','고객이 겪는 불편을 고객의 말로 적습니다.',
      {title:'이런 고민 있으신가요?',f:{title:'제목',text:'설명'},i:{t:'고민',d:'설명',image:'사진'},max:6,v:{a:'말풍선',b:'사진 카드',c:'체크 목록'}}),
    T('why-not','empathy','기존 제품이 아쉬운 이유','지금까지의 방법이 왜 부족했는지 정리합니다. 다른 회사 제품을 직접 비방하지 않습니다.',
      {title:'그동안 아쉬웠던 이유',f:{title:'제목',text:'설명'},i:{t:'이유',d:'설명',m:'바꾼 점 (고민 → 답 모양)',n:'바꾼 점 보충'},max:5,v:{a:'표시 목록',b:'번호 카드',c:'고민 → 답 연결'}}),
    T('for-whom','empathy','이런 분께 추천','추천 대상을 짧게 나열합니다.',
      {title:'이런 분께 추천해요',f:{title:'제목'},i:{t:'추천 대상',image:'사진'},max:8,start:4,v:{a:'체크리스트',b:'둥근 칩',c:'사진 카드'}}),

    T('ingredients','proof','원료 · 성분 표','원료와 함량, 역할을 표로 정리합니다.',
      {title:'원료와 함량',f:{title:'제목',text:'설명',a:'1회 전체 양 (예: 정제 2정 2,100mg)',note:'표 아래 안내'},i:{t:'원료 · 성분',n:'함량',m:'단위 · 기준',d:'역할'},max:12,v:{a:'표',b:'함량 막대',c:'카드',d:'구성 막대 그래픽'}}),
    T('key-ingredient','proof','핵심 원료 소개','대표 원료 하나를 깊게 소개합니다.',
      {f:{kicker:'작은 머리말',title:'원료 이름',text:'설명',image:'원료 사진'},i:{t:'항목',d:'내용'},max:5,start:2,v:{a:'큰 사진',b:'원형 사진'}}),
    T('study','proof','시험 · 연구 자료','시험 결과를 인용합니다. 시험 기관, 연도, 대상, 기간을 꼭 적습니다.',
      {f:{title:'제목',text:'설명',image:'그래프 · 자료 사진',...SRC,note:'결과 해석 안내'},i:{t:'측정 항목',n:'결과 수치',m:'단위',d:'설명'},max:4,start:2,need:['source','period'],v:{a:'결과 카드',b:'그래프와 요약',c:'막대 비교'}}),
    T('nutrition','proof','영양 · 기능 정보','영양 정보 표와 기능성 내용입니다. 포장 표시와 같게 적습니다.',
      {title:'영양 · 기능 정보',f:{title:'제목',text:'1회 섭취량 · 총 내용량',note:'기능 정보 (인정받은 문구 그대로)'},i:{t:'영양 성분',n:'함량',m:'1일 기준치 비율'},max:16,start:4,v:{a:'표시 상자',b:'간단 목록',c:'기준치 게이지'}}),
    T('origin','proof','원산지 · 제조 과정','원료가 어디서 와서 어떻게 만들어지는지 보여줍니다.',
      {f:{title:'제목',text:'설명'},i:{t:'단계',d:'설명 (숫자만 적으면 크게 표시)',image:'사진'},max:6,v:{a:'가로 흐름',b:'세로 연표',c:'공정 흐름 그래픽'}}),
    T('free-from','proof','무첨가 · 안심 표시','넣지 않은 것을 표시합니다. 법으로 금지된 성분을 강조하지 않습니다.',
      {f:{title:'제목',text:'설명'},i:{t:'넣지 않은 것'},max:8,start:4,v:{a:'무첨가 마크',b:'목록'}}),

    T('points','diff','차별점 포인트','핵심 차별점을 포인트 1, 2, 3으로 나눠 설명합니다.',
      {f:{title:'제목',text:'설명'},i:{t:'포인트 제목',d:'설명',image:'사진'},max:6,v:{a:'지그재그 사진',b:'번호 카드',c:'큰 번호 목록'}}),
    T('compare','diff','비교표','우리 상품과 일반 제품을 항목별로 비교합니다. 특정 회사 제품과 비교하지 않습니다.',
      {f:{title:'제목',a:'우리 상품 열 이름',b:'비교 대상 열 이름',note:'비교 기준 안내'},i:{t:'비교 항목',d:'우리 상품',m:'비교 대상'},max:8,start:3,v:{a:'표',b:'좌우 카드',c:'표시 목록'}}),
    T('features','diff','특징 격자','특징을 아이콘이나 작은 사진과 함께 격자로 보여줍니다.',
      {f:{title:'제목',text:'설명'},i:{t:'특징',d:'설명',image:'아이콘 · 사진 (없으면 아이콘 자동)'},max:9,v:{a:'3열',b:'2열 크게',c:'목록'}}),
    T('before-after','diff','사용 전후','사용 전후 사진입니다. 개인차 안내를 함께 적습니다.',
      {f:{title:'제목',image:'사용 전 사진',image2:'사용 후 사진',a:'전 사진 이름',b:'후 사진 이름',note:'개인차 · 촬영 조건 안내'},need:['note'],v:{a:'좌우',b:'위아래'}}),

    T('howto','use','사용 · 섭취 방법','순서대로 따라 하는 방법입니다.',
      {title:'이렇게 사용하세요',f:{title:'제목',text:'설명',a:'달력 문구 (예: 1병 60정 = 30일)',b:'하루 양 (예: 2정)'},i:{t:'단계',d:'설명',image:'사진'},max:6,v:{a:'가로 단계',b:'세로 연표',c:'큰 번호 카드',d:'픽토그램과 달력'}}),
    T('size-spec','use','크기 · 규격','제품 크기, 무게, 알약 크기처럼 실측 정보를 보여줍니다.',
      {f:{title:'제목',text:'설명',image:'크기 사진'},i:{t:'항목 (가로 · 세로 · 높이 등)',n:'값',m:'단위'},max:8,start:3,v:{a:'사진과 목록',b:'표',c:'치수 도식'}}),
    T('size-chart','use','사이즈 표','치수별 실측 사이즈입니다. 첫 줄은 열 이름을 쉼표로 나눠 적습니다.',
      {title:'사이즈 표',f:{title:'제목',a:'열 이름 (쉼표로 구분)',note:'측정 방법 · 오차 안내'},i:{t:'사이즈',d:'값 (쉼표로 구분)'},max:12,start:3,v:{a:'표',b:'사이즈별 카드',c:'측정 도식과 표'}}),
    T('in-box','use','구성품','상자에 들어 있는 것입니다.',
      {title:'구성품',f:{title:'제목'},i:{t:'구성품',n:'수량',image:'사진'},max:8,v:{a:'사진 격자',b:'목록'}}),
    T('material','use','소재 · 관리 방법','소재, 혼용률, 세탁과 관리 방법입니다.',
      {title:'소재와 관리',f:{title:'제목',text:'설명'},i:{t:'항목',d:'내용'},max:8,v:{a:'표',b:'카드'}}),
    T('scenes','use','사용 장면 · 코디','실제 사용 장면이나 코디 사진을 모읍니다.',
      {f:{title:'제목',text:'설명'},i:{image:'사진',t:'사진 설명'},max:12,start:3,v:{a:'2열 격자',b:'옆으로 넘기기',c:'큰 사진과 작은 사진'}}),
    T('options','use','색상 · 옵션 안내','옵션별 차이를 사진과 함께 보여줍니다.',
      {title:'옵션 안내',f:{title:'제목'},i:{t:'옵션 이름',d:'설명',image:'사진'},max:8,v:{a:'견본 줄',b:'카드'}}),
    T('routine','use','루틴 · 함께 쓰면 좋은 것','함께 쓰는 순서나 곁들이면 좋은 것을 안내합니다.',
      {f:{title:'제목',text:'설명'},i:{t:'단계 · 상품',d:'설명',image:'사진'},max:5,v:{a:'화살표 흐름',b:'카드'}}),

    T('review-highlight','review','후기 하이라이트','실제 구매 후기에서 고른 문장입니다. 이름은 가리고 출처와 기간을 적습니다.',
      {title:'먼저 써 본 분들의 이야기',f:{title:'제목',...SRC},i:{d:'후기 내용',t:'작성자 (가린 이름)',m:'날짜 · 옵션',n:'별점 (1~5)'},max:12,need:['source'],v:{a:'인용 카드',b:'큰 인용 하나와 목록'}}),
    T('review-photos','review','후기 사진','고객이 올린 사진 후기입니다. 사진 사용 동의를 받은 것만 씁니다.',
      {title:'고객 사진 후기',f:{title:'제목',source:'출처 · 사용 동의'},i:{image:'사진',d:'짧은 후기',t:'작성자 (가린 이름)'},max:24,start:3,need:['source'],v:{a:'사진 격자',b:'옆으로 넘기기'}}),
    T('rating-summary','review','평점 요약','평균 별점과 점수별 분포입니다. 집계 기간과 출처를 적습니다.',
      {title:'구매 고객 평점',f:{title:'제목',a:'평균 별점',b:'후기 수',...SRC},i:{t:'점수',n:'후기 수'},max:5,start:5,need:['source','period'],v:{a:'막대 분포',b:'한 줄 요약'}}),

    T('guarantee','decide','보장 · 환불 정책','환불 보장, 품질 보증처럼 구매 부담을 줄이는 약속입니다. 실제 정책과 같게 적습니다.',
      {f:{title:'제목',a:'도장 문구 (예: 30일)',b:'도장 둘레 문구',text:'설명'},i:{t:'조건'},max:5,start:2,v:{a:'도장',b:'띠'}}),
    T('bundles','decide','구성 · 가격','개월 수 묶음, 세트처럼 구성별 가격입니다.',
      {title:'구성별 가격',f:{title:'제목',note:'가격 안내'},i:{t:'구성',n:'판매가',m:'정가',d:'설명 (하루당 가격 등)',on:'추천 표시'},max:6,v:{a:'가격 카드',b:'표',c:'절약 사다리 그래픽'}}),
    T('subscription','decide','정기배송 안내','정기배송 방법과 혜택, 해지 조건입니다.',
      {title:'정기배송으로 받아 보세요',f:{title:'제목',text:'설명',note:'변경 · 해지 조건'},i:{t:'단계 · 혜택',d:'설명'},max:4,v:{a:'단계',b:'혜택 카드'}}),
    T('gift-wrap','decide','선물 포장','선물 포장과 메시지 카드 안내입니다.',
      {title:'선물 포장',f:{title:'제목',text:'설명',image:'포장 사진'},i:{t:'항목',d:'내용'},max:4,start:2,v:{a:'사진과 목록',b:'카드'}}),
    T('faq','decide','자주 묻는 질문','구매 전에 자주 받는 질문과 답입니다.',
      {title:'자주 묻는 질문',f:{title:'제목'},i:{t:'질문',d:'답'},max:20,v:{a:'펼침',b:'모두 펼침'}}),
    T('cta','decide','마무리 구매 유도','상세 마지막에서 구매로 이어 줍니다.',
      {f:{title:'문장',text:'보조 문장',a:'버튼 문구',image:'배경 사진'},v:{a:'가운데',b:'배경 사진'}}),

    T('certs','info','인증 · 마크','인증 이름, 번호, 마크입니다. 실제 인증서와 대조합니다.',
      {title:'인증 정보',f:{title:'제목'},i:{t:'인증 이름',m:'인증 번호',image:'마크'},max:8,start:2,v:{a:'마크 줄',b:'표'}}),
    T('caution','info','주의사항','섭취 · 사용 시 주의사항입니다.',
      {title:'주의사항',f:{title:'제목'},i:{t:'주의 내용'},max:12,v:{a:'상자',b:'목록'}}),
    T('legal','info','법정 표시','업종별로 꼭 적어야 하는 표시 사항입니다.',
      {title:'꼭 확인하세요',f:{title:'제목',note:'추가 안내'},i:{t:'항목',d:'내용'},max:12,v:{a:'표'}}),
    T('shipping','info','배송 · 교환 요약','배송, 교환, 반품 조건을 짧게 정리합니다.',
      {title:'배송 · 교환 안내',f:{title:'제목'},i:{t:'항목',d:'내용'},max:6,v:{a:'아이콘 3열',b:'표'}}),
    T('free','info','자유 블록','사진, 소제목, 본문을 자유롭게 씁니다.',
      {f:{title:'소제목',text:'본문',image:'사진'},v:{auto:'템플릿 따름',a:'세로',b:'사진 왼쪽',c:'사진 오른쪽'}}),
    T('image','info','사진만','사진 한 장을 크게 넣습니다.',{f:{image:'사진',title:'사진 설명'},v:{a:'꽉 차게',b:'여백 두고'}}),
    T('text','info','글만','짧은 글이나 강조 문장입니다. 강조할 단어는 ==단어==처럼 감쌉니다.',{f:{title:'제목',text:'본문'},v:{a:'가운데 강조',b:'왼쪽 정렬'}}),
    T('spacer','info','여백 · 구분선','섹션 사이를 띄우거나 나눕니다.',{v:{a:'여백',b:'선',c:'점'}})
  ];
  const byId=Object.fromEntries(types.map(t=>[t.id,t]));
  const backgrounds={auto:'자동 · 스타일 따름',none:'배경 없음',wash:'연한 배경',ink:'진한 배경',accent:'강조색 배경'};
  // Detail styles. A section left on 'auto' gets its background from its role and its neighbours
  // (arrange below), so a page reads as alternating bands instead of one long white column.
  const styles={basic:'기본',band:'브랜드 밴드',editorial:'에디토리얼',mix:'밴드 + 에디토리얼'};
  const ROLES={
    band:{ink:['stats','awards','guarantee','cta','rating-summary'],
      wash:['ingredients','key-ingredient','why-not','pains','howto','bundles','subscription','study','certs','routine','size-chart','size-spec','origin','compare','faq']},
    editorial:{ink:[],wash:['ingredients','key-ingredient','why-not','pains','bundles','subscription','study','routine','size-chart','origin','howto']}
  };
  // Resolves 'auto' backgrounds for one product's section list. Explicit choices are kept.
  function arrange(list,style){
    const roles=ROLES[style==='mix'?'band':style];
    let prev='none';
    return list.map((x,i)=>{
      if(!x)return x;
      let bg=x.bg&&x.bg!=='auto'?x.bg:'none';
      if((!x.bg||x.bg==='auto')&&roles){
        bg=roles.ink.includes(x.type)?'ink':roles.wash.includes(x.type)?'wash':'none';
        if(i===0&&roles.ink.length&&(x.type==='text'||x.type==='hero'&&!x.image))bg='ink';
        if(x.type==='spacer'||x.type==='image')bg='none';
        if(bg==='ink'&&prev==='ink')bg='wash';
        if(bg!=='none'&&bg===prev)bg='none';
      }
      prev=bg;
      return {...x,bg};
    });
  }
  // Industry recipes: [type, shape]. Each one is an empty frame to fill, not content.
  const recipes={
    health:[['hero','c'],['summary','a'],['howto','d'],['stats','a'],['awards','d'],['pains','c'],['why-not','c'],['key-ingredient','a'],['ingredients','d'],['study','a'],
      ['points','a'],['origin','c'],['free-from','a'],['certs','a'],['size-spec','a'],['for-whom','a'],['review-highlight','a'],['review-photos','a'],
      ['guarantee','a'],['bundles','c'],['subscription','a'],['faq','a'],['nutrition','a'],['legal','a'],['caution','a'],['shipping','a'],['cta','a']],
    beauty:[['hero','a'],['summary','a'],['pains','a'],['key-ingredient','a'],['ingredients','c'],['study','c'],['points','a'],['before-after','a'],['howto','d'],
      ['routine','a'],['free-from','a'],['for-whom','b'],['rating-summary','a'],['review-highlight','a'],['review-photos','a'],['certs','a'],['faq','a'],['caution','a'],['cta','a']],
    food:[['hero','b'],['summary','c'],['origin','c'],['key-ingredient','b'],['points','b'],['howto','d'],['scenes','c'],['in-box','a'],['nutrition','a'],
      ['review-highlight','a'],['gift-wrap','a'],['bundles','c'],['subscription','b'],['faq','a'],['caution','b'],['shipping','a']],
    fashion:[['hero','a'],['scenes','c'],['points','c'],['material','a'],['size-chart','c'],['options','a'],['scenes','a'],['rating-summary','a'],['review-photos','a'],['faq','a'],['shipping','b']],
    living:[['hero','c'],['summary','b'],['scenes','c'],['features','a'],['size-spec','c'],['material','b'],['howto','d'],['in-box','a'],['options','a'],
      ['review-highlight','a'],['gift-wrap','b'],['faq','a'],['caution','a']],
    tech:[['hero','b'],['summary','b'],['features','a'],['video','a'],['compare','a'],['size-spec','c'],['in-box','b'],['howto','a'],['certs','b'],['review-highlight','a'],['faq','a'],['caution','a'],['shipping','a']],
    other:[['hero','a'],['summary','a'],['points','a'],['features','a'],['howto','d'],['review-highlight','a'],['faq','a'],['cta','a']]
  };


  // ---- data ----
  const LIMIT=30;
  const media=/^data:image\/(?:png|jpe?g|webp|gif);base64,[a-z0-9+/]+=*$/i;
  const str=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
  const pic=v=>typeof v==='string'&&v.length<=3800000&&media.test(v)?v:'';
  const LEN={kicker:40,title:120,text:1600,a:80,b:80,source:200,period:120,note:800};
  const ITEM={t:120,d:800,n:40,m:80};
  function youtube(url){
    const m=/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/.exec(String(url||''));
    return m?m[1]:'';
  }
  function blank(type,shape){
    const t=byId[type]||byId.free;
    const s={type:t.id,v:t.v[shape]?shape:Object.keys(t.v)[0],bg:'auto',title:t.title,items:[]};
    if(t.i)for(let n=0;n<t.start;n++)s.items.push({});
    if(t.id==='rating-summary')s.items=['5점','4점','3점','2점','1점'].map(x=>({t:x}));
    return normalize(s);
  }
  function normalize(source){
    const s=source&&typeof source==='object'?source:{};
    const t=byId[s.type]||byId.free;
    const out={type:t.id,v:Object.hasOwn(t.v,s.v)?s.v:Object.keys(t.v)[0],bg:Object.hasOwn(backgrounds,s.bg)?s.bg:'auto'};
    // Fixed id for 3번 detail photo requests (creative.js). Kept when valid, never made here.
    if(typeof s.id==='string'&&/^s-[a-z0-9]{6,20}$/.test(s.id))out.id=s.id;
    for(const [key,max] of Object.entries(LEN))out[key]=str(s[key],max);
    out.image=pic(s.image);out.image2=pic(s.image2);
    out.url=youtube(s.url)?str(s.url,300):'';
    out.items=(Array.isArray(s.items)?s.items.slice(0,t.max||12):[]).map(x=>{
      const i=x&&typeof x==='object'?x:{};
      const item={};
      for(const [key,max] of Object.entries(ITEM))item[key]=str(i[key],max);
      item.image=pic(i.image);item.on=i.on===true;
      return item;
    });
    return out;
  }
  // Earlier projects stored up to eight story blocks; they open as free sections that follow the template.
  function normalizeList(sections,blocks){
    if(Array.isArray(sections))return sections.slice(0,LIMIT).map(normalize);
    return (Array.isArray(blocks)?blocks.slice(0,8):[]).filter(b=>b&&typeof b==='object')
      .map(b=>normalize({type:'free',v:'auto',title:b.title,text:b.text,image:b.image}));
  }
  const filled=i=>!!(i.t||i.d||i.n||i.m||i.image);
  const hasContent=s=>!!(s.title||s.text||s.image||s.image2||s.url||s.items.some(filled))||s.type==='spacer';
  // What a section still needs before delivery: evidence fields and empty rows.
  function missing(s){
    const t=byId[s.type],out=[];
    for(const key of t.need)if(!s[key])out.push(t.f[key]||key);
    if(t.i&&!s.items.some(filled))out.push(Object.values(t.i)[0]);
    if(t.f.image&&!t.i&&!s.image&&['hero','image','before-after','key-ingredient'].includes(s.type))out.push(t.f.image);
    if(s.type==='before-after'&&!s.image2)out.push(t.f.image2);
    if(s.type==='video'&&!s.url&&!s.image)out.push(t.f.url);
    return out;
  }
  // Text the wording check reads, with the field each piece came from.
  function texts(s,index){
    const t=byId[s.type],out=[];
    const name=t.name+' '+(index+1);
    for(const key of ['kicker','title','text','note','a','b'])if(s[key])out.push([name+' · '+(t.f[key]||key),s[key],'sx-'+index+'-'+key]);
    s.items.forEach((item,n)=>{for(const key of ['t','d','m','n'])if(item[key]&&!/^[\d.,\s]+$/.test(item[key]))out.push([name+' · '+(n+1)+'번째 '+((t.i||{})[key]||key),item[key],'sx-'+index+'-i'+n+'-'+key]);});
    return out;
  }

  // ---- rendering ----
  const icons={
    check:'<path d="m5 12.5 4.2 4.2L19 7"/>',x:'<path d="m7 7 10 10M17 7 7 17"/>',dash:'<path d="M7 12h10"/>',
    star:'<path d="m12 3.6 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z" fill="currentColor" stroke="none"/>',
    shield:'<path d="M12 3 5 6v5c0 4.4 3 8.3 7 10 4-1.7 7-5.6 7-10V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
    truck:'<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    box:'<path d="M4 8 12 4l8 4v8l-8 4-8-4z"/><path d="m4 8 8 4 8-4M12 12v8"/>',
    swap:'<path d="M7 7h11l-3-3M17 17H6l3 3"/>',warn:'<path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.5M12 17v.3"/>',
    ban:'<circle cx="12" cy="12" r="8"/><path d="m6.5 6.5 11 11"/>',play:'<path d="M9 7v10l8-5z" fill="currentColor"/>',
    arrow:'<path d="M5 12h13M13 6l6 6-6 6"/>',quote:'<path fill="currentColor" stroke="none" d="M3 19v-6c0-4.5 2.2-7.6 6.4-9l1 2.1C8.1 7.1 7 8.7 7 11h3.5v8zm10.5 0v-6c0-4.5 2.2-7.6 6.4-9l1 2.1c-2.3 1-3.4 2.6-3.4 4.9H21v8z"/>',
    clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3.2 2"/>',
    pill:'<g transform="rotate(-38 12 12)"><rect x="3" y="8.4" width="18" height="7.2" rx="3.6"/><path d="M12 8.4v7.2"/></g>',
    glass:'<path d="M6 4h12l-1.6 15.2a1.5 1.5 0 0 1-1.5 1.3H9.1a1.5 1.5 0 0 1-1.5-1.3z"/><path d="M6.8 10.5h10.4"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    moon:'<path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5z"/>',
    drop:'<path d="M12 3.5c3.6 4.6 6 8 6 10.9a6 6 0 0 1-12 0c0-2.9 2.4-6.3 6-10.9z"/>',
    leaf:'<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19 13 11"/>',
    flask:'<path d="M9.5 3.5h5M10.5 3.5v5.2L5.4 17.6a2 2 0 0 0 1.8 2.9h9.6a2 2 0 0 0 1.8-2.9l-5.1-8.9V3.5"/><path d="M7.6 14h8.8"/>',
    factory:'<path d="M3 20.5V10l5 3v-3l5 3V7h4v13.5zM3 20.5h18M17 20.5V4h3v16.5"/>',
    bottle:'<path d="M9 3h6v3H9zM8 6h8l1 3v10.5a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 19.5V9z"/><path d="M7 12h10v5H7"/>',
    calendar:'<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    spoon:'<ellipse cx="12" cy="7" rx="3.5" ry="4.5"/><path d="M12 11.5V21"/>',
    fire:'<path d="M12 21a6 6 0 0 0 6-6c0-4-3-6-4-10-2 2-3 4-3 6-1-1-1.5-2-1.5-3C7 10 6 12.5 6 15a6 6 0 0 0 6 6z"/>',
    snow:'<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/>',
    wash:'<path d="M4 7h16l-1.5 12.5a1.5 1.5 0 0 1-1.5 1.3H7a1.5 1.5 0 0 1-1.5-1.3z"/><path d="M4.6 11c2.5 1.5 4.9 1.5 7.4 0s4.9-1.5 7.4 0"/>',
    shirt:'<path d="m8 4-5 3 2 4 2.5-1V20h9V10l2.5 1 2-4-5-3c-.5 1.5-2 2.5-4 2.5S8.5 5.5 8 4z"/>',
    ruler:'<rect x="2.5" y="8" width="19" height="8" rx="1.5"/><path d="M6.5 8v3M10.5 8v4M14.5 8v3M18.5 8v4"/>',
    battery:'<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 10.5v3M6.5 10v4M9.5 10v4M12.5 10v4"/>',
    bolt:'<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>',
    wifi:'<path d="M4 9.5a12 12 0 0 1 16 0M7 12.7a7.5 7.5 0 0 1 10 0M10 15.8a3 3 0 0 1 4 0"/><circle cx="12" cy="18.6" r=".9"/>',
    home:'<path d="M4 11 12 4l8 7v9H4z"/><path d="M10 20v-5h4v5"/>',
    sparkle:'<path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7z"/>',
    gift:'<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18M12 9v11M12 9c-1.5-4-6-4-5-1.5S12 9 12 9zm0 0c1.5-4 6-4 5-1.5S12 9 12 9z"/>',
    medal:'<circle cx="12" cy="14.5" r="5.5"/><path d="M8.5 10 6 3h4l2 4.5L14 3h4l-2.5 7"/>',
    cube:'<path d="M12 3 4 7.5v9L12 21l8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
    wheat:'<path d="M12 21V8M12 8c-2-1-3-3-3-5 2 0 3 2 3 5zm0 0c2-1 3-3 3-5-2 0-3 2-3 5zM12 13c-2.5-.5-4-2.5-4-4.5 2.5.3 4 2 4 4.5zm0 0c2.5-.5 4-2.5 4-4.5-2.5.3-4 2-4 4.5zM12 18c-2.5-.5-4-2.5-4-4.5 2.5.3 4 2 4 4.5zm0 0c2.5-.5 4-2.5 4-4.5-2.5.3-4 2-4 4.5z"/>',
    tablet:'<rect x="5" y="5" width="14" height="14" rx="3.5"/><path d="M5 12h14"/>',
    dots:'<circle cx="9" cy="9.5" r="3.5"/><circle cx="15" cy="9.5" r="3.5"/><circle cx="12" cy="15.2" r="3.5"/>',
    recycle:'<path d="M8 8.5 10.3 4.6a2 2 0 0 1 3.4 0l2.1 3.6M18 12.5l1.9 3.3a2 2 0 0 1-1.7 3H14M10 18.8H5.8a2 2 0 0 1-1.7-3L6 12.6"/><path d="m16 8.5-.3-3.1M16 8.5l-3 .4M14 18.8l2 2.2M14 18.8l2-2.4M6 12.6 3.2 11.4M6 12.6l.8 2.9"/>'
  };
  // A line icon for a short Korean phrase, so graphics work without uploaded pictures. Specific words come first.
  const KEYWORDS=[[/부형제|정제|알약/,'tablet'],[/향료|향\b|무향/,'sparkle'],[/색소|착색/,'dots'],[/보존료|방부|파라벤|첨가/,'flask'],[/설탕|당류|무가당/,'cube'],[/글루텐|밀가루/,'wheat'],
    [/물과|물로|물에|마시|음용|물\b/,'glass'],[/\d\s*(?:정|알|캡슐|포)|캡슐|섭취량/,'pill'],[/아침|오전|햇빛/,'sun'],[/저녁|밤|취침|자기 전/,'moon'],[/1일|하루|매일|시간|주기|\d\s*회|번씩/,'clock'],
    [/바르|펴 발|흡수|세럼|크림|토너|에센스|로션/,'drop'],[/세탁|빨래|손세탁/,'wash'],[/냉장|냉동|서늘/,'snow'],[/가열|전자레인지|굽|끓|데우/,'fire'],[/보관|실온/,'home'],
    [/충전|배터리|mAh/,'battery'],[/전원|전력|출력|와트/,'bolt'],[/무선|블루투스|와이파이|연결/,'wifi'],[/원료|추출|천연|식물|유기농|발효/,'leaf'],[/공정|제조|공장|생산|증류/,'factory'],
    [/시험|연구|임상|검사|분석|순도/,'flask'],[/인증|안전|보증|정품|환불/,'shield'],[/배송|택배|출고/,'truck'],[/선물|포장/,'gift'],[/재활용|친환경|리필/,'recycle'],[/수상|대상|선정/,'medal'],
    [/크기|사이즈|치수|길이|두께/,'ruler'],[/소재|원단|옷|핏|착용/,'shirt'],[/계량|스푼|숟가락/,'spoon'],[/달력|기간|개월|일분/,'calendar'],[/병|용기/,'bottle']];
  const pickIcon=text=>{for(const [re,name] of KEYWORDS)if(re.test(text))return name;return 'sparkle';};
  // Amounts with a unit, in milligrams: "1,500 mg", "65 µg", "2.1 g".
  const UNIT={kg:1e6,g:1000,mg:1,'µg':.001,'μg':.001,ug:.001,mcg:.001};
  function amountMg(text){
    const m=/(\d[\d,]*(?:\.\d+)?)\s*(kg|mg|µg|μg|ug|mcg|g)(?![a-z])/i.exec(String(text||''));
    return m?parseFloat(m[1].replace(/,/g,''))*UNIT[m[2].toLowerCase()==='µg'?'µg':m[2].toLowerCase()]:0;
  }
  const percent=text=>{const m=/(\d[\d,]*(?:\.\d+)?)\s*%/.exec(String(text||''));return m?parseFloat(m[1].replace(/,/g,'')):0;};
  const won=text=>{const m=/(\d[\d,]*)\s*원/.exec(String(text||''))||/^(\d[\d,]*)$/.exec(String(text||'').trim());return m?parseInt(m[1].replace(/,/g,''),10):0;};
  const fmt=n=>Math.round(n).toLocaleString('ko-KR');
  const icon=(name,cls='')=>'<svg class="sx-i '+cls+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+icons[name]+'</svg>';
  const laurel=side=>'<svg class="sx-laurel" viewBox="0 0 40 96" aria-hidden="true" focusable="false"'+(side?' style="transform:scaleX(-1)"':'')+'><g fill="currentColor">'+
    [[30,88,0],[22,78,-14],[16,66,-26],[12,53,-36],[11,40,-46],[13,27,-58],[18,15,-70]].map(([x,y,r])=>'<ellipse cx="'+x+'" cy="'+y+'" rx="4.2" ry="8.5" transform="rotate('+r+' '+x+' '+y+')"/>').join('')+
    '</g><path d="M34 93C14 78 6 52 20 10" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  function render(section,ctx,index=0){
    const s=normalize(section),t=byId[s.type];
    const esc=ctx.esc,preview=!!ctx.preview;
    // ==word== marks the words to emphasise; alt and aria text drop the marks.
    const hl=v=>esc(v).replace(/==(.+?)==/g,'<mark class="sx-hl">$1</mark>').replace(/==/g,'');
    const plain=v=>String(v||'').replace(/==/g,'');
    const need=label=>preview?'<p class="sx-need">[콘텐츠 필요] '+esc(label)+'</p>':'';
    const text=v=>String(v).split(/\n{2,}/).map(p=>'<p>'+hl(p).replace(/\n/g,'<br>')+'</p>').join('');
    const img=(src,alt,cls='')=>src?'<img class="'+cls+'" src="'+ctx.src(src)+'" alt="'+esc(plain(alt))+'" loading="lazy" decoding="async">':
      preview?'<span class="sx-ph '+cls+'" role="img" aria-label="사진 미등록">사진</span>':'';
    const items=s.items.filter(filled);
    const L=t.i||{};
    const head=(extra='')=>s.kicker||s.title||s.text?'<header class="sx-head'+extra+'">'+(s.kicker?'<p class="sx-kicker">'+esc(s.kicker)+'</p>':'')+
      (s.title?'<h2>'+hl(s.title)+'</h2>':'')+(s.text?'<div class="sx-lead">'+text(s.text)+'</div>':'')+'</header>':'';
    const src=()=>s.source||s.period?'<p class="sx-src">'+(s.source?'출처 '+esc(s.source):'')+(s.source&&s.period?' · ':'')+(s.period?esc(s.period):'')+'</p>':'';
    const note=()=>s.note?'<div class="sx-note">'+text(s.note)+'</div>':'';
    const empty=()=>items.length?'':need(Object.values(L)[0]||'내용');
    const evidence=()=>t.need.filter(k=>!s[k]).map(k=>need(t.f[k])).join('');
    const num=v=>{const n=parseFloat(String(v).replace(/[^\d.]/g,''));return isFinite(n)?n:0;};
    const stars=n=>{const r=Math.max(0,Math.min(5,num(n)));return r?'<span class="sx-stars" role="img" aria-label="별점 '+r+'점">'+[1,2,3,4,5].map(k=>'<span class="'+(k<=Math.round(r)?'on':'')+'">'+icon('star')+'</span>').join('')+'</span>':'';};
    const id='sx-'+index+'-h';
    const count=v=>/^\d[\d,]*(?:\.\d+)?$/.test(String(v).trim())?'<span data-count>'+esc(v)+'</span>':esc(v);
    const short=v=>plain(v).replace(/\s*\(.*?\)\s*/g,' ').trim();
    let body='';
    const T2=s.title?'<h2>'+hl(s.title)+'</h2>':'';
    switch(s.type){
      case 'hero':{
        const copy='<div class="sx-hero-copy">'+(s.kicker?'<p class="sx-kicker">'+esc(s.kicker)+'</p>':'')+(s.title?'<h2 class="sx-display">'+hl(s.title)+'</h2>':need('큰 문장'))+(s.text?'<div class="sx-lead">'+text(s.text)+'</div>':'')+'</div>';
        body='<div class="sx-hero-media">'+img(s.image,s.title||'대표 사진')+'</div>'+copy;break;}
      case 'summary':
        body=head()+(s.v==='a'?'<ul class="sx-checkbox">'+items.map(i=>'<li>'+icon('check','sx-dot')+'<div><strong>'+esc(i.t)+'</strong>'+(i.d?'<span>'+esc(i.d)+'</span>':'')+'</div></li>').join('')+'</ul>':
          s.v==='b'?'<ol class="sx-cards sx-n">'+items.map((i,n)=>'<li><span class="sx-num">'+(n+1)+'</span><strong>'+esc(i.t)+'</strong>'+(i.d?'<p>'+esc(i.d)+'</p>':'')+'</li>').join('')+'</ol>':
          '<ul class="sx-rule-list">'+items.map(i=>'<li><strong>'+esc(i.t)+'</strong>'+(i.d?'<span>'+esc(i.d)+'</span>':'')+'</li>').join('')+'</ul>')+empty();break;
      case 'notice':
        body=s.v==='b'?'<div class="sx-ticket"><div>'+(s.title?'<h2>'+esc(s.title)+'</h2>':'')+(s.text?text(s.text):'')+(s.period?'<p class="sx-src">'+esc(s.period)+'</p>':'')+'</div>'+
          (items.length?'<ul>'+items.map(i=>'<li><strong>'+esc(i.t)+'</strong>'+(i.d?'<span>'+esc(i.d)+'</span>':'')+'</li>').join('')+'</ul>':'')+'</div>':
          '<div class="sx-band">'+T2+(s.text?'<div class="sx-lead">'+text(s.text)+'</div>':'')+
          '<ul>'+items.map(i=>'<li><strong>'+esc(i.t)+'</strong>'+(i.d?'<span>'+esc(i.d)+'</span>':'')+'</li>').join('')+'</ul>'+(s.period?'<p class="sx-src">'+esc(s.period)+'</p>':'')+'</div>';
        body+=empty();break;
      case 'video':{
        const vid=youtube(s.url);
        const frame=vid?'<div class="sx-frame"><iframe src="https://www.youtube-nocookie.com/embed/'+vid+'" title="'+esc(plain(s.title)||'상품 영상')+'" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>':
          s.image?'<div class="sx-frame is-pic">'+img(s.image,s.title||'사용 장면')+'</div>':need('유튜브 주소 또는 사진');
        body=s.v==='b'?'<div class="sx-split">'+frame+head(' sx-left')+'</div>':head()+frame;break;}
      case 'stats':
        body=head()+'<ul class="sx-stats">'+items.map((i,n)=>'<li'+(s.v==='b'&&n===0?' class="is-lead"':'')+'><p class="sx-big">'+count(i.n)+(i.m?'<small>'+esc(i.m)+'</small>':'')+'</p><strong>'+esc(i.t)+'</strong>'+(i.d?'<span>'+esc(i.d)+'</span>':'')+'</li>').join('')+'</ul>'+empty()+src()+evidence();break;
      case 'awards':
        if(s.v==='d'){
          const years=[];let caption='';
          items.forEach(i=>{const r=/(\d{4})\s*[~\-–]\s*(\d{4})/.exec(i.m);
            if(r&&+r[2]>=+r[1]&&+r[2]-+r[1]<12){for(let y=+r[1];y<=+r[2];y++)years.push([String(y),'']);caption=caption||i.t;}
            else years.push([i.m||i.t,i.m?i.t:i.d]);});
          if(years.every(([y])=>/^\d{4}$/.test(y)))years.sort((a,b)=>a[0]-b[0]);
          const big=/^(\d+)\s*(.*)$/.exec(s.a);
          body=head()+(s.a?'<p class="sx-hero-num">'+(big?'<b>'+esc(big[1])+'</b><span>'+esc(big[2])+'</span>':'<span>'+esc(s.a)+'</span>')+'</p>':'')+(caption?'<p class="sx-sub">'+esc(caption)+'</p>':'')+
            '<ol class="sx-badges" style="--n:'+years.length+'">'+years.map(([y,l],n)=>'<li'+(n===years.length-1?' class="is-last"':'')+' style="--k:'+n+'"><span class="sx-badge" aria-hidden="true">'+icon('check')+'</span><b>'+esc(y)+'</b>'+(l?'<span>'+esc(l)+'</span>':'')+'</li>').join('')+'</ol>'+empty()+src()+evidence();break;
        }
        body=head()+(s.v==='a'?'<ul class="sx-laurels">'+items.map(i=>'<li>'+laurel(0)+'<div>'+(i.m?'<span>'+esc(i.m)+'</span>':'')+'<strong>'+esc(i.t)+'</strong>'+(i.d?'<small>'+esc(i.d)+'</small>':'')+'</div>'+laurel(1)+'</li>').join('')+'</ul>':
          s.v==='b'?'<ol class="sx-years">'+items.map(i=>'<li><span>'+esc(i.m)+'</span><strong>'+esc(i.t)+'</strong><small>'+esc(i.d)+'</small></li>').join('')+'</ol>':
          '<ul class="sx-cards">'+items.map(i=>'<li>'+(i.image?'<figure class="sx-logo">'+img(i.image,i.t)+'</figure>':'')+'<span class="sx-meta">'+esc(i.m)+'</span><strong>'+esc(i.t)+'</strong><p>'+esc(i.d)+'</p></li>').join('')+'</ul>')+empty()+src()+evidence();break;
      case 'press':
        body=head()+(s.v==='a'?'<ul class="sx-logos">'+items.map(i=>'<li>'+(i.image?img(i.image,i.t):'<strong>'+esc(i.t)+'</strong>')+(i.d?'<span>'+esc(i.d)+'</span>':'')+'</li>').join('')+'</ul>':
          '<ul class="sx-quotes">'+items.map(i=>'<li><blockquote>'+esc(i.d)+'</blockquote><p><strong>'+esc(i.t)+'</strong>'+(i.m?' <span>'+esc(i.m)+'</span>':'')+'</p></li>').join('')+'</ul>')+empty();break;
      case 'people':
        body=head()+(s.v==='a'?'<ul class="sx-people">'+items.map(i=>'<li><figure class="sx-avatar">'+img(i.image,i.t)+'</figure><strong>'+esc(i.t)+'</strong><span class="sx-meta">'+esc(i.m)+'</span>'+(i.d?'<p>'+esc(i.d)+'</p>':'')+'</li>').join('')+'</ul>':
          items.map(i=>'<figure class="sx-bigquote">'+(i.image?'<div class="sx-avatar">'+img(i.image,i.t)+'</div>':'')+'<blockquote>'+icon('quote','sx-q')+esc(i.d)+'</blockquote><figcaption><strong>'+esc(i.t)+'</strong> '+esc(i.m)+'</figcaption></figure>').join(''))+empty();break;
      case 'authentic':
        body='<div class="'+(s.v==='a'?'sx-seal-box':'sx-warn-band')+'">'+icon(s.v==='a'?'shield':'warn','sx-mark')+'<div>'+(T2||need('제목'))+(s.text?'<div class="sx-lead">'+text(s.text)+'</div>':'')+
          (items.length?'<ul class="sx-plain">'+items.map(i=>'<li><strong>'+esc(i.t)+'</strong> '+esc(i.d)+'</li>').join('')+'</ul>':'')+'</div></div>';break;
      case 'pains':
        body=head()+(s.v==='a'?'<ul class="sx-bubbles">'+items.map(i=>'<li><p>'+esc(i.t)+'</p>'+(i.d?'<small>'+esc(i.d)+'</small>':'')+'</li>').join('')+'</ul>':
          s.v==='b'?'<ul class="sx-photo-cards">'+items.map(i=>'<li><figure>'+img(i.image,i.t)+'</figure><strong>'+esc(i.t)+'</strong>'+(i.d?'<p>'+esc(i.d)+'</p>':'')+'</li>').join('')+'</ul>':
          '<ul class="sx-checkbox is-quiet">'+items.map(i=>'<li>'+icon('check','sx-dot')+'<div><strong>'+esc(i.t)+'</strong>'+(i.d?'<span>'+esc(i.d)+'</span>':'')+'</div></li>').join('')+'</ul>')+empty();break;
      case 'why-not':
        if(s.v==='c'){
          body=head()+'<ul class="sx-match">'+items.map((i,n)=>'<li style="--k:'+n+'"><div class="sx-ask"><strong>'+esc(i.t)+'</strong>'+(i.d?'<span>'+esc(i.d)+'</span>':'')+'</div>'+
            (i.m?icon('arrow','sx-go')+'<div class="sx-ans"><strong>'+esc(i.m)+'</strong>'+(i.n?'<span>'+esc(i.n)+'</span>':'')+'</div>':'')+'</li>').join('')+'</ul>'+empty();break;
        }
        body=head()+(s.v==='a'?'<ul class="sx-marks">'+items.map(i=>'<li>'+icon('x','sx-dot is-no')+'<div><strong>'+esc(i.t)+'</strong>'+(i.d?'<span>'+esc(i.d)+'</span>':'')+'</div></li>').join('')+'</ul>':
          '<ol class="sx-cards sx-n">'+items.map((i,n)=>'<li><span class="sx-num">'+(n+1)+'</span><strong>'+esc(i.t)+'</strong>'+(i.d?'<p>'+esc(i.d)+'</p>':'')+'</li>').join('')+'</ol>')+empty();break;
      case 'for-whom':
        body=head()+(s.v==='a'?'<ul class="sx-checkbox">'+items.map(i=>'<li>'+icon('check','sx-dot')+'<div><strong>'+esc(i.t)+'</strong></div></li>').join('')+'</ul>':
          s.v==='b'?'<ul class="sx-chips">'+items.map(i=>'<li>'+esc(i.t)+'</li>').join('')+'</ul>':
          '<ul class="sx-photo-cards is-3">'+items.map(i=>'<li><figure>'+img(i.image,i.t)+'</figure><strong>'+esc(i.t)+'</strong></li>').join('')+'</ul>')+empty();break;
      case 'ingredients':{
        if(s.v==='d'){
          const rows=items.map(i=>({i,mg:amountMg(i.n+' '+i.m),dv:percent(i.m)}));
          const sum=rows.reduce((a,r)=>a+r.mg,0),total=amountMg(s.a),base=Math.max(sum,total);
          const unit=i=>(String(i.m).match(/^[^\s(]+/)||[''])[0];
          const segs=base?rows.map((r,k)=>({r,k,w:r.mg/base*100})).filter(x=>x.w>=.5):[];
          const label=rows.filter(r=>r.mg).map(r=>plain(r.i.t)+' '+r.i.n+unit(r.i)).join(', ')+(total>sum?', 기타 '+fmt(total-sum)+'mg':'');
          body=head()+(total&&sum?'<p class="sx-callout"><b>'+Math.round(sum/total*100)+'%</b><span>'+esc(s.a)+' 중 위 원료 '+fmt(sum)+'mg</span></p>':'')+
            (segs.length?'<div class="sx-comp" role="img" aria-label="'+esc(label)+'">'+segs.map(x=>'<span class="sx-seg c'+(x.k%4)+'" style="--w:'+x.w.toFixed(2)+'%;--k:'+x.k+'">'+(x.w>=24?esc(short(x.r.i.t))+' '+esc(x.r.i.n):'')+'</span>').join('')+
              (total>sum?'<span class="sx-seg is-rest" style="--w:'+((total-sum)/base*100).toFixed(2)+'%;--k:'+segs.length+'"></span>':'')+'</div>'+
              '<p class="sx-comp-scale"><span>0</span><span>'+esc(s.a||fmt(sum)+'mg')+'</span></p>':'')+
            '<ul class="sx-comp-rows">'+rows.map((r,k)=>'<li><i class="sx-sw c'+(k%4)+'" aria-hidden="true"></i><strong>'+esc(r.i.t)+'</strong><b>'+count(r.i.n)+'<small>'+esc(unit(r.i))+'</small></b>'+
              (r.dv?'<em class="sx-dv">기준치 '+fmt(r.dv)+'%</em>':'')+(r.i.d?'<p>'+esc(r.i.d)+'</p>':'')+'</li>').join('')+'</ul>'+empty()+note();break;
        }
        const max=Math.max(1,...items.map(i=>num(i.n)));
        body=head()+(s.v==='a'?'<div class="sx-table-wrap"><table class="sx-table is-stack"><thead><tr><th scope="col">'+esc(L.t)+'</th><th scope="col">함량</th><th scope="col">역할</th></tr></thead><tbody>'+
          items.map(i=>'<tr><th scope="row">'+esc(i.t)+'</th><td class="sx-amt">'+esc(i.n)+(i.m?' <small>'+esc(i.m)+'</small>':'')+'</td><td>'+esc(i.d)+'</td></tr>').join('')+'</tbody></table></div>':
          s.v==='b'?'<ul class="sx-bars">'+items.map(i=>'<li><div class="sx-bar-label"><strong>'+esc(i.t)+'</strong><span>'+esc(i.n)+' '+esc(i.m)+'</span></div><div class="sx-bar" aria-hidden="true"><span style="width:'+Math.max(4,Math.round(num(i.n)/max*100))+'%"></span></div>'+(i.d?'<p>'+esc(i.d)+'</p>':'')+'</li>').join('')+'</ul>':
          '<ul class="sx-cards">'+items.map(i=>'<li><p class="sx-big sm">'+esc(i.n)+(i.m?'<small>'+esc(i.m)+'</small>':'')+'</p><strong>'+esc(i.t)+'</strong>'+(i.d?'<p>'+esc(i.d)+'</p>':'')+'</li>').join('')+'</ul>')+empty()+note();break;}
      case 'key-ingredient':
        body='<div class="sx-feature'+(s.v==='b'?' is-round':'')+'"><figure>'+img(s.image,s.title||'원료 사진')+'</figure><div>'+head(s.v==='a'?' sx-left':'')+
          (items.length?'<dl class="sx-facts">'+items.map(i=>'<div><dt>'+esc(i.t)+'</dt><dd>'+esc(i.d)+'</dd></div>').join('')+'</dl>':'')+'</div></div>';break;
      case 'study':{
        const max=Math.max(1,...items.map(i=>num(i.n)));
        const cards='<ul class="sx-results">'+items.map(i=>'<li><p class="sx-big">'+esc(i.n)+(i.m?'<small>'+esc(i.m)+'</small>':'')+'</p><strong>'+esc(i.t)+'</strong>'+(i.d?'<span>'+esc(i.d)+'</span>':'')+'</li>').join('')+'</ul>';
        body=head()+(s.v==='b'?'<div class="sx-split"><figure class="sx-chart">'+img(s.image,(s.title||'시험 결과')+' 그래프')+'</figure>'+cards+'</div>':
          s.v==='c'?'<ul class="sx-bars is-tall">'+items.map(i=>'<li><div class="sx-bar-label"><strong>'+esc(i.t)+'</strong><span>'+esc(i.n)+' '+esc(i.m)+'</span></div><div class="sx-bar" aria-hidden="true"><span style="width:'+Math.max(4,Math.round(num(i.n)/max*100))+'%"></span></div>'+(i.d?'<p>'+esc(i.d)+'</p>':'')+'</li>').join('')+'</ul>':
          (s.image?'<figure class="sx-chart">'+img(s.image,(s.title||'시험 결과')+' 자료')+'</figure>':'')+cards)+empty()+note()+src()+evidence();break;}
      case 'nutrition':
        if(s.v==='c'){
          const C=2*Math.PI*52;
          const ring=(p,name)=>'<svg class="sx-ring" viewBox="0 0 128 128" role="img" aria-label="'+esc(plain(name))+' 1일 영양성분 기준치 대비 '+fmt(p)+'%" style="--c:'+C.toFixed(1)+';--off:'+(C*(1-Math.min(p,100)/100)).toFixed(1)+'">'+
            '<circle class="track" cx="64" cy="64" r="52"/><circle class="bar" cx="64" cy="64" r="52"/><text x="64" y="72">'+fmt(p)+'<tspan class="u" dx="2">%</tspan></text></svg>';
          const dv=items.filter(i=>percent(i.m)),rest=items.filter(i=>!percent(i.m));
          body=head()+(dv.length?'<ul class="sx-gauges">'+dv.map(i=>{const p=percent(i.m),x=p/100;
            return '<li>'+ring(p,i.t)+'<div><strong>'+esc(i.t)+'</strong><b>'+esc(i.n)+'</b>'+(p>100?'<p class="sx-times"><span class="sx-pop">기준치의 '+(Number.isInteger(x)?x:x.toFixed(1))+'배</span><span class="sx-coins" aria-hidden="true">'+
              Array.from({length:Math.min(10,Math.ceil(x))},(_,k)=>'<i'+(k===Math.floor(x)?' class="is-half"':'')+' style="--k:'+k+'"></i>').join('')+'</span></p>':'<p class="sx-sub">1일 기준치의 '+fmt(p)+'%</p>')+'</div></li>';}).join('')+'</ul>':'')+
            (rest.length?'<dl class="sx-facts">'+rest.map(i=>'<div><dt>'+esc(i.t)+'</dt><dd>'+esc(i.n)+'</dd></div>').join('')+'</dl>':'')+(s.note?'<div class="sx-func"><strong>기능 정보</strong>'+text(s.note)+'</div>':need('기능 정보'))+empty();break;
        }
        body=s.v==='a'?'<div class="sx-label-box">'+(s.title?'<h2>'+esc(s.title)+'</h2>':'')+(s.text?'<p class="sx-sub">'+esc(s.text)+'</p>':'')+
          '<table class="sx-label"><thead><tr><th scope="col">'+esc(L.t)+'</th><th scope="col">함량</th><th scope="col">1일 기준치</th></tr></thead><tbody>'+items.map(i=>'<tr><th scope="row">'+esc(i.t)+'</th><td>'+esc(i.n)+'</td><td>'+esc(i.m)+'</td></tr>').join('')+'</tbody></table>'+
          (s.note?'<div class="sx-func"><strong>기능 정보</strong>'+text(s.note)+'</div>':need('기능 정보'))+'</div>':
          head()+'<dl class="sx-facts">'+items.map(i=>'<div><dt>'+esc(i.t)+'</dt><dd>'+esc(i.n)+(i.m?' · '+esc(i.m):'')+'</dd></div>').join('')+'</dl>'+note();
        body+=empty();break;
      case 'origin':
        if(s.v==='c'){
          body=head()+'<ol class="sx-proc">'+items.map((i,n)=>{const last=n===items.length-1,big=/\d/.test(i.d)&&/^[\d.,]+\s*[%a-zA-Z가-힣µ]{0,3}$/.test(i.d.trim());
            return '<li'+(last?' class="is-end"':'')+' style="--k:'+n+'"><span class="sx-proc-dot" aria-hidden="true">'+(last?icon('check'):String(n+1))+'</span><div><strong>'+esc(i.t)+'</strong>'+
              (i.d?'<p'+(big?' class="sx-proc-big"':'')+'>'+esc(i.d)+'</p>':'')+(i.image?'<figure>'+img(i.image,i.t)+'</figure>':'')+'</div></li>';}).join('')+'</ol>'+empty();break;
        }
        body=head()+'<ol class="'+(s.v==='a'?'sx-flow':'sx-timeline')+'">'+items.map((i,n)=>'<li>'+(i.image?'<figure>'+img(i.image,i.t)+'</figure>':'')+'<span class="sx-num">'+(n+1)+'</span><div><strong>'+esc(i.t)+'</strong>'+(i.d?'<p>'+esc(i.d)+'</p>':'')+'</div></li>').join('')+'</ol>'+empty();break;
      case 'free-from':
        body=head()+(s.v==='a'?'<ul class="sx-nos">'+items.map((i,n)=>'<li style="--k:'+n+'"><svg class="sx-no" viewBox="0 0 72 72" aria-hidden="true" focusable="false"><circle cx="36" cy="36" r="31"/>'+
          '<g transform="translate(21.6 21.6) scale(1.2)" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+icons[pickIcon(i.t)]+'</g><path class="sx-slash" d="M15 57 57 15"/></svg><strong>'+esc(i.t)+'</strong></li>').join('')+'</ul>':
          '<ul class="sx-marks">'+items.map(i=>'<li>'+icon('dash','sx-dot is-no')+'<div><strong>'+esc(i.t)+'</strong></div></li>').join('')+'</ul>')+empty();break;
      case 'points':
        body=head()+(s.v==='a'?'<ol class="sx-zig">'+items.map((i,n)=>'<li><figure>'+img(i.image,i.t)+'</figure><div><p class="sx-kicker">포인트 '+(n+1)+'</p><h3>'+esc(i.t)+'</h3>'+(i.d?text(i.d):'')+'</div></li>').join('')+'</ol>':
          s.v==='b'?'<ol class="sx-cards sx-n">'+items.map((i,n)=>'<li>'+(i.image?'<figure>'+img(i.image,i.t)+'</figure>':'')+'<span class="sx-num">'+(n+1)+'</span><strong>'+esc(i.t)+'</strong>'+(i.d?'<p>'+esc(i.d)+'</p>':'')+'</li>').join('')+'</ol>':
          '<ol class="sx-bignum">'+items.map((i,n)=>'<li><span aria-hidden="true">'+String(n+1).padStart(2,'0')+'</span><div><h3><span class="sx-sr">포인트 '+(n+1)+' </span>'+esc(i.t)+'</h3>'+(i.d?text(i.d):'')+'</div>'+(i.image?'<figure>'+img(i.image,i.t)+'</figure>':'')+'</li>').join('')+'</ol>')+empty();break;
      case 'compare':{
        const A=s.a||'우리 상품',B=s.b||'일반 제품';
        body=head()+(s.v==='a'?'<div class="sx-table-wrap"><table class="sx-table sx-vs"><thead><tr><th scope="col"><span class="sx-sr">항목</span></th><th scope="col" class="is-ours">'+esc(A)+'</th><th scope="col">'+esc(B)+'</th></tr></thead><tbody>'+
          items.map(i=>'<tr><th scope="row">'+esc(i.t)+'</th><td class="is-ours">'+esc(i.d)+'</td><td>'+esc(i.m)+'</td></tr>').join('')+'</tbody></table></div>':
          s.v==='b'?'<div class="sx-versus"><section class="is-ours"><h3>'+esc(A)+'</h3><dl>'+items.map(i=>'<div><dt>'+esc(i.t)+'</dt><dd>'+esc(i.d)+'</dd></div>').join('')+'</dl></section><section><h3>'+esc(B)+'</h3><dl>'+items.map(i=>'<div><dt>'+esc(i.t)+'</dt><dd>'+esc(i.m)+'</dd></div>').join('')+'</dl></section></div>':
          '<ul class="sx-vs-list">'+items.map(i=>'<li><strong>'+esc(i.t)+'</strong><span class="is-ours">'+icon('check','sx-dot')+'<span><span class="sx-sr">'+esc(A)+' </span>'+esc(i.d)+'</span></span><span>'+icon('x','sx-dot is-no')+'<span><span class="sx-sr">'+esc(B)+' </span>'+esc(i.m)+'</span></span></li>').join('')+'</ul>')+empty()+note();break;}
      case 'features':
        body=head()+'<ul class="sx-feat is-'+s.v+'">'+items.map(i=>'<li>'+(i.image?'<figure>'+img(i.image,i.t)+'</figure>':'<span class="sx-feat-i">'+icon(pickIcon(i.t+' '+i.d))+'</span>')+'<div><strong>'+esc(i.t)+'</strong>'+(i.d?'<p>'+esc(i.d)+'</p>':'')+'</div></li>').join('')+'</ul>'+empty();break;
      case 'before-after':
        body=head()+'<div class="sx-ba is-'+s.v+'"><figure>'+img(s.image,s.a||'사용 전')+'<figcaption>'+esc(s.a||'사용 전')+'</figcaption></figure><figure>'+img(s.image2,s.b||'사용 후')+'<figcaption>'+esc(s.b||'사용 후')+'</figcaption></figure></div>'+note()+evidence();break;
      case 'howto':
        if(s.v==='d'){
          const days=Math.min(62,parseInt((/(\d+)\s*일/.exec(s.a)||[])[1]||0,10)),per=Math.max(1,Math.min(4,parseInt((/(\d+)/.exec(s.b)||[])[1]||1,10)));
          body=head()+'<ol class="sx-picto" style="--n:'+Math.min(4,items.length||1)+'">'+items.map((i,n)=>'<li style="--k:'+n+'"><span class="sx-picto-i">'+(i.image?img(i.image,i.t):icon(pickIcon(i.t+' '+i.d)))+'</span><strong>'+esc(i.t)+'</strong>'+(i.d?'<span>'+esc(i.d)+'</span>':'')+'</li>').join('')+'</ol>'+
            (days?'<div class="sx-cal"><p class="sx-cal-head"><strong>'+esc(s.a)+'</strong>'+(s.b?'<span>한 칸 = 하루 '+esc(s.b)+'</span>':'')+'</p><div class="sx-cal-grid" role="img" aria-label="'+esc(s.a)+(s.b?', 하루 '+esc(s.b):'')+'">'+
              Array.from({length:days},(_,k)=>'<span style="--k:'+k+'">'+'<i></i>'.repeat(per)+'</span>').join('')+'</div></div>':'')+empty();break;
        }
        body=head()+'<ol class="'+(s.v==='a'?'sx-steps':s.v==='b'?'sx-timeline':'sx-cards sx-n')+'">'+items.map((i,n)=>'<li>'+(i.image?'<figure>'+img(i.image,i.t)+'</figure>':'')+'<span class="sx-num">'+(n+1)+'</span><div><strong>'+esc(i.t)+'</strong>'+(i.d?'<p>'+esc(i.d)+'</p>':'')+'</div></li>').join('')+'</ol>'+empty();break;
      case 'size-spec':
        if(s.v==='c'){
          const find=re=>items.find(i=>re.test(i.t)),W=find(/가로|폭|너비|width/i),D=find(/세로|깊이|depth/i),H=find(/높이|height|키/i);
          const v=i=>i?esc((i.n+' '+i.m).trim()):'';
          const rest=items.filter(i=>i!==W&&i!==D&&i!==H);
          body=head()+(W||D||H?'<figure class="sx-dim"><svg viewBox="0 0 300 230" role="img" aria-label="'+esc([W&&'가로 '+W.n+W.m,D&&'세로 '+D.n+D.m,H&&'높이 '+H.n+H.m].filter(Boolean).join(', '))+'">'+
            '<path class="face top" d="M50 80 100 40h150l-50 40z"/><path class="face side" d="M200 80 250 40v100l-50 40z"/><rect class="face front" x="50" y="80" width="150" height="100"/>'+
            (W?'<path class="dl" d="M50 200h150M50 194v12M200 194v12"/><text x="125" y="222">'+v(W)+'</text>':'')+
            (H?'<path class="dl" d="M28 80v100M22 80h12M22 180h12"/><text x="22" y="130" transform="rotate(-90 22 130)" dy="-6">'+v(H)+'</text>':'')+
            (D?'<path class="dl" d="M214 192l50-40M210 187l8 10M260 147l8 10"/><text x="252" y="190">'+v(D)+'</text>':'')+'</svg></figure>':need('가로 · 세로 · 높이'))+
            (rest.length?'<dl class="sx-facts">'+rest.map(i=>'<div><dt>'+esc(i.t)+'</dt><dd>'+esc(i.n)+' '+esc(i.m)+'</dd></div>').join('')+'</dl>':'');break;
        }
        body=s.v==='a'?'<div class="sx-split">'+(s.image?'<figure class="sx-chart">'+img(s.image,s.title||'크기 사진')+'</figure>':preview?'<figure class="sx-chart">'+img('','')+'</figure>':'')+'<div>'+head(' sx-left')+
          '<dl class="sx-facts">'+items.map(i=>'<div><dt>'+esc(i.t)+'</dt><dd>'+esc(i.n)+' '+esc(i.m)+'</dd></div>').join('')+'</dl></div></div>':
          head()+'<div class="sx-table-wrap"><table class="sx-table"><tbody>'+items.map(i=>'<tr><th scope="row">'+esc(i.t)+'</th><td>'+esc(i.n)+' '+esc(i.m)+'</td></tr>').join('')+'</tbody></table></div>';
        body+=empty();break;
      case 'size-chart':{
        const cols=(s.a||'사이즈').split(',').map(x=>x.trim()).filter(Boolean);
        const cells=i=>i.d.split(',').map(x=>x.trim());
        const pants=cols.some(c=>/허리|밑위|허벅지|엉덩이|힙/.test(c));
        const MEAS=pants?[[/허리/,'M60 24h120'],[/엉덩이|힙/,'M57 62h126'],[/허벅지/,'M62 104h56'],[/밑위/,'M128 18v64'],[/총장|기장|길이/,'M200 18v188'],[/밑단/,'M136 198h52']]:
          [[/어깨/,'M72 32h96'],[/가슴/,'M66 96h108'],[/총장|기장|길이/,'M152 16v190'],[/소매|팔/,'M176 24l38 32'],[/밑단|허리/,'M66 196h108']];
        const marks=cols.slice(1).map((c,k)=>{const hit=MEAS.find(([re])=>re.test(c));return hit?{c,k:k+1,d:hit[1]}:null;}).filter(Boolean);
        const tag=c=>{const m=marks.find(x=>x.c===c);return m?'<span class="sx-mk" aria-hidden="true">'+m.k+'</span>':'';};
        const figure=s.v==='c'&&marks.length?'<figure class="sx-garment"><svg viewBox="0 0 240 224" role="img" aria-label="'+esc(marks.map(m=>m.k+'번 '+m.c).join(', '))+' 측정 위치">'+
          '<path class="cloth" d="'+(pants?'M60 16h120l12 190h-56l-16-120-16 120H48z':'M70 20 100 10q20 18 40 0l30 10 45 35-20 30-20-13v133H65V72L45 85 25 55z')+'"/>'+
          marks.map(m=>{const pts=m.d.match(/-?\d+/g).map(Number),x=pts[0],y=pts[1];return '<path class="ml" d="'+m.d+'"/><circle class="mk" cx="'+x+'" cy="'+y+'" r="9"/><text x="'+x+'" y="'+(y+4)+'">'+m.k+'</text>';}).join('')+'</svg></figure>':'';
        body=head()+figure+(s.v==='a'||s.v==='c'?'<div class="sx-table-wrap"><table class="sx-table sx-center"><thead><tr>'+cols.map(c=>'<th scope="col">'+tag(c)+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+
          items.map(i=>'<tr><th scope="row">'+esc(i.t)+'</th>'+cols.slice(1).map((c,k)=>'<td>'+esc(cells(i)[k]||'')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':
          '<ul class="sx-cards">'+items.map(i=>'<li><strong class="sx-big sm">'+esc(i.t)+'</strong><dl class="sx-facts">'+cols.slice(1).map((c,k)=>'<div><dt>'+esc(c)+'</dt><dd>'+esc(cells(i)[k]||'')+'</dd></div>').join('')+'</dl></li>').join('')+'</ul>')+(s.a?'':need('열 이름'))+empty()+note();break;}
      case 'in-box':
        body=head()+(s.v==='a'?'<ul class="sx-boxgrid">'+items.map(i=>'<li><figure>'+img(i.image,i.t)+(i.n?'<span class="sx-qty">× '+esc(i.n)+'</span>':'')+'</figure><strong>'+esc(i.t)+'</strong></li>').join('')+'</ul>':
          '<ul class="sx-plain is-rows">'+items.map(i=>'<li>'+icon('box','sx-dot')+'<strong>'+esc(i.t)+'</strong><span>'+(i.n?'× '+esc(i.n):'')+'</span></li>').join('')+'</ul>')+empty();break;
      case 'material':
        body=head()+(s.v==='a'?'<div class="sx-table-wrap"><table class="sx-table"><tbody>'+items.map(i=>'<tr><th scope="row">'+esc(i.t)+'</th><td>'+esc(i.d).replace(/\n/g,'<br>')+'</td></tr>').join('')+'</tbody></table></div>':
          '<ul class="sx-cards">'+items.map(i=>'<li><strong>'+esc(i.t)+'</strong><p>'+esc(i.d)+'</p></li>').join('')+'</ul>')+empty();break;
      case 'scenes':
        body=head()+'<ul class="sx-scenes is-'+s.v+'"'+(s.v==='b'?' tabindex="0" aria-label="'+esc(plain(s.title)||'사용 장면')+' 사진 목록, 옆으로 넘겨 보세요"':'')+'>'+items.map(i=>'<li><figure>'+img(i.image,i.t||s.title||'사용 장면')+(i.t?'<figcaption>'+esc(i.t)+'</figcaption>':'')+'</figure></li>').join('')+'</ul>'+empty();break;
      case 'options':
        body=head()+(s.v==='a'?'<ul class="sx-swatches">'+items.map(i=>'<li><figure>'+img(i.image,i.t)+'</figure><strong>'+esc(i.t)+'</strong>'+(i.d?'<span>'+esc(i.d)+'</span>':'')+'</li>').join('')+'</ul>':
          '<ul class="sx-photo-cards is-3">'+items.map(i=>'<li><figure>'+img(i.image,i.t)+'</figure><strong>'+esc(i.t)+'</strong>'+(i.d?'<p>'+esc(i.d)+'</p>':'')+'</li>').join('')+'</ul>')+empty();break;
      case 'routine':
        body=head()+(s.v==='a'?'<ol class="sx-chain">'+items.map((i,n)=>'<li>'+(i.image?'<figure>'+img(i.image,i.t)+'</figure>':'<span class="sx-num">'+(n+1)+'</span>')+'<strong>'+esc(i.t)+'</strong>'+(i.d?'<p>'+esc(i.d)+'</p>':'')+'</li>').join('')+'</ol>':
          '<ul class="sx-photo-cards is-3">'+items.map(i=>'<li><figure>'+img(i.image,i.t)+'</figure><strong>'+esc(i.t)+'</strong>'+(i.d?'<p>'+esc(i.d)+'</p>':'')+'</li>').join('')+'</ul>')+empty();break;
      case 'review-highlight':{
        const card=i=>'<li><figure class="sx-review">'+stars(i.n)+'<blockquote>'+esc(i.d)+'</blockquote><figcaption><strong>'+esc(i.t)+'</strong>'+(i.m?' <span>'+esc(i.m)+'</span>':'')+'</figcaption></figure></li>';
        body=head()+(s.v==='b'&&items.length?'<div class="sx-review-lead">'+card(items[0]).slice(4,-5)+'</div><ul class="sx-reviews is-small">'+items.slice(1).map(card).join('')+'</ul>':'<ul class="sx-reviews">'+items.map(card).join('')+'</ul>')+empty()+src()+evidence();break;}
      case 'review-photos':
        body=head()+'<ul class="sx-rphotos is-'+s.v+'"'+(s.v==='b'?' tabindex="0" aria-label="사진 후기 목록, 옆으로 넘겨 보세요"':'')+'>'+items.map(i=>'<li><figure>'+img(i.image,(i.t?i.t+' 님의 ':'')+'사진 후기')+(i.d||i.t?'<figcaption>'+(i.d?'<span>'+esc(i.d)+'</span>':'')+(i.t?'<small>'+esc(i.t)+'</small>':'')+'</figcaption>':'')+'</figure></li>').join('')+'</ul>'+empty()+src()+evidence();break;
      case 'rating-summary':{
        const total=items.reduce((a,i)=>a+num(i.n),0)||1;
        const big='<div class="sx-score"><p class="sx-big">'+(s.a?esc(s.a):'–')+'<small>/ 5</small></p>'+stars(s.a)+(s.b?'<span>후기 '+esc(s.b)+'건</span>':'')+'</div>';
        body=head()+(s.v==='a'?'<div class="sx-rating">'+big+'<ul class="sx-dist">'+items.map(i=>'<li><span>'+esc(i.t)+'</span><span class="sx-bar" aria-hidden="true"><span style="width:'+Math.round(num(i.n)/total*100)+'%"></span></span><span>'+esc(i.n||'0')+'</span></li>').join('')+'</ul></div>':
          '<div class="sx-rating is-line">'+big+'</div>')+(s.a?'':need('평균 별점'))+src()+evidence();break;}
      case 'guarantee':
        const ringText=(()=>{const base=plain(s.b||items.map(i=>i.t).join(' · ')||s.title||'보장').slice(0,46);let r=base+' · ';while(r.length<22)r+=base+' · ';return r;})();
        const ringSize=Math.max(9,Math.min(13,376/ringText.length*.92)).toFixed(1);
        const big=plain(s.a||'보장'),size=big.length<=3?42:big.length<=5?30:20;
        const seal='<svg class="sx-sealg" viewBox="0 0 160 160" role="img" aria-label="'+esc(big)+' 보장 도장"><defs><path id="sx-arc-'+index+'" d="M80 80m-61 0a61 61 0 1 1 122 0a61 61 0 1 1-122 0"/></defs>'+
          '<circle class="bg" cx="80" cy="80" r="77"/><circle class="in" cx="80" cy="80" r="47"/><text class="ring" style="font-size:'+ringSize+'px"><textPath href="#sx-arc-'+index+'" textLength="376" lengthAdjust="spacing">'+esc(ringText)+'</textPath></text>'+
          '<text class="big" x="80" y="'+(80+size*.36).toFixed(1)+'" style="font-size:'+size+'px">'+esc(big)+'</text></svg>';
        body='<div class="sx-guarantee is-'+s.v+'">'+(s.v==='a'?seal:icon('shield','sx-mark'))+'<div>'+(T2||need('제목'))+(s.text?'<div class="sx-lead">'+text(s.text)+'</div>':'')+
          (items.length?'<ul class="sx-plain">'+items.map(i=>'<li>'+icon('check','sx-dot')+esc(i.t)+'</li>').join('')+'</ul>':'')+'</div></div>';break;
      case 'bundles':
        if(s.v==='c'){
          const data=items.map(i=>{const price=won(i.n),list=won(i.m),cnt=parseInt((/(\d+)\s*(?:개월|병|박스|개|세트|팩|봉)/.exec(short(i.t)+' '+i.t)||[])[1]||0,10);
            return {i,price,list,save:list>price?list-price:0,cnt,pic:/박스|세트|선물/.test(i.t)?'gift':/팩|봉|포/.test(i.t)?'box':'bottle'};}).filter(x=>x.price);
          const bySave=data.some(x=>x.save),val=x=>bySave?x.save:x.price,max=Math.max(1,...data.map(val));
          body=head()+(data.length?'<div class="sx-ladder-wrap'+(data.length>4?' is-many':'')+'" style="--n:'+data.length+'"><p class="sx-axis">'+(bySave?'막대 높이 = 정가 대비 아끼는 금액':'막대 높이 = 판매가')+'</p>'+
            '<ol class="sx-ladder">'+data.map((x,n)=>'<li'+(x.i.on?' class="is-on"':'')+' style="--h:'+Math.max(8,val(x)/max*100).toFixed(1)+'%;--k:'+n+'">'+(x.i.on?'<em class="sx-pop">추천</em>':'')+
              '<span class="sx-amt">'+fmt(val(x))+'원</span><span class="sx-col">'+(x.list>x.price?'<b>'+Math.round((1-x.price/x.list)*100)+'%</b>':'')+'</span></li>').join('')+'</ol>'+
            '<ol class="sx-ladder-x">'+data.map(x=>'<li><span class="sx-qty-i" aria-hidden="true">'+(x.cnt?'<i>'+icon(x.pic)+'</i>'.repeat(Math.min(x.cnt,5)):'')+'</span><strong>'+esc(short(x.i.t))+'</strong><span>'+esc(x.i.n)+'</span>'+(x.i.d?'<small>'+esc(x.i.d)+'</small>':'')+'</li>').join('')+'</ol></div>':'')+empty()+note();break;
        }
        body=head()+(s.v==='a'?'<ul class="sx-prices">'+items.map(i=>'<li'+(i.on?' class="is-on"':'')+'>'+(i.on?'<span class="sx-flag">추천</span>':'')+'<strong>'+esc(i.t)+'</strong><p class="sx-price">'+(i.m?'<s><span class="sx-sr">정가 </span>'+esc(i.m)+'</s>':'')+'<b>'+esc(i.n)+'</b></p>'+(i.d?'<span>'+esc(i.d)+'</span>':'')+'</li>').join('')+'</ul>':
          '<div class="sx-table-wrap"><table class="sx-table is-stack"><thead><tr><th scope="col">구성</th><th scope="col">판매가</th><th scope="col">안내</th></tr></thead><tbody>'+items.map(i=>'<tr'+(i.on?' class="is-on"':'')+'><th scope="row">'+esc(i.t)+(i.on?' <span class="sx-flag">추천</span>':'')+'</th><td>'+(i.m?'<s>'+esc(i.m)+'</s> ':'')+'<b>'+esc(i.n)+'</b></td><td>'+esc(i.d)+'</td></tr>').join('')+'</tbody></table></div>')+empty()+note();break;
      case 'subscription':
        body=head()+'<ol class="'+(s.v==='a'?'sx-steps':'sx-cards')+'">'+items.map((i,n)=>'<li>'+(s.v==='a'?'<span class="sx-num">'+(n+1)+'</span>':'')+'<div><strong>'+esc(i.t)+'</strong>'+(i.d?'<p>'+esc(i.d)+'</p>':'')+'</div></li>').join('')+'</ol>'+empty()+note();break;
      case 'gift-wrap':
        body=s.v==='a'?'<div class="sx-split"><figure class="sx-chart">'+img(s.image,s.title||'선물 포장')+'</figure><div>'+head(' sx-left')+'<dl class="sx-facts">'+items.map(i=>'<div><dt>'+esc(i.t)+'</dt><dd>'+esc(i.d)+'</dd></div>').join('')+'</dl></div></div>':
          head()+(s.image?'<figure class="sx-wide">'+img(s.image,s.title||'선물 포장')+'</figure>':'')+'<ul class="sx-cards">'+items.map(i=>'<li><strong>'+esc(i.t)+'</strong><p>'+esc(i.d)+'</p></li>').join('')+'</ul>';
        body+=empty();break;
      case 'faq':
        body=head()+'<div class="sx-faq">'+items.map(i=>s.v==='a'?'<details><summary><span class="sx-q-mark" aria-hidden="true">Q</span>'+esc(i.t)+'</summary><div class="sx-a">'+text(i.d)+'</div></details>':
          '<div class="sx-qa"><h3><span class="sx-q-mark" aria-hidden="true">Q</span>'+esc(i.t)+'</h3><div class="sx-a">'+text(i.d)+'</div></div>').join('')+'</div>'+empty();break;
      case 'cta':
        body=(s.v==='b'&&s.image?'<div class="sx-cta-media">'+img(s.image,'')+'</div>':'')+'<div class="sx-cta-copy">'+(s.title?'<h2 class="sx-display">'+hl(s.title)+'</h2>':need('문장'))+(s.text?'<div class="sx-lead">'+text(s.text)+'</div>':'')+ctx.cta(s.a||'지금 구매하기')+'</div>';break;
      case 'certs':
        body=head()+(s.v==='a'?'<ul class="sx-marks-row">'+items.map(i=>'<li>'+(i.image||preview?'<figure>'+img(i.image,i.t+' 마크')+'</figure>':icon('shield','sx-seal'))+'<strong>'+esc(i.t)+'</strong>'+(i.m?'<span>'+esc(i.m)+'</span>':'')+'</li>').join('')+'</ul>':
          (!items.length||items.some(i=>i.m)?'<div class="sx-table-wrap"><table class="sx-table"><thead><tr><th scope="col">인증</th><th scope="col">번호</th></tr></thead><tbody>'+items.map(i=>'<tr><th scope="row">'+esc(i.t)+'</th><td>'+esc(i.m)+'</td></tr>').join('')+'</tbody></table></div>':
          '<ul class="sx-plain is-rows">'+items.map(i=>'<li>'+icon('shield','sx-mark sm')+'<strong>'+esc(i.t)+'</strong></li>').join('')+'</ul>'))+empty();break;
      case 'caution':
        body=s.v==='a'?'<div class="sx-caution">'+icon('warn','sx-mark')+'<div>'+(T2||'')+'<ul class="sx-dots">'+items.map(i=>'<li>'+esc(i.t)+'</li>').join('')+'</ul></div></div>':head(' sx-left')+'<ul class="sx-dots">'+items.map(i=>'<li>'+esc(i.t)+'</li>').join('')+'</ul>';
        body+=empty();break;
      case 'legal':
        body=head(' sx-left')+'<div class="sx-table-wrap"><table class="sx-table is-legal"><tbody>'+items.map(i=>'<tr><th scope="row">'+esc(i.t)+'</th><td>'+esc(i.d).replace(/\n/g,'<br>')+'</td></tr>').join('')+'</tbody></table></div>'+empty()+note();break;
      case 'shipping':
        body=head()+(s.v==='a'?'<ul class="sx-ship">'+items.map((i,n)=>'<li>'+icon(['truck','box','swap'][n%3],'sx-mark')+'<strong>'+esc(i.t)+'</strong><p>'+esc(i.d).replace(/\n/g,'<br>')+'</p></li>').join('')+'</ul>':
          '<div class="sx-table-wrap"><table class="sx-table"><tbody>'+items.map(i=>'<tr><th scope="row">'+esc(i.t)+'</th><td>'+esc(i.d).replace(/\n/g,'<br>')+'</td></tr>').join('')+'</tbody></table></div>')+empty();break;
      case 'free':
        body=(s.image||preview&&!s.title&&!s.text?'<figure>'+img(s.image,s.title||'상세 사진')+'</figure>':'')+(s.title||s.text?'<div class="sx-copy">'+T2+(s.text?text(s.text):'')+'</div>':'');break;
      case 'image':
        body='<figure>'+img(s.image,s.title||'상세 사진')+(s.title?'<figcaption>'+esc(s.title)+'</figcaption>':'')+'</figure>';break;
      case 'text':
        body=T2+(s.text?text(s.text):'')+(s.title||s.text?'':need('제목 또는 본문'));break;
      case 'spacer':
        body=s.v==='b'?'<hr>':s.v==='c'?'<p class="sx-dots3" aria-hidden="true">· · ·</p>':'';break;
    }
    const labelled=s.title&&/<h2(?: class="[^"]*")?>/.test(body);
    if(labelled)body=body.replace(/<h2( class="[^"]*")?>/,'<h2 id="'+id+'"$1>');
    if(!hasContent(s)&&!preview)return '';
    const shape=s.type==='free'&&s.v==='auto'?'a':s.v;
    return '<section class="sx sx--'+s.type+' v-'+shape+(s.bg!=='none'&&s.bg!=='auto'?' bg-'+s.bg:'')+'"'+(preview?' data-sx="'+index+'"':'')+(labelled?' aria-labelledby="'+id+'"':s.type==='spacer'?' aria-hidden="true"':'')+'>'+
      (preview&&!hasContent(s)?'<p class="sx-need">[콘텐츠 필요] '+esc(t.name)+' 섹션이 비어 있습니다.</p>':body)+'</section>';
  }

  // ---- styles ----
  // Built on the store tokens: --page --surface --wash --ink --muted --line --accent --onAccent --heading --body --rSm/Md/Lg/Btn.
  const css=`
.sx{--sx-ink:var(--ink);--sx-muted:var(--muted);--sx-line:var(--line);--sx-card:var(--surface);--sx-soft:var(--wash);--sx-hi:var(--accent);--sx-on:var(--onAccent);
  margin-top:clamp(64px,10vw,128px);color:var(--sx-ink);font-family:var(--body);line-height:1.7;word-break:keep-all;overflow-wrap:anywhere}
.sx :where(h2,h3,p,figure,ul,ol,dl,dd,blockquote,table){margin:0;padding:0}
.sx :where(ul,ol){list-style:none}
.sx img{display:block;width:100%;height:100%;object-fit:cover}
.sx :where(h2,h3){font-family:var(--heading);font-weight:var(--headingWeight);color:inherit;line-height:1.3;text-wrap:balance;letter-spacing:-.01em}
.sx h2{font-size:calc(clamp(1.625rem,3.6vw,2.375rem)*var(--titleScale,1))}
.sx h3{font-size:1.1875rem}
.sx strong{font-weight:650}
.sx p{white-space:normal}
.sx.bg-wash,.sx.bg-ink,.sx.bg-accent{padding:clamp(36px,6vw,72px) clamp(20px,4.5vw,56px);border-radius:var(--rLg)}
.sx.bg-wash{background:var(--wash);--sx-notch:var(--wash);--sx-card:var(--surface);--sx-soft:var(--page)}
.sx.bg-ink{background:var(--ink);--sx-ink:var(--page);--sx-muted:color-mix(in srgb,var(--page) 76%,var(--ink));--sx-line:color-mix(in srgb,var(--page) 22%,var(--ink));
  --sx-card:color-mix(in srgb,var(--page) 8%,var(--ink));--sx-soft:color-mix(in srgb,var(--page) 13%,var(--ink));--sx-hi:var(--page);--sx-on:var(--ink)}
.sx.bg-accent{background:var(--accent);--sx-ink:var(--onAccent);--sx-muted:color-mix(in srgb,var(--onAccent) 82%,var(--accent));--sx-line:color-mix(in srgb,var(--onAccent) 30%,var(--accent));
  --sx-card:color-mix(in srgb,var(--onAccent) 10%,var(--accent));--sx-soft:color-mix(in srgb,var(--onAccent) 16%,var(--accent));--sx-hi:var(--onAccent);--sx-on:var(--accent)}
.sx-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.sx-need{border:1px dashed currentColor;border-radius:var(--rSm);padding:10px 12px;margin:16px 0 0;color:var(--sx-muted);font-size:.875rem;opacity:.9}
.sx-ph{display:grid;place-items:center;width:100%;height:100%;min-height:120px;background:var(--sx-soft);color:var(--sx-muted);font-size:.8125rem}
.sx-i{width:1.25em;height:1.25em;flex:none}
.sx-head{max-width:40em;margin:0 auto clamp(28px,4.5vw,48px);text-align:center}
.sx-head.sx-left{margin-left:0;text-align:left}
.sx-kicker{color:var(--sx-hi);font-weight:650;font-size:.9375rem;letter-spacing:.02em;margin-bottom:10px}
.sx-lead{margin-top:14px;color:var(--sx-muted);font-size:1.0625rem}
.sx-lead p+p,.sx-copy p+p,.sx-a p+p,.sx-note p+p{margin-top:10px}
.sx-src{margin-top:20px;color:var(--sx-muted);font-size:.8125rem;text-align:center}
.sx-note{margin-top:20px;color:var(--sx-muted);font-size:.875rem}
.sx-meta{color:var(--sx-muted);font-size:.875rem}
.sx-display{font-size:calc(clamp(2rem,5.4vw,3.5rem)*var(--titleScale,1))!important;line-height:1.2!important;letter-spacing:-.02em}
.sx-num{display:inline-grid;place-items:center;flex:none;width:34px;height:34px;border-radius:50%;background:var(--sx-hi);color:var(--sx-on);font:700 .9375rem/1 var(--body)}
.sx-big{font-family:var(--heading);font-weight:var(--headingWeight);font-size:clamp(2.25rem,6vw,3.5rem);line-height:1.05;color:var(--sx-hi);letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.sx-big small{font-size:.42em;margin-left:4px;letter-spacing:0;color:var(--sx-ink)}
.sx-big.sm{font-size:clamp(1.625rem,4vw,2.25rem)}
.sx-dot{width:26px;height:26px;padding:4px;border-radius:50%;background:var(--sx-hi);color:var(--sx-on);stroke-width:2.6}
.sx-dot.is-no{background:var(--sx-soft);color:var(--sx-muted)}
.sx-mark{width:40px;height:40px;color:var(--sx-hi);stroke-width:1.5}
.sx-split{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(24px,5vw,56px);align-items:center}
.sx-split .sx-head{margin-bottom:20px}
.sx-chart,.sx-wide{border-radius:var(--rMd);overflow:hidden;background:var(--sx-soft)}
.sx-chart img,.sx-wide img{height:auto}
.sx-wide{margin-bottom:24px}
/* hero */
.sx--hero{display:grid;border-radius:var(--rLg);overflow:hidden;background:var(--sx-soft)}
.sx--hero .sx-hero-media{width:100%;aspect-ratio:4/5;max-height:760px}
.sx--hero .sx-hero-copy{padding:clamp(24px,5vw,56px)}
.sx--hero.v-a{position:relative;color:#fff;--sx-hi:#fff;--sx-muted:rgb(255 255 255 / .86)}
.sx--hero.v-a .sx-hero-copy{position:absolute;inset:auto 0 0;padding-top:clamp(80px,14vw,160px);background:linear-gradient(transparent,rgb(0 0 0 / .62))}
.sx--hero.v-a:not(:has(img)){color:var(--sx-ink);--sx-hi:var(--accent);--sx-muted:var(--muted)}
.sx--hero.v-a:not(:has(img)) .sx-hero-copy{position:static;background:none}
.sx--hero.v-b{background:none;text-align:center;overflow:visible}
.sx--hero.v-b .sx-hero-copy{order:-1;padding:0 0 clamp(24px,4vw,40px);max-width:36em;margin:auto}
.sx--hero.v-b .sx-hero-media{border-radius:var(--rLg);overflow:hidden;aspect-ratio:4/3}
.sx--hero.v-c{grid-template-columns:repeat(2,minmax(0,1fr));align-items:center}
.sx--hero.v-c .sx-hero-media{aspect-ratio:auto;height:100%;min-height:360px}
/* summary, checks, marks */
.sx-checkbox,.sx-marks{display:grid;gap:4px;max-width:40em;margin:auto}
.sx-checkbox{border:2px solid var(--sx-ink);border-radius:var(--rMd);padding:clamp(16px,3vw,28px) clamp(16px,3.5vw,32px);background:var(--sx-card)}
.sx-checkbox.is-quiet{border-width:1px;border-color:var(--sx-line)}
.sx-checkbox li,.sx-marks li{display:flex;gap:14px;align-items:flex-start;padding:12px 0}
.sx-checkbox li+li{border-top:1px solid var(--sx-line)}
.sx-checkbox div,.sx-marks div{display:grid;gap:2px;padding-top:1px}
.sx-checkbox span,.sx-marks span{color:var(--sx-muted);font-size:.9375rem}
.sx-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:clamp(12px,2vw,20px)}
.sx-cards>li{display:grid;gap:8px;align-content:start;padding:clamp(20px,3vw,28px);border-radius:var(--rMd);background:var(--sx-card);border:1px solid var(--sx-line)}
.sx-cards>li>figure{margin:calc(clamp(20px,3vw,28px)*-1) calc(clamp(20px,3vw,28px)*-1) 8px;aspect-ratio:4/3;overflow:hidden;border-radius:var(--rMd) var(--rMd) 0 0}
.sx-cards p{color:var(--sx-muted);font-size:.9375rem}
.sx-rule-list{max-width:40em;margin:auto;border-top:2px solid var(--sx-ink)}
.sx-rule-list li{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:8px 24px;padding:18px 0;border-bottom:1px solid var(--sx-line)}
.sx-rule-list span{color:var(--sx-muted)}
.sx--summary.v-c .sx-head h2{font-size:calc(clamp(1.875rem,4.6vw,3rem)*var(--titleScale,1))}
/* notice */
.sx-band{display:grid;gap:12px;text-align:center;border-block:2px solid var(--sx-ink);padding:clamp(20px,3.5vw,32px) 8px}
.sx-band h2{font-size:1.375rem}
.sx-band ul{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 28px}
.sx-band li{display:grid}
.sx-band li span{color:var(--sx-muted);font-size:.875rem}
.sx-band .sx-src,.sx-ticket .sx-src{margin-top:0}
.sx-ticket{position:relative;display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:20px 32px;align-items:center;padding:clamp(24px,4vw,40px);border:2px dashed var(--sx-hi);border-radius:var(--rMd);background:var(--sx-card)}
.sx-ticket::before,.sx-ticket::after{content:"";position:absolute;top:50%;width:28px;height:28px;margin-top:-14px;border-radius:50%;background:var(--sx-notch,var(--page))}
.sx-ticket::before{left:-15px}.sx-ticket::after{right:-15px}
.sx-ticket h2{font-size:1.5rem;color:var(--sx-hi);margin-bottom:6px}
.sx-ticket ul{display:grid;gap:10px}
.sx-ticket li{display:grid;padding-left:14px;border-left:3px solid var(--sx-hi)}
.sx-ticket li span{color:var(--sx-muted);font-size:.875rem}
.sx--notice.v-c .sx-band{border:0;text-align:left;padding:0}
.sx--notice.v-c .sx-band ul{display:grid;justify-content:stretch}
.sx--notice.v-c .sx-band li{grid-template-columns:minmax(0,1fr) auto;padding:14px 0;border-bottom:1px solid var(--sx-line)}
/* video */
.sx-frame{position:relative;aspect-ratio:16/9;border-radius:var(--rMd);overflow:hidden;background:#000}
.sx-frame iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.sx-frame.is-pic{aspect-ratio:auto;background:var(--sx-soft)}
.sx-frame.is-pic img{height:auto}
/* stats */
.sx-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));text-align:center}
.sx-stats li{display:grid;gap:6px;align-content:start;padding:8px clamp(12px,2vw,24px)}
.sx-stats li+li{border-left:1px solid var(--sx-line)}
.sx-stats span{color:var(--sx-muted);font-size:.875rem}
.sx-stats:has(.is-lead){display:flex;flex-wrap:wrap;justify-content:center}\n.sx-stats:has(.is-lead) li{flex:1 1 160px;max-width:280px}\n.sx-stats:has(.is-lead) .is-lead{flex-basis:100%;max-width:none}
.sx-stats .is-lead{grid-column:1/-1;border:0!important;padding-bottom:28px;margin-bottom:12px;border-bottom:1px solid var(--sx-line)!important}
.sx-stats .is-lead .sx-big{font-size:clamp(3.5rem,13vw,6.5rem)}
.sx-stats .is-lead~li{border-left:0}
.sx-stats .is-lead~li+li{border-left:1px solid var(--sx-line)}
.v-c>.sx-stats{gap:12px}
.v-c>.sx-stats li{border:0;background:var(--sx-card);border-radius:var(--rMd);padding:28px 16px}
/* awards */
.sx-laurels{display:flex;flex-wrap:wrap;justify-content:center;gap:clamp(16px,3vw,40px)}
.sx-laurels li{display:flex;align-items:center;gap:6px;color:var(--sx-hi)}
.sx-laurels div{display:grid;justify-items:center;text-align:center;max-width:11em;color:var(--sx-ink)}
.sx-laurels span{font-weight:700;color:var(--sx-hi);font-size:.9375rem}
.sx-laurels strong{font-family:var(--heading);font-weight:var(--headingWeight);font-size:1.125rem;line-height:1.35}
.sx-laurels small{color:var(--sx-muted);font-size:.8125rem;margin-top:2px}
.sx-laurel{width:30px;height:72px;flex:none}
.sx-years{max-width:40em;margin:auto}
.sx-years li{display:grid;grid-template-columns:5.5em minmax(0,1fr);gap:4px 20px;padding:16px 0;border-bottom:1px solid var(--sx-line)}
.sx-years span{grid-row:span 2;font:var(--headingWeight) 1.375rem/1.3 var(--heading);color:var(--sx-hi)}
.sx-years small{color:var(--sx-muted)}
.sx-logo{height:56px;background:none!important;aspect-ratio:auto!important;margin:0!important}
.sx-logo img{object-fit:contain;object-position:left}
/* press, people, quotes */
.sx-logos{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:20px;align-items:start;text-align:center}
.sx-logos li{display:grid;gap:8px;justify-items:center}
.sx-logos img{height:40px;width:auto;max-width:140px;object-fit:contain;filter:grayscale(1);opacity:.85}
.sx-logos span{color:var(--sx-muted);font-size:.875rem}
.sx-quotes{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:16px}
.sx-quotes li{padding:24px;border-left:3px solid var(--sx-hi);background:var(--sx-card)}
.sx-quotes blockquote{font-family:var(--heading);font-size:1.125rem;line-height:1.5}
.sx-quotes p{margin-top:12px;font-size:.875rem;color:var(--sx-muted)}
.sx-people{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:24px;text-align:center}
.sx-people li{display:grid;justify-items:center;gap:4px}
.sx-avatar{width:112px;height:112px;border-radius:50%;overflow:hidden;background:var(--sx-soft);margin-bottom:10px}
.sx-people p{margin-top:8px;color:var(--sx-muted);font-size:.9375rem}
.sx-bigquote{display:grid;justify-items:center;text-align:center;gap:16px;max-width:36em;margin:auto}
.sx-bigquote+.sx-bigquote{margin-top:48px}
.sx-bigquote blockquote{font:var(--headingWeight) clamp(1.25rem,3vw,1.75rem)/1.5 var(--heading)}
.sx-q{display:block;width:36px;height:36px;margin:0 auto 10px;color:var(--sx-hi)}
.sx-bigquote figcaption{color:var(--sx-muted)}
/* authentic, guarantee, caution */
.sx-seal-box,.sx-warn-band,.sx-caution,.sx-guarantee{display:grid;grid-template-columns:auto minmax(0,1fr);gap:16px 24px;align-items:start}
.sx-seal-box{padding:clamp(24px,4vw,40px);border:2px solid var(--sx-hi);border-radius:var(--rMd);background:var(--sx-card)}
.sx-warn-band{padding:20px 24px;border-radius:var(--rMd);background:color-mix(in srgb,var(--danger,#b42318) 9%,var(--page));--sx-hi:var(--danger,#b42318);color:var(--ink)}
.sx-warn-band h2,.sx-seal-box h2,.sx-caution h2{font-size:1.375rem}
.sx-plain{display:grid;gap:8px;margin-top:16px}
.sx-plain li{display:flex;gap:10px;align-items:flex-start}
.sx-plain.is-rows li{align-items:center;padding:12px 0;border-bottom:1px solid var(--sx-line)}
.sx-plain.is-rows li span{margin-left:auto;color:var(--sx-muted)}
.sx-plain .sx-dot{width:22px;height:22px;padding:3px}
.sx-caution{padding:clamp(20px,3.5vw,32px);border-radius:var(--rMd);background:var(--sx-soft)}
.sx-caution .sx-mark{color:var(--sx-ink)}
.sx-dots{display:grid;gap:8px;margin-top:12px}
.sx-dots li{position:relative;padding-left:16px;color:var(--sx-muted)}
.sx-dots li::before{content:"";position:absolute;left:2px;top:.72em;width:5px;height:5px;border-radius:50%;background:currentColor}
.sx-guarantee{align-items:center;padding:clamp(24px,4.5vw,48px);border-radius:var(--rLg);background:var(--sx-card);border:1px solid var(--sx-line)}
.sx-stamp{display:grid;place-items:center;width:clamp(112px,18vw,148px);aspect-ratio:1;border-radius:50%;border:3px double var(--sx-hi);color:var(--sx-hi);transform:rotate(-8deg);text-align:center;padding:12px}
.sx-stamp span{font:var(--headingWeight) clamp(1.375rem,3.4vw,1.875rem)/1.15 var(--heading)}
.sx-guarantee.is-b{border:0;border-block:2px solid var(--sx-ink);border-radius:0;background:none}
/* empathy */
.sx-bubbles{display:grid;gap:14px;max-width:34em;margin:auto}
.sx-bubbles li{position:relative;max-width:86%;padding:16px 20px;border-radius:20px 20px 20px 4px;background:var(--sx-card);border:1px solid var(--sx-line)}
.sx-bubbles li:nth-child(even){justify-self:end;border-radius:20px 20px 4px 20px;background:var(--sx-soft)}
.sx-bubbles p{font-weight:600;font-size:1.0625rem}
.sx-bubbles small{display:block;margin-top:4px;color:var(--sx-muted)}
.sx-photo-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(12px,2vw,20px)}
.sx-photo-cards.is-3{grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr))}
.sx-photo-cards li{display:grid;gap:6px;align-content:start}
.sx-photo-cards figure{aspect-ratio:1;border-radius:var(--rMd);overflow:hidden;background:var(--sx-soft);margin-bottom:6px}
.sx-photo-cards p{color:var(--sx-muted);font-size:.9375rem}
.sx-chips{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;max-width:40em;margin:auto}
.sx-chips li{padding:10px 18px;border-radius:999px;border:1.5px solid var(--sx-hi);color:var(--sx-ink);font-weight:600}
/* tables */
.sx-table-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch}
.sx-table{width:100%;border-collapse:collapse;border-top:2px solid var(--sx-ink);font-size:.9375rem;font-variant-numeric:tabular-nums}
.sx-table :where(th,td){padding:14px 12px;border-bottom:1px solid var(--sx-line);text-align:left;vertical-align:top}
.sx-table thead th{font-weight:650;background:var(--sx-soft);white-space:nowrap}
.sx-table tbody th{font-weight:600;min-width:6.5em}
.sx-table td{color:var(--sx-muted)}
.sx-table .sx-amt{color:var(--sx-ink);font-weight:650;white-space:nowrap}
.sx-table.sx-center :where(th,td){text-align:center;white-space:nowrap}
.sx-table.is-legal tbody th{width:32%;background:var(--sx-soft)}
.sx-vs .is-ours{color:var(--sx-ink);font-weight:650;background:color-mix(in srgb,var(--sx-hi) 8%,transparent)}
.sx-vs thead .is-ours{background:var(--sx-hi);color:var(--sx-on)}
.sx-table tr.is-on th{color:var(--sx-hi)}
.sx-table s{color:var(--sx-muted)}
/* bars */
.sx-bars{display:grid;gap:18px;max-width:40em;margin:auto}
.sx-bar-label{display:flex;justify-content:space-between;gap:12px;margin-bottom:6px}
.sx-bar-label span{font-weight:650;color:var(--sx-hi);white-space:nowrap}
.sx-bar{display:block;height:10px;border-radius:999px;background:var(--sx-soft);overflow:hidden}
.sx-bar>span{display:block;height:100%;border-radius:inherit;background:var(--sx-hi)}
.sx-bars.is-tall .sx-bar{height:18px}
.sx-bars p{margin-top:6px;color:var(--sx-muted);font-size:.875rem}
/* feature, facts */
.sx-feature{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(24px,5vw,56px);align-items:center}
.sx-feature>figure{aspect-ratio:4/5;border-radius:var(--rLg);overflow:hidden;background:var(--sx-soft)}
.sx-feature.is-round{grid-template-columns:1fr;justify-items:center;text-align:center}
.sx-feature.is-round>figure{width:min(320px,70%);aspect-ratio:1;border-radius:50%}
.sx-feature.is-round .sx-facts{text-align:left}
.sx-facts{display:grid;border-top:1px solid var(--sx-ink)}
.sx-facts div{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:16px;padding:14px 0;border-bottom:1px solid var(--sx-line)}
.sx-facts dt{font-weight:650}
.sx-facts dd{color:var(--sx-muted)}
/* study */
.sx-results{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:12px}
.sx-results li{display:grid;gap:6px;align-content:start;padding:28px 24px;border-radius:var(--rMd);background:var(--sx-card);border:1px solid var(--sx-line);text-align:center}
.sx-results span{color:var(--sx-muted);font-size:.875rem}
.sx-split .sx-results{grid-template-columns:1fr}
.sx-chart+.sx-results{margin-top:16px}
/* nutrition label */
.sx-label-box{max-width:30em;margin:auto;padding:20px 22px;border:3px solid var(--sx-ink);background:var(--sx-card);font-variant-numeric:tabular-nums}
.sx-label-box h2{font-size:1.5rem;padding-bottom:8px;border-bottom:8px solid var(--sx-ink)}
.sx-sub{padding:8px 0;border-bottom:1px solid var(--sx-ink);font-size:.875rem}
.sx-label{width:100%;border-collapse:collapse;font-size:.9375rem}
.sx-label :where(th,td){padding:8px 0;border-bottom:1px solid var(--sx-line);text-align:left}
.sx-label thead th{font-size:.8125rem;color:var(--sx-muted);font-weight:600}
.sx-label td{text-align:right}
.sx-func{margin-top:14px;padding-top:12px;border-top:4px solid var(--sx-ink);font-size:.9375rem}
.sx-func strong{display:block;margin-bottom:4px}
/* flows */
.sx-flow,.sx-steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr));gap:24px;counter-reset:s}
.sx-flow li,.sx-steps li{position:relative;display:grid;gap:10px;align-content:start}
.sx-flow figure,.sx-steps figure,.sx-timeline figure{aspect-ratio:4/3;border-radius:var(--rMd);overflow:hidden;background:var(--sx-soft)}
.sx-steps li:not(:last-child) .sx-num::after,.sx-flow li:not(:last-child) .sx-num::after{content:"";position:absolute;left:44px;right:-14px;height:2px;margin-top:0;background:var(--sx-line);transform:translateY(16px)}
.sx-steps .sx-num,.sx-flow .sx-num{position:static}
.sx-steps p,.sx-flow p,.sx-timeline p,.sx-chain p{color:var(--sx-muted);font-size:.9375rem;margin-top:4px}
.sx-timeline{display:grid;gap:0;max-width:40em;margin:auto}
.sx-timeline li{display:grid;grid-template-columns:34px minmax(0,1fr);gap:4px 20px;padding-bottom:32px;position:relative}
.sx-timeline li:not(:last-child)::before{content:"";position:absolute;left:16px;top:38px;bottom:4px;width:2px;background:var(--sx-line)}
.sx-timeline figure{grid-column:2;grid-row:2;margin-top:12px;max-width:420px}
.sx-timeline .sx-num{grid-row:1}
.sx-chain{display:flex;flex-wrap:wrap;justify-content:center;gap:12px 44px}
.sx-chain li{position:relative;display:grid;justify-items:center;text-align:center;gap:8px;width:min(100%,180px)}
.sx-chain li:not(:last-child)::after{content:"";position:absolute;right:-30px;top:56px;width:14px;height:14px;border-top:2px solid var(--sx-muted);border-right:2px solid var(--sx-muted);transform:rotate(45deg)}
.sx-chain figure{width:112px;height:112px;border-radius:50%;overflow:hidden;background:var(--sx-soft)}
.sx-chain .sx-num{width:112px;height:112px;font-size:1.75rem;background:var(--sx-soft);color:var(--sx-hi)}
.sx-bans{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,120px),1fr));gap:20px;text-align:center}
.sx-bans li{display:grid;justify-items:center;gap:10px}
.sx-bans svg{width:64px;height:64px;color:var(--sx-hi);stroke-width:1.4}
/* points */
.sx-zig{display:grid;gap:clamp(48px,8vw,96px)}
.sx-zig li{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(24px,5vw,56px);align-items:center}
.sx-zig li:nth-child(even) figure{order:2}
.sx-zig figure{aspect-ratio:1;border-radius:var(--rLg);overflow:hidden;background:var(--sx-soft)}
.sx-zig li:not(:has(img,.sx-ph)){grid-template-columns:1fr;text-align:center}
.sx-zig h3{font-size:calc(clamp(1.375rem,3vw,1.875rem)*var(--titleScale,1));margin-bottom:12px}
.sx-zig p:not(.sx-kicker){color:var(--sx-muted)}
.sx-bignum{display:grid;max-width:44em;margin:auto}
.sx-bignum li{display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px clamp(16px,3vw,32px);padding:clamp(24px,4vw,36px) 0;border-top:1px solid var(--sx-line)}
.sx-bignum li>span{font:var(--headingWeight) clamp(2.5rem,7vw,4rem)/1 var(--heading);color:var(--sx-hi);letter-spacing:-.03em}
.sx-bignum h3{font-size:1.375rem;margin:4px 0 8px}
.sx-bignum p{color:var(--sx-muted)}
.sx-bignum figure{grid-column:2;border-radius:var(--rMd);overflow:hidden;aspect-ratio:16/10;margin-top:12px;background:var(--sx-soft)}
/* compare */
.sx-versus{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.sx-versus section{padding:24px;border-radius:var(--rMd);background:var(--sx-soft);color:var(--sx-muted)}
.sx-versus section.is-ours{background:var(--sx-hi);color:var(--sx-on)}
.sx-versus h3{margin-bottom:12px}
.sx-versus dl div{padding:10px 0;border-top:1px solid color-mix(in srgb,currentColor 22%,transparent)}
.sx-versus dt{font-size:.8125rem;opacity:.82}
.sx-versus dd{font-weight:600}
.sx-vs-list{max-width:44em;margin:auto}
.sx-vs-list li{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1fr) minmax(0,1fr);gap:12px;align-items:center;padding:16px 0;border-bottom:1px solid var(--sx-line)}
.sx-vs-list li>span{display:flex;gap:10px;align-items:center}
.sx-vs-list li>span:last-child{color:var(--sx-muted)}
.sx-vs-list .sx-dot{width:24px;height:24px}
/* features */
.sx-feat{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(20px,3vw,36px) clamp(12px,2vw,24px);text-align:center}
.sx-feat li{display:grid;gap:10px;justify-items:center;align-content:start}
.sx-feat figure{width:84px;height:84px;border-radius:50%;overflow:hidden;background:var(--sx-soft)}
.sx-feat p{color:var(--sx-muted);font-size:.9375rem;margin-top:4px}
.sx-feat.is-b{grid-template-columns:repeat(2,minmax(0,1fr));text-align:left}
.sx-feat.is-b li{justify-items:stretch}
.sx-feat.is-b figure{width:auto;height:auto;aspect-ratio:4/3;border-radius:var(--rMd)}
.sx-feat.is-c{grid-template-columns:1fr;text-align:left;gap:0;max-width:40em;margin:auto}
.sx-feat.is-c li{grid-template-columns:auto minmax(0,1fr);justify-items:start;align-items:center;gap:20px;padding:16px 0;border-bottom:1px solid var(--sx-line)}
.sx-feat.is-c figure{width:56px;height:56px}
/* before / after */
.sx-ba{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.sx-ba.is-b{grid-template-columns:1fr;max-width:36em;margin:auto}
.sx-ba figure{position:relative;aspect-ratio:1;border-radius:var(--rMd);overflow:hidden;background:var(--sx-soft)}
.sx-ba figcaption{position:absolute;left:12px;top:12px;padding:4px 12px;border-radius:999px;background:var(--ink);color:var(--page);font-size:.8125rem;font-weight:600}
.sx-ba figure+figure figcaption{background:var(--accent);color:var(--onAccent)}
/* gallery-like */
.sx-boxgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:16px;text-align:center}
.sx-boxgrid li{display:grid;gap:8px}
.sx-boxgrid figure{position:relative;aspect-ratio:1;border-radius:var(--rMd);overflow:hidden;background:var(--sx-soft)}
.sx-qty{position:absolute;right:8px;bottom:8px;padding:2px 10px;border-radius:999px;background:var(--sx-ink);color:var(--page);font-size:.8125rem;font-weight:700}
.sx-scenes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.sx-scenes figure{position:relative;aspect-ratio:4/5;border-radius:var(--rMd);overflow:hidden;background:var(--sx-soft)}
.sx-scenes figcaption{position:absolute;inset:auto 0 0;padding:28px 14px 12px;background:linear-gradient(transparent,rgb(0 0 0 / .55));color:#fff;font-size:.875rem}
.sx-scenes.is-b{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:10px;padding-bottom:8px}
.sx-scenes.is-b li{flex:0 0 min(78%,340px);scroll-snap-align:start}
.sx-scenes.is-c{grid-template-columns:repeat(2,minmax(0,1fr))}
.sx-scenes.is-c li:first-child{grid-column:1/-1}
.sx-scenes.is-c li:first-child figure{aspect-ratio:16/10}
.sx-swatches{display:flex;flex-wrap:wrap;justify-content:center;gap:24px}
.sx-swatches li{display:grid;justify-items:center;gap:6px;width:112px;text-align:center}
.sx-swatches figure{width:88px;height:88px;border-radius:50%;overflow:hidden;background:var(--sx-soft);box-shadow:0 0 0 1px var(--sx-line),0 0 0 4px var(--page),0 0 0 5px var(--sx-line)}
.sx-swatches span{color:var(--sx-muted);font-size:.8125rem}
/* reviews */
.sx-reviews{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:12px}
.sx-reviews.is-small{margin-top:12px}
.sx-review{display:grid;gap:12px;align-content:start;height:100%;padding:24px;border-radius:var(--rMd);background:var(--sx-card);border:1px solid var(--sx-line)}
.sx-review blockquote{font-size:1rem;line-height:1.65}
.sx-review figcaption{font-size:.8125rem;color:var(--sx-muted)}
.sx-review figcaption strong{color:var(--sx-ink)}
.sx-review-lead .sx-review{padding:clamp(28px,5vw,48px);text-align:center;justify-items:center;background:var(--sx-soft);border:0}
.sx-review-lead blockquote{font:var(--headingWeight) clamp(1.25rem,3vw,1.625rem)/1.5 var(--heading);max-width:28em}
.sx-stars{display:inline-flex;gap:2px;color:var(--sx-line)}
.sx-stars .on{color:#f2a900}
.sx-stars svg{width:18px;height:18px}
.sx-rphotos{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.sx-rphotos figure{position:relative;aspect-ratio:1;overflow:hidden;border-radius:var(--rSm);background:var(--sx-soft)}
.sx-rphotos figcaption{position:absolute;inset:auto 0 0;display:grid;padding:24px 10px 8px;background:linear-gradient(transparent,rgb(0 0 0 / .6));color:#fff;font-size:.75rem;line-height:1.45}
.sx-rphotos figcaption span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.sx-rphotos figcaption small{opacity:.85}
.sx-rphotos.is-b{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:8px}
.sx-rphotos.is-b li{flex:0 0 min(44%,200px);scroll-snap-align:start}
.sx-rating{display:grid;grid-template-columns:auto minmax(0,1fr);gap:clamp(24px,5vw,56px);align-items:center;max-width:40em;margin:auto;padding:clamp(24px,4vw,40px);border-radius:var(--rMd);background:var(--sx-card);border:1px solid var(--sx-line)}
.sx-rating.is-line{grid-template-columns:1fr;justify-items:center}
.sx-score{display:grid;justify-items:center;gap:6px}
.sx-score>span{color:var(--sx-muted);font-size:.875rem}
.sx-score .sx-big small{color:var(--sx-muted)}
.sx-dist{display:grid;gap:6px}
.sx-dist li{display:grid;grid-template-columns:2.5em minmax(0,1fr) 3em;gap:10px;align-items:center;font-size:.875rem}
.sx-dist li>span:last-child{text-align:right;color:var(--sx-muted)}
.sx-dist .sx-bar>span{background:#f2a900}
/* prices */
.sx-prices{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:12px}
.sx-prices li{position:relative;display:grid;gap:6px;align-content:start;padding:28px 20px 24px;border-radius:var(--rMd);border:1px solid var(--sx-line);background:var(--sx-card);text-align:center}
.sx-prices li.is-on{border:2px solid var(--sx-hi);box-shadow:0 10px 30px color-mix(in srgb,var(--sx-hi) 16%,transparent)}
.sx-flag{display:inline-block;padding:2px 10px;border-radius:999px;background:var(--sx-hi);color:var(--sx-on);font-size:.75rem;font-weight:700}
.sx-prices .sx-flag{position:absolute;top:-12px;left:50%;transform:translateX(-50%)}
.sx-price{display:grid;gap:2px}
.sx-price s{color:var(--sx-muted);font-size:.875rem}
.sx-price b{font:var(--headingWeight) 1.625rem/1.2 var(--heading);font-variant-numeric:tabular-nums}
.sx-prices span:not(.sx-flag){color:var(--sx-hi);font-size:.875rem;font-weight:600}
/* faq */
.sx-faq{max-width:44em;margin:auto;border-top:2px solid var(--sx-ink)}
.sx-faq details,.sx-qa{border-bottom:1px solid var(--sx-line)}
.sx-faq summary{display:flex;gap:12px;align-items:center;min-height:60px;padding:12px 36px 12px 0;cursor:pointer;font-weight:600;list-style:none;position:relative}
.sx-faq summary::-webkit-details-marker{display:none}
.sx-faq summary::after{content:"";position:absolute;right:8px;top:50%;width:9px;height:9px;margin-top:-7px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg);transition:transform .2s ease-out}
.sx-faq details[open] summary::after{transform:rotate(-135deg);margin-top:-2px}
.sx-q-mark{flex:none;font:700 1.125rem/1 var(--heading);color:var(--sx-hi)}
.sx-a{padding:0 0 20px 28px;color:var(--sx-muted)}
.sx-qa h3{display:flex;gap:12px;font:600 1rem/1.5 var(--body);padding:18px 0 8px}
/* cta */
.sx--cta{position:relative;display:grid;border-radius:var(--rLg);overflow:hidden;text-align:center}
.sx-cta-copy{display:grid;justify-items:center;gap:6px;padding:clamp(40px,7vw,80px) clamp(20px,4vw,48px)}
.sx--cta .sx-lead{margin:0 0 18px}
.sx--cta.v-a:not(.bg-ink):not(.bg-accent){background:var(--sx-soft)}
.sx--cta.v-b{color:#fff;--sx-muted:rgb(255 255 255 / .86)}
.sx--cta.v-b:not(:has(.sx-cta-media)){color:var(--sx-ink);background:var(--sx-soft)}
.sx-cta-media{position:absolute;inset:0}
.sx-cta-media::after{content:"";position:absolute;inset:0;background:rgb(0 0 0 / .5)}
.sx--cta.v-b .sx-cta-copy{position:relative}
.sx-cta-copy :where(a,button){display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:14px 32px;border:0;border-radius:var(--rBtn);background:var(--accent);color:var(--onAccent);font:650 1.0625rem/1.2 var(--body);text-decoration:none;cursor:pointer}
.sx--cta.bg-accent .sx-cta-copy :where(a,button){background:var(--onAccent);color:var(--accent)}
.sx--cta.bg-ink .sx-cta-copy :where(a,button){background:var(--page);color:var(--ink)}
/* marks, shipping */
.sx-marks-row{display:flex;flex-wrap:wrap;justify-content:center;gap:24px 32px;text-align:center}
.sx-marks-row li{display:grid;justify-items:center;gap:6px;width:130px}
.sx-marks-row figure{width:88px;height:88px;background:none}
.sx-marks-row img{object-fit:contain}
.sx-marks-row span{color:var(--sx-muted);font-size:.75rem}
.sx-ship{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:12px}
.sx-ship li{display:grid;gap:8px;align-content:start;padding:24px;border-radius:var(--rMd);background:var(--sx-card);border:1px solid var(--sx-line)}
.sx-ship p{color:var(--sx-muted);font-size:.9375rem}
/* free, image, text, spacer */
.sx--free figure{border-radius:var(--rLg);overflow:hidden;background:var(--sx-soft)}
.sx--free figure img{height:auto}
.sx--free.v-a figure+.sx-copy{margin-top:28px}
.sx--free.v-a .sx-copy{max-width:36em;margin-inline:auto;text-align:center}
.sx--free.v-b,.sx--free.v-c{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(24px,5vw,56px);align-items:center}
.sx--free.v-c figure{order:2}
.sx--free:not(:has(figure)){grid-template-columns:1fr}
.sx-copy h2{margin-bottom:14px}
.sx-copy p{color:var(--sx-muted);font-size:1.0625rem}
.sx--image figure{border-radius:var(--rLg);overflow:hidden}
.sx--image img{height:auto}
.sx--image.v-a figure{border-radius:0}
.sx--image.v-b{padding-inline:clamp(0px,4vw,48px)}
.sx--image figcaption{margin-top:10px;color:var(--sx-muted);font-size:.875rem;text-align:center}
.sx--text.v-a{max-width:34em;margin-inline:auto;text-align:center}
.sx--text.v-a h2{font-size:calc(clamp(1.75rem,4.4vw,2.75rem)*var(--titleScale,1))}
.sx--text p{color:var(--sx-muted);font-size:1.0625rem;margin-top:14px}
.sx--text.v-b{max-width:40em}
.sx--spacer{margin-top:clamp(32px,5vw,56px)}
.sx--spacer hr{border:0;border-top:1px solid var(--sx-line);margin:0}
.sx-dots3{text-align:center;color:var(--sx-muted);letter-spacing:.6em;font-size:1.25rem}
@media (max-width:640px){
  .sx-split,.sx-feature,.sx--hero.v-c,.sx-zig li,.sx--free.v-b,.sx--free.v-c,.sx-ticket{grid-template-columns:1fr}
  .sx--hero.v-c .sx-hero-media{min-height:0;aspect-ratio:4/3}
  .sx-zig li:nth-child(even) figure,.sx--free.v-c figure{order:0}
  .sx-stats li+li{border-left:0;border-top:1px solid var(--sx-line)}
  .sx-stats .is-lead~li+li{border-left:0}
  .sx-feat{grid-template-columns:repeat(2,minmax(0,1fr))}
  .sx-feat.is-b{grid-template-columns:1fr}
  .sx-versus{grid-template-columns:1fr}
  .sx-vs-list li{grid-template-columns:1fr 1fr}
  .sx-vs-list li>strong{grid-column:1/-1}
  .sx-rating{grid-template-columns:1fr;justify-items:stretch}
  .sx-rule-list li,.sx-facts div{grid-template-columns:1fr;gap:2px}
  .sx-steps li:not(:last-child) .sx-num::after,.sx-flow li:not(:last-child) .sx-num::after{display:none}
  .sx-chain{flex-direction:column;align-items:center;gap:40px}
  .sx-chain li:not(:last-child)::after{right:auto;left:50%;top:auto;bottom:-28px;transform:translateX(-50%) rotate(135deg)}
  .sx-seal-box,.sx-warn-band,.sx-caution,.sx-guarantee{grid-template-columns:1fr}
  .sx-guarantee{justify-items:center;text-align:center}
  .sx-guarantee .sx-plain li{justify-content:center}
  .sx-rphotos{grid-template-columns:repeat(2,minmax(0,1fr))}
  .sx-photo-cards{grid-template-columns:1fr 1fr}
}
.sx-seal{width:56px;height:56px;padding:12px;border-radius:50%;background:var(--sx-soft);color:var(--sx-hi);stroke-width:1.6}
.sx-mark.sm{width:24px;height:24px}
/* ---- detail styles (wrapper .sxs + .sxs-band | .sxs-editorial | .sxs-mix). basic has no wrapper class. ----
   Accent is kept for the buy button, the recommended flag and sale figures; everything else uses ink. */
.sxs .sx:not(.bg-ink):not(.bg-accent):not(.sx--hero):not(.sx--cta){--sx-hi:var(--ink);--sx-on:var(--page)}
.sxs .sx-head,.sxs .sx--text.v-a,.sxs .sx--free.v-a .sx-copy{text-align:left;margin-left:0}
.sxs .sx-kicker{color:var(--sx-muted)}
.sxs .sx--text.v-a{max-width:none}
.sxs .sx--text.v-a>*{max-width:34em}
.sxs .sx--image.v-a img{max-height:560px;object-fit:cover}
.sxs .sx-src{text-align:left}
.sxs .sx-band{text-align:left}
.sxs .sx-band ul{justify-content:flex-start}
.sxs .sx-rule-list,.sxs .sx-faq,.sxs .sx-checkbox,.sxs .sx-marks,.sxs .sx-bars,.sxs .sx-bignum,.sxs .sx-timeline,.sxs .sx-years,.sxs .sx-chips{margin-left:0}
.sxs .sx-chips{justify-content:flex-start}
.sxs .sx-chips li{border-color:var(--sx-line)}
.sxs .sx-flag{background:var(--accent);color:var(--onAccent)}
.sxs .sx-stats{text-align:left}
.sxs .sx-stats li{justify-items:start}
.sxs .sx-stats li:first-child{padding-left:0}
.sxs .sx-laurel{display:none}
.sxs .sx-laurels{justify-content:flex-start}
.sxs .sx-laurels div{justify-items:start;text-align:left;max-width:none}
.sxs .sx-laurels strong{font-size:1.25rem}
.sxs .sx-marks-row{justify-content:flex-start}
.sxs .sx-n{counter-reset:sxn}
.sxs .sx-n>li{counter-increment:sxn}
.sxs .sx-n .sx-num{width:auto;height:auto;min-width:2.2ch;background:none;color:var(--sx-hi);font-size:0;place-items:start}
.sxs .sx-n .sx-num::before{content:counter(sxn,decimal-leading-zero) / ""}
.sxs .sx.bg-ink .sx-guarantee,.sxs .sx.bg-accent .sx-guarantee{background:none;border:0;padding:0}
.sxs .sx-stamp{width:auto;aspect-ratio:auto;border:0;border-radius:0;transform:none;padding:0;place-items:start}
.sxs .sx--cta.bg-ink .sx-cta-copy :where(a,button){background:var(--accent);color:var(--onAccent)}
.sxs .sx--cta .sx-cta-copy{justify-items:start;text-align:left}
.sxs .sx--cta{text-align:left}
/* ingredients as rows: name left, amount right, role underneath */
.sxs .sx--ingredients .sx-cards{grid-template-columns:1fr;gap:12px}
.sxs .sx--ingredients .sx-cards>li{grid-template-columns:minmax(0,1fr) auto;align-items:baseline;column-gap:16px;row-gap:6px}
.sxs .sx--ingredients .sx-cards .sx-big{grid-column:2;grid-row:1;text-align:right;white-space:nowrap}
.sxs .sx--ingredients .sx-cards strong{grid-column:1;grid-row:1;font-size:1.0625rem}
.sxs .sx--ingredients .sx-cards p:not(.sx-big){grid-column:1/-1}
/* package prices as option rows */
.sxs .sx-prices{grid-template-columns:1fr;gap:8px}
.sxs .sx-prices li{grid-template-columns:minmax(0,1fr) auto;align-items:center;column-gap:12px;row-gap:2px;padding:16px 18px;text-align:left}
.sxs .sx-prices li>strong{grid-column:1}
.sxs .sx-prices .sx-price{grid-column:2;grid-row:1/span 3;justify-items:end;text-align:right}
.sxs .sx-prices span:not(.sx-flag){grid-column:1;color:var(--sx-muted);font-weight:400}
.sxs .sx-prices .sx-flag{position:static;transform:none;grid-column:1;justify-self:start}
.sxs .sx-prices li.is-on{border:2px solid var(--sx-ink);box-shadow:none}
.sxs .sx-price b{font-size:1.25rem}
/* band (A) and mix: bold display type, big numerals */
.sxs-band .sx :where(h2,h3),.sxs-mix .sx :where(h2,h3){font-weight:max(var(--headingWeight),800);letter-spacing:-.03em}
.sxs-band .sx-big,.sxs-mix .sx-big,.sxs-band .sx-stamp span,.sxs-mix .sx-stamp span{font-weight:900;letter-spacing:-.04em}
.sxs-band .sx-stamp span,.sxs-mix .sx-stamp span{font-size:clamp(3.5rem,10vw,4.5rem);line-height:1}
.sxs-band .sx-n .sx-num::before,.sxs-mix .sx-n .sx-num::before{font:900 2.25rem/1 var(--heading);letter-spacing:-.04em}
.sxs-band .sx-n .sx-num,.sxs-mix .sx-n .sx-num{min-width:3.1rem}
.sxs-editorial .sx-n .sx-num{min-width:1.6rem}
.sxs .sx--cta.bg-ink .sx-cta-copy,.sxs .sx--cta.bg-wash .sx-cta-copy,.sxs .sx--cta.bg-accent .sx-cta-copy{padding:0}
.sxs-band .sx-price b,.sxs-mix .sx-price b{font-weight:800}
.sxs-band .sx-cards>li{border:0;background:var(--page)}
.sxs-band .sx:not(.bg-wash):not(.bg-ink):not(.bg-accent) .sx-cards>li{background:var(--wash)}
.sxs-band .sx-cards.sx-n>li{grid-template-columns:auto minmax(0,1fr);column-gap:16px;row-gap:4px;align-items:start}
.sxs-band .sx-cards.sx-n>li>*{grid-column:2}
.sxs-band .sx-cards.sx-n>li>.sx-num{grid-column:1;grid-row:1/span 3}
.sxs-band .sx-cards.sx-n>li>figure{grid-column:1/-1;grid-row:auto;margin:calc(clamp(20px,3vw,28px)*-1) calc(clamp(20px,3vw,28px)*-1) 8px}
.sxs-band .sx-prices li{border-color:transparent}
/* editorial (B) and mix: hairline rows instead of cards */
.sxs-editorial .sx :where(h2,h3){font-weight:min(var(--headingWeight),600);letter-spacing:-.02em}
.sxs-editorial .sx-big,.sxs-editorial .sx-stamp span{font-weight:500;letter-spacing:-.04em}
.sxs-editorial .sx-stamp span{font-size:clamp(3rem,8vw,3.75rem);line-height:1}
.sxs-editorial .sx-n .sx-num::before{font:600 .875rem/1.6 var(--body);color:var(--sx-muted)}
.sxs-editorial .sx-dot,.sxs-mix .sx-checkbox .sx-dot{background:none;color:var(--sx-hi);padding:2px}
.sxs-editorial .sx-cards,.sxs-mix .sx-cards,.sxs-editorial .sx-ship,.sxs-mix .sx-ship{grid-template-columns:1fr;gap:0;border-top:2px solid var(--sx-ink)}
.sxs-editorial .sx-cards>li,.sxs-mix .sx-cards>li,.sxs-editorial .sx-ship li,.sxs-mix .sx-ship li{padding:20px 0;background:none;border:0;border-bottom:1px solid var(--sx-line);border-radius:0}
.sxs-editorial .sx-cards.sx-n>li,.sxs-mix .sx-cards.sx-n>li{grid-template-columns:auto minmax(0,1fr);column-gap:16px;row-gap:4px;align-items:start}
.sxs-editorial .sx-cards.sx-n>li>*,.sxs-mix .sx-cards.sx-n>li>*{grid-column:2}
.sxs-editorial .sx-cards.sx-n>li>.sx-num,.sxs-mix .sx-cards.sx-n>li>.sx-num{grid-column:1;grid-row:1/span 3}
.sxs-editorial .sx-cards>li>figure,.sxs-mix .sx-cards>li>figure{grid-column:1/-1;margin:0 0 12px;border-radius:var(--rMd)}
.sxs-editorial .sx-ship li,.sxs-mix .sx-ship li{grid-template-columns:auto minmax(0,1fr);column-gap:16px;row-gap:2px}
.sxs-editorial .sx-ship .sx-mark,.sxs-mix .sx-ship .sx-mark{grid-row:span 2;width:28px;height:28px}
.sxs-editorial .sx-checkbox,.sxs-mix .sx-checkbox{border:0;border-top:2px solid var(--sx-ink);border-radius:0;background:none;padding:0}
.sxs-editorial .sx-checkbox li,.sxs-mix .sx-checkbox li{padding:16px 0;border-bottom:1px solid var(--sx-line)}
.sxs-editorial .sx-checkbox li+li,.sxs-mix .sx-checkbox li+li{border-top:0}
.sxs-editorial .sx-prices,.sxs-mix .sx-prices{gap:0;border-top:2px solid var(--sx-ink)}
.sxs-editorial .sx-prices li,.sxs-mix .sx-prices li{border:0;border-bottom:1px solid var(--sx-line);border-radius:0;background:none;padding:16px 4px}
.sxs-editorial .sx-prices li.is-on,.sxs-mix .sx-prices li.is-on{border:0;border-bottom:1px solid var(--sx-line);background:color-mix(in srgb,var(--sx-ink) 5%,transparent);padding-inline:12px}
.sxs-editorial .sx-guarantee,.sxs-mix .sx-guarantee{border-radius:0}
.sxs-editorial .sx.bg-wash,.sxs-editorial .sx.bg-ink,.sxs-editorial .sx.bg-accent{border-radius:var(--rSm)}
/* stacked tables and full-bleed bands on phones */
@media (max-width:640px){
  .sx-table.is-stack thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  .sx-table.is-stack tr{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;padding:14px 0;border-bottom:1px solid var(--sx-line)}
  .sx-table.is-stack :where(th,td){padding:0;border:0;min-width:0}
  .sx-table.is-stack td:last-child{grid-column:1/-1}
  .sx-table.is-stack td:nth-child(2){text-align:right}
  .sxs .sx.bg-wash,.sxs .sx.bg-ink,.sxs .sx.bg-accent{margin-inline:calc(var(--sx-gutter,16px)*-1);border-radius:0;padding:56px calc(var(--sx-gutter,16px) + 4px)}
  .sxs .sx.bg-wash+.sx.bg-ink,.sxs .sx.bg-ink+.sx.bg-wash,.sxs .sx.bg-accent+.sx.bg-wash,.sxs .sx.bg-wash+.sx.bg-accent,.sxs .sx.bg-ink+.sx.bg-accent,.sxs .sx.bg-accent+.sx.bg-ink{margin-top:0}
  .sxs .sx-stats{grid-template-columns:repeat(2,minmax(0,1fr))}
  .sxs .sx-stats li+li{border-top:0;border-left:1px solid var(--sx-line);padding-left:16px}
  .sxs .sx-stats li:nth-child(odd){border-left:0;padding-left:0}
  .sxs .sx-guarantee{justify-items:start;text-align:left}
  .sxs .sx-guarantee .sx-plain li{justify-content:flex-start}
}
/* ---- generated graphics: drawn from section data, finished state by default; .is-wait is the state before a section scrolls in ---- */
.sx-hl{color:inherit;background:linear-gradient(transparent 54%,color-mix(in srgb,var(--accent) 36%,transparent) 54%,color-mix(in srgb,var(--accent) 36%,transparent) 94%,transparent 94%) no-repeat 0 0/100% 100%;padding:0 .08em;box-decoration-break:clone;-webkit-box-decoration-break:clone;transition:background-size .9s cubic-bezier(.2,.7,.2,1) .25s}
.sx.bg-ink .sx-hl{background-image:linear-gradient(var(--accent),var(--accent));color:var(--onAccent);padding:0 .18em;border-radius:.14em}
.sx.bg-accent .sx-hl{background-image:linear-gradient(var(--page),var(--page));color:var(--accent);padding:0 .18em;border-radius:.14em}
.sx.is-wait .sx-hl{background-size:0% 100%}
.sx [data-count]{font:inherit;color:inherit;letter-spacing:inherit}
.sx-pop{display:inline-flex;align-items:center;padding:4px 11px;border-radius:999px;background:var(--accent);color:var(--onAccent);font:800 .8125rem/1.25 var(--body);font-style:normal;white-space:nowrap}
.sx-callout{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 14px;margin:0 0 18px}
.sx-callout b{font:900 clamp(3.25rem,14vw,5rem)/1 var(--heading);letter-spacing:-.05em;color:var(--accent)}
.sx-callout span{font-weight:700;font-size:1rem}
.sx.bg-ink .sx-callout b,.sx.bg-accent .sx-callout b{color:var(--sx-hi)}
.sx-bar>span{transition:width 1s cubic-bezier(.2,.7,.2,1) .15s}
.sx.is-wait .sx-bar>span{width:0!important}
/* composition bar */
.sx-comp{display:flex;height:clamp(56px,12vw,72px);border-radius:var(--rMd);overflow:hidden;background:var(--sx-line)}
.sx-seg{flex:none;width:var(--w);display:flex;align-items:center;padding-inline:14px;overflow:hidden;white-space:nowrap;font-weight:800;font-size:.9375rem;transition:width 1s cubic-bezier(.2,.7,.2,1) calc(var(--k,0)*.2s),padding .3s}
.sx-seg.c0,.sx-sw.c0{background:var(--sx-ink);color:var(--sx-card)}
.sx-seg.c1,.sx-sw.c1{background:var(--accent);color:var(--onAccent)}
.sx-seg.c2,.sx-sw.c2{background:color-mix(in srgb,var(--sx-ink) 50%,var(--sx-card));color:var(--sx-card)}
.sx-seg.c3,.sx-sw.c3{background:color-mix(in srgb,var(--accent) 45%,var(--sx-card));color:var(--sx-ink)}
.sx-seg.is-rest{background:repeating-linear-gradient(135deg,color-mix(in srgb,var(--sx-ink) 22%,transparent) 0 2px,transparent 2px 8px)}
.sx.is-wait .sx-seg{width:0;padding-inline:0}
.sx-comp-scale{display:flex;justify-content:space-between;gap:12px;margin:8px 0 28px;color:var(--sx-muted);font-size:.8125rem}
.sx-comp-rows{border-top:2px solid var(--sx-ink)}
.sx-comp-rows li{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 12px;align-items:center;padding:18px 0;border-bottom:1px solid var(--sx-line)}
.sx-sw{width:14px;height:14px;border-radius:4px}
.sx-comp-rows strong{font-size:1.0625rem;line-height:1.35}
.sx-comp-rows b{grid-column:3;grid-row:1/span 2;font:900 clamp(1.75rem,7vw,2.25rem)/1 var(--heading);letter-spacing:-.04em;text-align:right;white-space:nowrap}
.sx-comp-rows b small{font-size:.8125rem;font-weight:700;margin-left:3px;letter-spacing:0}
.sx-dv{grid-column:2;justify-self:start;padding:2px 9px;border-radius:999px;background:var(--accent);color:var(--onAccent);font:800 .75rem/1.5 var(--body);font-style:normal}
.sx-comp-rows p{grid-column:2/-1;color:var(--sx-muted);font-size:.875rem;line-height:1.55}
/* daily value rings */
.sx-gauges{display:grid;gap:24px;margin-bottom:24px}
.sx-gauges li{display:grid;grid-template-columns:auto minmax(0,1fr);gap:20px;align-items:center}
.sx-ring{width:clamp(120px,34vw,148px);height:auto;flex:none}
.sx-ring circle{fill:none;stroke-width:13}
.sx-ring .track{stroke:var(--sx-line)}
.sx-ring .bar{stroke:var(--accent);stroke-linecap:round;stroke-dasharray:var(--c);stroke-dashoffset:var(--off);transform:rotate(-90deg);transform-origin:64px 64px;transition:stroke-dashoffset 1.2s cubic-bezier(.2,.7,.2,1) .15s}
.sx.is-wait .sx-ring .bar{stroke-dashoffset:var(--c)}
.sx-ring text{fill:currentColor;font:900 30px/1 var(--heading);text-anchor:middle;letter-spacing:-1px}
.sx-ring .u{font-size:14px;font-weight:700;letter-spacing:0}
.sx-gauges strong{display:block;font-size:1.0625rem}
.sx-gauges b{display:block;font:900 clamp(1.75rem,7vw,2.25rem)/1.15 var(--heading);letter-spacing:-.03em}
.sx-times{display:grid;gap:10px;justify-items:start;margin-top:10px}
.sx-coins{display:flex;flex-wrap:wrap;gap:6px}
.sx-coins i{width:20px;height:20px;border-radius:50%;background:var(--accent);transition:transform .35s cubic-bezier(.3,1.5,.5,1) calc(1.1s + var(--k)*.1s),opacity .2s calc(1.1s + var(--k)*.1s)}
.sx-coins i.is-half{background:linear-gradient(90deg,var(--accent) 50%,var(--sx-line) 50%)}
.sx.is-wait .sx-coins i{transform:scale(0);opacity:0}
/* pictograms and calendar */
.sx-picto{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:10px}
.sx-picto li{display:grid;justify-items:center;align-content:start;gap:8px;padding:22px 8px 18px;border-radius:var(--rMd);background:var(--sx-card);text-align:center;transition:opacity .5s calc(var(--k)*.12s),transform .5s cubic-bezier(.2,.7,.2,1) calc(var(--k)*.12s)}
.sx-picto-i{display:grid;place-items:center;width:68px;height:68px;border-radius:50%;background:color-mix(in srgb,var(--accent) 14%,transparent);color:var(--accent);overflow:hidden}
.sx-picto-i .sx-i{width:36px;height:36px;stroke-width:1.9}
.sx-picto strong{font:800 1.125rem/1.3 var(--heading);letter-spacing:-.02em}
.sx-picto span:not(.sx-picto-i){color:var(--sx-muted);font-size:.8125rem;line-height:1.4}
.sx.is-wait .sx-picto li{opacity:0;transform:translateY(14px)}
.sx-cal{margin-top:32px}
.sx-cal-head{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:4px 12px;margin-bottom:12px}
.sx-cal-head strong{font:900 clamp(1.375rem,6vw,1.75rem)/1.25 var(--heading);letter-spacing:-.03em}
.sx-cal-head span{color:var(--sx-muted);font-size:.875rem}
.sx-cal-grid{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:6px}
.sx-cal-grid span{aspect-ratio:1;display:flex;align-items:center;justify-content:center;gap:3px;padding:4px;border-radius:6px;background:var(--sx-card);transition:opacity .25s calc(var(--k)*28ms),transform .25s calc(var(--k)*28ms)}
.sx-cal-grid i{flex:1;max-width:9px;height:64%;border-radius:999px;background:var(--sx-ink)}
.sx-cal-grid i:nth-child(even){background:var(--accent)}
.sx.is-wait .sx-cal-grid span{opacity:.12;transform:scale(.7)}
/* savings ladder */
.sx-axis{color:var(--sx-muted);font-size:.8125rem;margin-bottom:12px}
.sx-ladder,.sx-ladder-x{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:10px}
.sx-ladder{height:clamp(230px,56vw,320px);align-items:end}
.sx-ladder li{height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:6px;min-width:0}
.sx-amt{font:800 .9375rem/1.2 var(--heading);letter-spacing:-.03em;white-space:nowrap}
.sx-col{width:100%;height:var(--h);display:flex;justify-content:center;padding-top:10px;border-radius:var(--rSm) var(--rSm) 0 0;background:var(--sx-ink);color:var(--sx-card);font-size:.875rem;transition:height 1s cubic-bezier(.2,.7,.2,1) calc(var(--k)*.12s)}
.sx-ladder li.is-on .sx-col{background:var(--accent);color:var(--onAccent)}
.sx-ladder li.is-on .sx-amt{font-size:1.0625rem}
.sx.is-wait .sx-col{height:0;padding:0}
.sx-ladder-x{padding-top:12px;border-top:2px solid var(--sx-ink);text-align:center}
.sx-ladder-x li{display:grid;justify-items:center;align-content:start;gap:2px;min-width:0}
.sx-qty-i{display:flex;justify-content:center;min-height:24px;margin-bottom:2px}
.sx-qty-i i{display:block;width:14px;height:24px;color:var(--sx-ink)}
.sx-qty-i .sx-i{width:24px;height:24px;margin-left:-5px;stroke-width:1.7;background:transparent}
.sx-ladder-x strong{font-size:.9375rem;line-height:1.3}
.sx-ladder-x span:not(.sx-qty-i){font-size:.8125rem;color:var(--sx-muted)}
.sx-ladder-x small{font-size:.75rem;line-height:1.35;color:var(--sx-muted)}
.is-many .sx-ladder,.is-many .sx-ladder-x{gap:6px}
.is-many .sx-amt{font-size:.6875rem}.is-many .sx-ladder li.is-on .sx-amt{font-size:.8125rem}
.is-many .sx-col{font-size:.75rem}.is-many .sx-ladder-x strong{font-size:.8125rem}.is-many .sx-ladder-x small{display:none}
/* worry -> answer */
.sx-match{display:grid;gap:12px}
.sx-match li{display:grid;grid-template-columns:minmax(0,1fr) 34px minmax(0,1.25fr);align-items:stretch}
.sx-ask,.sx-ans{display:grid;align-content:center;gap:3px;padding:16px 14px;border-radius:var(--rMd)}
.sx-ask{border:1.5px dashed color-mix(in srgb,var(--sx-muted) 55%,transparent);background:var(--sx-card);color:var(--sx-muted)}
.sx-ask strong{color:var(--sx-ink);font-size:.9375rem}
.sx-ans{background:var(--sx-ink);color:var(--sx-card)}
.sx-ans strong{font:800 1.0625rem/1.3 var(--heading);letter-spacing:-.02em}
.sx-ask span,.sx-ans span{font-size:.8125rem;line-height:1.45}
.sx-ans span{opacity:.82}
.sx-go{align-self:center;justify-self:center;width:26px;height:26px;color:var(--accent);stroke-width:2.6;transition:opacity .45s calc(.25s + var(--k)*.18s),transform .45s cubic-bezier(.2,.7,.2,1) calc(.25s + var(--k)*.18s)}
.sx.is-wait .sx-go{opacity:0;transform:translateX(-10px)}
/* process flow */
.sx-proc li{display:grid;grid-template-columns:52px minmax(0,1fr);gap:0 16px;position:relative;padding-bottom:30px}
.sx-proc li:last-child{padding-bottom:0}
.sx-proc li:not(:last-child)::before,.sx-proc li:not(:last-child)::after{content:"";position:absolute;left:25px;top:52px;bottom:0;width:2px;background:var(--sx-line)}
.sx-proc li:not(:last-child)::after{background:var(--sx-ink);transform-origin:top;transition:transform .5s linear calc(.2s + var(--k)*.5s)}
.sx.is-wait .sx-proc li::after{transform:scaleY(0)}
.sx-proc-dot{position:relative;z-index:1;display:grid;place-items:center;width:52px;height:52px;border-radius:50%;border:2px solid var(--sx-ink);background:var(--sx-card);font:800 1.0625rem/1 var(--heading)}
.sx-proc li.is-end .sx-proc-dot{background:var(--accent);border-color:var(--accent);color:var(--onAccent)}
.sx-proc-dot .sx-i{width:26px;height:26px;stroke-width:2.8}
.sx-proc strong{display:block;padding-top:13px;font:800 1.125rem/1.3 var(--heading)}
.sx-proc p{margin-top:2px;color:var(--sx-muted);font-size:.9375rem}
.sx-proc .sx-proc-big{margin-top:4px;color:var(--accent);font:900 clamp(2.75rem,12vw,3.75rem)/1 var(--heading);letter-spacing:-.05em}
.sx.bg-ink .sx-proc .sx-proc-big{color:var(--sx-hi)}
.sx-proc figure{margin-top:12px;aspect-ratio:16/9;border-radius:var(--rMd);overflow:hidden}
/* free-from marks */
.sx-nos{display:grid;grid-template-columns:repeat(auto-fit,minmax(92px,1fr));gap:20px 12px;text-align:center}
.sx-no{display:block;width:clamp(76px,22vw,92px);height:auto;margin:0 auto 10px;color:var(--sx-ink)}
.sx-no circle{fill:var(--sx-card);stroke:currentColor;stroke-width:3}
.sx-no .sx-slash{fill:none;stroke:var(--accent);stroke-width:5;stroke-linecap:round;stroke-dasharray:60;stroke-dashoffset:0;transition:stroke-dashoffset .45s ease-out calc(.25s + var(--k)*.12s)}
.sx.is-wait .sx-no .sx-slash{stroke-dashoffset:60}
.sx-nos strong{font-size:1rem}
/* feature icons */
.sx-feat-i{display:grid;place-items:center;width:56px;height:56px;margin-bottom:12px;border-radius:var(--rMd);background:color-mix(in srgb,var(--accent) 13%,transparent);color:var(--accent)}
.sx-feat-i .sx-i{width:30px;height:30px}
/* year badges */
.sx-hero-num{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 10px}
.sx-hero-num b{font:900 clamp(5.5rem,26vw,8rem)/.9 var(--heading);letter-spacing:-.06em}
.sx-hero-num span{font:800 clamp(1.5rem,6.4vw,2.125rem)/1.2 var(--heading);letter-spacing:-.03em}
.sx-badges{position:relative;display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));margin-top:32px}
.sx-badges::before,.sx-badges::after{content:"";position:absolute;left:calc(50% / var(--n));right:calc(50% / var(--n));top:26px;height:3px;background:var(--sx-line)}
.sx-badges::after{background:var(--sx-hi);transform-origin:left;transition:transform 1s ease-out .2s}
.sx.is-wait .sx-badges::after{transform:scaleX(0)}
.sx-badges li{position:relative;z-index:1;display:grid;justify-items:center;gap:6px;text-align:center}
.sx-badge{display:grid;place-items:center;width:56px;height:56px;border-radius:50%;background:var(--sx-hi);color:var(--sx-on);transition:transform .4s cubic-bezier(.3,1.5,.5,1) calc(.2s + var(--k)*.25s)}
.sx-badges li.is-last .sx-badge{background:var(--accent);color:var(--onAccent)}
.sx-badge .sx-i{width:28px;height:28px;stroke-width:3}
.sx.is-wait .sx-badge{transform:scale(0)}
.sx-badges b{font-size:1rem}
.sx-badges span:not(.sx-badge){color:var(--sx-muted);font-size:.8125rem}
/* drawn seal */
.sx-sealg{flex:none;width:clamp(140px,40vw,180px);height:auto;transform:rotate(-8deg);transition:transform .5s cubic-bezier(.3,1.5,.5,1) .15s,opacity .25s .15s}
.sx.is-wait .sx-sealg{transform:rotate(-8deg) scale(1.35);opacity:0}
.sx-sealg .bg{fill:var(--accent)}
.sx-sealg .in{fill:none;stroke:var(--onAccent);stroke-width:1.5;stroke-dasharray:3 4}
.sx-sealg text{fill:var(--onAccent);font-family:var(--heading)}
.sx-sealg .ring{font-weight:700}
.sx-sealg .big{font-weight:900;text-anchor:middle;letter-spacing:-1px}
.sx-guarantee.is-a{display:grid;grid-template-columns:auto minmax(0,1fr);gap:20px 28px;align-items:center}
/* dimension box and garment */
.sx-dim{max-width:440px;margin:0 auto 24px}
.sx-dim svg{display:block;width:100%;height:auto;overflow:visible}
.sx-dim .face{stroke:var(--sx-ink);stroke-width:2;stroke-linejoin:round}
.sx-dim .front{fill:var(--sx-card)}.sx-dim .top{fill:color-mix(in srgb,var(--sx-ink) 8%,var(--sx-card))}.sx-dim .side{fill:color-mix(in srgb,var(--sx-ink) 18%,var(--sx-card))}
.sx-dim .dl{fill:none;stroke:var(--accent);stroke-width:2.2}
.sx-dim text{fill:var(--sx-ink);font:800 15px var(--body);text-anchor:middle}
.sx-garment{max-width:300px;margin:0 auto 24px}
.sx-garment svg{display:block;width:100%;height:auto}
.sx-garment .cloth{fill:var(--sx-soft);stroke:var(--sx-ink);stroke-width:2;stroke-linejoin:round}
.sx-garment .ml{fill:none;stroke:var(--accent);stroke-width:2.5;stroke-dasharray:5 4}
.sx-garment .mk{fill:var(--accent)}
.sx-garment text{fill:var(--onAccent);font:800 11px var(--body);text-anchor:middle}
.sx-mk{display:inline-grid;place-items:center;width:18px;height:18px;margin-right:4px;border-radius:50%;background:var(--accent);color:var(--onAccent);font-size:.6875rem;font-weight:800;vertical-align:1px}
/* page-wide numbered kickers and bigger trust numbers in styled pages */
.sxs{counter-reset:sxk}
.sxs .sx-head .sx-kicker{display:flex;align-items:center;gap:8px;color:var(--sx-ink);font-weight:700}
.sxs .sx-head .sx-kicker::before{counter-increment:sxk;content:counter(sxk,decimal-leading-zero);display:inline-grid;place-items:center;min-width:30px;height:28px;padding:0 6px;border-radius:6px;background:var(--sx-hi);color:var(--sx-on);font:800 .8125rem/1 var(--body)}
.sxs .sx--stats .sx-big{font-size:clamp(2.25rem,9.6vw,4rem);line-height:1;white-space:nowrap}
@media (min-width:700px){
  .sx-gauges li{gap:32px}
  .sx-guarantee.is-a{gap:24px 48px}
}
@media (max-width:640px){
  .sx-guarantee.is-a{grid-template-columns:1fr;justify-items:start}
}
@media (max-width:420px){
  .sx-match li{grid-template-columns:minmax(0,1fr) 28px minmax(0,1.2fr)}
  .sx-ask,.sx-ans{padding:14px 12px}
}
@media (prefers-reduced-motion:reduce){.sx *{transition:none!important}}
`;
  // Plays each section's graphics once when it scrolls into view. Without this script (Cafe24, long image,
  // reduced motion) every graphic simply shows its finished state. Self-contained so it can ship as a file.
  function motion(root){
    if(!root||typeof IntersectionObserver!=='function')return;
    if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const count=el=>{
      const raw=el.textContent,m=/^(\d[\d,]*)(\.\d+)?$/.exec(raw.trim());
      if(!m)return;
      const end=parseFloat(m[1].replace(/,/g,'')+(m[2]||'')),dec=m[2]?m[2].length-1:0,comma=m[1].includes(','),t0=performance.now();
      const show=v=>dec?v.toFixed(dec):comma?Math.round(v).toLocaleString('ko-KR'):String(Math.round(v));
      const step=t=>{const k=Math.min(1,(t-t0)/1200);el.textContent=k<1?show(end*(1-Math.pow(1-k,3))):raw;if(k<1)requestAnimationFrame(step);};
      requestAnimationFrame(step);
    };
    const reveal=sec=>{
      if(!sec.classList.contains('is-wait'))return;
      io.unobserve(sec);sec.classList.remove('is-wait');
      sec.querySelectorAll('[data-count]').forEach(count);
    };
    const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)reveal(e.target);}),{threshold:0,rootMargin:'0px 0px -12% 0px'});
    // A jump (anchor link, fast flick, end key) can pass sections without any of them crossing the viewport,
    // so a scroll check shows every waiting section whose top is already above the fold line.
    let queued=false;
    const sweep=()=>{
      queued=false;
      const left=[...root.querySelectorAll('.sx.is-wait')];
      left.forEach(sec=>{if(sec.getBoundingClientRect().top<innerHeight*.88)reveal(sec);});
      if(!root.isConnected||!root.querySelector('.sx.is-wait'))removeEventListener('scroll',onScroll);
    };
    const onScroll=()=>{if(!queued){queued=true;requestAnimationFrame(sweep);}};
    root.querySelectorAll('.sx').forEach(sec=>{
      if(sec.dataset.sxSeen)return;
      sec.dataset.sxSeen='1';
      if(sec.getBoundingClientRect().bottom<0)return;
      sec.classList.add('is-wait');io.observe(sec);
    });
    addEventListener('scroll',onScroll,{passive:true});
  }
  return {groups,types,byId,backgrounds,styles,arrange,recipes,LIMIT,blank,normalize,normalizeList,missing,texts,hasContent,filled,render,css,youtube,motion,pickIcon};
}
if(typeof module==='object'&&module.exports)module.exports=StudioSectionKit;
else{globalThis.StudioSectionKit=StudioSectionKit;globalThis.StudioSections=StudioSectionKit();}
