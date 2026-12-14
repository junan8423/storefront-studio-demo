'use strict';
// Detail template picker: eight layouts grouped by concept, previewed on the current project.
(()=>{
  if(!api)return;
  const dialog=byId('details'),options=byId('detail-options'),frame=byId('detail-frame'),apply=byId('apply-detail');
  let choice='',styleChoice='',width=390;
  // Small schematic of each layout, drawn with spans so it needs no image files.
  const sketch={
    'basic-a':'<i class="m"></i><i class="b"></i><i class="t w"></i><i class="t"></i>',
    'basic-b':'<i class="m"></i><i class="b"></i><i class="tabs"></i><i class="t w"></i>',
    'story-a':'<i class="c p"></i><i class="c l"></i><i class="c p"></i><i class="c l"></i>',
    'story-b':'<i class="h p"></i><i class="h l"></i><i class="h l"></i><i class="h p"></i>',
    'gallery-a':'<i class="s p"></i><i class="b"></i><i class="s p"></i><i class="s p"></i>',
    'gallery-b':'<i class="m"></i><i class="b"></i><i class="th"></i><i class="q p"></i><i class="q p"></i>',
    'use-a':'<i class="n p"></i><i class="n p"></i><i class="n p"></i>',
    'use-b':'<i class="k"></i><i class="k"></i><i class="k"></i>'
  };
  function productFor(project){
    const products=project.products.filter(p=>p.name&&p.name.trim());
    return products.find(p=>p.id===productId)||products.find(p=>(p.sections||[]).length)||products[0];
  }
  function render(){
    const project=active(),rec=api.industries[project.industry].detail||[];
    const groups=[...new Set(api.detailTemplates.map(t=>t.concept))];
    options.innerHTML=groups.map((concept,g)=>'<fieldset><legend>'+esc(concept)+'</legend>'+
      api.detailTemplates.filter(t=>t.concept===concept).map(t=>'<label class="detail-option">'+
        '<input type="radio" name="detail-template" value="'+t.id+'"'+(t.id===choice?' checked':'')+'>'+
        '<span class="sketch sk-'+t.id+'" aria-hidden="true">'+sketch[t.id]+'</span>'+
        '<span><strong>'+esc(t.name)+(rec[0]===t.id?' <span class="pick">'+esc(api.industries[project.industry].label)+' 추천</span>':'')+
        (t.id===project.detailTemplate?' <span class="now">사용 중</span>':'')+'</strong><small>'+esc(t.description)+'</small></span></label>').join('')+'</fieldset>').join('')+
      '<fieldset class="style-pick"><legend>디자인 스타일</legend>'+api.detailStyles.map(t=>'<label class="detail-option is-style">'+
        '<input type="radio" name="detail-style" value="'+t.id+'"'+(t.id===styleChoice?' checked':'')+'>'+
        '<span class="sketch st-'+t.id+'" aria-hidden="true"><i></i><i></i><i></i></span>'+
        '<span><strong>'+esc(t.name)+(api.industries[project.industry].style===t.id?' <span class="pick">'+esc(api.industries[project.industry].label)+' 추천</span>':'')+
        (t.id===project.detailStyle?' <span class="now">사용 중</span>':'')+'</strong><small>'+esc(t.description)+'</small></span></label>').join('')+'</fieldset>';
  }
  function update(){
    const project=active(),product=productFor(project);
    const t=api.detailTemplates.find(x=>x.id===choice);
    const look={...project,detailTemplate:choice,detailStyle:styleChoice};
    frame.srcdoc=product?api.build(look,{route:'#p/'+product.id}):api.build(look);
    const blocks=product?(product.sections||[]).length:0;
    byId('detail-source').textContent=product?product.name+' 상품으로 미리 봅니다. '+(blocks?'상세 섹션 '+blocks+'개가 들어 있습니다. 템플릿은 맨 위 구매 영역과 "템플릿 따름" 자유 블록의 배치를 바꿉니다.':'상세 섹션이 없어 빈자리 안내가 보입니다. 상품 탭에서 섹션을 추가하세요.'):'상품을 먼저 등록하세요.';
    const same=choice===project.detailTemplate&&styleChoice===project.detailStyle;
    apply.disabled=same;
    apply.textContent=same?'현재 적용 중':'프로젝트에 적용';
    fit();
  }
  function fit(){
    const stage=frame.parentElement,height=width===390?844:900;
    const scale=Math.min(1,(stage.clientWidth-16)/width,(stage.clientHeight-16)/height);
    frame.style.width=width+'px';frame.style.height=height+'px';
    frame.style.transform='translate(-50%,-50%) scale('+Math.max(.1,scale)+')';
    dialog.querySelectorAll('[data-detail-try]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.detailTry===width)));
  }
  byId('change-detail').addEventListener('click',()=>{
    if(!active())return;
    choice=active().detailTemplate;styleChoice=active().detailStyle||'basic';
    width=innerWidth>=1100?1440:390;
    render();
    dialog.showModal();
    update();
    options.querySelector(':checked')?.focus({preventScroll:true});
  });
  options.addEventListener('change',event=>{
    if(event.target.name==='detail-template')choice=event.target.value;
    else if(event.target.name==='detail-style')styleChoice=event.target.value;
    else return;
    update();
  });
  dialog.querySelectorAll('[data-detail-try]').forEach(b=>b.addEventListener('click',()=>{width=+b.dataset.detailTry;fit();}));
  new ResizeObserver(fit).observe(frame.parentElement);
  byId('close-details').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{frame.srcdoc='';byId('change-detail').focus({preventScroll:true});});
  apply.addEventListener('click',()=>{
    const project=active(),t=api.detailTemplates.find(x=>x.id===choice),st=api.detailStyles.find(x=>x.id===styleChoice);
    project.detailTemplate=choice;project.detailStyle=styleChoice;
    log(project,'상세 템플릿을 '+t.name+' · '+st.name+'(으)로 변경');
    dialog.close();
    if(tab!=='catalog'){tab='catalog';}
    renderEditor();refreshRecord(project);renderHeader();
    clearTimeout(previewTimer);renderPreview();
    report('상세 템플릿을 '+t.name+', 디자인 스타일을 '+st.name+'(으)로 바꿨습니다.');
  });
})();
