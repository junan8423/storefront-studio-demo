'use strict';
// Advertising wording check for product pages. It flags words that often lead to violations so a
// person can review them; it is not a legal judgement. Rule groups follow the statutes below, read
// on 2026-12-14 (kcia.or.kr summary of 화장품법·시행규칙 별표5; easylaw.go.kr summary of
// 식품 등의 표시·광고에 관한 법률 제8조; 2026-12-15 easylaw.go.kr 건강기능식품 편 for health functional
// food). The trigger words are our own examples, not statute text.
(function(root){
  const rules=[
    // Cosmetics
    {id:'cos-drug',industries:['beauty'],level:'high',label:'의약품 오인 표현',basis:'화장품법 제13조①1, 시행규칙 별표5 2.가',
      advice:'질병·상처의 치료나 회복을 말하는 표현은 화장품에 쓸 수 없습니다. 사용감이나 피부 상태 표현(예: 촉촉하게, 매끈하게)으로 바꾸세요.',
      words:['치료','치유','완치','처방','소염','항염','염증','아토피','습진','피부염','무좀','발모','탈모 치료','흉터 제거','흉터 치료','상처 회복','세포 재생','피부 재생','재생 효과','혈액순환','지방 분해','셀룰라이트 제거','여드름 치료']},
    {id:'cos-functional',industries:['beauty'],level:'check',label:'기능성화장품 효능 표현',basis:'화장품법 제13조①2, 시행규칙 별표5 2.나',
      advice:'기능성화장품으로 심사받거나 보고한 제품만, 그 결과 범위 안에서 쓸 수 있습니다. 심사·보고 번호와 효능 문구를 대조하세요.',
      words:['미백','화이트닝','주름 개선','주름 완화','주름 제거','자외선 차단','SPF','PA\\+','탈모 완화','탈모 증상','여드름 완화','여드름성 피부','튼살 완화','아토피성 피부']},
    {id:'cos-organic',industries:['beauty'],level:'check',label:'유기농 표시',basis:'시행규칙 별표5 2.나',
      advice:'유기농화장품 기준에 맞는 제품만 유기농으로 표시할 수 있습니다. 인증·기준 충족 근거를 확인하세요.',
      words:['유기농','오가닉','organic']},
    {id:'cos-expert',industries:['beauty'],level:'high',label:'전문가 추천·공인 표현',basis:'시행규칙 별표5 2.다',
      advice:'의사·약사·의료기관 등이 추천·공인·개발했다는 표현은 금지입니다. 학회에 발표된 인체 적용시험 결과를 출처와 함께 인용하는 경우만 예외입니다.',
      words:['의사 추천','약사 추천','한의사 추천','전문의 추천','피부과 추천','피부과 전문의','의사가 만든','약사가 만든','병원 추천','의료진 추천','의사 개발','약사 개발']},
    {id:'cos-superlative',industries:['beauty'],level:'high',label:'최고·최상 등 배타적 표현',basis:'시행규칙 별표5 2.바',
      advice:'"최고", "최상"처럼 배타성을 띤 절대적 표현은 쓸 수 없습니다. 비교하려면 대상과 기준을 밝히고 객관적으로 확인된 사실만 쓰세요.',
      words:['최고','최상','최강','넘버원','No\\.?\\s?1','넘버 원']},
    {id:'cos-proof',industries:['beauty'],level:'check',label:'실증이 필요한 표현',basis:'화장품법 제14조, 시행규칙 제23조',
      advice:'사실처럼 말하는 효과·수치는 시험이나 조사 자료로 입증할 수 있어야 합니다. 자료가 없으면 빼거나 고치세요. "무(無)○○" 표현은 해당 성분이 없다는 시험 결과가 필요합니다.',
      words:['100%','완벽','즉각','즉시 효과','부작용 없','부작용이 없','무자극','저자극','자극 없','임상','인체 적용','인체적용','피부과 테스트','더마 테스트','무첨가','무방부제','무파라벤','\\d+\\s?배 효과','\\d+\\s?%\\s?(?:개선|증가|감소|흡수)']},
    // Food
    {id:'food-disease',industries:['food'],level:'high',label:'질병 예방·치료 효능 표현',basis:'식품표시광고법 제8조①1',
      advice:'식품에 질병을 예방하거나 치료한다는 인상을 주는 표현은 쓸 수 없습니다. 맛, 원재료, 먹는 방법을 중심으로 쓰세요.',
      words:['예방','치료','완치','항암','암 예방','당뇨','고혈압','혈압을 낮','혈당','콜레스테롤','변비','염증','관절염','골다공증','치매','통증']},
    {id:'food-drug',industries:['food'],level:'high',label:'의약품 오인 표현',basis:'식품표시광고법 제8조①2',
      advice:'약처럼 보이는 표현(처방, 복용, 약효 등)은 식품에 쓸 수 없습니다. "드세요", "곁들이세요"처럼 식품다운 표현으로 바꾸세요.',
      words:['처방','복용','약효','약리','특효','명약','보약','치료제']},
    {id:'food-functional',industries:['food'],level:'high',label:'건강기능식품 오인 표현',basis:'식품표시광고법 제8조①3',
      advice:'건강기능식품이 아닌 식품에 기능성(면역, 체지방 등)을 말하면 안 됩니다. 건강기능식품이라면 인정받은 기능성 문구 그대로만 쓰세요.',
      words:['면역력','면역 강화','다이어트','체지방','체중 감량','살 빠','지방 연소','디톡스','해독','피로 회복','간 건강','장 건강','뼈 건강','혈행','기억력','숙면','갱년기','항산화']},
    {id:'food-exaggerate',industries:['food'],level:'check',label:'거짓·과장 우려 표현',basis:'식품표시광고법 제8조①4·5',
      advice:'사실로 확인되지 않은 최상급·절대 표현은 과장 광고가 될 수 있습니다. "원재료 100%"처럼 사실이면 쓸 수 있으니 원재료 표시와 일치하는지 확인하고, 근거가 없으면 빼거나 구체적인 사실로 바꾸세요.',
      words:['최고','최상','100%','완벽','기적','만병','특효','무첨가','무방부제','천연','넘버원','No\\.?\\s?1']},
    {id:'food-expert',industries:['food'],level:'high',label:'전문가 추천 표현',basis:'식품표시광고법 제8조①5·10',
      advice:'의사·약사 등 전문가가 추천한다는 인상을 주는 표현은 소비자를 오인시킬 수 있고, AI로 만든 전문가 추천 영상·이미지는 명시적으로 금지입니다.',
      words:['의사 추천','약사 추천','한의사 추천','전문의 추천','영양사 추천','교수 추천','의료진 추천']},
    // Health functional food (건강기능식품). Words that also appear in the product's own recognised
    // function text are not flagged for that product (e.g. 골다공증 in "골다공증 발생 위험 감소에 도움").
    {id:'hf-disease',industries:['health'],level:'high',label:'질병 예방·치료 효능 표현',basis:'식품표시광고법 제8조①1',
      advice:'건강기능식품도 질병을 예방하거나 치료한다고 말할 수 없습니다. 식약처가 인정한 기능성 문구("~에 도움을 줄 수 있음") 그대로만 쓰세요.',
      words:['예방','치료','완치','항암','암 예방','당뇨','고혈압','고지혈증','치매','관절염','골다공증','변비','아토피','비염','염증','통풍','질병','낫는','낫게','통증','쑤심','저림','증상 완화','증상 개선']},
    {id:'hf-drug',industries:['health'],level:'high',label:'의약품 오인 표현',basis:'식품표시광고법 제8조①2',
      advice:'약처럼 보이는 표현은 쓸 수 없습니다. "복용" 대신 "섭취", "처방" 대신 제품 정보를 쓰세요.',
      words:['처방','복용','약효','약리','특효','명약','보약','치료제','약처럼','투약']},
    {id:'hf-exaggerate',industries:['health'],level:'check',label:'거짓·과장 우려 표현',basis:'식품표시광고법 제8조①4·5',
      advice:'효과를 장담하거나 절대적인 표현은 과장 광고가 될 수 있습니다. 인체적용시험 결과라면 기관·대상·기간과 "모든 사람에게 같은 결과가 나오지 않을 수 있음"을 함께 적으세요.',
      words:['최고','최상','100%','완벽','기적','만병','즉각','즉시 효과','부작용 없','부작용이 없','무조건','확실한 효과','누구나','넘버원','No\\.?\\s?1']},
    {id:'hf-expert',industries:['health'],level:'high',label:'전문가 추천 표현',basis:'식품표시광고법 제8조①5·10',
      advice:'의사·약사 등 전문가가 보증·추천한다는 인상을 주는 표현은 쓸 수 없고, AI로 만든 전문가 추천 영상·이미지는 명시적으로 금지입니다.',
      words:['의사 추천','약사 추천','한의사 추천','전문의 추천','영양사 추천','교수 추천','의료진 추천','의사가 만든','약사가 만든','전문의가 함께','전문의와 함께','의사가 함께','약사가 함께']},
    {id:'hf-function',industries:['health'],level:'check',label:'인정받지 않은 기능 표현',basis:'건강기능식품에 관한 법률 제3조, 식품표시광고법 제8조①4',
      advice:'기능성은 식약처가 그 원료에 인정한 문구 범위 안에서만 말할 수 있습니다. 이 단어가 상품의 "기능정보" 칸에 있는 인정 문구와 맞는지 대조하세요.',
      words:['면역력','면역 강화','다이어트','체중 감량','살 빠','지방 연소','디톡스','해독','피로 회복','숙면','노화 방지','안티에이징','회춘','키 성장','정력','혈관 청소','장 청소','독소','연골 보호','연골 재생','연골 강화','관절 강화','뼈 강화','뼈 튼튼','관절 재생','뼈 재생','재생 효과']},
    // Every industry
    {id:'any-compare',industries:['all'],level:'check',label:'객관적 근거가 필요한 비교·순위 표현',basis:'표시·광고의 공정화에 관한 법률 제3조',
      advice:'순위·최초·최저가 같은 표현은 조사 기관, 기간, 기준을 밝힐 수 있어야 합니다. 근거를 표기하거나 빼세요.',
      words:['1위','판매 1위','업계 최초','국내 최초','세계 최초','최초','유일','최저가','최다 판매','만족도\\s?\\d+\\s?%','재구매율\\s?\\d+\\s?%','완판']},
    {id:'any-disparage',industries:['all'],level:'check',label:'다른 제품 비방 우려',basis:'표시·광고의 공정화에 관한 법률 제3조',
      advice:'다른 회사나 제품을 깎아내리는 표현은 사실이어도 문제가 될 수 있습니다. 우리 제품의 사실만 쓰세요.',
      words:['타사','경쟁사','다른 브랜드와 달리','시중 제품과 달리','싸구려']}
  ];
  const compiled=rules.map(rule=>({...rule,pattern:new RegExp(rule.words.join('|'),'gi')}));
  const levels={high:'금지 가능성 높음',check:'근거 확인 필요'};

  // Text the shopper reads, with a label that tells the person where to fix it.
  function places(project,industries){
    const kind=industries[project.industry]||industries.other;
    const list=[['브랜드','헤드라인',project.headline,{tab:'brand',field:'headline'}],['브랜드','브랜드 소개',project.introduction,{tab:'brand',field:'introduction'}],
      ['브랜드','브랜드 이야기',project.story,{tab:'brand',field:'story'}],['브랜드','프로모션 문구',project.promotion,{tab:'brand',field:'promotion'}],
      ['브랜드','쿠폰 문구',project.coupon,{tab:'brand',field:'coupon'}]];
    for(const product of project.products||[]){
      if(!product.name||!String(product.name).trim())continue;
      const own=project.industry==='health'?(product.foodType==='food'?{industry:'food'}:{industry:'health',allow:String(product.function||'')}):{};
      const at=(field,label,value,extra={})=>list.push([product.name,label,value,{tab:'catalog',product:product.id,field,...own,...extra}]);
      at('name','상품명',product.name);
      at('benefit','구매 혜택',product.benefit);
      for(const [key,label] of Object.entries(kind.sections))at(key,label,product[key]);
      const kit=root.StudioSections;
      if(kit)(product.sections||[]).forEach((section,i)=>kit.texts(kit.normalize(section),i).forEach(([label,text,field])=>at(field,'상세 '+label,text)));
    }
    // Shared store pages: events (with their sections), benefits, notices and FAQ.
    const pages=project.pages||{},kit=root.StudioSections;
    const pg=(owner,label,value,path,extra={})=>list.push([owner,label,value,{tab:'pages',field:path,input:'pgf-'+path.replace(/\./g,'-'),...extra}]);
    (pages.events||[]).forEach((e,i)=>{
      const owner='이벤트 "'+(e.title||(i+1)+'번')+'"',at=(k,label)=>pg(owner,label,e[k],'events.'+i+'.'+k,{event:e.id});
      at('title','제목');at('summary','한 줄 소개');at('target','대상');at('benefit','혜택');at('coupon','쿠폰 버튼');at('howto','참여 방법');at('caution','유의사항');
      const pr=e.promo||{},pa=(k,label)=>pg(owner,label,pr[k],'events.'+i+'.promo.'+k,{event:e.id});
      pa('kicker','키비주얼 행사명');pa('headline','키비주얼 헤드라인');pa('final','최종 혜택 문구');
      (pr.days||[]).forEach((d,n)=>pg(owner,'날짜별 혜택',d.t,'events.'+i+'.promo.days.'+n+'.t',{event:e.id}));
      if(kit)(e.sections||[]).forEach((section,n)=>kit.texts(kit.normalize(section),n).forEach(([label,text,field])=>
        list.push([owner,'본문 '+label,text,{tab:'pages',field,event:e.id}])));
    });
    const b=pages.benefits||{};
    (b.tiers||[]).forEach((t,i)=>{pg('혜택 모음','등급 혜택',t.perks,'benefits.tiers.'+i+'.perks');pg('혜택 모음','등급 조건',t.cond,'benefits.tiers.'+i+'.cond');});
    (b.coupons||[]).forEach((c,i)=>{pg('혜택 모음','쿠폰 이름',c.name,'benefits.coupons.'+i+'.name');pg('혜택 모음','쿠폰 조건',c.cond,'benefits.coupons.'+i+'.cond');});
    pg('혜택 모음','적립금 안내',b.points,'benefits.points');
    if(pages.shop){pg('베스트','순위 기준',pages.shop.bestNote,'shop.bestNote');pg('검색','추천 검색어',pages.shop.keywords,'shop.keywords');}
    (pages.notices||[]).forEach((x,i)=>{pg('공지 "'+(x.title||i+1)+'"','제목',x.title,'notices.'+i+'.title');pg('공지 "'+(x.title||i+1)+'"','본문',x.body,'notices.'+i+'.body');});
    (pages.faqs||[]).forEach((x,i)=>{pg('자주 묻는 질문','질문',x.q,'faqs.'+i+'.q');pg('자주 묻는 질문','답변',x.a,'faqs.'+i+'.a');});
    return list.filter(([,,text])=>typeof text==='string'&&text.trim());
  }
  // Returns one finding per rule per place, with the matched words and a short excerpt around the first.
  function check(project,industries){
    return scan(places(project,industries),project.industry||'other');
  }
  // Same check for loose text such as ad copy: items are [owner,label,text,target].
  function checkText(items,industry){
    return scan(items.filter(([,,text])=>typeof text==='string'&&text.trim()),industry||'other');
  }
  function scan(list,industry){
    const pick=key=>compiled.filter(rule=>rule.industries.includes('all')||rule.industries.includes(key));
    const sets={};
    const out=[];
    for(const [owner,label,text,target] of list){
      const key=(target&&target.industry)||industry,allow=target&&target.allow||'';
      for(const rule of sets[key]||(sets[key]=pick(key))){
        rule.pattern.lastIndex=0;
        const hits=[...text.matchAll(rule.pattern)].filter(m=>!(allow&&allow.includes(m[0])));
        if(!hits.length)continue;
        const first=hits[0].index,words=[...new Set(hits.map(m=>m[0]))];
        const excerpt=(first>18?'…':'')+text.slice(Math.max(0,first-18),first+words[0].length+18).replace(/\s+/g,' ')+(first+words[0].length+18<text.length?'…':'');
        out.push({owner,label,words,excerpt,target,rule:rule.id,level:rule.level,levelLabel:levels[rule.level],category:rule.label,basis:rule.basis,advice:rule.advice});
      }
    }
    return out.sort((a,b)=>(a.level==='high'?0:1)-(b.level==='high'?0:1));
  }
  const api={rules,check,checkText,levels,checkedOn:'2026-12-15',
    note:'자동 표현 검사는 위반 가능성이 큰 단어를 찾아 사람이 검토하게 돕는 도구이며 법률 자문이 아닙니다. 최종 판단은 법령 원문과 식품의약품안전처·공정거래위원회 기준, 필요하면 전문가 검토로 확인하세요.'};
  if(typeof module==='object'&&module.exports)module.exports=api;
  root.StudioRules=api;
})(typeof window!=='undefined'?window:globalThis);
