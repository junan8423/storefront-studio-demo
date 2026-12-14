'use strict';
(()=>{
  const picker=byId('templates');
  const grid=byId('template-grid');
  const detail=byId('template-detail');
  const preview=byId('try-frame');
  const recommend=byId('use-defaults');
  const apply=byId('apply-template');
  let creating=false;
  let choice;
  let width=390;
  let source;
  let listScroll=0;
  const settings=()=>({template:choice.id,...(creating||recommend.checked?{...choice.defaults,colors:{},bodyScale:'normal',titleScale:'normal'}:{})});
  const fieldNames={leadProduct:'첫 화면 상품',eventStart:'행사 시작일',eventEnd:'행사 종료일',coupon:'쿠폰 문구',cycles:'배송 주기',subscribeDiscount:'정기배송 할인율',
    subscribeNote:'정기배송 조건',giftNote:'선물 포장 안내',address:'매장 주소',hours:'영업시간',phone:'전화번호',mapUrl:'지도 링크'};

  function fit(){
    if(!picker.open||detail.hidden)return;
    const stage=preview.parentElement;
    const scale=Math.min(1,(stage.clientWidth-16)/width,(stage.clientHeight-16)/heights[width]);
    if(scale<=0)return;
    preview.style.width=width+'px';
    preview.style.height=heights[width]+'px';
    preview.style.transform='translate(-50%, -50%) scale('+scale+')';
  }
  new ResizeObserver(fit).observe(preview.parentElement);
  function showGrid(){
    detail.hidden=true;
    grid.hidden=false;
    preview.removeAttribute('srcdoc');
    if(choice)grid.querySelector('[data-template="'+choice.id+'"]').focus({preventScroll:true});
    grid.scrollTop=listScroll;
  }
  function open(create){
    if(!active())return;
    creating=create;
    choice=null;
    listScroll=0;
    source=creating?null:active();
    byId('templates-title').textContent=create?'새 프로젝트 시작':'홈 템플릿 변경';
    byId('gallery-help').textContent=create?'원하는 구성을 선택해 예시를 살펴보세요. 새 프로젝트는 빈 콘텐츠로 시작합니다.':'적용 전까지 현재 프로젝트는 유지됩니다. 상품과 기획 내용은 그대로 남습니다.';
    grid.innerHTML=api.templates.map(t=>{
      const current=t.id===source?.template;
      return '<button type="button" data-template="'+t.id+'"'+(current?' aria-current="true"':'')+'>'+
        '<img src="templates/'+t.id+'.jpg" width="560" height="405" alt="">'+
        '<strong>'+t.name+(current?' <span>사용 중</span>':'')+'</strong><em>'+t.use+'</em><small>'+t.description+'</small></button>';
    }).join('');
    recommend.checked=creating;
    byId('style-option').hidden=creating;
    apply.textContent=creating?'이 템플릿으로 시작':'프로젝트에 적용';
    showGrid();
    picker.showModal();
    const initial=grid.querySelector('[aria-current]')||grid.firstElementChild;
    initial.focus({preventScroll:true});
    initial.scrollIntoView({block:'nearest'});
  }
  function update(){
    preview.srcdoc=api.build({...(source||window.YunluStudioSample),...settings()});
    const unchanged=source&&Object.entries(settings()).every(([key,value])=>source[key]===value);
    apply.disabled=!!unchanged;
    apply.textContent=creating?'이 템플릿으로 시작':unchanged?'현재 적용 중':'프로젝트에 적용';
    fit();
  }
  function setWidth(value){
    width=value;
    detail.querySelectorAll('[data-try]').forEach(button=>button.setAttribute('aria-pressed',String(+button.dataset.try===width)));
    fit();
  }
  grid.addEventListener('click',event=>{
    const button=event.target.closest('[data-template]');
    if(!button)return;
    choice=api.templates.find(t=>t.id===button.dataset.template);
    listScroll=grid.scrollTop;
    grid.hidden=true;
    detail.hidden=false;
    detail.scrollTop=0;
    byId('template-title').textContent=choice.name;
    byId('template-description').textContent=choice.use+'. '+choice.description+
      (choice.fields.length?' 전용 입력 항목: '+choice.fields.filter(key=>key!=='eventEnd').map(key=>fieldNames[key]).join(', ')+'.':'');
    byId('template-source').textContent=creating?'YUNLU 예시입니다. 사진과 상품은 복사되지 않습니다.':'현재 프로젝트로 미리 봅니다. 변경 시 기존 검수 체크는 초기화됩니다.';
    setWidth(innerWidth>=1100?1440:390);
    update();
    byId('all-templates').focus({preventScroll:true});
  });
  detail.querySelectorAll('[data-try]').forEach(button=>button.addEventListener('click',()=>setWidth(+button.dataset.try)));
  recommend.addEventListener('change',update);
  byId('all-templates').addEventListener('click',showGrid);
  byId('new-project').setAttribute('aria-haspopup','dialog');
  byId('new-project').addEventListener('click',()=>open(true));
  byId('change-template').addEventListener('click',()=>open(false));
  byId('close-templates').addEventListener('click',()=>picker.close());
  picker.addEventListener('close',()=>preview.removeAttribute('srcdoc'));
  apply.addEventListener('click',()=>{
    picker.close();
    if(creating){
      tab='brief';
      addProject({id:uid(),project:'새 프로젝트',...settings(),history:[{date:today(),text:choice.name+' 템플릿으로 시작'}]});
      byId('field-audience').focus();
    }else if(active()===source){
      Object.assign(source,settings());
      log(source,'홈 템플릿을 '+choice.name+'(으)로 변경'+(recommend.checked?', 추천 색·서체·반경 적용':''));
      refreshRecord(source);
      renderEditor();
      renderPreview();
      byId('change-template').focus({preventScroll:true});
    }
  });
})();
