'use strict';
// Detail section editor in the product tab, and the "add section" picker with live shape previews.
// Uses studio.js globals: api, byId, esc, active, editor, frame, productId, kindOf, renderEditor, refreshRecord, report, resizedImage, fileAsDataUrl.
(function(){
  const kit=window.StudioSections;
  if(!kit)return;
  const opened=new WeakSet();
  let focusIndex=-1,pickerType='',pickerRecipe='';
  const FIELD_ORDER=['kicker','title','text','a','b','image','image2','url','source','period','note'];
  const AREA=new Set(['text','note']);
  const HELP={source:'확인한 자료만 적습니다. 화면에 "출처"로 함께 표시됩니다.',period:'예) 2025.01~2025.12 누적, 성인 남녀 40명 8주',
    url:'youtube.com 또는 youtu.be 주소만 넣을 수 있습니다.',a:'',note:''};
  const groupName=Object.fromEntries(kit.groups);
  // The owner is the product being edited, or the event being edited in the pages tab.
  const forEvent=()=>tab==='pages';
  const productOf=project=>forEvent()?window.StudioPagesUI?.owner(project):project.products.find(p=>p.id===productId);
  const sectionsOf=product=>product.sections||(product.sections=[]);
  const input=(id,label,value,{area=false,max=120,help='',type='text',placeholder=''}={},path)=>
    '<label class="field" for="'+id+'"><span>'+label+'</span>'+(area?'<textarea id="'+id+'" data-sx="'+path+'" maxlength="'+max+'" rows="3" placeholder="'+esc(placeholder)+'">'+esc(value)+'</textarea>':
    '<input id="'+id+'" data-sx="'+path+'" type="'+type+'" maxlength="'+max+'" value="'+esc(value)+'" placeholder="'+esc(placeholder)+'"'+(type==='url'?' inputmode="url" spellcheck="false"':'')+'>')+
    (help?'<small>'+esc(help)+'</small>':'')+'</label>';
  const imageField=(id,label,value,path)=>'<div class="asset-row"><label class="field" for="'+id+'">'+esc(label)+
    (value?'<img class="asset-thumb" src="'+value+'" alt="현재 등록 사진">':'')+
    '<input id="'+id+'" type="file" data-sx-image="'+path+'" accept="image/png,image/jpeg,image/webp,image/gif"><small>JPG · PNG · WebP · GIF(3 MB 이하, 움직임 유지)</small></label>'+
    (value?'<button type="button" class="button" data-sx-act="img-del" data-sx-path="'+path+'">사진 지우기</button>':'')+'</div>';
  const LIMITS={kicker:40,title:120,text:1600,a:80,b:80,source:200,period:120,note:800,url:300,t:120,d:800,n:40,m:80};

  function sectionEditor(s,i,count){
    const t=kit.byId[s.type],miss=kit.missing(s);
    const base='sx-'+i;
    const shapes='<fieldset class="sx-shape"><legend>모양</legend><div class="sx-seg">'+Object.entries(t.v).map(([v,name])=>
      '<label><input type="radio" name="'+base+'-v" value="'+v+'" data-sx-shape="'+i+'"'+(s.v===v?' checked':'')+'><span>'+esc(name)+'</span></label>').join('')+'</div></fieldset>';
    const bg='<label class="field" for="field-'+base+'-bg">배경<select id="field-'+base+'-bg" data-sx-bg="'+i+'">'+Object.entries(kit.backgrounds).map(([k,v])=>'<option value="'+k+'"'+(s.bg===k?' selected':'')+'>'+v+'</option>').join('')+'</select></label>';
    const fields=FIELD_ORDER.filter(key=>t.f[key]).map(key=>key==='image'||key==='image2'?imageField('field-'+base+'-'+key,t.f[key],s[key],i+'|'+key):
      input('field-'+base+'-'+key,esc(t.f[key])+(t.need.includes(key)?' <em class="sx-req">필수</em>':''),s[key],{area:AREA.has(key),max:LIMITS[key],help:HELP[key]||'',type:key==='url'?'url':'text',
        placeholder:key==='title'&&t.title?t.title:''},i+'|'+key)).join('');
    let rows='';
    if(t.i){
      const keys=Object.keys(t.i);
      rows='<fieldset class="sx-rows"><legend>'+esc(Object.values(t.i)[0])+' 목록 · '+s.items.length+' / '+t.max+'</legend>'+
        s.items.map((item,n)=>'<div class="sx-row"><div class="sx-row-head"><strong>'+(n+1)+'</strong>'+
          '<button type="button" class="mini" data-sx-act="row-up" data-sx-path="'+i+'|'+n+'"'+(n?'':' disabled')+' aria-label="'+(n+1)+'번째 줄 위로">↑</button>'+
          '<button type="button" class="mini" data-sx-act="row-down" data-sx-path="'+i+'|'+n+'"'+(n<s.items.length-1?'':' disabled')+' aria-label="'+(n+1)+'번째 줄 아래로">↓</button>'+
          '<button type="button" class="mini danger" data-sx-act="row-del" data-sx-path="'+i+'|'+n+'" aria-label="'+(n+1)+'번째 줄 삭제">삭제</button></div>'+
          '<div class="sx-row-fields">'+keys.map(key=>{
            const id='field-'+base+'-i'+n+'-'+key,path=i+'|'+n+'|'+key;
            if(key==='image')return imageField(id,t.i.image,item.image,i+'|'+n);
            if(key==='on')return '<label class="check"><input type="checkbox" id="'+id+'" data-sx="'+path+'"'+(item.on?' checked':'')+'>'+esc(t.i.on)+'</label>';
            return input(id,esc(t.i[key]),item[key],{area:key==='d'&&LIMITS.d>200&&!['n','m'].includes(key),max:LIMITS[key]},path);
          }).join('')+'</div></div>').join('')+
        '<button type="button" class="button" data-sx-act="row-add" data-sx-path="'+i+'"'+(s.items.length>=t.max?' disabled':'')+'>＋ 줄 추가</button></fieldset>';
    }
    return '<li class="sx-edit" id="sx-edit-'+i+'"><details data-sx-open="'+i+'"'+(opened.has(s)?' open':'')+'>'+
      '<summary><span class="sx-ord">'+(i+1)+'</span><span class="sx-name"><strong>'+esc(t.name)+'</strong><small data-sx-title="'+i+'">'+esc(s.title||groupName[t.group])+'</small></span>'+
      (miss.length?'<span class="sx-miss" title="'+esc('확인 필요: '+miss.join(', '))+'">확인 '+miss.length+'</span>':'')+'</summary>'+
      '<div class="sx-edit-body"><p class="hint">'+esc(t.desc)+'</p>'+(miss.length?'<p class="sx-miss-note">아직 비어 있음: '+esc(miss.join(', '))+'. 미리보기에만 [콘텐츠 필요]로 보이고 납품 HTML에서는 빠집니다.</p>':'')+
      '<div class="sx-look">'+shapes+bg+'</div>'+fields+rows+
      '<div class="block-tools"><button type="button" class="button" data-sx-act="up" data-sx-path="'+i+'"'+(i?'':' disabled')+' aria-label="섹션 '+(i+1)+' 위로">↑ 위로</button>'+
      '<button type="button" class="button" data-sx-act="down" data-sx-path="'+i+'"'+(i<count-1?'':' disabled')+' aria-label="섹션 '+(i+1)+' 아래로">↓ 아래로</button>'+
      '<button type="button" class="button" data-sx-act="dup" data-sx-path="'+i+'"'+(count>=kit.LIMIT?' disabled':'')+' aria-label="섹션 '+(i+1)+' 복제">복제</button>'+
      '<button type="button" class="button danger" data-sx-act="del" data-sx-path="'+i+'" aria-label="섹션 '+(i+1)+' 삭제">삭제</button></div></div></details></li>';
  }
  function render(project,product){
    const list=sectionsOf(product);
    const kind=kindOf(project),event=forEvent();
    const missing=list.reduce((a,s)=>a+(kit.missing(s).length?1:0),0);
    return '<details open id="blocks"><summary>상세 섹션 · '+list.length+' / '+kit.LIMIT+(missing?' · 확인 필요 '+missing:'')+'</summary>'+
      '<p class="hint">'+(event?'이벤트 본문에':'상품 상세에')+' 위에서부터 차례로 나옵니다. 유형 '+kit.types.length+'가지, 유형마다 모양을 고를 수 있습니다. 숫자 · 수상 · 시험 · 후기처럼 근거가 필요한 섹션은 출처와 기간을 함께 적어야 납품 확인을 통과합니다.</p>'+
      '<div class="sx-toolbar"><button type="button" class="button primary" id="sx-add"'+(list.length>=kit.LIMIT?' disabled':'')+' aria-haspopup="dialog">＋ 섹션 추가</button>'+
      (event?'':'<button type="button" class="button" id="sx-recipe" aria-haspopup="dialog">'+esc(kind.label)+' 추천 구성</button>'+
      '<button type="button" class="button" id="ai-open" aria-haspopup="dialog">AI 상세 초안</button>'+
      '<button type="button" class="button" id="li-open" aria-haspopup="dialog"'+(list.some(kit.hasContent)?'':' disabled title="섹션을 채운 뒤 만들 수 있습니다"')+'>긴 이미지 (860px)</button>')+'</div>'+
      (list.length?'<ol class="sx-list">'+list.map((s,i)=>sectionEditor(s,i,list.length)).join('')+'</ol>':'<p class="sx-empty">'+(event?'아직 섹션이 없습니다. 혜택 요약, 사진, 비교표처럼 이벤트를 설명할 섹션을 추가하세요.':
        '아직 섹션이 없습니다. "'+esc(kind.label)+' 추천 구성"으로 업종에 맞는 빈 틀을 한 번에 깔거나, 섹션을 하나씩 추가하세요.')+'</p>')+
      (list.length>3?'<button type="button" class="button" data-sx-act="add-end"'+(list.length>=kit.LIMIT?' disabled':'')+'>＋ 맨 아래에 섹션 추가</button>':'')+'</details>';
  }

  // ---- editing ----
  function locate(path){
    const [i,n,key]=String(path).split('|');
    const project=active(),product=productOf(project);
    const section=product&&sectionsOf(product)[+i];
    return {project,product,section,i:+i,n,key};
  }
  function commit(project,focus,rerender=true){
    if(rerender)renderEditor();
    refreshRecord(project);
    if(focus){const el=typeof focus==='string'?(focus.startsWith('#')||focus.startsWith('[')?editor.querySelector(focus):byId(focus)):focus;el?.focus();}
  }
  editor.addEventListener('input',event=>{
    const el=event.target;
    if(!el.dataset.sx)return;
    const parts=el.dataset.sx.split('|');
    const {project,section}=locate(el.dataset.sx);
    if(!section)return;
    focusIndex=+parts[0];
    if(parts.length===2){
      section[parts[1]]=el.value;
      if(parts[1]==='title'){const small=editor.querySelector('[data-sx-title="'+parts[0]+'"]');if(small)small.textContent=el.value||groupName[kit.byId[section.type].group];}
    }else{
      const item=section.items[+parts[1]];
      if(!item)return;
      item[parts[2]]=el.type==='checkbox'?el.checked:el.value;
    }
    commit(project,null,false);
  });
  editor.addEventListener('change',async event=>{
    const el=event.target;
    if(el.dataset.sxShape!==undefined||el.dataset.sxBg!==undefined){
      const {project,section,i}=locate(el.dataset.sxShape??el.dataset.sxBg);
      if(!section)return;
      if(el.dataset.sxShape!==undefined)section.v=el.value;else section.bg=el.value;
      focusIndex=i;
      commit(project,el.id||'[data-sx-shape="'+i+'"][value="'+el.value+'"]');
      return;
    }
    if(!el.dataset.sxImage)return;
    const file=el.files[0];
    if(!file)return;
    const {project,section,i,n}=locate(el.dataset.sxImage);
    if(!section)return;
    const gif=file.type==='image/gif';
    if(!/^image\/(?:png|jpe?g|webp|gif)$/i.test(file.type)||file.size>(gif?3:12)*1024*1024){
      report((gif?'GIF는 3 MB':'사진은 12 MB')+' 이하의 JPG, PNG, WebP, GIF 파일을 고르세요.','error');el.value='';return;
    }
    try{
      const data=await prepare(file);
      if(n==='image'||n==='image2')section[n]=data;
      else if(section.items[+n])section.items[+n].image=data;
      focusIndex=i;
      if(active()===project)commit(project,el.id);else refreshRecord(project);
    }catch{report('사진을 읽을 수 없습니다. 다른 파일을 고르세요.','error');}
  });
  // GIF keeps its frames; PNG keeps transparency for logos and marks; photos become 1600px JPEG.
  async function prepare(file){
    if(file.type==='image/gif')return fileAsDataUrl(file);
    if(file.type==='image/png'){
      const bitmap=await createImageBitmap(file);
      const scale=Math.min(1,1200/Math.max(bitmap.width,bitmap.height));
      const canvas=document.createElement('canvas');
      canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
      canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
      const png=canvas.toDataURL('image/png');
      return png.length<3600000?png:canvas.toDataURL('image/jpeg',.86);
    }
    return resizedImage(file);
  }
  editor.addEventListener('toggle',event=>{
    const d=event.target;
    if(!d.dataset||d.dataset.sxOpen===undefined)return;
    const {section}=locate(d.dataset.sxOpen);
    if(!section)return;
    if(d.open){if(!opened.has(section)){opened.add(section);focusIndex=+d.dataset.sxOpen;scrollPreview();}}else opened.delete(section);
  },true);
  editor.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button)return;
    if(button.id==='sx-add'||button.dataset.sxAct==='add-end'){openPicker('');return;}
    if(button.id==='sx-recipe'){openPicker('recipe');return;}
    const act=button.dataset.sxAct;
    if(!act)return;
    const {project,product,section,i,n}=locate(button.dataset.sxPath);
    if(!product||!section)return;
    const list=sectionsOf(product),t=kit.byId[section.type];
    focusIndex=i;
    if(act==='up'||act==='down'){
      const j=i+(act==='up'?-1:1);
      if(j<0||j>=list.length)return;
      [list[i],list[j]]=[list[j],list[i]];focusIndex=j;
      commit(project,(j===0&&act==='up')||(j===list.length-1&&act==='down')?'[data-sx-open="'+j+'"] summary':'[data-sx-act="'+act+'"][data-sx-path="'+j+'"]');
    }else if(act==='dup'){
      if(list.length>=kit.LIMIT)return;
      const copy=structuredClone(section);delete copy.id;list.splice(i+1,0,copy);opened.add(copy);focusIndex=i+1;
      commit(project,'[data-sx-open="'+(i+1)+'"] summary');report(t.name+' 섹션을 복제했습니다.');
    }else if(act==='del'){
      if(kit.hasContent(section)&&!window.confirm((i+1)+'번째 섹션 "'+(section.title||t.name)+'"을 삭제할까요?'))return;
      list.splice(i,1);focusIndex=-1;
      commit(project,list.length?'[data-sx-open="'+Math.min(i,list.length-1)+'"] summary':'sx-add');
    }else if(act==='row-add'){
      if(section.items.length>=t.max)return;
      section.items.push({});
      commit(project,'field-sx-'+i+'-i'+(section.items.length-1)+'-'+Object.keys(t.i).find(k=>k!=='image'&&k!=='on'));
    }else if(act==='row-up'||act==='row-down'){
      const a=+n,b=a+(act==='row-up'?-1:1);
      if(b<0||b>=section.items.length)return;
      [section.items[a],section.items[b]]=[section.items[b],section.items[a]];
      commit(project,'[data-sx-act="'+act+'"][data-sx-path="'+i+'|'+b+'"]:not([disabled])');
      if(!editor.contains(document.activeElement)||document.activeElement===document.body)editor.querySelector('[data-sx-act="row-del"][data-sx-path="'+i+'|'+b+'"]')?.focus();
    }else if(act==='row-del'){
      const item=section.items[+n];
      if(item&&kit.filled(item)&&!window.confirm((+n+1)+'번째 줄을 삭제할까요?'))return;
      section.items.splice(+n,1);
      commit(project,'[data-sx-act="row-add"][data-sx-path="'+i+'"]');
    }else if(act==='img-del'){
      if(n==='image'||n==='image2')section[n]='';else if(section.items[+n])section.items[+n].image='';
      commit(project,n==='image'||n==='image2'?'field-sx-'+i+'-'+n:'field-sx-'+i+'-i'+n+'-image');
    }
  });
  // Keep the section being edited in view inside the preview frame.
  function scrollPreview(){
    if(focusIndex<0)return;
    frame.contentWindow?.postMessage({sx:focusIndex},'*');
  }
  frame.addEventListener('load',()=>{if(tab==='catalog'||tab==='pages')scrollPreview();});

  // ---- picker ----
  const dialog=byId('sx-picker');
  const demoText='설명 문장이 들어갑니다. 고객이 알아야 할 내용을 두 줄 안쪽으로 적습니다.';
  function demo(type,v){
    const t=kit.byId[type],s=kit.blank(type,v);
    if(t.f.title&&!s.title)s.title=t.name;
    if(t.f.kicker)s.kicker='머리말';
    if(t.f.text)s.text=demoText;
    if(t.f.source)s.source='자료 이름';
    if(t.f.period)s.period='기간 · 대상';
    if(t.f.note)s.note='안내 문구가 들어갑니다.';
    const ab={howto:['1병 60정 = 30일','2정'],ingredients:['정제 2정 2,100mg',''],awards:['4년 연속 대상',''],guarantee:['30일','먹어보고 결정 · 회원 대상'],compare:['우리 상품','일반 제품'],'size-chart':['사이즈, 어깨, 가슴, 총장',''],'rating-summary':['4.8','1,200'],guarantee:['30일',''],cta:['구매하기',''],'before-after':['사용 전','사용 후']}[type];
    if(ab){s.a=ab[0];s.b=ab[1];}
    if(t.i){
      const count=type==='rating-summary'?5:Math.min(t.max,Math.max(3,t.start));
      const nums=['120','80','45','30','12','6'],units={stats:'만 개',ingredients:'mg',study:'%','size-spec':'mm',bundles:'원'};
      s.items=Array.from({length:count},(_,k)=>{
        const it={};
        for(const key of Object.keys(t.i)){
          if(key==='t')it.t=type==='size-spec'?['가로','세로','높이','무게'][k]||'항목':type==='bundles'?['1개월','2개월','3개월'][k]||'구성':type==='howto'?['1일 1회','2정','물과 함께'][k]||'단계':type==='rating-summary'?(5-k)+'점':type==='size-chart'?['S','M','L','XL'][k]||'XXL':(t.i.t.replace(/ \(.*\)/,''))+' '+(k+1);
          if(key==='d')it.d=type==='size-chart'?['44, 96, 68','46, 100, 70','48, 104, 72','50, 108, 74'][k]||'':type==='review-highlight'?'사용한 고객이 직접 남긴 문장이 이 자리에 들어갑니다.':'짧은 설명이 들어갑니다.';
          if(key==='n')it.n=type==='why-not'?'짧은 보충 설명':type==='size-spec'?['145','90','210','320'][k]||'':type==='nutrition'?nums[k]+' mg':type==='review-highlight'?'5':type==='bundles'?['33,500원','63,000원','89,000원'][k]||'':type==='rating-summary'?['820','260','80','30','10'][k]:nums[k];
          if(key==='m')it.m=type==='why-not'?'바꾼 점 '+(k+1):type==='size-spec'?'mm':type==='bundles'?['55,000원','110,000원','165,000원'][k]||'':type==='review-highlight'?'2026.05 · 1개월분':
            type==='nutrition'?['30%','12%','8%','4%'][k]||'':type==='awards'?String(2025-k):type==='press'?'2026.0'+(k+1):type==='certs'?'제 0000-00'+(k+1)+'호':
            type==='people'?'소속 · 역할':units[type]||'항목';
          if(key==='on')it.on=k===1;
        }
        return it;
      });
    }
    return s;
  }
  function frameDoc(project,html){
    const p=api.normalize(project),t=api.tokens(p);
    const vars=Object.entries(t).map(([k,v])=>'--'+k+':'+v+';').join('');
    return '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+api.fontLinks(p)+
      '<style>'+api.fontRule(p)+':root{'+vars+'}*{box-sizing:border-box}body{margin:0;padding:8px 20px 56px;background:var(--page);color:var(--ink);font:var(--bodySize)/1.65 var(--body)}'+
      '.sx{max-width:860px;margin-inline:auto}.demo-label{max-width:860px;margin:44px auto -36px;font:600 13px/1.4 system-ui,sans-serif;color:#4a4f5c}.demo-label:first-child{margin-top:16px}'+
      '.sx-cta-copy button{all:unset;display:inline-flex;padding:14px 32px;border-radius:var(--rBtn);background:var(--accent);color:var(--onAccent);font-weight:650}'+kit.css+'</style></head><body>'+html+'</body></html>';
  }
  const ctx={esc,preview:true,src:x=>x,cta:label=>'<button type="button" tabindex="-1">'+esc(label)+'</button>'};
  function showType(id){
    pickerType=id;pickerRecipe='';
    const t=kit.byId[id],project=active();
    dialog.querySelectorAll('[data-sxp-type],[data-sxp-recipe]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sxpType===id)));
    byId('sxp-name').textContent=t.name+' · '+groupName[t.group];
    byId('sxp-desc').textContent=t.desc;
    const full=sectionsOf(productOf(project)||{sections:[]}).length>=kit.LIMIT;
    byId('sxp-actions').innerHTML=Object.entries(t.v).filter(([v])=>v!=='auto').map(([v,name])=>'<button type="button" class="button'+(v==='a'?' primary':'')+'" data-sxp-add="'+v+'"'+(full?' disabled':'')+'>'+esc(name)+' 모양으로 추가</button>').join('')+
      (full?'<p class="hint">섹션은 '+(forEvent()?'이벤트':'상품')+'당 '+kit.LIMIT+'개까지입니다.</p>':'');
    byId('sxp-frame').srcdoc=frameDoc(project,Object.entries(t.v).filter(([v])=>v!=='auto').map(([v,name])=>'<p class="demo-label">'+esc(name)+'</p>'+kit.render(demo(id,v),ctx,0)).join(''));
  }
  function showRecipe(key){
    const project=active();
    pickerRecipe=key||(kit.recipes[project.industry]?project.industry:'other');pickerType='';
    dialog.querySelectorAll('[data-sxp-type],[data-sxp-recipe]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sxpRecipe!==undefined)));
    const recipe=kit.recipes[pickerRecipe];
    const names=Object.fromEntries(Object.entries(api.industries).map(([k,v])=>[k,v.label]));
    byId('sxp-name').textContent='업종 추천 구성';
    byId('sxp-desc').innerHTML='<label class="field sxp-industry" for="sxp-industry">업종<select id="sxp-industry">'+Object.keys(kit.recipes).map(k=>'<option value="'+k+'"'+(k===pickerRecipe?' selected':'')+'>'+esc(names[k]||k)+' · '+kit.recipes[k].length+'개</option>').join('')+'</select></label>'+
      '<span>'+esc(recipe.map(([id])=>kit.byId[id].name).join(' → '))+'</span>';
    const have=sectionsOf(productOf(project)||{sections:[]}).length;
    byId('sxp-actions').innerHTML='<button type="button" class="button primary" data-sxp-recipe-apply="append"'+(have+recipe.length>kit.LIMIT?' disabled':'')+'>빈 틀 '+recipe.length+'개 뒤에 붙이기</button>'+
      (have?'<button type="button" class="button danger" data-sxp-recipe-apply="replace">지금 섹션 '+have+'개를 이 구성으로 바꾸기</button>':'')+
      (have+recipe.length>kit.LIMIT?'<p class="hint">붙이면 '+kit.LIMIT+'개를 넘습니다. 바꾸기를 쓰거나 섹션을 줄이세요.</p>':'');
    byId('sxp-frame').srcdoc=frameDoc(project,recipe.map(([id,v],k)=>'<p class="demo-label">'+(k+1)+'. '+esc(kit.byId[id].name)+'</p>'+kit.render(demo(id,v),ctx,k)).join(''));
  }
  function openPicker(mode){
    const project=active();
    if(!productOf(project))return;
    renderNav('');
    byId('sxp-search').value='';
    dialog.showModal();
    if(mode==='recipe')showRecipe();else showType(pickerType||'summary');
    (dialog.querySelector('[aria-pressed=true]')||byId('sxp-search')).focus();
  }
  function renderNav(query){
    const q=query.trim().replace(/\s/g,'');
    const match=t=>!q||(t.name+t.desc+groupName[t.group]).replace(/\s/g,'').includes(q);
    byId('sxp-nav').innerHTML=(q||forEvent()?'':'<button type="button" class="sxp-recipe" data-sxp-recipe aria-pressed="false"><strong>업종 추천 구성</strong><small>업종에 맞는 순서로 빈 틀을 한 번에</small></button>')+
      kit.groups.map(([g,label])=>{
        const list=kit.types.filter(t=>t.group===g&&match(t));
        return list.length?'<h3>'+esc(label)+'</h3><ul>'+list.map(t=>'<li><button type="button" data-sxp-type="'+t.id+'" aria-pressed="'+(t.id===pickerType)+'"><strong>'+esc(t.name)+'</strong><small>'+Object.keys(t.v).filter(v=>v!=='auto').length+'가지 모양</small></button></li>').join('')+'</ul>':'';
      }).join('')||'<p class="hint">찾는 유형이 없습니다. 다른 단어로 찾아보세요.</p>';
  }
  function addSections(list,replace){
    const project=active(),product=productOf(project);
    if(!product)return;
    const current=sectionsOf(product);
    if(replace){
      if(current.some(kit.hasContent)&&!window.confirm('지금 섹션 '+current.length+'개를 지우고 추천 구성으로 바꿀까요? 입력한 내용은 사라집니다.'))return;
      product.sections=[];
    }
    const target=sectionsOf(product);
    const room=kit.LIMIT-target.length;
    const fresh=list.slice(0,room).map(([id,v])=>kit.blank(id,v));
    target.push(...fresh);
    if(fresh.length===1)opened.add(fresh[0]);
    focusIndex=target.length-fresh.length;
    dialog.close();
    renderEditor();refreshRecord(project);
    const first=editor.querySelector('[data-sx-open="'+focusIndex+'"]');
    first?.scrollIntoView({block:'start'});first?.querySelector('summary')?.focus();
    report(fresh.length===1?kit.byId[fresh[0].type].name+' 섹션을 추가했습니다. 내용을 입력하세요.':'빈 틀 '+fresh.length+'개를 추가했습니다. 위에서부터 채워 주세요.');
  }
  dialog.addEventListener('click',event=>{
    if(event.target===dialog){dialog.close();return;}
    const b=event.target.closest('button');
    if(!b)return;
    if(b.id==='sxp-close')dialog.close();
    else if(b.dataset.sxpType)showType(b.dataset.sxpType);
    else if(b.dataset.sxpRecipe!==undefined)showRecipe();
    else if(b.dataset.sxpAdd)addSections([[pickerType,b.dataset.sxpAdd]],false);
    else if(b.dataset.sxpRecipeApply)addSections(kit.recipes[pickerRecipe],b.dataset.sxpRecipeApply==='replace');
  });
  dialog.addEventListener('input',event=>{if(event.target.id==='sxp-search')renderNav(event.target.value);});
  dialog.addEventListener('change',event=>{if(event.target.id==='sxp-industry'){showRecipe(event.target.value);byId('sxp-industry').focus();}});
  dialog.addEventListener('close',()=>{if(editor.contains(document.activeElement))return;(byId('sx-add')||editor).focus?.();});
  window.StudioSectionsUI={render,demo,frameDoc};
})();
