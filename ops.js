'use strict';
// Operations without a server: full backup and restore, optional auto-save of every project into a
// folder on this PC (Chrome/Edge File System Access), a backup reminder and project deletion.
(function(){
  const canFolder='showDirectoryPicker' in window;
  const BACKUP='storefront-studio-backup';
  let settings,folder=null,folderState='none',writeTimers={};

  // Small key-value store kept apart from the projects database, so its schema stays untouched.
  const settingsDb=new Promise(resolve=>{
    try{
      const request=indexedDB.open('storefront-studio-settings',1);
      request.onupgradeneeded=()=>request.result.createObjectStore('kv');
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>resolve(null);
    }catch{resolve(null);}
  });
  async function kv(key,value){
    const db=await settingsDb;
    if(!db)return undefined;
    return new Promise(resolve=>{
      const tx=db.transaction('kv',value===undefined?'readonly':'readwrite');
      const request=value===undefined?tx.objectStore('kv').get(key):tx.objectStore('kv').put(value,key);
      request.onsuccess=()=>resolve(value===undefined?request.result:value);
      request.onerror=()=>resolve(undefined);
    });
  }
  const days=iso=>iso?Math.floor((Date.now()-Date.parse(iso))/86400000):Infinity;
  const fileName=project=>(title(project).replace(/[\\/:*?"<>|\u0000-\u001f]+/g,' ').trim().slice(0,40)||'project')+'-'+project.id.slice(0,8)+'.json';

  function renderStatus(){
    const box=byId('ops-status');
    if(!box)return;
    const last=settings?.lastBackup,age=days(last);
    let html;
    if(folderState==='on')html='<span class="local-icon" aria-hidden="true"></span><span>이 브라우저와 작업 폴더 <b>'+esc(folder.name)+'</b>에 자동 저장</span>';
    else if(folderState==='paused')html='<span class="local-icon warn" aria-hidden="true"></span><span>작업 폴더 <b>'+esc(folder.name)+'</b> 저장이 멈췄습니다</span><button type="button" class="mini" id="folder-resume">다시 연결</button>';
    else html='<span class="local-icon" aria-hidden="true"></span><span>이 브라우저에만 저장'+(age===Infinity?' · 전체 백업 기록 없음':' · 마지막 전체 백업 '+(age?age+'일 전':'오늘'))+'</span>';
    html+='<span class="ops-links">'+(canFolder&&folderState==='none'?'<button type="button" class="mini" id="folder-connect">작업 폴더 연결</button>':'')+
      (canFolder&&folderState!=='none'?'<button type="button" class="mini" id="folder-load">폴더에서 불러오기</button><button type="button" class="mini" id="folder-disconnect">연결 해제</button>':'')+'</span>';
    box.innerHTML=html;
    box.dataset.warn=String(folderState==='paused'||folderState==='none'&&age>7);
  }

  // Folder writes are debounced per project; the previous file of a renamed project is replaced.
  async function writeProject(project){
    if(folderState!=='on')return;
    const name=fileName(project);
    try{
      const handle=await folder.getFileHandle(name,{create:true});
      const stream=await handle.createWritable();
      await stream.write(JSON.stringify(api.normalize(project),null,2));
      await stream.close();
      const names=settings.files||{};
      if(names[project.id]&&names[project.id]!==name)await folder.removeEntry(names[project.id]).catch(()=>{});
      names[project.id]=name;settings.files=names;await kv('settings',settings);
    }catch{
      folderState='paused';renderStatus();
      report('작업 폴더에 저장하지 못했습니다. 왼쪽 아래 "다시 연결"을 누르세요. 이 브라우저에는 저장되어 있습니다.','error');
    }
  }
  const baseSave=save;
  save=function(project){
    baseSave(project);
    if(folderState!=='on')return;
    clearTimeout(writeTimers[project.id]);
    writeTimers[project.id]=setTimeout(()=>writeProject(project),1200);
  };
  async function writeAll(){for(const project of projects)await writeProject(project);}

  async function connect(){
    try{
      const handle=await window.showDirectoryPicker({id:'storefront-studio',mode:'readwrite'});
      folder=handle;settings.folder=handle;await kv('settings',settings);
      folderState='on';renderStatus();await writeAll();
      report('작업 폴더 "'+handle.name+'"에 프로젝트 '+projects.length+'개를 저장했습니다. 이제 바꿀 때마다 자동 저장됩니다.');
    }catch(error){if(error.name!=='AbortError')report('작업 폴더를 연결하지 못했습니다.','error');}
  }
  async function resume(){
    try{
      if(await folder.requestPermission({mode:'readwrite'})==='granted'){folderState='on';renderStatus();await writeAll();report('작업 폴더에 다시 저장합니다.');}
    }catch{report('작업 폴더 권한을 받지 못했습니다.','error');}
  }
  async function disconnect(){
    if(!confirm('작업 폴더 자동 저장을 끌까요? 폴더에 있는 파일은 지우지 않습니다.'))return;
    folder=null;folderState='none';delete settings.folder;settings.files={};await kv('settings',settings);renderStatus();
    report('작업 폴더 연결을 해제했습니다. 이 브라우저에는 계속 저장됩니다.');
  }

  // Restore: adds projects that are not here; for ones that are, asks once whether to replace them.
  function restore(list,source){
    const valid=list.filter(p=>p&&typeof p==='object'&&Array.isArray(p.products)&&typeof p.brand==='string').map(api.normalize).slice(0,200);
    if(!valid.length){report(source+'에서 프로젝트를 찾지 못했습니다.','error');return;}
    const same=valid.filter(p=>projects.some(x=>x.id===p.id));
    const replace=same.length&&confirm('같은 프로젝트 '+same.length+'개가 이미 있습니다. '+source+' 내용으로 바꿀까요?\n취소를 누르면 사본으로 추가합니다.');
    const changed=[];
    for(const p of valid){
      const index=projects.findIndex(x=>x.id===p.id);
      const next=index<0||replace?p:api.normalize({...p,id:uid(),project:(p.project||p.brand)+' (사본)'});
      if(index>=0&&replace)projects[index]=next;else projects.push(next);
      changed.push(next);
    }
    changed.forEach(save);
    choose(changed[0].id);
    report(source+'에서 프로젝트 '+valid.length+'개를 불러왔습니다.');
  }
  async function loadFolder(){
    try{
      if(await folder.queryPermission({mode:'read'})!=='granted'&&await folder.requestPermission({mode:'read'})!=='granted')return;
      const list=[];
      for await(const [name,handle] of folder.entries()){
        if(handle.kind!=='file'||!name.endsWith('.json'))continue;
        try{const file=await handle.getFile();if(file.size<72*1024*1024)list.push(JSON.parse(await file.text()));}catch{}
      }
      restore(list.flatMap(x=>x&&x.app===BACKUP&&Array.isArray(x.projects)?x.projects:[x]),'작업 폴더');
    }catch{report('작업 폴더를 읽지 못했습니다.','error');}
  }

  async function backupAll(){
    const stamp=new Date().toISOString();
    const body=JSON.stringify({app:BACKUP,version:1,exported:stamp,projects:projects.map(api.normalize)},null,2);
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([body],{type:'application/json'}));
    link.download='storefront-studio-backup-'+stamp.slice(0,10)+'.json';
    link.click();setTimeout(()=>URL.revokeObjectURL(link.href),4000);
    settings.lastBackup=stamp;await kv('settings',settings);renderStatus();
    report('전체 백업 파일을 내려받았습니다. 프로젝트 '+projects.length+'개가 들어 있습니다. 이 브라우저 기록을 지우기 전에 꼭 받아 두세요.');
  }

  function removeProject(){
    const project=active();
    if(projects.length<2){report('프로젝트가 하나뿐이라 지울 수 없습니다. 새 프로젝트를 만든 뒤 지우세요.','error');return;}
    if(!confirm('"'+title(project)+'" 프로젝트를 이 브라우저에서 지울까요? 되돌릴 수 없습니다.\n지우기 전에 전체 백업을 받아 두는 것을 권장합니다.'+(folderState==='on'?'\n작업 폴더의 파일은 그대로 남습니다.':'')))return;
    const tx=db.transaction('projects','readwrite');
    tx.objectStore('projects').delete(project.id);
    tx.oncomplete=()=>{
      projects=projects.filter(p=>p.id!==project.id);
      choose(projects[0].id,true);
      report('"'+title(project)+'" 프로젝트를 지웠습니다.');
    };
    tx.onabort=()=>report('프로젝트를 지우지 못했습니다.','error');
  }

  document.addEventListener('click',event=>{
    const id=event.target.closest('button')?.id;
    if(id==='folder-connect')connect();
    if(id==='folder-resume')resume();
    if(id==='folder-disconnect')disconnect();
    if(id==='folder-load')loadFolder();
    if(id==='backup-all')backupAll();
    if(id==='remove-project')removeProject();
  });
  // studio.js hands backup files chosen in "프로젝트 가져오기" to restore().
  window.StudioOps={restore,isBackup:value=>!!value&&value.app===BACKUP&&Array.isArray(value.projects)};

  (async()=>{
    settings=(await kv('settings'))||{};
    if(settings.folder){
      folder=settings.folder;
      try{folderState=await folder.queryPermission({mode:'readwrite'})==='granted'?'on':'paused';}catch{folderState='paused';}
    }
    renderStatus();
  })();
})();
