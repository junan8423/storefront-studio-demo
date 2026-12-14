'use strict';
function renderCafe24(project){
  return '<section class="cafe-panel" aria-labelledby="cafe-title"><h3 id="cafe-title">카페24 스마트디자인</h3>'+
    '<p>반응형 메인 영역과 스타일, 이미지, 등록 웹폰트, 적용 안내를 ZIP으로 저장합니다. 기존 스킨의 편집용 소스입니다.</p>'+
    field('cafeSequence','메인 진열 번호',project.cafeSequence,{type:'number',max:99999})+
    '<p class="hint">관리자에서 사용할 메인 진열 모듈 번호를 확인하세요. 상품·가격·품절은 카페24 데이터를 사용합니다. 상세·주문은 기존 스킨을 유지합니다.</p>'+
    '<p class="hint">홈 레이아웃을 카페24용으로 조정합니다. 시안의 필터·정렬·비교 기능과 이벤트 팝업은 제외됩니다.</p>'+
    '<button type="button" class="button" id="export-cafe">카페24 메인 ZIP 다운로드</button>'+
    '<p id="cafe-status" role="status"></p></section>'+
    '<section class="cafe-panel" aria-labelledby="cafe-detail-title"><h3 id="cafe-detail-title">카페24 상품 상세 설명</h3>'+
    '<p>상품마다 상세 섹션을 상세 템플릿('+esc(api.detailTemplates.find(t=>t.id===project.detailTemplate).name)+') 구성으로 HTML 파일과 사진으로 저장하고, 모든 상품이 함께 쓰는 공통 CSS(detail/common.css)와 적용 안내(README)를 넣습니다. 공통 CSS는 스킨에 한 번 등록하고, 상품마다 HTML을 상세 설명의 HTML 입력에 붙여 넣습니다.</p>'+
    '<p class="hint">구매 버튼, 옵션, 가격은 카페24 상품 정보를 그대로 씁니다. 상품 정보 고시는 카페24의 상품정보제공고시 입력란에, 배송·교환 안내는 공통 정보에 넣으세요. 스타일은 태그 안에 넣어 편집기가 style 블록을 지워도 유지됩니다.</p>'+
    '<button type="button" class="button" id="export-cafe-detail">상품 상세 ZIP 다운로드</button>'+
    '<p id="cafe-detail-status" role="status"></p></section>';
}

// ZIP with stored entries, UTF-8 paths and per-file CRC32. No network or runtime dependencies.
function packFiles(files){
  const text=new TextEncoder();
  const table=Uint32Array.from({length:256},(_,i)=>{
    for(let bit=0;bit<8;bit++)i=(i>>>1)^((i&1)?0xedb88320:0);
    return i;
  });
  const data=[],central=[];
  let offset=0,size=0;
  function header(length,values){
    const bytes=new Uint8Array(length),view=new DataView(bytes.buffer);
    for(const [pos,num,wide] of values){
      if(wide)view.setUint32(pos,num,true);else view.setUint16(pos,num,true);
    }
    return bytes;
  }
  for(const [path,raw] of files){
    const name=text.encode(path),buf=typeof raw==='string'?text.encode(raw):raw;
    let crc=0xffffffff;
    for(const b of buf)crc=(crc>>>8)^table[(crc^b)&255];
    crc=(crc^0xffffffff)>>>0;
    const common=[[4,20],[6,2048],[12,33],[14,crc,1],[18,buf.length,1],[22,buf.length,1],[26,name.length]];
    const local=header(30,[[0,0x04034b50,1],...common]);
    data.push(local,name,buf);
    central.push(header(46,[[0,0x02014b50,1],[4,20],...common.map(([n,...v])=>[n+2,...v]),[42,offset,1]]),name);
    size+=46+name.length;
    offset+=30+name.length+buf.length;
  }
  const end=header(22,[[0,0x06054b50,1],[8,files.length],[10,files.length],[12,size,1],[16,offset,1]]);
  return new Blob([...data,...central,end],{type:'application/zip'});
}
function cafeFiles(project){
  const p=api.normalize(project);
  const t=api.tokens(p);
  const template=api.templates.find(x=>x.id===p.template);
  const dir='web/upload/studio-'+(p.id||'home').slice(0,36)+'/';
  const files=[];
  function add(key,data){
    if(!data)return '';
    const ext=data.slice(0,data.indexOf(';')).split('/')[1].replace('jpeg','jpg');
    const path=dir+key+'.'+ext;
    files.push([path,Uint8Array.from(atob(data.split(',')[1]),c=>c.charCodeAt(0))]);
    return '/'+path;
  }
  const hero=add('hero',p.hero),story=p.story?add('story',p.storyImage):'',font=add('font',p.fontData);
  const safe=s=>esc(s).replaceAll('{','&#123;').replaceAll('}','&#125;');
  const photo=(url,alt)=>url?'<img class="sf-photo" src="'+url+'" alt="'+safe(alt)+'">':'';
  const css=`
${api.fontRule(p,font)}
#sf-home{--body:${t.body};--sf-page:${t.page};--sf-wash:${t.wash};--sf-ink:${t.ink};--sf-accent:${t.accent};--sf-gap:${t.space};--sf-radius:${t.rMd};--sf-btn:${t.rBtn};--sf-muted:${t.muted};--sf-line:${t.line};
  max-width:1440px;margin:0 auto;padding:clamp(12px,3vw,44px);color:var(--sf-ink);background:var(--sf-page);font:${t.bodySize}/1.65 var(--body);word-break:keep-all;overflow-wrap:anywhere;text-align:left}
#sf-home *{box-sizing:border-box;min-width:0}
#sf-home a{color:inherit;text-decoration:none}
#sf-home a:focus-visible{outline:3px solid var(--sf-accent);outline-offset:2px}
#sf-home .sf-hero,#sf-home .sf-story{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);background:var(--sf-wash);border-radius:var(--sf-radius);overflow:hidden;align-items:center}
#sf-home .sf-copy{padding:clamp(20px,4vw,64px)}
#sf-home .sf-copy:only-child{grid-column:1/-1}
#sf-home .sf-copy p{white-space:pre-line;font:inherit;color:inherit;margin:12px 0}
#sf-home .sf-copy h2{margin:0;color:inherit;font:${t.headingWeight} calc(clamp(2rem,4vw,4rem)*${t.titleScale})/1.22 ${t.heading}}
#sf-home .sf-cta{display:inline-block;background:var(--sf-accent);color:${t.onAccent};font:600 1rem/1.5 var(--body);padding:12px 20px;border-radius:var(--sf-radius);margin:12px 0 0}
#sf-home .sf-photo{width:100%;height:100%;max-height:560px;object-fit:cover;display:block}
#sf-home .sf-story,#sf-home #sf-products{margin-top:clamp(24px,5vw,72px)}
#sf-home .sf-story h2,#sf-home #sf-products h2{color:inherit;font:${t.headingWeight} 1.65rem/1.4 ${t.heading}}
#sf-home .sf-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--sf-gap);margin:16px 0 0;padding:0;list-style:none}
#sf-home .sf-product{display:block;float:none;width:auto;margin:0;padding:0;font-variant-numeric:tabular-nums}
#sf-home .sf-thumb{width:100%;display:block;aspect-ratio:1;height:auto;object-fit:cover;border-radius:var(--sf-radius);margin-bottom:10px}
#sf-home .sf-name{display:block;font-weight:600}
#sf-home .sf-price{display:inline-block;margin-right:8px}
#sf-home .strike{text-decoration:line-through}
#sf-home .displaynone{display:none!important}
#sf-home .sf-cta{border-radius:var(--sf-btn)}
#sf-home.sf-launch .sf-hero{background:transparent}
#sf-home.sf-launch .sf-hero h2{font-size:clamp(2.25rem,5vw,4.5rem);line-height:1.15}
#sf-home.sf-landing .sf-product:first-child{grid-column:1/-1}
#sf-home.sf-landing .sf-product:first-child .sf-thumb{object-fit:contain;max-height:480px;background:var(--sf-wash)}
#sf-home.sf-mall .sf-grid{grid-template-columns:repeat(5,minmax(0,1fr))}
#sf-home.sf-mall .sf-hero{min-height:0}
#sf-home.sf-sale .sf-hero{background:var(--sf-wash);border:2px solid var(--sf-ink)}
#sf-home.sf-sale .sf-grid{grid-template-columns:repeat(4,minmax(0,1fr))}
#sf-home.sf-editorial .sf-hero{grid-template-columns:1fr;background:transparent}
#sf-home.sf-editorial .sf-photo{max-height:520px}
#sf-home.sf-lookbook .sf-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
#sf-home.sf-lookbook .sf-product:nth-child(5n+1){grid-column:span 2}
#sf-home.sf-lookbook .sf-product:nth-child(5n+1) .sf-thumb{aspect-ratio:16/10}
#sf-home.sf-spec .sf-grid,#sf-home.sf-local .sf-grid{grid-template-columns:1fr;gap:0}
#sf-home.sf-spec .sf-product,#sf-home.sf-local .sf-product{display:grid;grid-template-columns:clamp(64px,10vw,120px) 1fr;gap:var(--sf-gap);padding:12px 0;border-bottom:1px solid var(--sf-line);align-items:center}
#sf-home.sf-spec .sf-thumb,#sf-home.sf-local .sf-thumb{margin:0}
#sf-home.sf-subscribe .sf-grid{grid-template-columns:repeat(4,minmax(0,1fr))}
#sf-home.sf-gift .sf-thumb{aspect-ratio:4/5}
@media(max-width:760px){
  #sf-home .sf-hero,#sf-home .sf-story{grid-template-columns:1fr}
  #sf-home .sf-hero .sf-photo{grid-row:${p.mobileOrder==='image'?1:2};height:auto;aspect-ratio:1.45}
  #sf-home .sf-grid,#sf-home.sf-mall .sf-grid,#sf-home.sf-sale .sf-grid,#sf-home.sf-lookbook .sf-grid,#sf-home.sf-subscribe .sf-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
}`;
  const item=`<li class="sf-product" id="anchorBoxId_{$product_no}">
      <a href="/product/detail.html{$param}"><img class="sf-thumb" src="{$image_medium}" alt="{$seo_alt_tag}"></a>
      <div class="sf-info">
        <a class="sf-name {$product_name_display|display}" href="/product/detail.html{$param}">{$product_name}</a>
        <span class="sf-price {$product_price_display|display} {$product_sale_strike}">{$product_price}</span>
        <span class="{$product_sale_display|display}">{$product_sale_price}</span>
        <div>{$soldout_icon}</div>
      </div>
    </li>`;
  const catalog=`<div id="sf-products" module="product_listmain_${p.cafeSequence}">
  <!--
    $count = 12
  -->
  <h2>{$category_title_text}</h2>
  <ul class="sf-grid">
    ${item}
    ${item}
  </ul>
</div>`;
  const about=p.story?'<section class="sf-story">'+photo(story,p.brand+' 브랜드 이야기')+'<div class="sf-copy"><h2>브랜드 이야기</h2><p>'+safe(p.story)+'</p></div></section>':'';
  const fragment=`<!-- Storefront Studio start -->
${api.fontLinks(p)}
<style>${css}</style>
<div id="sf-home" class="sf-${p.template}">
  <section class="sf-hero">
    <div class="sf-copy">
      <h2>${safe(p.headline||p.brand)}</h2>
      <p>${safe(p.introduction)}</p>
      <a class="sf-cta" href="#sf-products">${safe(p.cta||'상품 보기')}</a>
    </div>
    ${photo(hero,p.brand+' 캠페인')}
  </section>
  ${p.template==='editorial'?about+'\n'+catalog:catalog+'\n'+about}
</div>
<!-- Storefront Studio end -->`;
  const guide=`카페24 스마트디자인 메인 적용 안내
${p.brand} · ${template.name} · product_listmain_${p.cafeSequence}

이 ZIP은 편집용 파일 모음입니다. 스킨 전체 또는 상품 등록 파일로 업로드하지 마세요.
1. 현재 스킨을 백업하고 HTML 편집이 가능한 복사본에서 작업하세요. 기존 레이아웃 지시문, 헤더와 푸터를 유지하세요.
2. ${files.length?'압축을 풀고 '+dir+' 안의 파일을 카페24에서 /'+dir+' 경로로 업로드하세요. 경로가 다르면 main-section.html에서 주소를 교체하세요. 동일 경로의 기존 파일을 확인하세요.':'별도 업로드할 이미지나 폰트가 없습니다.'}
3. 디자인 관리 → 디자인 편집 → 메인(index.html)에서 교체할 영역에 main-section.html 소스를 한 번 삽입하세요. 기존 진열 모듈과 중복되지 않게 하세요. 편집기가 style 블록을 제한하면 해당 CSS를 스킨의 메인 CSS에 옮기세요.
4. 관리자에서 메인 진열 번호 ${p.cafeSequence}의 상품과 표시 설정을 확인하세요. 상품은 카페24에 별도 등록합니다. 상품 정보와 가격 표시는 기존 스킨의 모듈 변수, 통화, 할인, 회원 설정에 맞게 검증하세요. 시안의 검색 필터, 가격 정렬, 비교 선택기, 사용법 펼치기, 팝업은 포함되지 않습니다. 기존 상품 상세와 장바구니, 주문 기능을 사용합니다.
5. PC와 모바일을 한 반응형 스킨으로 운영하려면 모바일 전용 디자인 사용 여부와 viewport 설정을 확인하세요. 별도 모바일 스킨 사용 시 해당 스킨도 따로 검수하세요.
6. 대표 디자인으로 전환하기 전 이미지, 폰트, 상품 진열, 품절, 가격, 상세 링크와 구매 흐름을 PC와 모바일에서 확인하세요. 웹폰트는 허가된 범위에서만 배포하세요.
https://support.cafe24.com/hc/ko/articles/8433929854489
https://support.cafe24.com/hc/ko/articles/8466336842009
https://support.cafe24.com/hc/ko/articles/8469945418137
`;
  return [['main-section.html',fragment],['README.txt','\ufeff'+guide],...files];
}
// Product description fragments for the Cafe24 product editor. Following the delivery rule, each product
// gets its own HTML fragment and every product shares one common CSS file registered once in the skin.
// The sections come from sections.js, so the fragment matches the dashboard preview.
function scopeCss(css,prefix){
  let out='',depth=0,i=0;
  while(i<css.length){
    const open=css.indexOf('{',i),close=css.indexOf('}',i);
    if(open<0&&close<0){out+=css.slice(i);break;}
    if(close>=0&&(open<0||close<open)){out+=css.slice(i,close+1);depth--;i=close+1;continue;}
    const head=css.slice(i,open);
    if(/^\s*@/.test(head))out+=head+'{';
    else if(depth>0&&/^\s*(?:from|to|\d+%)/.test(head))out+=head+'{';
    else out+=head.split(',').map(sel=>{const t=sel.trim();return t?sel.replace(t,prefix+' '+t):sel;}).join(',')+'{';
    if(/^\s*@/.test(head))depth++;else depth++;
    i=open+1;
  }
  return out;
}
function detailCommonCss(p){
  const t=api.tokens(p),kit=api.sections;
  const vars=['page','surface','wash','ink','muted','line','accent','onAccent','focus','danger','success','heading','headingWeight','body','rSm','rMd','rLg','rBtn']
    .map(k=>'--'+k+':'+t[k]+';').join('')+'--titleScale:'+t.titleScale+';';
  return '/* Storefront Studio · 상품 상세 공통 CSS · '+p.brand.replace(/[<>*]/g,'')+'\n   스킨에 한 번만 등록합니다. 상품마다 붙여 넣는 HTML은 이 파일의 클래스를 씁니다. */\n'+
    '.sf-detail{'+vars+'max-width:860px;margin:0 auto;padding:24px 16px 56px;color:var(--ink);background:var(--page);font:16px/1.7 var(--body);text-align:left;word-break:keep-all;overflow-wrap:anywhere}\n'+
    '.sf-detail *,.sf-detail *::before,.sf-detail *::after{box-sizing:border-box}\n.sf-detail>.sx:first-child{margin-top:0}\n.sf-detail .sf-lead{margin:0 0 32px;text-align:center;font:var(--headingWeight) 24px/1.45 var(--heading)}\n'+
    scopeCss(kit.css,'.sf-detail');
}
function cafeDetailFiles(project){
  const p=api.normalize(project),kit=api.sections;
  const layout=p.detailTemplate;
  const root='web/upload/studio-'+(p.id||'home').slice(0,36)+'/detail/';
  const files=[],pages=[],docs=[];
  const safe=s=>esc(s).replaceAll('{','&#123;').replaceAll('}','&#125;');
  const kind=api.industries[p.industry];
  const faqItems=text=>String(text||'').split(/\n{2,}/).map(b=>b.split('\n')).map(([q,...a])=>({t:q,d:a.join('\n')})).filter(x=>x.t);
  p.products.filter(x=>x.name.trim()).forEach((product,index)=>{
    const slug=String(index+1).padStart(2,'0')+'-'+(product.id.replace(/[^a-z0-9-]/gi,'').slice(0,40)||'product');
    const seen=new Map();
    const ctx={esc:safe,preview:false,cta:label=>'<a href="#">'+safe(label)+'</a>',src:data=>{
      if(seen.has(data))return seen.get(data);
      const ext=data.slice(5,data.indexOf(';')).split('/')[1].replace('jpeg','jpg');
      const file=root+slug+'-'+(seen.size+1)+'.'+ext;
      files.push([file,Uint8Array.from(atob(data.split(',')[1]),c=>c.charCodeAt(0))]);
      seen.set(data,'/'+file);return '/'+file;
    }};
    // Free sections that follow the template take the template's arrangement here too.
    const list=[];let run=[];
    const flush=()=>{
      if(!run.length)return;
      if(layout==='use-a')list.push({type:'howto',v:'c',items:run.map(b=>({t:b.title,d:b.text,image:b.image}))});
      else if(layout==='use-b')list.push({type:'features',v:'b',items:run.map(b=>({t:b.title,d:b.text,image:b.image}))});
      else run.forEach((b,k)=>list.push({...b,v:layout==='story-b'?(k%2?'c':'b'):'a'}));
      run=[];
    };
    for(const s of product.sections){if(s.type==='free'&&s.v==='auto')run.push(s);else{flush();list.push(s);}}
    flush();
    for(const [key,label] of Object.entries(kind.sections)){
      if(!product[key])continue;
      list.push(key==='faq'?{type:'faq',v:'a',title:label,items:faqItems(product[key])}:{type:'text',v:'b',title:label,text:product[key]});
    }
    if(product.sizeGuide)list.push({type:'text',v:'b',title:api.infoLabels.sizeGuide,text:product.sizeGuide});
    const body=list.map((s,i)=>kit.render(s,ctx,i)).filter(Boolean);
    const missing=product.sections.map((s,i)=>[i,kit.missing(s)]).filter(([,m])=>m.length);
    const html='<!-- Storefront Studio product description: '+safe(product.name)+' -->\n<!-- 공통 CSS(detail/common.css)를 스킨에 먼저 등록해야 모양이 나옵니다. -->\n'+
      '<div class="sf-detail sf-'+layout+'">\n'+body.join('\n')+'\n</div>\n';
    pages.push([slug,product.name,body.length,missing]);
    docs.push(['detail/'+slug+'.html',html]);
  });
  const template=api.detailTemplates.find(x=>x.id===layout);
  const guide=`카페24 상품 상세 설명 적용 안내
${p.brand} · ${template.name}

이 ZIP은 "페이지별 적용 안내 + 공통 CSS" 방식입니다. 스킨 코드를 바꾸지 않습니다.

1. 공통 CSS 등록 (한 번만)
   디자인 관리 → 디자인 편집 → 사용 중인 스킨을 복사한 편집용 스킨에서 공통 CSS 파일(예: /css/module/layout/common.css 또는 스킨의 공통 CSS)을 엽니다.
   detail/common.css 내용을 파일 맨 아래에 붙여 넣고 저장합니다. PC와 모바일 스킨을 따로 쓰면 두 스킨에 모두 넣습니다.
   모든 규칙이 .sf-detail 안쪽에만 적용되므로 기존 스킨 화면은 바뀌지 않습니다.
2. 사진 올리기
   ${files.length?'압축을 풀고 '+root+' 안의 사진을 카페24 파일 관리(FTP 또는 웹FTP)에서 /'+root+' 경로로 올리세요. 경로를 바꾸면 HTML 파일의 사진 주소도 같이 바꾸세요.':'올릴 사진이 없습니다. 상품 탭에서 상세 섹션에 사진을 넣으면 함께 저장됩니다.'}
3. 상품별 상세 설명 붙여 넣기 (상품마다)
   상품 관리 → 상품 수정 → 상품 상세 설명에서 HTML 입력으로 바꾼 뒤, 아래 목록의 해당 detail 파일 내용을 붙여 넣습니다.
   PC와 모바일 상세 설명을 따로 쓰면 두 곳에 모두 넣습니다.
4. 확인
   저장 후 PC와 모바일 상품 화면에서 사진, 줄바꿈, 표의 가로 넘김, 펼침형 질문을 확인합니다.
   편집기가 동영상(iframe)을 지우면 동영상 섹션은 영상 주소 대신 사진으로 바꿔 내보내세요.
   가격, 옵션, 구매 버튼, 상품 정보 고시, 배송·교환 안내는 이 파일에 넣지 않았습니다. 카페24 상품 정보와 공통 정보 설정을 씁니다.
   서체는 스킨 서체를 따릅니다. 스킨에 브랜드 서체가 없으면 기본 서체로 보입니다.

상품별 파일
${pages.map(([slug,name,count,missing])=>'- detail/'+slug+'.html · '+name+' · 섹션 '+count+'개'+(count?'':' (내용 없음)')+
  (missing.length?'\n  납품 전 확인: '+missing.map(([i,m])=>(i+1)+'번 '+m.join(', ')).join(' / '):'')).join('\n')}
`;
  return [['README.txt','\ufeff'+guide],['detail/common.css',detailCommonCss(p)],...docs,...files];
}
document.addEventListener('click',event=>{
  if(event.target.id!=='export-cafe-detail')return;
  const status=byId('cafe-detail-status'),p=active();
  status.className='cafe-error';
  if(!p.products.some(x=>x.name?.trim())){status.textContent='상품 탭에서 상품을 한 개 이상 입력한 후 다시 시도하세요.';return;}
  try{
    download(packFiles(cafeDetailFiles(p)),'cafe24-detail.zip','application/zip');
    status.className='';status.textContent='ZIP을 생성했습니다. README.txt에서 붙여 넣는 순서를 확인하세요.';
  }catch{status.textContent='ZIP 생성에 실패했습니다. 상품 사진을 확인한 후 다시 시도하세요.';}
});
document.addEventListener('click',event=>{
  if(event.target.id!=='export-cafe')return;
  const status=byId('cafe-status'),field=byId('field-cafeSequence'),p=active();
  status.className='cafe-error';
  if(!p.brand.trim()){status.textContent='브랜드 탭에 브랜드명을 입력한 후 다시 시도하세요.';return;}
  if(!field.checkValidity()||field.valueAsNumber<1||!field.value){
    status.textContent='메인 진열 번호는 1~99999 사이 정수로 입력하세요.';
    field.setAttribute('aria-describedby','cafe-status');field.focus();return;
  }
  try{
    download(packFiles(cafeFiles(p)),'cafe24.zip','application/zip');
    status.className='';status.textContent='ZIP을 생성했습니다. README.txt에서 적용 순서를 확인하세요.';
  }catch{status.textContent='ZIP 생성에 실패했습니다. 이미지와 웹폰트를 확인한 후 다시 시도하세요.';}
});
