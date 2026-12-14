'use strict';
// Product import from a CSV file (Cafe24 상품 엑셀, Smartstore or any sheet saved as CSV), without
// any API: columns are matched by name, the worker can change the match, and photos chosen with
// the file are linked by file name.
(function(root){
  // Each target: label, column-name hints (compared without spaces and brackets, case-insensitive).
  const targets=[
    ['name','상품명 (필수)',['상품명','상품이름','productname','name','title']],
    ['price','판매가',['판매가','판매가격','가격','price','saleprice']],
    ['listPrice','정가 (소비자가)',['소비자가','정가','시중가','listprice','retailprice']],
    ['category','분류',['상품분류','분류','카테고리','category']],
    ['volume','용량 · 규격',['용량','규격','중량','사이즈','volume']],
    ['description','상품 소개',['상품요약설명','요약설명','상품간략설명','간략설명','상품설명','설명','description','summary']],
    ['opt','옵션',['옵션입력','옵션','options','option']],
    ['soldOut','판매 상태 · 품절',['품절여부','품절','판매상태','판매여부','soldout']],
    ['model','모델명',['모델명','model']],
    ['maker','제조자 · 수입자',['제조사','제조자','수입자','브랜드','maker','manufacturer']],
    ['madeIn','제조국 · 원산지',['원산지','제조국','madein','origin']],
    ['image','사진 파일 이름',['이미지등록상세','이미지등록목록','대표이미지','상세이미지','목록이미지','이미지','image']],
    ['code','상품 코드',['자체상품코드','상품코드','상품번호','code','sku']]
  ];
  const squash=text=>String(text||'').toLowerCase().replace(/[\s()[\]{}_\-·.:]/g,'');

  // RFC 4180 CSV (quotes, doubled quotes, line breaks in quotes); tab-separated when the header has tabs and no commas.
  function parse(text){
    text=text.replace(/^﻿/,'');
    const first=text.slice(0,text.search(/\r?\n/)>=0?text.search(/\r?\n/):text.length);
    const sep=first.includes('\t')&&!first.includes(',')?'\t':',';
    const rows=[];let row=[],cell='',quoted=false;
    for(let i=0;i<text.length;i++){
      const c=text[i];
      if(quoted){
        if(c==='"'){if(text[i+1]==='"'){cell+='"';i++;}else quoted=false;}
        else cell+=c;
      }else if(c==='"'&&cell==='')quoted=true;
      else if(c===sep){row.push(cell);cell='';}
      else if(c==='\n'||c==='\r'){
        if(c==='\r'&&text[i+1]==='\n')i++;
        row.push(cell);cell='';
        if(row.some(v=>v.trim()))rows.push(row);
        row=[];
      }else cell+=c;
    }
    row.push(cell);if(row.some(v=>v.trim()))rows.push(row);
    return rows;
  }
  // UTF-8 first; Korean Excel and Cafe24 files are often EUC-KR (CP949).
  function decode(buffer){
    try{return new TextDecoder('utf-8',{fatal:true}).decode(buffer);}
    catch{return new TextDecoder('euc-kr').decode(buffer);}
  }
  function guess(header){
    const used=new Set(),map={};
    for(const [key,,hints] of targets){
      let best=-1,score=0;
      header.forEach((name,i)=>{
        if(used.has(i))return;
        const n=squash(name);
        hints.forEach((hint,rank)=>{
          if(/번호|no$/.test(n)&&!/번호|no$/.test(hint))return; // "상품분류 번호" holds ids, not names
          const s=n===hint?100-rank:n.startsWith(hint)?60-rank:n.includes(hint)?30-rank:0;
          if(s>score){score=s;best=i;}
        });
      });
      // An exact name beats a prefix, which beats a partial match: "상품명" wins over "영문 상품명".
      if(best>=0){map[key]=best;used.add(best);}
    }
    return map;
  }
  const number=value=>{const n=Number(String(value||'').replace(/[^\d.]/g,''));return Number.isFinite(n)?Math.round(n):0;};
  const plain=value=>String(value||'').replace(/<br\s*\/?>/gi,'\n').replace(/<\/p>/gi,'\n').replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/\n{3,}/g,'\n\n').trim();
  // Cafe24 option text such as 색상{빨강|파랑}//사이즈{S|M}, or 색상:빨강,파랑 / 사이즈:S,M.
  function options(value){
    const text=String(value||'').trim();
    if(!text)return [];
    const braces=[...text.matchAll(/([^{}/|]+?)\s*\{([^}]*)\}/g)].map(m=>[m[1].trim(),m[2].split('|')]);
    const pairs=braces.length?braces:text.split(/\/\/|\n|;/).map(part=>part.split(/[:=]/)).filter(p=>p.length>1).map(([n,v])=>[n.trim(),v.split(/[,|]/)]);
    return pairs.map(([name,values])=>[name.slice(0,20),values.map(v=>v.trim()).filter(Boolean).slice(0,12).join(', ').slice(0,300)]).filter(([n,v])=>n&&v).slice(0,2);
  }
  // A "판매상태/판매여부" column says whether the item is on sale (N = not on sale); a "품절" column says sold out (Y).
  const isSoldOut=(value,saleColumn)=>{
    const v=String(value||'').trim();
    return saleColumn?/^(n|no|false|0|판매안함|판매중지|품절)$/i.test(v):/^(y|yes|true|1|품절)$/i.test(v);
  };
  const base=value=>String(value||'').split(/[\\/]/).pop().replace(/\?.*$/,'').replace(/\.[a-z0-9]+$/i,'').toLowerCase();

  // Turns rows into product objects.
  function products(rows,map,industry){
    const header=rows[0]||[];
    const soldHeader=map.soldOut>=0?squash(header[map.soldOut]):'';
    const saleColumn=/판매상태|판매여부/.test(soldHeader);
    const at=(row,key)=>map[key]>=0&&map[key]!==undefined?String(row[map[key]]??'').trim():'';
    return rows.slice(1).map(row=>{
      const name=at(row,'name');
      if(!name)return null;
      const opts=options(at(row,'opt'));
      const product={name:name.slice(0,100),price:number(at(row,'price')),listPrice:number(at(row,'listPrice')),
        category:at(row,'category').split(/[>|,]/).pop().trim().slice(0,60),volume:at(row,'volume').slice(0,60),
        description:plain(at(row,'description')).slice(0,1600),model:at(row,'model').slice(0,600),maker:at(row,'maker').slice(0,600),
        soldOut:isSoldOut(at(row,'soldOut'),saleColumn),
        imageKey:base(at(row,'image')),code:at(row,'code').slice(0,60)};
      if(industry==='food')product.origin=at(row,'madeIn').slice(0,600);else product.madeIn=at(row,'madeIn').slice(0,600);
      if(opts[0]){product.opt1=opts[0][0];product.opt1Values=opts[0][1];}
      if(opts[1]){product.opt2=opts[1][0];product.opt2Values=opts[1][1];}
      if(product.listPrice<=product.price)product.listPrice=0;
      return product;
    }).filter(Boolean);
  }
  // Photo match: file name equals the image column name, or starts with the product code.
  function matchPhotos(list,files){
    const byName=new Map(files.map(f=>[base(f.name),f]));
    return list.map(p=>{
      if(p.imageKey&&byName.has(p.imageKey))return byName.get(p.imageKey);
      const code=p.code&&p.code.toLowerCase();
      return code?files.find(f=>base(f.name)===code||base(f.name).startsWith(code+'_')||base(f.name).startsWith(code+'-'))||null:null;
    });
  }
  root.StudioCsv={targets,parse,decode,guess,products,options,matchPhotos};
})(typeof window!=='undefined'?window:globalThis);

// Dashboard dialog.
(function(){
  if(typeof document==='undefined'||!document.getElementById('csv-import'))return;
  const C=StudioCsv,dialog=byId('csv-import');
  let rows=[],map={},photos=[];
  const columnOptions=selected=>'<option value="-1">사용 안 함</option>'+(rows[0]||[]).map((name,i)=>'<option value="'+i+'"'+(i===selected?' selected':'')+'>'+esc(name||'(빈 이름) '+(i+1)+'열')+'</option>').join('');
  function render(){
    const box=byId('csv-body');
    if(!rows.length){box.innerHTML='';return;}
    const project=active();
    const list=C.products(rows,map,project.industry);
    const room=40;
    box.innerHTML='<h3>2. 항목 짝짓기</h3><p class="hint">열 이름을 보고 자동으로 짝지었습니다. 틀린 곳만 바꾸세요. 상품 행 '+(rows.length-1)+'개 중 상품명이 있는 '+list.length+'개를 불러옵니다.</p>'+
      '<div class="csv-map">'+C.targets.map(([key,label])=>'<label class="field" for="csv-'+key+'">'+esc(label)+'<select id="csv-'+key+'" data-csv-map="'+key+'">'+columnOptions(map[key]??-1)+'</select></label>').join('')+'</div>'+
      '<h3>3. 미리보기</h3>'+(list.length?'<div class="csv-table" tabindex="0" role="region" aria-label="불러올 상품 미리보기"><table><thead><tr><th>상품명</th><th>판매가</th><th>정가</th><th>분류</th><th>옵션</th><th>품절</th></tr></thead><tbody>'+
        list.slice(0,6).map(p=>'<tr><td>'+esc(p.name)+'</td><td>'+(p.price?won(p.price):'<span class="csv-miss">없음</span>')+'</td><td>'+(p.listPrice?won(p.listPrice):'')+'</td><td>'+esc(p.category)+'</td><td>'+esc([p.opt1&&p.opt1+': '+p.opt1Values,p.opt2&&p.opt2+': '+p.opt2Values].filter(Boolean).join(' / '))+'</td><td>'+(p.soldOut?'품절':'')+'</td></tr>').join('')+
        '</tbody></table></div>'+(list.length>6?'<p class="hint">외 '+(list.length-6)+'개</p>':''):'<p class="csv-miss">상품명 열을 골라야 불러올 수 있습니다.</p>')+
      '<h3>4. 사진 (선택)</h3><p class="hint">사진 파일을 여러 개 고르면 "사진 파일 이름" 열의 이름이나 상품 코드로 시작하는 파일 이름으로 연결합니다. 긴 변 1600px로 줄여 저장합니다.</p>'+
      '<div class="actions"><button type="button" class="button" id="csv-photo-pick">사진 파일 고르기</button><span class="hint" id="csv-photo-note">'+(photos.length?photos.length+'장 선택 · '+C.matchPhotos(list,photos).filter(Boolean).length+'개 상품에 연결':'고른 사진 없음')+'</span></div>'+
      '<h3>5. 넣기</h3><p class="hint">한 프로젝트에 상품은 최대 '+room+'개입니다. 지금 '+project.products.length+'개 있습니다.</p>'+
      '<div class="actions"><button type="button" class="button primary" data-csv-apply="append"'+(list.length&&project.products.length<room?'':' disabled')+'>뒤에 추가</button>'+
      '<button type="button" class="button" data-csv-apply="replace"'+(list.length?'':' disabled')+'>기존 상품을 모두 바꾸기</button></div>';
  }
  async function readFile(file){
    const status=byId('csv-status');
    if(/\.xlsx?$/i.test(file.name)){status.textContent='엑셀 파일은 바로 읽을 수 없습니다. 엑셀에서 "다른 이름으로 저장 → CSV UTF-8(쉼표로 분리)"로 저장한 파일을 고르세요.';return;}
    if(file.size>20*1024*1024){status.textContent='20 MB 이하 CSV 파일만 읽을 수 있습니다.';return;}
    if(!/\.(csv|txt)$/i.test(file.name)){status.textContent='CSV 파일(.csv)을 고르세요.';return;}
    const text=C.decode(await file.arrayBuffer());
    if(/\u0000/.test(text.slice(0,4000))){status.textContent='글자 파일이 아닙니다. CSV 파일을 고르세요.';return;}
    rows=C.parse(text);
    if(rows.length<2){rows=[];status.textContent='상품 행을 찾지 못했습니다. 첫 줄이 열 이름인 CSV 파일인지 확인하세요.';render();return;}
    map=C.guess(rows[0]);photos=[];
    status.textContent=file.name+' · 열 '+rows[0].length+'개, 행 '+(rows.length-1)+'개를 읽었습니다.';
    render();
  }
  async function apply(mode){
    const project=active();
    const list=C.products(rows,map,project.industry);
    if(!list.length)return;
    if(mode==='replace'&&project.products.some(p=>p.name)&&!confirm('지금 상품 '+project.products.length+'개를 지우고 CSV 상품으로 바꿀까요? 사진과 스토리 블록도 함께 지워집니다.'))return;
    const keep=mode==='replace'?[]:project.products;
    const room=Math.max(0,40-keep.length),take=list.slice(0,room);
    const files=C.matchPhotos(take,photos);
    const status=byId('csv-status');
    let linked=0;
    for(let i=0;i<take.length;i++){
      if(!files[i])continue;
      status.textContent='사진 줄이는 중… '+(i+1)+' / '+take.length;
      try{take[i].image=await resizedImage(files[i]);linked++;}catch{}
    }
    const fresh=take.map(({imageKey,code,...p})=>({...p,id:uid(),blocks:[]}));
    project.products=[...keep,...fresh];
    productId=fresh[0]?.id||productId;
    log(project,'CSV 상품 '+fresh.length+'개 '+(mode==='replace'?'교체':'추가'));
    dialog.close();
    renderEditor();refreshRecord(project);
    const noPhoto=fresh.length-linked;
    report('CSV에서 상품 '+fresh.length+'개를 불러왔습니다.'+(linked?' 사진 '+linked+'장 연결.':'')+(noPhoto?' 사진 없는 상품 '+noPhoto+'개는 상품 탭에서 사진을 넣으세요.':'')+(list.length>take.length?' 최대 40개라 '+(list.length-take.length)+'개는 넣지 못했습니다.':''));
  }
  document.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button)return;
    if(button.id==='csv-open'){rows=[];map={};photos=[];byId('csv-status').textContent='';byId('csv-file').value='';render();dialog.showModal();byId('csv-pick').focus();}
    if(button.id==='csv-pick')byId('csv-file').click();
    if(button.id==='csv-photo-pick')byId('csv-photos').click();
    if(button.id==='close-csv')dialog.close();
    if(button.dataset.csvApply)apply(button.dataset.csvApply);
  });
  document.addEventListener('change',event=>{
    const t=event.target;
    if(t.id==='csv-file'&&t.files[0])readFile(t.files[0]);
    if(t.id==='csv-photos'){photos=[...t.files].filter(f=>/^image\/(jpeg|png|webp)$/.test(f.type)&&f.size<=12*1024*1024);t.value='';render();}
    if(t.dataset.csvMap){map[t.dataset.csvMap]=Number(t.value);render();byId('csv-'+t.dataset.csvMap)?.focus();}
  });
  dialog.addEventListener('close',()=>byId('csv-open')?.focus());
})();
