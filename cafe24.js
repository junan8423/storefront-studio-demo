'use strict';
function renderCafe24(project){
  return '<section class="cafe-panel" aria-labelledby="cafe-title"><h3 id="cafe-title">카페24 스마트디자인</h3>'+
    '<p>반응형 메인 영역과 스타일, 이미지, 등록 웹폰트, 적용 안내를 ZIP으로 저장합니다. 기존 스킨의 편집용 소스입니다.</p>'+
    field('cafeSequence','메인 진열 번호',project.cafeSequence,{type:'number',max:99999})+
    '<p class="hint">관리자에서 사용할 메인 진열 모듈 번호를 확인하세요. 상품·가격·품절은 카페24 데이터를 사용합니다. 상세·주문은 기존 스킨을 유지합니다.</p>'+
    '<p class="hint">홈 레이아웃을 카페24용으로 조정합니다. 시안의 필터·정렬·비교 기능과 상단 띠 배너는 제외됩니다. 띠 배너는 스킨의 상단 배너 영역에 넣습니다.</p>'+
    '<button type="button" class="button" id="export-cafe">카페24 메인 ZIP 다운로드</button>'+
    '<p id="cafe-status" role="status"></p></section>'+
    '<section class="cafe-panel" aria-labelledby="cafe-detail-title"><h3 id="cafe-detail-title">카페24 상품 상세 설명</h3>'+
    '<p>상품마다 상세 섹션을 상세 템플릿('+esc(api.detailTemplates.find(t=>t.id===project.detailTemplate).name)+') 구성으로 HTML 파일과 사진으로 저장하고, 모든 상품이 함께 쓰는 공통 CSS(detail/common.css)와 적용 안내(README)를 넣습니다. 공통 CSS는 스킨에 한 번 등록하고, 상품마다 HTML을 상세 설명의 HTML 입력에 붙여 넣습니다.</p>'+
    '<p class="hint">구매 버튼, 옵션, 가격은 카페24 상품 정보를 그대로 씁니다. 상품 정보 고시는 카페24의 상품정보제공고시 입력란에, 배송·교환 안내는 공통 정보에 넣으세요. 스타일은 태그 안에 넣어 편집기가 style 블록을 지워도 유지됩니다.</p>'+
    '<button type="button" class="button" id="export-cafe-detail">상품 상세 ZIP 다운로드</button>'+
    '<p id="cafe-detail-status" role="status"></p></section>'+
    '<section class="cafe-panel" aria-labelledby="cafe-pages-title"><h3 id="cafe-pages-title">카페24 공용 페이지</h3>'+
    '<p>이벤트, 혜택 모음, 자주 묻는 질문, 고객센터 화면의 HTML과 공통 CSS, 게시판에 올릴 공지·FAQ 글, 페이지별 적용 안내를 ZIP으로 저장합니다. 스킨 코드는 바꾸지 않습니다.</p>'+
    '<button type="button" class="button" id="export-cafe-pages">공용 페이지 ZIP 다운로드</button>'+
    '<p id="cafe-pages-status" role="status"></p></section>';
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
4. 관리자에서 메인 진열 번호 ${p.cafeSequence}의 상품과 표시 설정을 확인하세요. 상품은 카페24에 별도 등록합니다. 상품 정보와 가격 표시는 기존 스킨의 모듈 변수, 통화, 할인, 회원 설정에 맞게 검증하세요. 시안의 검색 필터, 가격 정렬, 비교 선택기, 사용법 펼치기, 상단 띠 배너는 포함되지 않습니다(띠 배너는 스킨의 상단 배너 영역에 넣습니다). 기존 상품 상세와 장바구니, 주문 기능을 사용합니다.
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
// Split a selector list on top-level commas only: ':where(h2,h3)' stays one selector.
function splitSelectors(head){
  const parts=[];let depth=0,from=0;
  for(let k=0;k<head.length;k++){
    const c=head[k];
    if(c==='('||c==='[')depth++;else if(c===')'||c===']')depth--;
    else if(c===','&&depth===0){parts.push(head.slice(from,k));from=k+1;}
  }
  parts.push(head.slice(from));
  return parts;
}
function scopeCss(css,prefix){
  css=css.replace(/\/\*[\s\S]*?\*\//g,''); // comments would hide @media and break selector splitting
  let out='',depth=0,i=0;
  while(i<css.length){
    const open=css.indexOf('{',i),close=css.indexOf('}',i);
    if(open<0&&close<0){out+=css.slice(i);break;}
    if(close>=0&&(open<0||close<open)){out+=css.slice(i,close+1);depth--;i=close+1;continue;}
    const head=css.slice(i,open);
    if(/^\s*@/.test(head))out+=head+'{';
    else if(depth>0&&/^\s*(?:from|to|\d+%)/.test(head))out+=head+'{';
    else out+=splitSelectors(head).map(sel=>{const t=sel.trim();return t?sel.replace(t,prefix+' '+t):sel;}).join(',')+'{';
    if(/^\s*@/.test(head))depth++;else depth++;
    i=open+1;
  }
  return out;
}
// Class list of the description wrapper: layout plus detail style.
function detailClass(p){
  return 'sf-detail sf-'+p.detailTemplate+(p.detailStyle&&p.detailStyle!=='basic'?' sxs sxs-'+p.detailStyle:'');
}
function detailCommonCss(p){
  const t=api.tokens(p),kit=api.sections;
  const vars=['page','surface','wash','ink','muted','line','accent','onAccent','focus','danger','success','heading','headingWeight','body','rSm','rMd','rLg','rBtn']
    .map(k=>'--'+k+':'+t[k]+';').join('')+'--titleScale:'+t.titleScale+';';
  return '/* Storefront Studio · 상품 상세 공통 CSS · '+p.brand.replace(/[<>*]/g,'')+'\n   스킨에 한 번만 등록합니다. 상품마다 붙여 넣는 HTML은 이 파일의 클래스를 씁니다. */\n'+
    '.sf-detail{'+vars+'max-width:860px;margin:0 auto;padding:24px 16px 56px;color:var(--ink);background:var(--page);font:16px/1.7 var(--body);text-align:left;word-break:keep-all;overflow-wrap:anywhere}\n'+
    '.sf-detail *,.sf-detail *::before,.sf-detail *::after{box-sizing:border-box}\n.sf-detail>.sx:first-child{margin-top:0}\n.sf-detail .sf-review{margin:0 0 24px;color:var(--muted);font-size:14px}\n.sf-detail .sf-lead{margin:0 0 32px;text-align:center;font:var(--headingWeight) 24px/1.45 var(--heading)}\n'+
    // Style rules are written for a wrapper (.sxs-mix .sx); here the wrapper is .sf-detail itself.
    scopeCss(kit.css,'.sf-detail').replace(/\.sf-detail \.sxs\b/g,'.sf-detail.sxs');
}
// The product description as a list of sections: free blocks take the detail template's arrangement, then the
// product's info texts follow. Shared by the Cafe24 description export and the long-image export.
function detailList(p,product){
  const layout=p.detailTemplate,kind=api.industries[p.industry];
  const faqItems=text=>String(text||'').split(/\n{2,}/).map(b=>b.split('\n')).map(([q,...a])=>({t:q,d:a.join('\n')})).filter(x=>x.t);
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
  return api.sections.arrange(list.map(s=>api.sections.normalize(s)),p.detailStyle);
}
function cafeDetailFiles(project){
  const p=api.normalize(project),kit=api.sections;
  const layout=p.detailTemplate;
  const root='web/upload/studio-'+(p.id||'home').slice(0,36)+'/detail/';
  const files=[],pages=[],docs=[];
  const safe=s=>esc(s).replaceAll('{','&#123;').replaceAll('}','&#125;');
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
    const list=detailList(p,product);
    const body=list.map((s,i)=>kit.render(s,ctx,i)).filter(Boolean);
    // Health functional food: the review line leads the description, as the ad copy below it is what was reviewed.
    if(api.isHf(p.industry,product)&&product.reviewNo&&body.length)body.unshift('<p class="sf-review">건강기능식품 표시 · 광고 심의필 · 심의번호 '+safe(product.reviewNo)+'</p>');
    const missing=product.sections.map((s,i)=>[i,kit.missing(s)]).filter(([,m])=>m.length);
    const html='<!-- Storefront Studio product description: '+safe(product.name)+' -->\n<!-- 공통 CSS(detail/common.css)를 스킨에 먼저 등록해야 모양이 나옵니다. -->\n'+
      '<div class="'+detailClass(p)+'">\n'+body.join('\n')+'\n</div>\n';
    pages.push([slug,product.name,body.length,missing]);
    docs.push(['detail/'+slug+'.html',html]);
  });
  const template=api.detailTemplates.find(x=>x.id===layout);
  const health=api.healthCheck(p);
  if(health.length){
    const v=x=>x||'(비어 있음)';
    const cs=(p.pages&&p.pages.cs&&p.pages.cs.phone)||p.phone;
    docs.push(['detail/health-notice.txt','\ufeff'+`건강기능식품 상품 정보 고시 입력 안내 · ${p.brand}

카페24 상품 수정 화면의 상품정보제공고시에서 상품군을 "건강기능식품"으로 고르고 아래 값을 칸마다 옮깁니다.
일반식품으로 고른 상품은 상품군 "가공식품" 등 실제 유형에 맞게 고릅니다. (상품군 이름은 관리자 화면에서 확인)
[규제 확인 필요] 값은 포장 표시와 같아야 합니다. 2026-09-15 건강기능식품 표시기준 일부개정 내용을 함께 확인하세요.

`+p.products.filter(x=>x.name.trim()).map(x=>{
      if(!api.isHf(p.industry,x))return '■ '+x.name+' · 일반식품\n  원재료와 원산지: '+v(x.origin)+'\n  소비기한: '+v(x.shelfLife)+'\n  보관 방법: '+v(x.storage)+'\n  알레르기 유발 성분: '+v(x.allergen)+'\n  제조자: '+v(x.maker)+'\n';
      return '■ '+x.name+' · 건강기능식품'+(x.reviewNo?' · 심의번호 '+x.reviewNo:' · 심의번호 없음')+'\n'+
        [['제품명',x.name],['제조업소의 명칭과 소재지',x.makerAddr],['소비기한 및 보관방법',[x.shelfLife,x.storage].filter(Boolean).join(' / ')],
         ['포장단위별 내용물의 용량(중량), 수량',x.packUnit||x.volume],['원료명 및 함량',x.materials],['영양정보',x.nutrition],['기능정보',x.function],
         ['섭취량, 섭취방법, 섭취 시 주의사항 및 부작용 발생 가능성',[x.intake,x.hfCaution].filter(Boolean).join(' / ')],
         ['질병의 예방 및 치료를 위한 의약품이 아니라는 내용의 표현',api.hfNotDrug],['소비자 안전을 위한 주의사항',x.safety],
         ['유전자변형건강기능식품 표시',x.gmo],['수입 건강기능식품 문구',x.imported?api.hfImported:'해당 없음 (국내 제조)'],['소비자 상담 관련 전화번호',x.csPhone||cs]]
        .map(([k,val])=>'  '+k+': '+v(val).replace(/\n/g,' / ')).join('\n')+'\n';
    }).join('\n')]);
  }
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
5. 그래픽 움직임 (선택)
   막대 · 게이지 · 도장 같은 그래픽은 스크립트 없이도 완성된 모습으로 보입니다.
   화면에 들어올 때 한 번 움직이게 하려면 detail/motion.js 내용을 상품 상세 화면(스킨의 상품 상세 HTML) 맨 아래에 <script> 태그로 넣습니다.
   상세 설명 HTML 입력란에는 넣지 마세요. 편집기가 스크립트를 지울 수 있습니다. 넣지 않아도 내용은 같습니다.

${health.length?`건강기능식품
   상품 정보 고시 값은 detail/health-notice.txt를 보고 카페24 상품정보제공고시에 입력합니다.
   상세 설명(광고 문구)은 자율심의를 받은 내용과 같아야 합니다. 심의번호가 있는 상품은 상세 설명 맨 위에 심의필 문구를 넣었습니다.

`:''}상품별 파일
${pages.map(([slug,name,count,missing])=>'- detail/'+slug+'.html · '+name+' · 섹션 '+count+'개'+(count?'':' (내용 없음)')+
  (missing.length?'\n  납품 전 확인: '+missing.map(([i,m])=>(i+1)+'번 '+m.join(', ')).join(' / '):'')+
  (()=>{const h=health.find(x=>x.name===name);return h&&(h.review||h.missing.length)?'\n  법정 표시 확인: '+[h.review?'광고 심의번호 없음':'',h.missing.length?'빈 칸 '+h.missing.join(', '):''].filter(Boolean).join(' · '):'';})()).join('\n')}
`;
  const motion='/* Storefront Studio · 상세 그래픽 움직임 (선택). 없으면 그래픽은 완성된 모습으로 보입니다. */\n('+api.sections.motion.toString()+')(document.querySelector(\'.sf-detail\')||document);\n';
  return [['README.txt','\ufeff'+guide],['detail/common.css',detailCommonCss(p)],['detail/motion.js',motion],...docs,...files];
}
// Shared store pages (events, benefits, FAQ, customer center) for Cafe24, following the delivery rule:
// one common CSS registered once plus a per-page guide. Board pages (notices, reviews, inquiries) stay on
// Cafe24 boards, so they ship as text to post there rather than as HTML.
function pagesCommonCss(p){
  const t=api.tokens(p);
  const vars=['page','surface','wash','ink','muted','line','accent','onAccent','focus','danger','success','heading','headingWeight','body','rSm','rMd','rLg','rBtn']
    .map(k=>'--'+k+':'+t[k]+';').join('')+'--titleScale:'+t.titleScale+';';
  return '/* Storefront Studio · 공용 페이지 공통 CSS · '+p.brand.replace(/[<>*]/g,'')+'\n   스킨에 한 번만 등록합니다. 규칙은 .sf-page 안쪽에만 적용됩니다. */\n'+
    '.sf-page{'+vars+'max-width:1080px;margin:0 auto;padding:8px 16px 64px;color:var(--ink);background:var(--page);font:16px/1.7 var(--body);text-align:left;word-break:keep-all;overflow-wrap:anywhere}\n'+
    '.sf-page *,.sf-page *::before,.sf-page *::after{box-sizing:border-box}\n.sf-page a{color:inherit;text-decoration:none}\n.sf-page img{display:block;max-width:100%}\n'+
    '.sf-page .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}\n.sf-page .more{color:var(--muted);text-decoration:underline;text-underline-offset:3px}\n'+
    '.sf-page .btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:12px 24px;border:1px solid var(--accent);border-radius:var(--rBtn);background:var(--accent);color:var(--onAccent);font-weight:650;text-decoration:none}\n'+
    '.sf-page .btn:focus-visible,.sf-page a:focus-visible,.sf-page summary:focus-visible{outline:3px solid var(--focus);outline-offset:2px}\n'+
    scopeCss(api.pages.css,'.sf-page')+'\n'+scopeCss(api.sections.css,'.sf-page')+(api.info?'\n'+scopeCss(api.info.css,'.sf-page'):'');
}
function cafePageFiles(project){
  const p=api.normalize(project),kit=api.pages,data=p.pages;
  const root='web/upload/studio-'+(p.id||'home').slice(0,36)+'/pages/';
  const files=[],docs=[],checks=[];
  const safe=s=>esc(s).replaceAll('{','&#123;').replaceAll('}','&#125;');
  const now=new Date(),day=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
  const seen=new Map();
  const src=data=>{
    if(seen.has(data))return seen.get(data);
    const ext=data.slice(5,data.indexOf(';')).split('/')[1].replace('jpeg','jpg');
    const file=root+'page-'+(seen.size+1)+'.'+ext;
    files.push([file,Uint8Array.from(atob(data.split(',')[1]),c=>c.charCodeAt(0))]);
    seen.set(data,'/'+file);return '/'+file;
  };
  const href=r=>{
    if(r==='event')return '/studio/event-list.html';
    if(r.startsWith('event/'))return '/studio/event-'+r.slice(6)+'.html';
    if(['benefit','faq','cs'].includes(r))return '/studio/'+r+'.html';
    return '#replace-'+r.replace(/[^a-z0-9-]/gi,'-');
  };
  const ctx={esc:safe,need:()=>'',inPreview:false,static:true,today:day,href,kit:api.sections,data,brand:p.brand,products:p.products,phone:p.phone,hours:p.hours,
    image:(value,alt)=>value?'<img src="'+src(value)+'" alt="'+safe(alt)+'" loading="lazy">':'',
    sxCtx:{esc:safe,preview:false,src,cta:label=>'<a class="btn" href="#replace-products">'+safe(label)+'</a>'}};
  const page=(file,route,label)=>{
    const out=kit.render(route,ctx);
    if(!out)return;
    docs.push(['pages/'+file,'<!-- Storefront Studio · '+safe(label)+' -->\n<!-- 공통 CSS(pages/common.css)를 스킨에 먼저 등록해야 모양이 나옵니다. -->\n<div class="sf-page">\n'+out.html+'\n</div>\n']);
    return file;
  };
  const events=data.events.filter(e=>e.title&&kit.status(e,day)!=='end');
  const made=[];
  if(data.on.event&&events.length){
    made.push(['event-list.html','/studio/event-list.html','이벤트 목록',page('event-list.html','event','이벤트 목록')]);
    for(const e of events){
      made.push(['event-'+e.id+'.html','/studio/event-'+e.id+'.html','이벤트 · '+e.title,page('event-'+e.id+'.html','event/'+e.id,e.title)]);
      const miss=[!e.image&&'배너 사진',!e.benefit&&'혜택',!e.caution&&'유의사항',!e.end&&'종료일',...e.sections.map((s,i)=>api.sections.missing(s).length?'본문 '+(i+1)+'번 섹션':'')].filter(Boolean);
      if(miss.length)checks.push('이벤트 "'+e.title+'": '+miss.join(', '));
    }
  }
  if(data.on.benefit){
    made.push(['benefit.html','/studio/benefit.html','혜택 모음',page('benefit.html','benefit','혜택 모음')]);
    if(!data.benefits.tiers.length)checks.push('혜택 모음: 회원 등급');
    if(!data.benefits.points)checks.push('혜택 모음: 적립금 안내');
  }
  const faqs=data.faqs.filter(f=>f.q);
  if(data.on.faq&&faqs.length){
    made.push(['faq.html','/studio/faq.html','자주 묻는 질문',page('faq.html','faq','자주 묻는 질문')]);
    const blank=faqs.filter(f=>!f.a).length;
    if(blank)checks.push('자주 묻는 질문: 답변이 빈 질문 '+blank+'개');
  }
  if(data.on.cs){
    made.push(['cs.html','/studio/cs.html','고객센터',page('cs.html','cs','고객센터')]);
    if(!(data.cs.phone||p.phone))checks.push('고객센터: 대표 전화');
    if(!(data.cs.hours||p.hours))checks.push('고객센터: 운영 시간');
  }
  const text=[];
  const notices=data.notices.filter(n=>n.title);
  if(data.on.notice&&notices.length)text.push(['boards/notices.txt','공지사항 게시판에 올릴 글\n게시판 > 게시판 관리 > 공지사항 "글쓰기"로 올립니다. "공지" 표시가 있는 글은 공지글로 지정합니다.\n\n'+
    notices.map((n,i)=>'['+(i+1)+']'+(n.pinned?' (공지)':'')+' '+n.title+'\n게시일: '+(n.date||'-')+'\n\n'+(n.body||'(본문 없음)')).join('\n\n----------------\n\n')]);
  if(faqs.length)text.push(['boards/faq.txt','자주 묻는 질문 (게시판으로 운영할 때)\n\n'+faqs.map((f,i)=>'['+(i+1)+'] '+f.cat+'\nQ. '+f.q+'\nA. '+(f.a||'(답변 필요)')).join('\n\n')]);
  const confirmed=data.review.items.filter(x=>x.text&&x.real).length,unconfirmed=data.review.items.filter(x=>x.text&&!x.real).length;
  if(data.on.review)text.push(['boards/review.txt','리뷰 운영 안내\n\n'+(data.review.app?'리뷰 앱: '+kit.REVIEW_APPS[data.review.appName]+'. 후기 목록과 작성은 리뷰 앱 관리자에서 설치·연결합니다.\n':
    '리뷰 앱을 쓰지 않습니다. 후기는 카페24 기본 게시판의 상품 사용후기로 받습니다.\n대시보드에 옮겨 적은 후기 중 확인된 '+confirmed+'개는 고객이 직접 남긴 글로 게시판에 있어야 합니다. 후기를 대신 써서 올리지 않습니다.'+(unconfirmed?'\n확인되지 않은 후기 '+unconfirmed+'개는 내보내지 않았습니다.':'')+'\n')+
    '\n리뷰 수집·처리 기준 (후기 게시판 상단 안내나 이용안내에 게시)\n\n'+(data.review.policy||'(작성 필요)')]);
  if(data.on.inquiry||data.on.qna)text.push(['boards/inquiry.txt','1:1 문의 · 상품 Q&A\n\n카페24 기본 게시판으로 받습니다. 게시판 > 게시판 관리에서 사용 여부와 비밀글 설정을 확인합니다.\n문의 분류(말머리로 쓸 값): '+data.inquiryCats]);
  if(!data.review.policy&&data.on.review)checks.push('리뷰: 수집·처리 기준');
  // Shopping screens run on Cafe24's own default pages, so they ship as a settings guide and a design spec, not HTML.
  const S=data.shop,shopOn=['shop','search','best','new','cart','wish'].filter(id=>data.on[id]);
  const named=p.products.filter(x=>x.name),nameOf=id=>(named.find(x=>x.id===id)||{}).name||id;
  if(shopOn.length){
    const cats=[...new Set(named.map(x=>x.category).filter(Boolean))];
    const arrivals=Object.entries(S.arrivals).sort((x,y)=>y[1].localeCompare(x[1]));
    const sortNames=api.shop?api.shop.SORTS:{};
    if(data.on.best&&!S.best.length)checks.push('베스트: 순서가 비어 있음');
    if(data.on.best&&S.best.length&&!S.bestNote)checks.push('베스트: 순위 기준');
    if(data.on.new&&!arrivals.length)checks.push('신상품: 입고일');
    if(data.on.cart&&!S.shipFee&&!S.freeOver)checks.push('장바구니: 배송비와 무료배송 기준 금액');
    const screen={shop:'상품 목록 (분류별) · 카페24 기본 화면 /product/list.html?cate_no=분류번호',search:'검색 · 카페24 기본 화면 /product/search.html',
      best:'베스트 · 상품 진열(메인 진열 또는 베스트 분류)로 만듭니다',new:'신상품 · 상품 진열(메인 진열 또는 신상품 분류)로 만듭니다',
      cart:'장바구니 · 카페24 기본 화면 /order/basket.html',wish:'관심상품 · 카페24 기본 마이쇼핑 화면 (관심상품, 최근 본 상품)'};
    text.push(['shop/shop-guide.txt',`쇼핑 화면 적용 안내 · ${p.brand}

상품 목록, 검색, 장바구니, 관심상품은 카페24가 기본으로 제공하는 화면입니다. 화면 구조(HTML)는 스킨마다 달라서 이 ZIP에 넣지 않았습니다.
여기에는 (1) 카페24에서 맞출 설정 값과 (2) 스킨 작업 때 지킬 디자인 사양을 적었습니다. 스킨 코드 수정은 별도 작업으로 합니다.
주소는 2026-12 실제 카페24 쇼핑몰에서 확인한 기본 주소입니다. 스킨에 따라 다를 수 있습니다.

쓰는 화면
${shopOn.map(id=>'- '+screen[id]).join('\n')}

1. 카페24에서 맞출 설정 값
- 상품 분류: ${cats.length?cats.join(', '):'(상품 유형이 비어 있음)'}
  상품 분류 관리에서 같은 이름으로 만들고 상품을 연결합니다. (메뉴 위치는 관리자에서 "분류 관리"로 검색해 확인)
- 기본 정렬: ${sortNames[S.sort]||S.sort}
${data.on.best?'- 베스트 순서'+(S.bestNote?' (기준: '+S.bestNote+')':' (기준 미입력: 기준 없이 순위를 표시하지 않습니다)')+'\n'+(S.best.length?S.best.map((id,i)=>'  '+(i+1)+'. '+nameOf(id)).join('\n'):'  (비어 있음)')+'\n  상품 → 상품 진열 → 메인 진열에서 베스트 영역에 이 순서로 진열합니다. (카페24 파트너 안내 기준 경로, 관리자에서 한 번 더 확인)\n':''}${data.on.new?'- 신상품 (입고일 순, NEW 표시 '+S.newDays+'일)\n'+(arrivals.length?arrivals.map(([id,d])=>'  '+d+' '+nameOf(id)).join('\n'):'  (입고일 없음)')+'\n  메인 진열의 신상품 영역이나 "신상품" 분류에 진열합니다. NEW 아이콘은 상품 아이콘 설정에서 기간을 맞춥니다. (메뉴 위치는 관리자에서 "아이콘"으로 검색해 확인)\n':''}${data.on.search?'- 추천 검색어: '+(S.keywords||'(없음)')+'\n  검색 화면의 추천 검색어 영역은 스킨에 따라 직접 넣어야 할 수 있습니다. (관리자에서 "검색어"로 검색해 설정 메뉴가 있는지 확인)\n':''}${data.on.cart?'- 배송비: '+(S.shipFee?S.shipFee.toLocaleString('ko-KR')+'원':'(미입력)')+' / 무료배송 기준: '+(S.freeOver?S.freeOver.toLocaleString('ko-KR')+'원 이상':'(미입력)')+'\n  배송비 설정의 "조건부 무료"와 같은 값이어야 장바구니 안내가 맞습니다. (메뉴 위치는 관리자에서 "배송비"로 검색해 확인)\n':''}
2. 디자인 사양 (스킨 작업 기준)
- 색·서체·반경: pages/common.css 맨 위 .sf-page 변수 값을 그대로 씁니다.
- 상품 격자: 390px 2열, 640px 이상 3열, 1200px 이상 4열(목록은 필터 사이드바가 있어 3열). 열 간격 12–16px, 줄 간격 28–36px.
- 상품 카드 순서: 사진(1:1) → 분류(작게, 보조색) → 상품명 → 정가(취소선)·할인율(위험색)·판매가(굵게) → 혜택 한 줄.
- 표시: 왼쪽 위 NEW(입고 후 ${S.newDays}일) 또는 베스트 순위 숫자(기준이 있을 때만). 품절은 사진을 흐리게 하고 가격 옆에 "품절".
  할인율은 가격 줄에만 두고 사진 위에 겹쳐 올리지 않습니다.
- 관심상품 하트: 사진 오른쪽 위, 누를 수 있는 영역 44×44px, 담긴 상태는 채운 하트.
- 목록 위 도구: 분류 칩(가로 스크롤) → [필터] [정렬]. 모바일 필터는 아래에서 올라오는 시트, 1024px 이상은 왼쪽 사이드바.
  필터: 가격 3구간, 할인 중, 신상품, 품절 제외. 선택한 필터는 목록 위에 지울 수 있는 칩으로 보여 줍니다.
  정렬: ${Object.entries(sortNames).filter(([k])=>k!=='review').map(([,v])=>v).join(', ')} (후기 많은 순은 실제 후기가 있을 때만)
- 더 보기: 12개씩, "12 / 40개 표시"와 함께 버튼으로 불러옵니다(무한 스크롤 쓰지 않음).
- 검색: 큰 입력창 + 검색 버튼. 입력 전에는 최근 검색어(개별 삭제·전체 삭제)와 추천 검색어, 베스트 4개.
  결과 제목 "‘검색어’ 검색 결과 N개", 상품명 안의 검색어를 강조.
  결과 없음: "‘검색어’ 검색 결과가 없습니다" + 철자 확인 / 단어 줄이기 / 띄어쓰기 바꾸기 안내 + 추천 검색어 + 베스트 4개.
- 장바구니: 전체 선택(선택 수/전체 수)·선택 삭제 → 상품 줄(선택, 사진, 이름·옵션, 가격, 수량 −/+, 줄 합계, 삭제) → 주문 예상 금액(상품 금액, 할인, 배송비, 결제 예정 금액) → 선택 상품 주문 / 전체 주문.
  무료배송 기준이 있으면 "N원 더 담으면 무료배송" 막대. 모바일은 화면 아래에 결제 예정 금액과 주문 버튼을 고정합니다.
  빈 장바구니: "장바구니가 비어 있습니다" + 계속 쇼핑하기 + (관심상품이 있으면) 관심상품 보기 + 베스트 4개.
- 관심상품: 관심상품 / 최근 본 상품 탭, 카드 아래 "장바구니 담기", 빈 화면 문구 "상품의 하트를 누르면 이곳에 모입니다."
- 접근성: 키보드 초점 표시, 아이콘 버튼마다 이름(예: "관심상품 상품명"), 수량 변경과 결과 수는 화면 낭독기에 알림.
`]);
  }
  // Member and order screens are Cafe24 defaults too: ship a settings guide and a design spec, never skin code.
  const memberOn=['login','join','find','my','orders','claim','checkout','done','profile','points'].filter(id=>data.on[id]);
  const M=data.member;
  if(memberOn.length){
    const mk=api.member,SOC=mk?mk.SOCIAL:{},PAY=mk?mk.PAY:{};
    const soc=Object.keys(M.social).filter(k=>M.social[k]).map(k=>SOC[k]||k),pay=Object.keys(M.pay).filter(k=>M.pay[k]).map(k=>PAY[k]||k);
    if(data.on.checkout&&M.pay.bank&&!M.bankInfo)checks.push('주문서: 무통장 입금 계좌');
    if(data.on.claim&&(!M.returnFee||!M.exchangeFee))checks.push('교환·반품: 반품·교환 배송비');
    if(data.on.claim&&!M.returnAddr)checks.push('교환·반품: 반품 받을 주소');
    if(M.social.passport)checks.push('개인정보 처리방침: 쇼핑패스포트 수집 항목 추가');
    const screen={login:'로그인 · /member/login.html',join:'회원가입 · /member/agreement.html (약관 동의부터 시작)',find:'아이디·비밀번호 찾기 · 주소는 스킨에서 확인',
      my:'마이페이지 · /myshop/index.html',orders:'주문 내역·주문 상세 · /myshop/order/list.html',claim:'취소·교환·반품 신청 · 주문 상세에서 들어가는 기본 화면',
      checkout:'주문서 · 주소는 스킨에서 확인',done:'주문 완료 · 주소는 스킨에서 확인',profile:'회원정보 수정·배송 주소록 · 주소는 스킨에서 확인',points:'쿠폰·적립금 · 주소는 스킨에서 확인'};
    text.push(['member/member-guide.txt',`회원·주문 화면 적용 안내 · ${p.brand}

로그인, 회원가입, 마이페이지, 주문서, 주문 내역은 카페24가 기본으로 제공하는 화면입니다. 회원 정보와 결제가 걸린 화면이라 스킨 코드를 이 ZIP에서 바꾸지 않습니다.
여기에는 (1) 카페24 관리자에서 맞출 설정 값과 (2) 스킨 작업 때 지킬 디자인 사양을 적었습니다.
주소는 2026-12 실제 카페24 쇼핑몰에서 확인한 것만 적었고, 나머지는 "스킨에서 확인"으로 남겼습니다.
쇼핑패스포트 로그인은 /protected/member_passport_login.html 화면을 씁니다(확인한 쇼핑몰 기준).

쓰는 화면
${memberOn.map(id=>'- '+screen[id]).join('\n')}

1. 카페24에서 맞출 설정 값 (메뉴 위치는 관리자 메뉴 검색으로 확인)
- 간편 로그인: ${soc.length?soc.join(', '):'쓰지 않음'}
  각 서비스의 개발자 앱 등록과 카페24 연동 설정이 필요합니다. 관리자에서 "SNS 로그인" 또는 "간편 로그인"으로 검색합니다.
- 로그인 화면 첫 배치: ${M.loginFirst==='id'?'아이디 입력 먼저':'간편 로그인 버튼 먼저, 아래에 아이디 입력'}
- 가입 약관: [필수] 이용약관, [필수] 개인정보 수집·이용${M.age14?', [필수] 만 14세 이상':''}${M.marketing?', (선택) 쇼핑 정보 수신(문자·이메일)':''}
  약관 문구는 관리자 이용약관·개인정보 처리방침 설정과 같아야 합니다. [규제 확인 필요] 실제 문구는 운영자가 확인합니다.
- 가입 혜택 문구: ${M.joinPerk||'(없음: 가입 화면에 혜택 줄을 넣지 않습니다)'}
  문구에 적은 쿠폰·적립금은 관리자에서 실제로 "회원가입 시 발급"으로 만들어 두어야 합니다.
- 결제 수단: ${pay.length?pay.join(', '):'(선택 없음)'}
  카페24 PG(전자결제) 계약과 간편결제 신청 상태에 맞춥니다. 계약하지 않은 수단은 주문서에 나오지 않습니다.
${M.pay.bank?'- 무통장 입금 계좌: '+(M.bankInfo||'(비어 있음)')+' / 입금 기한 '+M.bankDays+'일\n  관리자 무통장 입금 계좌 설정과 자동 취소 기한을 같게 맞춥니다.\n':''}- 반품 배송비(편도): ${M.returnFee?M.returnFee.toLocaleString('ko-KR')+'원':'(비어 있음)'} / 교환 배송비(왕복): ${M.exchangeFee?M.exchangeFee.toLocaleString('ko-KR')+'원':'(비어 있음)'}
- 반품 받을 주소: ${M.returnAddr||'(비어 있음)'}
  배송 설정의 반품 주소, 상품 상세의 교환·반품 안내와 같은 값이어야 합니다.

2. 디자인 사양 (스킨 작업 기준)
- 색·서체·반경: pages/common.css 맨 위 .sf-page 변수 값을 그대로 씁니다. 입력칸·버튼 높이는 44px 이상입니다.
- 로그인: 탭 [회원 로그인 | 비회원 주문조회]. ${M.loginFirst==='id'?'아이디·비밀번호 → 로그인 버튼 → 간편 로그인':'간편 로그인 버튼(서비스 고유 색) → "또는 아이디로 로그인" 구분선 → 아이디·비밀번호'} → 아이디 저장 → 아이디 찾기 | 비밀번호 찾기 | 회원가입.
  비밀번호 칸에 보기 버튼(눈 아이콘, 이름 "비밀번호 보기"). 주문서에서 들어오면 아래에 "비회원으로 주문하기"를 둡니다.
  비회원 주문조회: 주문자 이름, 주문번호, 주문 비밀번호.
- 회원가입: 가입 혜택 줄 → 간편 가입 버튼 → 약관 동의(전체 동의 → [필수]/(선택) 항목, 각 항목 "내용 보기") → 회원 정보(아이디 영문 소문자·숫자 4–16자, 비밀번호 8–16자 2종류 이상, 비밀번호 확인, 이름, 휴대폰, 이메일).
  오류는 칸 바로 아래에 빨간 글씨로, 첫 오류 칸으로 초점을 옮깁니다. 전체 동의는 하나라도 풀면 같이 풀립니다.
- 마이페이지: 인사(이름·등급) → 적립금·쿠폰·관심상품 숫자 칸 3개 → 주문 처리 현황(입금 전·배송 준비·배송 중·배송 완료, 최근 3개월) → 최근 주문 2건 → 메뉴(쇼핑 / 혜택 / 내 정보) → 로그아웃.
- 주문 내역: 탭 [주문 | 취소·교환·반품] → 기간 칩 1·3·6개월·전체(기본 3개월) → 주문 카드(날짜·주문번호, 상태 배지, 상품, 결제 금액, 상태별 버튼).
  상태별 버튼: 입금 전 "주문 취소", 결제 완료 "취소 신청", 배송 중 "배송 조회", 배송 완료 "교환·반품 신청"·"후기 쓰기". 640px 이상에서는 버튼을 오른쪽에 모읍니다.
- 주문 상세: 5단계 진행 표시(입금 전 → 결제 완료 → 배송 준비 → 배송 중 → 배송 완료), 무통장이면 계좌·입금 기한 상자, 상품, 배송지, 결제 정보. 1024px 이상은 결제 정보를 오른쪽 열에.
- 취소·교환·반품 신청: 종류(라디오) → 상품 선택 → 사유(필수) → 자세한 내용 → 배송비·보낼 곳 안내 → 환불 예정 금액 → 신청하기. 고객 사유(단순 변심)일 때만 배송비를 뺀 금액을 보여 줍니다.
- 주문서: 주문 상품 → 주문자 → 배송지(주문자와 같음, 저장된 주소 고르기, 우편번호 찾기, 배송 요청) → 할인(쿠폰·적립금) → 결제 수단 → 결제 금액과 필수 동의 → 결제 버튼("N원 결제하기").
  모바일은 결제 금액과 결제 버튼을 화면 아래에 고정, 1024px 이상은 결제 금액 상자를 오른쪽 열에 고정합니다. 비회원은 주문 비밀번호와 [필수] 비회원 개인정보 수집 동의를 추가합니다.
- 주문 완료: "주문이 접수되었습니다" → 주문번호 → (무통장) 계좌·입금 기한 → 주문 요약 → 주문 상세 보기 | 쇼핑 계속하기.
- 회원정보 수정·주소록: 기본 정보 폼, 비밀번호 변경은 접힌 영역, 배송 주소록(기본 배송지 표시, 최대 10개), 맨 아래 회원 탈퇴.
- 쿠폰·적립금: 탭 [쿠폰 | 적립금]. 보유 쿠폰과 받을 수 있는 쿠폰을 나누고, 적립금은 잔액 → 내역 → 적립·사용 기준 순.
- 접근성: 모든 입력칸에 이름표, 필수 표시는 글자("필수")로, 오류는 aria-describedby로 칸과 연결, 상태 변경은 화면 낭독기에 알림.
`]);
  }
  // Brand, guide and legal pages: Cafe24 default screens, so brand/guide ship as content fragments and the legal texts as plain text for the admin.
  const infoOn=['brand','guide','terms','privacy'].filter(id=>data.on[id]);
  if(infoOn.length&&api.info){
    const IK=api.info,I=data.info,BZ=data.biz;
    const ihref=r=>({login:'/member/login.html',orders:'/myshop/order/list.html',terms:'/member/agreement.html',privacy:'/member/privacy.html',guide:'/shopinfo/guide.html',brand:'/shopinfo/company.html'})[r]||'#replace-'+r;
    const ictx={esc:safe,need:()=>'',inPreview:false,static:true,href:ihref,data,shipping:p.shipping,
      image:(value,alt)=>value?'<img src="'+src(value)+'" alt="'+safe(alt)+'" loading="lazy">':'',
      brandInfo:{name:p.brand,headline:p.headline,introduction:p.introduction,story:p.story,storyImage:p.storyImage,address:p.address,hours:p.hours}};
    const frag=(id,label,url)=>{const out=IK.render(id,ictx);if(out)docs.push(['pages/'+id+'.html','<!-- Storefront Studio · '+safe(label)+' · '+url+' 화면 내용 자리에 붙여 넣습니다 -->\n<!-- 공통 CSS(pages/common.css)를 스킨에 먼저 등록해야 모양이 나옵니다. -->\n<div class="sf-page">\n'+out.html+'\n</div>\n']);};
    if(data.on.brand){frag('brand','브랜드 소개','/shopinfo/company.html');if(!I.values.some(v=>v.title))checks.push('브랜드 소개: 지키는 가치 3개');if(!p.headline)checks.push('브랜드 소개: 한 줄 선언(헤드라인)');}
    if(data.on.guide)frag('guide','이용 안내','/shopinfo/guide.html');
    for(const [id,name] of [['terms','이용약관'],['privacy','개인정보 처리방침']]){
      if(!data.on[id])continue;
      const doc=I[id];
      if(!doc.text){checks.push(name+': 본문이 비어 있음');continue;}
      text.push(['info/'+id+'.txt',doc.text+'\n']);
      if(!doc.reviewed)checks.push(name+': 법률 검토 전 초안 (페이지 탭에서 "법률 검토 완료" 체크 전)');
      const left=(doc.text.match(/\[확인 필요[^\]]*\]/g)||[]).length;
      if(left)checks.push(name+': [확인 필요] 표시 '+left+'곳');
    }
    const miss=IK.BIZ_NEEDED.filter(([k])=>!BZ[k]).map(([,v])=>v);
    if(miss.length)checks.push('사업자 정보: '+miss.join(', '));
    const link=IK.ftc(BZ.regNo);
    text.push(['info/info-guide.txt',`브랜드·이용 안내·약관 적용 안내 · ${p.brand}

네 화면 모두 카페24 기본 화면입니다. 주소는 2026-12 실제 카페24 쇼핑몰에서 확인했습니다. 스킨 코드는 바꾸지 않습니다.

1. 브랜드 소개 · /shopinfo/company.html${data.on.brand?'\n   pages/brand.html 내용을 디자인 편집 창에서 회사 소개 화면의 본문 자리에 붙여 넣습니다. 사진은 README 2번대로 먼저 올립니다.':'\n   쓰지 않습니다.'}
2. 이용 안내 · /shopinfo/guide.html${data.on.guide?'\n   pages/guide.html 내용을 이용 안내 화면의 본문 자리에 붙여 넣습니다. 결제 수단, 입금 기한, 배송비, 반품비는 관리자 설정과 같은지 다시 확인합니다.':'\n   쓰지 않습니다.'}
3. 이용약관 · /member/agreement.html${data.on.terms?(I.terms.text?'\n   info/terms.txt 내용을 관리자의 이용약관 설정에 붙여 넣습니다. (메뉴 위치는 관리자에서 "이용약관"으로 검색해 확인)\n   상태: '+(I.terms.reviewed?'법률 검토 완료로 표시됨':'법률 검토 전 초안')+(I.terms.date?' · 시행일 '+I.terms.date:''):'\n   본문이 비어 있습니다.'):'\n   쓰지 않습니다.'}
4. 개인정보 처리방침 · /member/privacy.html${data.on.privacy?(I.privacy.text?'\n   info/privacy.txt 내용을 관리자의 개인정보 처리방침 설정에 붙여 넣습니다. (메뉴 위치는 관리자에서 "개인정보처리방침"으로 검색해 확인)\n   상태: '+(I.privacy.reviewed?'법률 검토 완료로 표시됨':'법률 검토 전 초안')+(I.privacy.date?' · 시행일 '+I.privacy.date:''):'\n   본문이 비어 있습니다.'):'\n   쓰지 않습니다.'}
   간편 로그인·위탁 업체·광고 추적 도구가 바뀌면 처리방침도 같이 고칩니다. 위탁 항목은 2026-09-28부터 바뀐 작성 기준이 있으니 최신 지침을 확인합니다.
5. 푸터 사업자 정보
   스킨 푸터는 관리자의 쇼핑몰 기본 정보 값을 그대로 보여 줍니다. 아래 값을 기본 정보에 입력합니다. (메뉴 위치는 관리자에서 "기본 정보"로 검색해 확인)
   - 상호: ${BZ.name||'(비어 있음)'}
   - 대표자: ${BZ.ceo||'(비어 있음)'}
   - 사업자등록번호: ${BZ.regNo||'(비어 있음)'}
   - 통신판매업 신고번호: ${BZ.mailNo||'(비어 있음)'}
   - 사업장 주소: ${BZ.addr||'(비어 있음)'}
   - 고객센터: ${data.cs.phone||p.phone||'(비어 있음)'}${data.cs.email?' / '+data.cs.email:''}
   - 개인정보 보호책임자: ${BZ.officer||'(비어 있음)'}${BZ.officerMail?' / '+BZ.officerMail:''}
   - 호스팅 제공자: ${BZ.hosting||'(비어 있음)'}
   - 사업자정보확인 링크: ${link||'(사업자등록번호 10자리를 넣으면 만들어집니다)'}
   푸터 링크 순서: 이용약관 · 개인정보 처리방침(굵게) · 이용 안내. [규제 확인 필요] 푸터 표시 의무 항목은 전자상거래법 기준으로 운영자가 확인합니다.
`]);
  }
  const placeholders=[...new Set(docs.map(([,h])=>h.match(/#replace-[a-z0-9-]+/gi)||[]).flat())];
  const couponName=k=>{
    const m=/^coupon-ev-(.+)$/.exec(k),b=/^coupon-b-(\d+)$/.exec(k);
    if(m){const e=data.events.find(x=>x.id===m[1]);return '쿠폰 다운로드 주소 · 이벤트 "'+(e?e.title:m[1])+'"';}
    if(b){const c=data.benefits.coupons[+b[1]];return '쿠폰 다운로드 주소 · 혜택 모음 "'+(c?c.name:b[1])+'"';}
    return '';
  };
  const replaceName=k=>couponName(k)||({notice:'공지사항 게시판 주소',inquiry:'1:1 문의 게시판 주소',qna:'상품 Q&A 게시판 주소',products:'대상 상품 목록(분류나 기획전 진열) 주소'})[k]||k;
  // Promotion banners and the strip banner (mall-design-expert 20 §7–8).
  const promoEvents=events.filter(e=>e.promo&&api.pages.promo&&api.pages.promo.has(e.promo));
  const promoGuide=promoEvents.length?'   - 이벤트 메인 배너: banners 폴더의 PNG를 디자인 → 배너 관리(또는 스킨의 메인 배너 영역)에 올리고 링크를 이벤트 화면 주소로 겁니다. 모바일 1024×1024, PC 1920×650입니다.\n'+
    '     스킨마다 배너를 자르는 비율이 달라 글자는 가운데 60~70% 안에만 넣었습니다. 올린 뒤 PC·모바일에서 잘림을 꼭 확인하세요.\n'+
    '   - 첫 화면 자동 팝업은 쓰지 않습니다. 알릴 내용은 상단 띠 배너 한 줄로 올리고 닫기 버튼을 둡니다.\n'+
    promoEvents.filter(e=>e.promo.strip).map(e=>'     띠 배너 문구: "'+api.pages.promo.stripText(e)+'" → 링크 '+href('event/'+e.id)).join('\n')+
    (promoEvents.some(e=>e.promo.badge)?'\n   - 상품 배지: 대상 상품에 아이콘(상품 → 상품 아이콘 관리)으로 '+[...new Set(promoEvents.map(e=>e.promo.badge).filter(Boolean))].map(b=>'"'+b+'"').join(', ')+' 표시를 붙이고 행사가 끝나면 뗍니다.':''):'';
  const guide=`카페24 공용 페이지 적용 안내
${p.brand}

이 ZIP은 "페이지별 적용 안내 + 공통 CSS" 방식입니다. 스킨 코드를 바꾸지 않습니다.
메뉴 이름은 2026-12 카페24 고객센터 안내를 기준으로 적었습니다. 관리자 버전에 따라 이름이 다르면 관리자 메뉴 검색을 쓰세요.

1. 공통 CSS 등록 (한 번만)
   디자인 관리 → 스마트디자인 → 편집용으로 복사한 스킨의 "디자인 편집" 창에서 스킨의 공통 CSS 파일을 엽니다.
   pages/common.css 내용을 파일 맨 아래에 붙여 넣고 저장합니다. PC와 모바일 스킨을 따로 쓰면 두 스킨에 모두 넣습니다.
   규칙이 .sf-page 안쪽에만 적용되어 기존 화면은 바뀌지 않습니다. 상품 상세 ZIP의 detail/common.css와 함께 써도 서로 겹치지 않습니다.
2. 사진 올리기
   ${files.length?root+' 안의 사진을 파일 관리(FTP 또는 웹FTP)에서 /'+root+' 경로로 올립니다.':'올릴 사진이 없습니다.'}
3. 화면 추가 (파일마다)
   디자인 편집 창에서 "화면 추가"로 /studio/ 폴더 아래 같은 이름의 화면을 만들고, 화면 내용 자리에 해당 pages 파일 내용을 붙여 넣습니다.
   이름을 그대로 쓰면 페이지끼리의 링크가 맞습니다. 메뉴나 배너에서 이 주소로 연결합니다.
   스마트디자인 Easy는 빈 화면 추가를 지원하지 않습니다. Easy를 쓰면 이벤트는 게시판(이벤트용)에 글로 올리고 HTML 내용을 본문에 붙여 넣습니다.
${made.filter(x=>x[3]).map(([file,url,label])=>'   - pages/'+file+' → '+url+' · '+label).join('\n')||'   - 만들 화면이 없습니다. 페이지 탭에서 내용을 넣으세요.'}
4. 바꿔 넣을 링크
   HTML 안의 아래 자리 표시 주소를 실제 주소로 바꿉니다. 바꾸지 않으면 눌러도 이동하지 않습니다.
${placeholders.map(x=>'   - '+x+' → '+replaceName(x.slice(9))).join('\n')||'   - 없음'}
5. 카페24에서 실제로 설정할 것
   - 쿠폰: 프로모션 → 쿠폰 관리 → 쿠폰 만들기. 고객이 받는 쿠폰은 발급 구분을 "고객 다운로드 발급"으로 만들고, 그 다운로드 주소를 쿠폰 버튼 링크로 씁니다.
   - 회원 등급: 쇼핑몰 설정 → 고객 설정 → 회원 정책 설정 → 회원 등급 관리. 혜택 모음 화면의 등급 이름·조건·혜택과 같게 맞춥니다.
   - 적립금: 적립 비율과 사용 조건을 관리자 적립금 설정에서 정하고 혜택 모음의 안내 문구와 맞춥니다. (메뉴 위치는 관리자에서 "적립금"으로 검색해 확인)
   - 고객센터 정보: 쇼핑몰 기본 정보의 고객센터 연락처·운영 시간을 고객센터 화면과 같게 맞춥니다. (메뉴 위치는 관리자에서 "고객센터"로 검색해 확인)
${promoGuide?promoGuide+'\n':''}   - 공지사항·FAQ·후기·1:1 문의·상품 Q&A: 카페24 기본 게시판을 씁니다. 게시판 → 게시판 관리에서 사용 여부를 정하고 "글쓰기"로 boards 폴더의 글을 올립니다. 공지 고정은 게시판 관리의 "공지글"로 지정합니다.
6. 쇼핑 화면${shopOn.length?' ('+shopOn.map(id=>({shop:'상품 목록',search:'검색',best:'베스트',new:'신상품',cart:'장바구니',wish:'관심상품'})[id]).join(', ')+')':''}
   ${shopOn.length?'카페24 기본 화면을 씁니다. shop/shop-guide.txt의 설정 값을 카페24에 맞추고, 디자인 사양은 스킨 작업 때 기준으로 씁니다.':'쓰지 않습니다.'}
7. 브랜드·이용 안내·약관${infoOn.length?' ('+infoOn.length+'개)':''}
   ${infoOn.length?'info/info-guide.txt 순서대로 회사 소개·이용 안내 화면에 pages/brand.html·guide.html을 붙이고, 약관·처리방침 글과 사업자 정보를 관리자에 입력합니다.':'쓰지 않습니다.'}
8. 회원·주문 화면${memberOn.length?' ('+memberOn.length+'개)':''}
   ${memberOn.length?'카페24 기본 화면을 씁니다. member/member-guide.txt의 설정 값(간편 로그인, 약관, 결제 수단, 교환·반품)을 관리자에서 맞추고, 디자인 사양은 스킨 작업 때 기준으로 씁니다.':'쓰지 않습니다.'}
9. 확인
   PC와 모바일에서 각 화면의 사진, 줄바꿈, 펼침형 질문, 버튼 링크를 확인합니다.
   이벤트 기간이 끝나면 목록 화면에서 내리거나 이 ZIP을 다시 만들어 목록 파일을 바꿉니다. 종료된 이벤트는 이 ZIP에 넣지 않았습니다.

게시판에 올릴 글
${text.filter(([f])=>f.startsWith('boards/')).map(([f])=>'- '+f).join('\n')||'- 없음'}

적용 안내 (기본 화면 설정·디자인 사양)
${text.filter(([f])=>!f.startsWith('boards/')).map(([f])=>'- '+f).join('\n')||'- 없음'}

납품 전 확인
${checks.map(x=>'- '+x).join('\n')||'- 없음'}
`;
  return [['README.txt','\ufeff'+guide],['pages/common.css',pagesCommonCss(p)],...docs,...text.map(([f,t])=>[f,'\ufeff'+t]),...files];
}
document.addEventListener('click',async event=>{
  if(event.target.id!=='export-cafe-pages')return;
  const status=byId('cafe-pages-status'),p=active();
  status.className='cafe-error';
  if(!p.brand.trim()){status.textContent='브랜드 탭에 브랜드명을 입력한 후 다시 시도하세요.';return;}
  try{
    const list=cafePageFiles(p);
    // Event banner PNGs are drawn on a canvas, so they join the ZIP after the text files.
    if(window.StudioPromoBanner){status.className='';status.textContent='배너 이미지를 그리는 중입니다…';
      list.push(...await StudioPromoBanner.files(p,'banners/'));}
    download(packFiles(list),'cafe24-pages.zip','application/zip');
    status.className='';status.textContent='ZIP을 생성했습니다. README.txt에서 화면 추가와 링크 바꾸기 순서를 확인하세요.';
  }catch{status.textContent='ZIP 생성에 실패했습니다. 페이지 탭의 사진을 확인한 후 다시 시도하세요.';}
});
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
