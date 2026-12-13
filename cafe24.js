'use strict';
function renderCafe24(project){
  return '<section class="cafe-panel" aria-labelledby="cafe-title"><h3 id="cafe-title">카페24 스마트디자인</h3>'+
    '<p>반응형 메인 영역과 스타일, 이미지, 등록 웹폰트, 적용 안내를 ZIP으로 저장합니다. 기존 스킨의 편집용 소스입니다.</p>'+
    field('cafeSequence','메인 진열 번호',project.cafeSequence,{type:'number',max:99999})+
    '<p class="hint">관리자에서 사용할 메인 진열 모듈 번호를 확인하세요. 상품·가격·품절은 카페24 데이터를 사용합니다. 상세·주문은 기존 스킨을 유지합니다.</p>'+
    '<p class="hint">홈 레이아웃을 카페24용으로 조정합니다. 시안의 필터·정렬·비교 기능과 이벤트 팝업은 제외됩니다.</p>'+
    '<button type="button" class="button" id="export-cafe">카페24 메인 ZIP 다운로드</button>'+
    '<p id="cafe-status" role="status"></p></section>';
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
#sf-home{--body:${t.body};--sf-page:${t.page};--sf-wash:${t.wash};--sf-ink:${t.ink};--sf-accent:${t.accent};--sf-gap:${t.space};--sf-radius:${t.radius};
  max-width:1440px;margin:0 auto;padding:clamp(12px,3vw,44px);color:var(--sf-ink);background:var(--sf-page);font:${t.bodySize}/1.65 var(--body);word-break:keep-all;overflow-wrap:anywhere;text-align:left}
#sf-home *{box-sizing:border-box;min-width:0}
#sf-home a{color:inherit;text-decoration:none}
#sf-home a:focus-visible{outline:3px solid var(--sf-accent);outline-offset:2px}
#sf-home .sf-hero,#sf-home .sf-story{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);background:var(--sf-wash);border-radius:var(--sf-radius);overflow:hidden;align-items:center}
#sf-home .sf-copy{padding:clamp(20px,4vw,64px)}
#sf-home .sf-copy:only-child{grid-column:1/-1}
#sf-home .sf-copy p{white-space:pre-line;font:inherit;color:inherit;margin:12px 0}
#sf-home .sf-copy h2{margin:0;color:inherit;font:600 clamp(2rem,4vw,4rem)/1.22 ${t.heading};zoom:${t.titleScale}}
#sf-home .sf-cta{display:inline-block;background:var(--sf-accent);color:${t.onAccent};font:600 1rem/1.5 var(--body);padding:12px 20px;border-radius:var(--sf-radius);margin:12px 0 0}
#sf-home .sf-photo{width:100%;height:100%;max-height:560px;object-fit:cover;display:block}
#sf-home .sf-story,#sf-home #sf-products{margin-top:clamp(24px,5vw,72px)}
#sf-home .sf-story h2,#sf-home #sf-products h2{color:inherit;font:600 1.65rem/1.4 ${t.heading}}
#sf-home .sf-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--sf-gap);margin:16px 0 0;padding:0;list-style:none}
#sf-home .sf-product{display:block;float:none;width:auto;margin:0;padding:0;font-variant-numeric:tabular-nums}
#sf-home .sf-thumb{width:100%;display:block;aspect-ratio:1;height:auto;object-fit:cover;border-radius:var(--sf-radius);margin-bottom:10px}
#sf-home .sf-name{display:block;font-weight:600}
#sf-home .sf-price{display:inline-block;margin-right:8px}
#sf-home .strike{text-decoration:line-through}
#sf-home .displaynone{display:none!important}
#sf-home.sf-panorama .sf-hero{position:relative;min-height:54vh;background:var(--sf-ink)}
#sf-home.sf-panorama .sf-copy:first-child:not(:only-child){position:relative;z-index:1;background:var(--sf-page);margin:5%;border-radius:var(--sf-radius)}
#sf-home.sf-panorama .sf-hero .sf-photo{position:absolute;inset:0;max-height:none}
#sf-home.sf-panorama .sf-hero .sf-copy:only-child{background:var(--sf-page)}
#sf-home.sf-journal .sf-hero{grid-template-columns:1fr;background:transparent;text-align:center}
#sf-home.sf-journal .sf-photo{max-height:450px}
#sf-home.sf-browse .sf-grid{grid-template-columns:repeat(4,minmax(0,1fr))}
#sf-home.sf-browse .sf-hero{background:var(--sf-accent);color:${t.onAccent}}
#sf-home.sf-browse .sf-cta{color:var(--sf-accent);background:${t.onAccent}}
#sf-home.sf-list .sf-grid,#sf-home.sf-guide .sf-grid{grid-template-columns:1fr}
#sf-home.sf-list .sf-product,#sf-home.sf-guide .sf-product{display:grid;grid-template-columns:clamp(72px,14vw,144px) 1fr;gap:var(--sf-gap);padding:12px 0;border-bottom:1px solid var(--sf-ink);align-items:center}
#sf-home.sf-guide .sf-product{background:var(--sf-wash);padding:16px;border:0;border-radius:var(--sf-radius)}
#sf-home.sf-guide .sf-grid{list-style:decimal;counter-reset:guide}
#sf-home.sf-guide .sf-info:before{counter-increment:guide;content:counter(guide,decimal-leading-zero);color:var(--sf-accent);font-weight:bold}
#sf-home.sf-compare .sf-grid,#sf-home.sf-mosaic .sf-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
#sf-home.sf-compare .sf-info{padding:12px 0;border-top:1px solid var(--sf-ink)}
#sf-home.sf-mosaic .sf-product:nth-child(3n+1),#sf-home.sf-spotlight .sf-product:first-child{grid-column:1/-1}
#sf-home.sf-mosaic .sf-product:nth-child(3n+1) .sf-thumb,#sf-home.sf-spotlight .sf-product:first-child .sf-thumb{object-fit:contain;max-height:480px;background:var(--sf-wash)}
#sf-home.sf-collection .sf-grid{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;padding:6px}
#sf-home.sf-collection .sf-product{flex:0 0 clamp(210px,32%,480px);scroll-snap-align:start}
@media(max-width:760px){
  #sf-home .sf-hero,#sf-home .sf-story{grid-template-columns:1fr}
  #sf-home .sf-hero .sf-photo{grid-row:${p.mobileOrder==='image'?1:2};height:auto;aspect-ratio:1.45}
  #sf-home.sf-panorama .sf-hero .sf-photo{height:100%;aspect-ratio:auto}
  #sf-home.sf-panorama .sf-hero .sf-copy{align-self:${p.mobileOrder==='image'?'end':'start'}}
  #sf-home .sf-grid,#sf-home.sf-browse .sf-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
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
  ${p.template==='journal'?about+'\n'+catalog:catalog+'\n'+about}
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
