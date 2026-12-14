'use strict';
// Advertising wording check in the editor: a short list beside the fields being edited, the full
// list in the audit tab, and a jump to the field that holds each flagged word.
const wording=project=>window.StudioRules?StudioRules.check(api.normalize(project),api.industries):[];
function wordingItem(item,showOwner){
  const t=item.target;
  return '<li data-level="'+item.level+'"><strong>'+esc(item.levelLabel)+' · '+esc(item.category)+'</strong>'+
    '<span>'+(showOwner?esc(item.owner)+' · ':'')+esc(item.label)+': “'+esc(item.excerpt)+'” — <mark>'+esc(item.words.join(', '))+'</mark></span>'+
    '<small>'+esc(item.advice)+' 근거: '+esc(item.basis)+'</small>'+
    '<button type="button" class="mini" data-goto-tab="'+t.tab+'" data-goto-product="'+esc(t.product||'')+'" data-goto-event="'+esc(t.event||'')+'" data-goto-field="'+esc(t.field)+'"'+(t.input?' data-goto-input="'+esc(t.input)+'"':'')+'>고칠 칸으로 이동</button></li>';
}
// scope: 'brand' or 'pages' for those tabs, a product id for the product tab.
const inScope=(item,scope)=>scope==='brand'||scope==='pages'?item.target.tab===scope:item.target.product===scope;
function wordingBox(project,scope){
  const list=wording(project).filter(item=>inScope(item,scope));
  const high=list.filter(item=>item.level==='high').length;
  return '<section id="wording-box" class="wording" data-scope="'+esc(scope)+'" aria-labelledby="wording-title" data-state="'+(high?'high':list.length?'check':'ok')+'">'+
    '<h3 id="wording-title">광고 표현 검사 · '+(list.length?list.length+'건'+(high?' (금지 가능성 '+high+')':''):'걸린 표현 없음')+'</h3>'+
    (list.length?'<ul>'+list.map(item=>wordingItem(item,false)).join('')+'</ul>':'<p class="hint">'+(['beauty','food'].includes(project.industry)?'뷰티·식품 법령 기준과 공통 비교·순위 표현을 검사했습니다.':'공통 비교·순위 표현을 검사했습니다. 업종별 상세 기준은 뷰티·식품에 있습니다.')+'</p>')+
    '</section>';
}
function wordingAudit(project){
  const list=wording(project),high=list.filter(item=>item.level==='high').length;
  return '<h3>광고 표현 검사</h3><p class="hint">'+esc(StudioRules.note)+' 기준 확인일 '+StudioRules.checkedOn+'.</p>'+
    '<div class="wording" data-state="'+(high?'high':list.length?'check':'ok')+'"><p><strong>'+(list.length?'검토할 표현 '+list.length+'건 · 금지 가능성 높음 '+high+'건':'걸린 표현이 없습니다.')+'</strong></p>'+
    (list.length?'<ul>'+list.map(item=>wordingItem(item,true)).join('')+'</ul>':'')+'</div>';
}
// A short note under each flagged field, so the warning is visible where the person is typing.
function flagFields(){
  const box=byId('wording-box');
  editor.querySelectorAll('.word-flag').forEach(el=>el.remove());
  editor.querySelectorAll('[data-word-flag]').forEach(el=>{el.removeAttribute('data-word-flag');el.removeAttribute('aria-describedby');});
  if(!box||!active())return;
  const scope=box.dataset.scope;
  for(const item of wording(active()).filter(x=>inScope(x,scope))){
    const key=item.target.input||'field-'+item.target.field;
    const input=byId(key);
    if(!input)continue;
    if(item.target.event&&window.StudioPagesUI&&StudioPagesUI.owner(active())?.id!==item.target.event)continue;
    const id='flag-'+key;
    let note=byId(id);
    if(!note){
      note=document.createElement('small');note.id=id;note.className='word-flag';
      input.after(note);
      input.setAttribute('data-word-flag',item.level);input.setAttribute('aria-describedby',id);
    }
    if(item.level==='high')input.setAttribute('data-word-flag','high');
    note.textContent=(note.textContent?note.textContent+' · ':'광고 표현 검사: ')+item.category+' ('+item.words.join(', ')+')';
  }
}
let wordingTimer;
editor.addEventListener('input',()=>{
  clearTimeout(wordingTimer);
  wordingTimer=setTimeout(()=>{
    const box=byId('wording-box');
    if(box&&active())box.outerHTML=wordingBox(active(),box.dataset.scope);
    flagFields();
  },500);
});
new MutationObserver(()=>{if(byId('wording-box')&&!editor.querySelector('.word-flag')&&!flagFields.busy){flagFields.busy=true;flagFields();flagFields.busy=false;}}).observe(editor,{childList:true});
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-goto-tab]');
  if(!button)return;
  tab=button.dataset.gotoTab;
  if(button.dataset.gotoProduct)productId=button.dataset.gotoProduct;
  if(button.dataset.gotoEvent)window.StudioPagesUI?.select(button.dataset.gotoEvent);
  renderEditor();renderPreview();
  const target=byId(button.dataset.gotoInput||'field-'+button.dataset.gotoField);
  if(target){
    for(let d=target.closest('details');d;d=d.parentElement?.closest('details'))d.open=true;
    target.scrollIntoView({block:'center'});
    target.focus({preventScroll:true});
  }
});
