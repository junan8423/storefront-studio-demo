'use strict';
// Delivery quality report: one printable page set the person saves as PDF from the print dialog.
// It gathers what the dashboard already checks (four-width audit, wording, required business
// notices, product information, content still missing) so the client can see what was reviewed.
const reportText={
  note:'이 리포트는 제작 도구의 자동 검사 결과와 작업자 확인 항목을 정리한 것이며 법률 자문이 아닙니다. 법령 판단은 원문과 관계 기관 기준, 필요하면 전문가 검토로 확인하세요.',
  fonts:'SIL Open Font License 1.1 (상업적 사용과 웹 배포 허용)'
};
// 전자상거래법 제10조①: what an online store operator must show. Matched loosely; a person confirms.
const businessChecks=[
  ['상호','상호|회사명|법인명|브랜드명',/상호|회사명|법인명/],
  ['대표자 성명','대표',/대표/],
  ['영업소 주소','주소',/주소|소재지|(?:시|도)\s+\S+(?:구|군|시)\s/],
  ['전화번호 또는 전자우편','연락처',/\d{2,4}-\d{3,4}-\d{4}|[\w.+-]+@[\w-]+\.[\w.]+/],
  ['사업자등록번호','000-00-00000',/\d{3}-\d{2}-\d{5}/],
  ['통신판매업 신고번호','통신판매업',/통신판매/]
];
// 전자상거래법 제13조②: terms shown before purchase.
const shippingChecks=[
  ['배송비','배송비',/배송비|무료\s?배송|택배비/],
  ['공급 시기 (출고·배송 기간)','출고, 영업일',/출고|배송\s?기간|영업일|도착/],
  ['교환·반품(청약철회) 기한과 방법','교환, 반품',/교환|반품|청약\s?철회|환불/]
];
function reportData(input){
  const p=api.normalize(input),kind=api.industries[p.industry]||api.industries.other;
  const named=p.products.filter(x=>x.name.trim());
  const words=window.StudioRules?StudioRules.check(p,api.industries):[];
  const info=named.map(x=>{const keys=api.infoFor(p.industry,x);return {name:x.name+(p.industry==='health'?(x.foodType==='food'?' (일반식품)':' (건강기능식품)'):''),filled:keys.filter(key=>x[key]).length,total:keys.length,missing:keys.filter(key=>!x[key]).map(key=>api.infoLabels[key])};});
  const health=api.healthCheck(p);
  const business=businessChecks.map(([label,,re])=>[label,re.test(p.business||'')]);
  const shipping=shippingChecks.map(([label,,re])=>[label,re.test(p.shipping||'')]);
  const images=[p.hero,p.storyImage,...named.map(x=>x.image),...named.flatMap(x=>(x.sections||[]).flatMap(s=>[s.image,s.image2,...(s.items||[]).map(i=>i.image)]))].filter(Boolean).length;
  const fonts=[...new Set([p.typeface,p.bodyFont])].map(key=>key==='custom'?'브랜드 웹폰트 (업로드)':key==='serif'?'기기 기본 명조':key==='sans'?'':api.fonts[key]?.label).filter(Boolean);
  return {p,kind,named,words,info,health,business,shipping,images,fonts,needs:contentNeeds(p),
    template:api.templates.find(t=>t.id===p.template),detail:api.detailTemplates.find(t=>t.id===p.detailTemplate)};
}
function reportHtml(input,audit){
  const d=reportData(input),p=d.p,b=p.brief;
  const mark=ok=>'<span class="'+(ok?'ok':'no')+'">'+(ok?'확인됨':'없음')+'</span>';
  const audited=Array.isArray(audit)&&audit.length;
  const auditPass=audited?audit.filter(row=>row.width&&!row.issues.length).length:0;
  const high=d.words.filter(x=>x.level==='high').length;
  const infoDone=d.info.filter(x=>x.filled===x.total).length;
  const html=api.build(p);
  const story=p.products.find(x=>x.name.trim()&&(x.sections||[]).some(s=>window.StudioSections?.hasContent(StudioSections.normalize(s))))||d.named[0];
  const detailHtml=story?api.build(p,{route:'#p/'+story.id}):'';
  const frame=(doc,w,h,scale,label)=>'<figure><div class="shot" style="width:'+Math.round(w*scale)+'px;height:'+Math.round(h*scale)+'px"><iframe sandbox="allow-scripts" tabindex="-1" aria-hidden="true" title="'+esc(label)+'" style="width:'+w+'px;height:'+h+'px;transform:scale('+scale+')" srcdoc="'+esc(doc)+'"></iframe></div><figcaption>'+esc(label)+'</figcaption></figure>';
  const rows=(list,cols)=>'<table><thead><tr>'+cols.map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody>'+list.join('')+'</tbody></table>';
  const summary=[
    ['화면 검사 (360·390·768·1440px)',audited?auditPass+' / '+audit.length+' 폭 통과':'검사하지 않음',audited&&auditPass===audit.length],
    ['광고 표현 검사',d.words.length?'검토 '+d.words.length+'건 (금지 가능성 '+high+'건)':'걸린 표현 없음',!high],
    ['사업자 정보 표시',d.business.filter(x=>x[1]).length+' / '+d.business.length+' 항목',d.business.every(x=>x[1])],
    ['배송·교환 안내',d.shipping.filter(x=>x[1]).length+' / '+d.shipping.length+' 항목',d.shipping.every(x=>x[1])],
    ['상품 정보 고시',infoDone+' / '+d.info.length+' 상품 완료',infoDone===d.info.length],
    ['직접 검수',b.checks.filter(Boolean).length+' / '+reviewItems.length+' 항목',b.checks.every(Boolean)],
    ['남은 [콘텐츠 필요]',d.needs.length?d.needs.length+'건':'없음',!d.needs.length],
    ...((input.feedback||[]).length?[['고객 의견 반영',input.feedback.filter(x=>x.done).length+' / '+input.feedback.length+'건 완료',input.feedback.every(x=>x.done)]]:[])
  ];
  return '<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>'+esc((p.brand||'스토어')+' 납품 품질 리포트 '+today())+'</title>'+
    (api.fonts.pretendard.href?'<link rel="stylesheet" href="'+esc(api.fonts.pretendard.href)+'">':'')+
    '<style>'+reportCss+'</style></head><body>'+
    '<header class="cover"><p class="kicker">납품 품질 리포트</p><h1>'+esc(p.brand||'브랜드 미입력')+'</h1>'+
    '<dl><dt>프로젝트</dt><dd>'+esc(p.project||'-')+'</dd><dt>고객사</dt><dd>'+esc(p.client||'-')+'</dd><dt>업종</dt><dd>'+esc(d.kind.label)+'</dd>'+
    '<dt>홈 템플릿</dt><dd>'+esc(d.template.name)+'</dd><dt>상세 템플릿</dt><dd>'+esc(d.detail.name)+'</dd><dt>디자인 방향</dt><dd>'+(b.status==='confirmed'?'확정 ('+esc(b.statusDate||'')+')':'제안 (미확정)')+'</dd>'+
    '<dt>작성일</dt><dd>'+today()+'</dd><dt>상품 수</dt><dd>'+d.named.length+'개</dd></dl></header>'+
    '<section><h2>1. 요약</h2>'+rows(summary.map(([k,v,ok])=>'<tr><th scope="row">'+k+'</th><td>'+esc(v)+'</td><td>'+'<span class="'+(ok?'ok':'no')+'">'+(ok?'완료':'확인 필요')+'</span></td></tr>'),['항목','결과','상태'])+'</section>'+
    '<section class="shots"><h2>2. 화면</h2><div class="row">'+frame(html,390,844,.42,'홈 · 모바일 390px')+frame(html,1440,960,.27,'홈 · PC 1440px')+
    (detailHtml?frame(detailHtml,390,844,.42,'상품 상세 · 모바일 390px'+(story?' · '+story.name:'')):'')+'</div></section>'+
    '<section><h2>3. 화면 검사</h2><p class="hint">각 폭에서 홈, 상품 상세, 주문서 창을 열어 가로 넘침, 44px 미만 터치 영역, 대체 텍스트 누락, 깨진 이미지, 주요 버튼 위치, 글자 대비 4.5:1, 스크립트 오류를 측정했습니다.</p>'+
    (audited?rows(audit.map(row=>'<tr><th scope="row">'+(row.width?row.width+'px':'미완료')+'</th><td>'+(row.issues.length?esc(row.issues.join(' / ')):'측정 항목 통과')+'</td></tr>'),['폭','결과']):'<p>검사 기록이 없습니다.</p>')+'</section>'+
    '<section><h2>4. 광고 표현 검사</h2><p class="hint">'+esc(StudioRules.note)+' 기준 확인일 '+StudioRules.checkedOn+'.</p>'+
    (d.words.length?rows(d.words.map(x=>'<tr><td>'+esc(x.levelLabel)+'</td><td>'+esc(x.owner+' · '+x.label)+'<br><small>“'+esc(x.excerpt)+'”</small></td><td>'+esc(x.words.join(', '))+'</td><td>'+esc(x.category)+'<br><small>'+esc(x.basis)+'</small></td></tr>'),['판정','위치','표현','분류 · 근거']):'<p>걸린 표현이 없습니다.</p>')+'</section>'+
    '<section><h2>5. 필수 표기</h2><p class="hint">사업자 정보는 전자상거래법 제10조, 배송·교환 안내는 같은 법 제13조의 표시 항목을 기준으로 입력 내용에서 찾았습니다. 자동으로 찾은 결과이니 실제 쇼핑몰 화면에서 다시 확인하세요.</p>'+
    rows([...d.business.map(([k,ok])=>'<tr><td>사업자 정보</td><th scope="row">'+k+'</th><td>'+mark(ok)+'</td></tr>'),...d.shipping.map(([k,ok])=>'<tr><td>배송·교환</td><th scope="row">'+k+'</th><td>'+mark(ok)+'</td></tr>'),
      '<tr><td>개인정보</td><th scope="row">개인정보처리방침 링크</th><td><span class="manual">직접 확인</span></td></tr>','<tr><td>약관</td><th scope="row">이용약관 링크</th><td><span class="manual">직접 확인</span></td></tr>'],['구분','항목','결과'])+'</section>'+
    '<section><h2>6. 상품 정보 고시</h2><p class="hint">'+esc(d.kind.label)+' 업종 항목: '+esc(d.kind.info.map(k=>api.infoLabels[k]).join(', '))+'.'+
      (d.health.length?' 건강기능식품은 표시·광고 심의번호와 "질병의 예방 및 치료를 위한 의약품이 아님" 문구(자동 표시)를 함께 봅니다. 일반식품으로 고른 상품은 식품 항목을 씁니다.':'')+'</p>'+
      (d.health.some(x=>x.review)?'<p class="hint"><strong>광고 심의번호 없음:</strong> '+esc(d.health.filter(x=>x.review).map(x=>x.name).join(', '))+'. 법정 표시 사항만 그대로 쓰는 경우를 빼면 상세 문구는 자율심의 대상입니다(식품표시광고법 제10조). <span class="box">확인</span></p>':'')+
    (d.info.length?rows(d.info.map(x=>'<tr><th scope="row">'+esc(x.name)+'</th><td>'+x.filled+' / '+x.total+'</td><td>'+(x.missing.length?esc(x.missing.join(', ')):'<span class="ok">완료</span>')+'</td></tr>'),['상품','입력','빠진 항목']):'<p>등록된 상품이 없습니다.</p>')+'</section>'+
    '<section><h2>7. 사진과 서체</h2>'+rows(['<tr><th scope="row">사진</th><td>등록 '+d.images+'장</td><td>출처와 사용 권한(촬영 계약, 구매 라이선스, 고객 제공 여부)을 확인하세요. <span class="box">확인</span></td></tr>',
      '<tr><th scope="row">서체</th><td>'+esc(d.fonts.join(', ')||'기기 기본 서체')+'</td><td>'+(d.fonts.includes('브랜드 웹폰트 (업로드)')?'업로드한 브랜드 웹폰트는 웹 배포 허용 범위를 확인하세요. <span class="box">확인</span>':'제공 서체: '+esc(reportText.fonts))+'</td></tr>'],['구분','내용','확인'])+'</section>'+
    '<section><h2>8. 남은 콘텐츠</h2>'+(d.needs.length?'<ul>'+d.needs.map(x=>'<li>[콘텐츠 필요] '+esc(x)+'</li>').join('')+'</ul>':'<p>없습니다.</p>')+'</section>'+
    '<section><h2>9. 직접 검수</h2><ul class="checks">'+reviewItems.map((x,i)=>'<li><span class="box'+(b.checks[i]?' on':'')+'">'+(b.checks[i]?'✓':'')+'</span>'+esc(x)+'</li>').join('')+'</ul>'+
    (b.notes?'<p><b>검수 메모</b> '+esc(b.notes)+'</p>':'')+'</section>'+
    '<section class="sign"><h2>10. 확인</h2><div class="row"><p>작업자 확인<br><span class="line"></span><small>이름 · 날짜</small></p><p>고객 확인<br><span class="line"></span><small>이름 · 날짜</small></p></div>'+
    '<p class="hint">'+esc(reportText.note)+'</p></section>'+
    '</body></html>';
}
const reportCss=`@page{size:A4;margin:14mm}
*{box-sizing:border-box}
body{margin:0 auto;max-width:820px;padding:24px;color:#1c2230;font:13px/1.6 "Pretendard","Malgun Gothic","Apple SD Gothic Neo",sans-serif;word-break:keep-all;overflow-wrap:anywhere;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.cover{border-bottom:2px solid #1c2230;padding-bottom:16px;margin-bottom:8px}
.kicker{margin:0;color:#5b6475;font-weight:600}
h1{font-size:28px;margin:4px 0 14px}
dl{display:grid;grid-template-columns:repeat(4,auto 1fr);gap:4px 12px;margin:0}
dt{color:#5b6475}dd{margin:0;font-weight:600}
section{margin-top:22px;break-inside:auto}
h2{font-size:16px;margin:0 0 8px;padding-bottom:4px;border-bottom:1px solid #d5dae4;break-after:avoid}
.hint{color:#5b6475;font-size:12px;margin:0 0 8px}
table{width:100%;border-collapse:collapse;font-size:12px}
th,td{border:1px solid #d5dae4;padding:6px 8px;text-align:left;vertical-align:top}
thead th{background:#f2f4f8;font-weight:600}
tbody th{font-weight:600;width:28%}
tr{break-inside:avoid}
small{color:#5b6475}
.ok,.no,.manual{display:inline-block;padding:1px 8px;border-radius:99px;font-size:11px;font-weight:700;white-space:nowrap}
.ok{background:#e3f3e8;color:#1e6b3a}.no{background:#fbe5e3;color:#a3261e}.manual{background:#fff1d6;color:#7a4b00}
.shots .row{display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap}
figure{margin:0}figcaption{font-size:11px;color:#5b6475;margin-top:4px}
.shot{overflow:hidden;border:1px solid #d5dae4;border-radius:6px;background:#fff}
.shot iframe{border:0;transform-origin:0 0;display:block;pointer-events:none}
ul{margin:0;padding-left:18px}
.checks{list-style:none;padding:0;display:grid;gap:4px}
.checks li{display:flex;gap:8px;align-items:flex-start}
.box{display:inline-grid;place-items:center;min-width:16px;height:16px;padding:0 4px;border:1px solid #8a93a6;border-radius:3px;font-size:11px;flex:none}
.box.on{background:#1c2230;color:#fff;border-color:#1c2230}
.sign .row{display:grid;grid-template-columns:1fr 1fr;gap:24px}
.sign p{margin:0}.line{display:block;height:36px;border-bottom:1px solid #1c2230}
@media print{.no-print{display:none}body{padding:0;max-width:none}section{break-inside:auto}.shots{break-inside:avoid}}`;
// Prints from a frame inside the dashboard: a separate window would push the dashboard into the
// background, where browsers pause the layout the four-width audit measures.
async function openReport(button){
  const project=active();
  button.disabled=true;
  const label=button.textContent;
  try{
    if(!auditResult){
      button.textContent='화면 검사 중…';
      report('리포트에 넣을 4개 폭 화면 검사를 실행하고 있습니다. 끝나면 인쇄 창이 열립니다.');
      if(!running)await runAudit(project);
      while(running)await new Promise(done=>setTimeout(done,200));
    }
    if(active()!==project)return;
    button.textContent='리포트 준비 중…';
    byId('report-frame')?.remove();
    const frame=document.createElement('iframe');
    frame.id='report-frame';frame.title='납품 리포트 인쇄용';frame.setAttribute('aria-hidden','true');frame.tabIndex=-1;
    frame.style.cssText='position:fixed;left:-10000px;top:0;width:820px;height:1200px;border:0';
    document.body.append(frame);
    await new Promise(done=>{frame.onload=done;frame.srcdoc=reportHtml(project,auditResult);});
    const doc=frame.contentDocument;
    await Promise.all([doc.fonts?.ready,...[...doc.querySelectorAll('iframe')].map(f=>new Promise(done=>{f.onload=done;setTimeout(done,4000);}))]);
    await new Promise(done=>setTimeout(done,700));
    log(project,'납품 리포트 작성');save(project);
    report('인쇄 창에서 대상을 "PDF로 저장"으로 고르세요. 배경 그래픽을 켜면 표 색이 함께 저장됩니다.');
    frame.contentWindow.focus();
    frame.contentWindow.print();
  }catch{
    report('리포트를 만들지 못했습니다. 다시 시도하세요.','error');
  }finally{button.disabled=false;button.textContent=label;}
}
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-report]');
  if(button)openReport(button);
});
