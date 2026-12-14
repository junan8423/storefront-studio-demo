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
    '<p>상품마다 스토리 블록과 상세 콘텐츠를 상세 템플릿('+esc(api.detailTemplates.find(t=>t.id===project.detailTemplate).name)+') 구성으로 HTML 파일과 사진으로 저장합니다. 상품 등록 화면 상세 설명의 HTML 입력에 붙여 넣는 용도입니다.</p>'+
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
// Product description fragments for the Cafe24 product editor. Inline styles only, because
// the description editor may strip style blocks; rows wrap on their own on small screens.
function cafeDetailFiles(project){
  const p=api.normalize(project),t=api.tokens(p);
  const layout=p.detailTemplate,concept=layout.split('-')[0];
  const root='web/upload/studio-'+(p.id||'home').slice(0,36)+'/detail/';
  const files=[],pages=[],docs=[];
  const safe=s=>esc(s).replaceAll('{','&#123;').replaceAll('}','&#125;');
  const text=s=>s?s.split(/\n{2,}/).map(part=>'<p style="margin:0 0 12px;color:'+t.muted+';white-space:normal">'+safe(part).replaceAll('\n','<br>')+'</p>').join(''):'';
  const title=(s,size)=>s?'<h3 style="margin:0 0 10px;color:'+t.ink+';font:'+t.headingWeight+' '+size+'/1.35 '+t.heading+'">'+safe(s)+'</h3>':'';
  const kind=api.industries[p.industry];
  p.products.filter(x=>x.name.trim()).forEach((product,index)=>{
    const slug=String(index+1).padStart(2,'0')+'-'+(product.id.replace(/[^a-z0-9-]/gi,'').slice(0,40)||'product');
    const img=(data,n,alt,style)=>{
      if(!data)return '';
      const ext=data.slice(5,data.indexOf(';')).split('/')[1].replace('jpeg','jpg');
      const file=root+slug+'-'+n+'.'+ext;
      files.push([file,Uint8Array.from(atob(data.split(',')[1]),c=>c.charCodeAt(0))]);
      return '<img src="/'+file+'" alt="'+safe(alt)+'" style="display:block;width:100%;height:auto;'+(style||'')+'">';
    };
    const blocks=product.blocks.filter(b=>b.title||b.text||b.image);
    const photo=(b,i,style)=>img(b.image,i+1,b.title||product.name+' 상세 사진 '+(i+1),style);
    const radius='border-radius:'+t.rMd+';';
    let body='';
    if(concept==='story'&&layout==='story-a'){
      body=blocks.map((b,i)=>'<div style="margin:0 0 56px;text-align:center">'+photo(b,i,radius)+'<div style="max-width:600px;margin:20px auto 0">'+title(b.title,'26px')+text(b.text)+'</div></div>').join('');
    }else if(layout==='story-b'){
      body=blocks.map((b,i)=>'<div style="display:flex;flex-wrap:wrap;'+(i%2?'flex-direction:row-reverse;':'')+'gap:24px;align-items:center;margin:0 0 48px">'+
        (b.image?'<div style="flex:1 1 280px">'+photo(b,i,radius)+'</div>':'')+'<div style="flex:1 1 280px">'+title(b.title,'22px')+text(b.text)+'</div></div>').join('');
    }else if(concept==='gallery'){
      body='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax('+(layout==='gallery-a'?'100%':'260px')+',1fr));gap:16px">'+blocks.map((b,i)=>'<div>'+photo(b,i,radius+(layout==='gallery-b'?'aspect-ratio:4/3;object-fit:cover;':''))+
        (b.title||b.text?'<div style="padding:12px 0 8px">'+title(b.title,'18px')+text(b.text)+'</div>':'')+'</div>').join('')+'</div>';
    }else if(layout==='use-a'){
      body='<ol style="list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:24px">'+blocks.map((b,i)=>'<li>'+photo(b,i,radius+'margin-bottom:12px;aspect-ratio:4/3;object-fit:cover;')+
        '<span style="display:inline-block;width:30px;height:30px;line-height:30px;text-align:center;border-radius:50%;background:'+t.accent+';color:'+t.onAccent+';font-weight:700;margin-bottom:8px">'+(i+1)+'</span>'+title(b.title,'18px')+text(b.text)+'</li>').join('')+'</ol>';
    }else if(layout==='use-b'){
      body='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px">'+blocks.map((b,i)=>'<div style="border:1px solid '+t.line+';'+radius+'overflow:hidden;background:#fff">'+photo(b,i,'aspect-ratio:4/3;object-fit:cover;')+
        '<div style="padding:16px 18px">'+title(b.title,'18px')+text(b.text)+'</div></div>').join('')+'</div>';
    }else{
      body=blocks.map((b,i)=>'<div style="margin:0 0 40px">'+photo(b,i,radius+'margin-bottom:16px;')+title(b.title,'20px')+text(b.text)+'</div>').join('');
    }
    const sections=Object.entries(kind.sections).filter(([key])=>product[key]&&key!=='faq').map(([key,label])=>
      '<div style="padding:20px 0;border-top:1px solid '+t.line+'">'+title(label,'18px')+text(product[key])+'</div>').join('');
    const faq=product.faq?'<div style="padding:20px 0;border-top:1px solid '+t.line+'">'+title(kind.sections.faq||'자주 묻는 질문','18px')+text(product.faq)+'</div>':'';
    const sizeGuide=product.sizeGuide?'<div style="padding:20px 0;border-top:1px solid '+t.line+'">'+title(api.infoLabels.sizeGuide,'18px')+text(product.sizeGuide)+'</div>':'';
    const html='<!-- Storefront Studio product description: '+safe(product.name)+' -->\n'+
      '<div class="sf-detail" style="max-width:860px;margin:0 auto;padding:24px 16px;color:'+t.ink+';font:16px/1.7 '+t.body+';word-break:keep-all;overflow-wrap:anywhere;text-align:left">\n'+
      (body||'')+(sections||faq||sizeGuide?'<div style="margin-top:24px">'+sections+sizeGuide+faq+'</div>':'')+'\n</div>\n';
    pages.push([slug,product.name,blocks.length,!!(body||sections||faq||sizeGuide)]);
    docs.push(['detail/'+slug+'.html',html]);
  });
  const template=api.detailTemplates.find(x=>x.id===layout);
  const guide=`카페24 상품 상세 설명 적용 안내
${p.brand} · ${template.name}

1. ${files.some(([path])=>path.startsWith('web/'))?'압축을 풀고 '+root+' 안의 사진을 카페24 파일 관리에서 /'+root+' 경로로 올리세요. 경로를 바꾸면 HTML 파일의 사진 주소도 같이 바꾸세요.':'올릴 사진이 없습니다. 상품 탭에서 스토리 블록에 사진을 넣으면 함께 저장됩니다.'}
2. 상품 관리 → 상품 수정 → 상품 상세 설명에서 HTML 입력으로 바꾼 뒤, 해당 상품의 detail 폴더 파일 내용을 붙여 넣으세요. PC와 모바일 상세 설명을 따로 쓰는 경우 두 곳에 모두 넣으세요.
3. 가격, 옵션, 구매 버튼, 상품 정보 고시, 배송·교환 안내는 이 파일에 넣지 않았습니다. 카페24 상품 정보와 공통 정보 설정을 쓰세요.
4. 서체는 쇼핑몰 스킨 서체를 따르며, 스킨에 없으면 기본 서체로 보입니다. 저장 후 PC와 모바일 상품 화면에서 사진, 줄바꿈, 간격을 확인하세요.

상품별 파일
${pages.map(([slug,name,count,filled])=>'- detail/'+slug+'.html · '+name+' · 스토리 블록 '+count+'개'+(filled?'':' (내용 없음)')).join('\n')}
`;
  return [['README.txt','\ufeff'+guide],...docs,...files];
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
