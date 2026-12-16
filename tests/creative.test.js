'use strict';
// node --test tests/  — 3번 content pipeline link (creative.js) and the data it keeps in engine.normalize.
const test=require('node:test');
const assert=require('node:assert/strict');
const zlib=require('node:zlib');
const api=require('../engine.js');
const kit=require('../creative.js')();
const bk=require('../banner.js')();
const sk=require('../sections.js')();

// Real PNG bytes (RGB, filter 0) so sniff and SHA-256 run on what a browser would decode.
function png(w,h,seed=1){
  const chunk=(type,data)=>{const len=Buffer.alloc(4);len.writeUInt32BE(data.length);const td=Buffer.concat([Buffer.from(type),data]);
    const crc=Buffer.alloc(4);crc.writeUInt32BE(zlib.crc32(td)>>>0);return Buffer.concat([len,td,crc]);};
  const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(w,0);ihdr.writeUInt32BE(h,4);ihdr[8]=8;ihdr[9]=2;
  const row=Buffer.alloc(1+w*3);for(let x=0;x<w;x++){row[1+x*3]=(x*seed)&255;row[2+x*3]=seed&255;row[3+x*3]=99;}
  const raw=Buffer.concat(Array.from({length:h},()=>row));
  return new Uint8Array(Buffer.concat([Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]),chunk('IHDR',ihdr),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]));
}
// JPEG header only (SOI, APP0, SOF0, EOI): enough for the size and type checks.
function jpeg(w,h){
  return new Uint8Array([0xff,0xd8,0xff,0xe0,0,16,0x4a,0x46,0x49,0x46,0,1,1,0,0,1,0,1,0,0,
    0xff,0xc0,0,17,8,h>>8,h&255,w>>8,w&255,3,1,0x22,0,2,0x11,1,3,0x11,1,0xff,0xd9]);
}
function project(){
  return api.normalize({id:'proj-test',brand:'테스트 상점',industry:'health',
    banners:[{id:'0f1e2d3c-aaaa-4bbb-8ccc-123456789abc',name:'겨울 선물 기획전',start:'2026-12-21T09:00',end:'2026-12-27T23:59',benefit:'percent',value:'20',
      url:'https://example.com/events/winter',sizes:['pc-main','m-main','strip','ad-9x16'],strip:true,main:true}],
    products:[{id:'blue-cream',name:'블루 크림',sections:[
      {id:'s-hero00001',type:'hero',v:'a',title:'겨울 보습',image:''},
      {id:'s-point0001',type:'points',v:'a',title:'포인트',items:[{t:'촉촉함',d:'a'},{t:'산뜻함',d:'b'}]}]}]});
}
function makeRequest(p,picks){
  const b=p.banners[0],product=p.products[0];
  const all=kit.detailPhotos(product,sk);
  return kit.buildRequest(p,{banner:b,sizes:bk.sizesFor(p.bannerSizes).filter(s=>b.sizes.includes(s.key)),product,
    picks:picks||all,dueAt:'2026-12-21T12:00:00+09:00',bannerKit:bk,brand:{key_color:'#2457BD',typeface:'Pretendard'}});
}
async function resultFor(rec,make){
  const files=new Map(),slots=[];
  for(const x of rec.slots){
    const s=x.spec,bytes=make(s),real=kit.sniff(bytes),path='assets/'+x.slotId+(real.mime==='image/png'?'.png':'.jpg');
    files.set(path,bytes);
    slots.push({slotId:s.slotId,channel_purpose:s.channel_purpose,channel:s.channel,placement:s.placement,asset_type:s.asset_type,engine:'osos',productionStatus:'produced',
      review:{status:'approved',reviewedAt:'2026-12-21T11:00:00+09:00'},
      files:[{role:'primary',path,sha256:await kit.sha256(bytes),bytes:bytes.length,mimeType:real.mime,widthPx:real.width,heightPx:real.height,preserve_original:true}],
      checks:{fileIntegrity:'pass',format:'pass',safeArea:'pass',rights:'pass',claims:'pass'},
      rendered_copy:{visible_text:s.asset_type==='banner'?['겨울 선물 기획전']:[],spoken_text:[]},issues:[]});
  }
  return {result:{schemaVersion:'0.2',requestId:rec.requestId,revision:rec.revision,projectId:rec.projectId,request_source:'site',slots},files};
}
const makeGood=s=>s.asset_type==='banner'?png(s.widthPx,s.heightPx):jpeg(960,960*s.aspect_ratio.height/s.aspect_ratio.width);

test('request: site slots only, valid v0.2, values from the spec',()=>{
  const p=project(),{request,record}=makeRequest(p);
  assert.deepEqual(kit.checkRequest(request),[]);
  assert.equal(request.schemaVersion,'0.2');
  assert.equal(request.request_source,'site');
  assert.equal(request.industry,'health_supplements');
  assert.equal(request.regulated,true);
  assert.deepEqual(request.slots.map(s=>s.slotId).slice(0,2),['pc-main','m-main']);
  assert.ok(!request.slots.some(s=>s.slotId==='strip'||s.slotId==='ad-9x16'),'strip banner and ad sizes are not requested');
  const pc=request.slots[0];
  assert.deepEqual(pc.safeAreaPx,{top:78,right:336,bottom:78,left:336});
  assert.deepEqual(pc.schedule,{start_at:'2026-12-21T09:00:00+09:00',end_at:'2026-12-27T23:59:00+09:00',timeZone:'Asia/Seoul'});
  assert.equal(pc.copy.headline,'겨울 선물 기획전');
  assert.equal(pc.copy.hero,'20% 할인');
  assert.ok(pc.copy.condition_line.length>0);
  const hero=request.slots.find(s=>s.asset_type==='detail_image'&&s.slotId.endsWith('-image'));
  assert.deepEqual(hero.aspect_ratio,{width:4,height:5});
  assert.equal(hero.min_width_px,860);
  assert.equal(hero.min_height_px,1075);
  assert.equal(hero.text_in_image,false);
  assert.equal(record.slots.length,request.slots.length);
});

test('safe area rounds up to whole pixels',()=>{
  assert.equal(kit.ceilPx(1350,.15),203);
  assert.equal(kit.ceilPx(1920,.14),269);
  assert.equal(kit.ceilPx(1080,.06),65);
  assert.equal(kit.ceilPx(1920,.175),336);
});

test('site links drop tracking parameters; ids lowercase',()=>{
  assert.equal(kit.siteLink('https://a.kr/x?utm_source=meta'),'https://a.kr/x');
  assert.equal(kit.siteLink('https://a.kr/x?FBCLID=1&ref=home&utm_Medium=cpc'),'https://a.kr/x?ref=home');
  assert.equal(kit.siteLink('ftp://a.kr/x'),'');
  assert.equal(kit.siteLink('#pg/event/1'),'');
  assert.equal(kit.siteLink('https://a.kr/x?id=1'),'https://a.kr/x?id=1');
  assert.equal(kit.toId('Site-ABC_1'),'site-abc_1');
});

test('revision stays for the same spec and goes up when the copy changes',()=>{
  const p=project();
  const first=makeRequest(p);
  p.creative={requests:[first.record],originals:{},applied:[]};
  assert.equal(makeRequest(p).request.revision,1);
  p.banners[0].name='연말 선물 기획전';
  assert.equal(makeRequest(p).request.revision,2);
});

test('sniff reads PNG and JPEG headers',()=>{
  assert.deepEqual(kit.sniff(png(30,20)),{mime:'image/png',width:30,height:20});
  assert.deepEqual(kit.sniff(jpeg(960,1200)),{mime:'image/jpeg',width:960,height:1200});
  assert.equal(kit.sniff(new Uint8Array(40)),null);
});

test('result round trip: approved originals apply byte for byte',async()=>{
  const p=project(),{record}=makeRequest(p);
  const {result,files}=await resultFor(record,makeGood);
  const out=await kit.checkResult(JSON.parse(JSON.stringify(result)),record,files);
  assert.deepEqual(out.errors,[]);
  for(const s of out.slots)assert.equal(s.apply,true,s.slotId+': '+s.problems.join(' / '));
  const pc=out.slots.find(s=>s.slotId==='pc-main');
  const bytes=files.get(pc.file.path);
  const back=kit.fromDataUrl(kit.toDataUrl(bytes,pc.file.mime));
  assert.equal(await kit.sha256(back),pc.file.sha256,'stored data URL decodes to the same bytes');
});

test('result: tampering, older revision and pending review are refused',async()=>{
  const p=project(),{record}=makeRequest(p);
  const {result,files}=await resultFor(record,makeGood);
  const pcPath=result.slots[0].files[0].path;
  const bad=new Map(files);bad.set(pcPath,png(1920,650,7));
  let out=await kit.checkResult(result,record,bad);
  assert.equal(out.slots[0].apply,false);
  assert.ok(out.slots[0].problems.some(x=>x.includes('SHA-256')));

  const wrong=await resultFor(record,s=>s.asset_type==='banner'?png(1900,650):jpeg(960,1000));
  out=await kit.checkResult(wrong.result,record,wrong.files);
  assert.ok(out.slots.every(s=>!s.apply));

  out=await kit.checkResult({...result,revision:2},record,files);
  assert.ok(out.errors.some(x=>x.includes('판')));

  const pending=JSON.parse(JSON.stringify(result));pending.slots[0].review={status:'pending'};
  out=await kit.checkResult(pending,record,files);
  assert.equal(out.slots[0].apply,false);
  assert.ok(out.slots[0].problems.some(x=>x.includes('승인 전')));

  const text=JSON.parse(JSON.stringify(result));const d=text.slots.find(s=>s.asset_type==='detail_image');d.rendered_copy.visible_text=['문구'];
  out=await kit.checkResult(text,record,files);
  assert.equal(out.slots.find(s=>s.slotId===d.slotId).apply,false);

  const dup=JSON.parse(JSON.stringify(result));dup.slots[1].files[0].path=dup.slots[0].files[0].path;
  out=await kit.checkResult(dup,record,files);
  assert.equal(out.slots[1].apply,false);
});

test('files over the storage cap are refused with the size',async()=>{
  const p=project(),{record}=makeRequest(p,[]);
  const {result,files}=await resultFor(record,s=>s.asset_type==='banner'?png(s.widthPx,s.heightPx):null);
  const big=new Uint8Array(3000000);big.set(png(1920,650).subarray(0,33));
  const f=result.slots[0].files[0];files.set(f.path,big);f.bytes=big.length;f.sha256=await kit.sha256(big);
  const out=await kit.checkResult(result,record,files);
  assert.ok(out.slots[0].problems.some(x=>x.includes('2.8 MB')));
});

test('target refuses moved items and removed sections',()=>{
  const p=project(),{record}=makeRequest(p);
  const item=record.slots.find(x=>x.bind.field==='item');
  assert.ok(kit.target(p,item.bind,sk).item);
  p.products[0].sections[1].items.reverse();
  assert.match(kit.target(p,item.bind,sk).problem,/바뀌었습니다/);
  p.products[0].sections.splice(0,1);
  assert.match(kit.target(p,record.slots.find(x=>x.bind.field==='image').bind,sk).problem,/지워졌습니다/);
});

test('engine keeps creative data and section ids, and leaves them out of the store',async()=>{
  const p=project(),{record}=makeRequest(p);
  const bytes=png(40,20),sha=await kit.sha256(bytes);
  const raw={...p,creative:{requests:[record],originals:{[p.banners[0].id]:{'pc-main':{data:kit.toDataUrl(bytes,'image/png'),sha256:sha,bytes:bytes.length,width:40,height:20,requestId:record.requestId,revision:1,slotId:'pc-main'}}},applied:[]}};
  const n=api.normalize(raw);
  assert.equal(n.creative.requests[0].requestId,record.requestId);
  assert.equal(n.creative.originals[p.banners[0].id]['pc-main'].sha256,sha);
  assert.equal(n.products[0].sections[0].id,'s-hero00001');
  const html=api.build(raw);
  assert.ok(!html.includes(sha),'originals stay out of the store page');
  const plain=api.normalize({products:[{id:'a',name:'a',sections:[{type:'hero'}]}]});
  assert.ok(!('id' in plain.products[0].sections[0]),'sections without an id stay without one');
});
