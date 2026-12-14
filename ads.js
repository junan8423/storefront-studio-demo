'use strict';
// Ads tab, browser only. Ad creatives: 1:1, 4:5 and 9:16 PNG drawn on a canvas from the project's
// colours, fonts, product photo and copy. Landing A/B kit: version B of the product description,
// standalone landing pages, links tagged per creative and version, and tracking notes.
(function(){
  const sizes=[
    {key:'1x1',label:'1:1 피드',w:1080,h:1080},
    {key:'4x5',label:'4:5 피드',w:1080,h:1350},
    {key:'9x16',label:'9:16 스토리·릴스',w:1080,h:1920}
  ];
  // Reels and Stories cover the top and bottom of a 9:16 frame with the profile, caption and buttons.
  // Third-party guides (checked 2026-12-14) give top 14%, bottom 35% (Reels; Stories 20%), sides 6%;
  // Meta does not publish pixel values, so the Ads Manager preview stays the final check.
  const SAFE={top:.14,bottom:.35,side:.06};
  const layouts={photo:'사진 가득',split:'사진 + 글 나눔',type:'문구 강조'};
  const versions={a:'A안',b:'B안'};
  let overlay=true,drawTimer=0,drawRun=0,previewUrls=[];

  const settings=p=>p.ads||(p.ads=api.normalize({}).ads);
  const named=p=>p.products.filter(x=>x.name?.trim());
  const productOf=p=>{const list=named(p);return list.find(x=>x.id===settings(p).product)||list[0]||null;};
  const firstLine=text=>String(text||'').split(/\n|(?<=[.!?。])\s/)[0].trim();
  function copyOf(p,product){
    const a=settings(p),block=(product?.sections||[]).find(b=>b.title?.trim()&&b.type!=='spacer');
    const d={headline:(block?.title||p.headline||product?.name||p.brand||'').slice(0,60),
      sub:(product?.benefit||firstLine(product?.description)||firstLine(p.introduction)).slice(0,90),
      cta:'자세히 보기',campaign:'ad-'+today().slice(0,7)};
    return {defaults:d,headline:a.headline||d.headline,sub:a.sub||d.sub,cta:a.cta||d.cta,campaign:a.campaign||d.campaign};
  }
  function bTemplate(p){
    const b=settings(p).bTemplate;
    if(b)return b;
    return p.detailTemplate.startsWith('story')?'basic-a':'story-a';
  }
  const templateName=id=>api.detailTemplates.find(t=>t.id===id)?.name||id;
  const fileBase=(p,product)=>[p.brand||'brand',product?.name||'product'].join('-').replace(/[\\/:*?"<>|\u0000-\u001f]+/g,'').replace(/\s+/g,'-').slice(0,60);

  // ---------- Fonts and images for the canvas ----------
  const sheets=new Map();
  let customFace=null,customData='';
  async function loadFonts(p,t){
    const holder=document.createElement('div');
    holder.innerHTML=api.fontLinks(p); // fixed font service URLs from the engine
    const waits=[];
    for(const link of holder.querySelectorAll('link[rel=stylesheet]')){
      if(!sheets.has(link.href)){
        const node=document.createElement('link');node.rel='stylesheet';node.href=link.href;
        sheets.set(link.href,new Promise(done=>{node.onload=node.onerror=done;}));
        document.head.append(node);
      }
      waits.push(sheets.get(link.href));
    }
    if(p.fontData&&p.fontData!==customData){
      if(customFace)document.fonts.delete(customFace);
      customFace=new FontFace('StudioBrand','url('+p.fontData+')');customData=p.fontData;
      document.fonts.add(customFace);
      waits.push(customFace.load().catch(()=>{}));
    }
    const timeout=new Promise(done=>setTimeout(done,4000));
    await Promise.race([Promise.all(waits),timeout]);
    await Promise.race([Promise.all([
      document.fonts.load(t.headingWeight+' 80px '+t.heading,'가나A'),
      document.fonts.load('400 40px '+t.body,'가나A'),document.fonts.load('700 40px '+t.body,'가나A')
    ]).catch(()=>{}),timeout]);
  }
  const images=new Map();
  function loadImage(src){
    if(!src)return Promise.resolve(null);
    if(!images.has(src)){
      images.set(src,new Promise(done=>{const img=new Image();img.onload=()=>done(img);img.onerror=()=>done(null);img.src=src;}));
      if(images.size>16)images.delete(images.keys().next().value);
    }
    return images.get(src);
  }

  // ---------- Drawing ----------
  function wrap(ctx,text,width){
    const out=[];
    for(const para of String(text||'').split('\n')){
      let line='';
      for(const word of para.split(/\s+/).filter(Boolean)){
        const next=line?line+' '+word:word;
        if(ctx.measureText(next).width<=width){line=next;continue;}
        if(line&&ctx.measureText(word).width<=width){out.push(line);line=word;continue;}
        if(line){out.push(line);line='';}
        for(const ch of word){
          if(line&&ctx.measureText(line+ch).width>width){out.push(line);line=ch;}else line+=ch;
        }
      }
      if(line)out.push(line);
    }
    return out;
  }
  // Narrows the measure while the line count stays the same, so the last line is not a lone word.
  function balance(ctx,text,width,lines){
    if(lines.length<2)return lines;
    let best=lines;
    for(let w=width-16;w>=width*.6;w-=16){
      const next=wrap(ctx,text,w);
      if(next.length!==lines.length)break;
      best=next;
    }
    return best;
  }
  // Largest font size (max down to min) whose lines fit maxLines; the last line is cut with … if not.
  function fit(ctx,text,font,width,max,min,maxLines){
    for(let size=max;size>=min;size-=4){
      ctx.font=font(size);
      const lines=wrap(ctx,text,width);
      if(lines.length<=maxLines)return {size,lines:balance(ctx,text,width,lines)};
    }
    ctx.font=font(min);
    const lines=wrap(ctx,text,width),kept=lines.slice(0,maxLines);
    // reached only when even the smallest size overflows
    if(lines.length>maxLines){
      let last=kept[maxLines-1];
      while(last&&ctx.measureText(last+'…').width>width)last=last.slice(0,-1);
      kept[maxLines-1]=last+'…';
    }
    return {size:min,lines:kept};
  }
  // Average colour along the photo's edge, used to fill the space around a fitted photo.
  const edges=new WeakMap();
  function edgeColor(img){
    if(!edges.has(img)){
      const c=document.createElement('canvas');c.width=c.height=12;
      const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,12,12);
      const d=x.getImageData(0,0,12,12).data;let r=0,g=0,b=0,n=0;
      for(let i=0;i<12;i++)for(let j=0;j<12;j++){
        if(i&&j&&i<11&&j<11)continue;
        const k=(j*12+i)*4;r+=d[k];g+=d[k+1];b+=d[k+2];n++;
      }
      edges.set(img,'rgb('+Math.round(r/n)+','+Math.round(g/n)+','+Math.round(b/n)+')');
    }
    return edges.get(img);
  }
  // mode 'fit': whole photo, centred, on its own edge colour.
  function drawImage(ctx,img,x,y,w,h,mode){
    if(mode==='fit'){ctx.fillStyle=edgeColor(img);ctx.fillRect(x,y,w,h);}
    const scale=mode==='cover'?Math.max(w/img.width,h/img.height):Math.min(w/img.width,h/img.height);
    const dw=img.width*scale,dh=img.height*scale;
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
    ctx.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh);ctx.restore();
  }
  const px=value=>parseInt(value,10)||0;
  // Text stack: brand, headline, supporting line, price, button. Tries smaller settings until it
  // fits maxHeight. Returns {height, draw(x, y)}.
  function stack(ctx,c,width,maxHeight,colors,big){
    const t=c.t,head=size=>t.headingWeight+' '+size+'px '+t.heading,body=(weight,size)=>weight+' '+size+'px '+t.body;
    const tries=[
      {hMax:big?124:88,hMin:big?72:56,hLines:big?4:3,sub:true},
      {hMax:big?104:76,hMin:56,hLines:3,sub:true},
      {hMax:big?96:72,hMin:52,hLines:2,sub:true},
      {hMax:72,hMin:48,hLines:2,sub:false}
    ];
    let plan=null;
    for(const opt of tries){
      const parts=[];
      if(c.brand){ctx.font=body(600,30);parts.push({kind:'brand',lines:wrap(ctx,c.brand,width).slice(0,1),size:30,lh:1.3,gap:20});}
      if(c.headline){const f=fit(ctx,c.headline,head,width,opt.hMax,opt.hMin,opt.hLines);parts.push({kind:'headline',...f,lh:1.24,gap:22});}
      if(opt.sub&&c.sub){const f=fit(ctx,c.sub,size=>body(400,size),width,38,30,2);parts.push({kind:'sub',...f,lh:1.45,gap:26});}
      if(c.price)parts.push({kind:'price',height:56,gap:28});
      if(c.cta)parts.push({kind:'cta',height:96,gap:0});
      let height=0;
      parts.forEach((part,i)=>{
        part.height=part.height||part.lines.length*part.size*part.lh;
        height+=part.height+(i<parts.length-1?part.gap:0);
      });
      plan={parts,height};
      if(height<=maxHeight)break;
    }
    return {height:plan.height,draw(x,y){
      ctx.textBaseline='alphabetic';ctx.textAlign='left';
      for(const part of plan.parts){
        if(part.lines){
          ctx.font=part.kind==='headline'?head(part.size):body(part.kind==='brand'?600:400,part.size);
          ctx.fillStyle=part.kind==='headline'?colors.ink:colors.muted;
          part.lines.forEach((line,i)=>ctx.fillText(line,x,y+part.size*(i*part.lh+(part.lh+.62)/2)));
        }else if(part.kind==='price'){
          let cx=x;const base=y+44;
          if(c.price.off){ctx.font=body(800,44);ctx.fillStyle=colors.accent;ctx.fillText(c.price.off,cx,base);cx+=ctx.measureText(c.price.off).width+16;}
          ctx.font=body(700,44);ctx.fillStyle=colors.ink;ctx.fillText(c.price.now,cx,base);cx+=ctx.measureText(c.price.now).width+16;
          if(c.price.list){
            ctx.font=body(400,32);ctx.fillStyle=colors.muted;ctx.fillText(c.price.list,cx,base);
            const w=ctx.measureText(c.price.list).width;ctx.fillRect(cx,base-11,w,3);
          }
        }else if(part.kind==='cta'){
          ctx.font=body(700,36);
          const w=Math.min(width,ctx.measureText(c.cta).width+96);
          ctx.fillStyle=colors.ctaBg;ctx.beginPath();ctx.roundRect(x,y,w,96,Math.min(48,c.radius.btn));ctx.fill();
          ctx.fillStyle=colors.ctaText;ctx.textAlign='center';ctx.fillText(c.cta,x+w/2,y+61);ctx.textAlign='left';
        }
        y+=part.height+part.gap;
      }
    }};
  }
  function paint(canvas,size,c,img,showSafe){
    const ctx=canvas.getContext('2d'),{w:W,h:H}=size,t=c.t,tall=size.key==='9x16';
    canvas.width=W;canvas.height=H;
    const pad=72,inner=W-pad*2;
    // Text must stay inside this band on 9:16.
    const top=tall?Math.round(H*SAFE.top)+32:pad,bottom=tall?Math.round(H*(1-SAFE.bottom))-32:H-pad;
    const plain={ink:t.ink,muted:t.muted,accent:t.accent,ctaBg:t.accent,ctaText:t.onAccent};
    ctx.fillStyle=t.page;ctx.fillRect(0,0,W,H);
    if(c.layout==='photo'){
      // Photo over the whole frame; the text card overlaps its lower (or, on 9:16, upper) edge.
      const s=stack(ctx,c,inner-96,tall?Math.round(H*.36):(bottom-top)-96,plain,false);
      const ph=s.height+96,py=tall?top:bottom-ph;
      ctx.fillStyle=img?edgeColor(img):t.wash;ctx.fillRect(0,0,W,H);
      if(img){
        if(tall)drawImage(ctx,img,0,py+Math.round(ph*.55),W,H-py-Math.round(ph*.55),'fit');
        else drawImage(ctx,img,0,0,W,py+Math.round(ph*.45),'fit');
      }
      ctx.fillStyle=t.page;ctx.beginPath();ctx.roundRect(pad,py,inner,ph,c.radius.panel);ctx.fill();
      s.draw(pad+48,py+48);
    }else if(c.layout==='split'){
      if(tall){
        const photoTop=Math.round(H*.52);
        ctx.fillStyle=t.wash;ctx.fillRect(0,photoTop,W,H-photoTop);
        if(img)drawImage(ctx,img,0,photoTop,W,H-photoTop,'fit');
        const s=stack(ctx,c,inner,photoTop-top-48,plain,true);
        s.draw(pad,top+Math.max(0,(photoTop-48-top-s.height)/2));
      }else{
        const photoH=Math.round(H*(size.key==='1x1'?.56:.6));
        ctx.fillStyle=t.wash;ctx.fillRect(0,0,W,photoH);
        if(img)drawImage(ctx,img,0,0,W,photoH,'fit');
        const s=stack(ctx,c,inner,H-photoH-56-pad,plain,false);
        s.draw(pad,photoH+56);
      }
    }else{
      ctx.fillStyle=t.accent;ctx.fillRect(0,0,W,H);
      const on={ink:t.onAccent,muted:t.onAccent,accent:t.onAccent,ctaBg:t.page,ctaText:t.ink};
      const textEnd=img?Math.round(tall?H*.56:H*(size.key==='1x1'?.5:.52)):bottom;
      const s=stack(ctx,c,inner,textEnd-top,on,true);
      s.draw(pad,img?top:top+Math.max(0,(bottom-top-s.height)/2));
      if(img){
        const y=textEnd+40,h=H-pad-y;
        ctx.save();ctx.beginPath();ctx.roundRect(pad,y,inner,h,c.radius.panel);ctx.clip();
        drawImage(ctx,img,pad,y,inner,h,'fit');ctx.restore();
      }
    }
    if(showSafe&&tall){
      ctx.save();ctx.fillStyle='rgba(200,30,30,.28)';
      const topH=H*SAFE.top,botH=H*SAFE.bottom,side=W*SAFE.side;
      ctx.fillRect(0,0,W,topH);ctx.fillRect(0,H-botH,W,botH);ctx.fillRect(0,topH,side,H-topH-botH);ctx.fillRect(W-side,topH,side,H-topH-botH);
      ctx.fillStyle='#fff';ctx.font='700 34px system-ui,sans-serif';
      ctx.fillText('가려질 수 있는 영역 (내보낼 때는 빠짐)',side+12,topH-24);ctx.restore();
    }
  }
  function content(p,product){
    const a=settings(p),copy=copyOf(p,product),t=api.tokens(p);
    const price=a.showPrice&&product?.price>0?{now:won(product.price),
      list:product.listPrice>product.price?won(product.listPrice):'',
      off:product.listPrice>product.price?Math.round((1-product.price/product.listPrice)*100)+'%':''}:null;
    return {t,layout:a.layout,brand:a.showBrand?p.brand:'',headline:copy.headline,sub:copy.sub,price,
      cta:a.showCta?copy.cta:'',radius:{panel:Math.min(64,px(t.rLg)*2),btn:Math.min(999,px(t.rBtn)*2)}};
  }
  async function renderCanvases(p){
    const run=++drawRun,product=productOf(p),c=content(p,product);
    await loadFonts(p,c.t);
    const img=await loadImage(product?.image||p.hero);
    if(run!==drawRun)return;
    sizes.forEach(size=>{const canvas=byId('ad-canvas-'+size.key);if(canvas)paint(canvas,size,c,img,overlay);});
    const note=byId('ad-photo-note');
    if(note)note.textContent=product?.image?'':p.hero?'상품 사진이 없어 첫 화면 사진을 썼습니다.':'사진이 없어 색면으로 만들었습니다. 상품 탭에서 사진을 넣으세요.';
  }
  async function pngFiles(p){
    const product=productOf(p),c=content(p,product);
    await loadFonts(p,c.t);
    const img=await loadImage(product?.image||p.hero),base=fileBase(p,product),out=[];
    for(const size of sizes){
      const canvas=document.createElement('canvas');paint(canvas,size,c,img,false);
      const blob=await new Promise(done=>canvas.toBlob(done,'image/png'));
      out.push(['creative/'+base+'-'+size.key+'.png',new Uint8Array(await blob.arrayBuffer())]);
    }
    return out;
  }

  // ---------- Landing A/B ----------
  const base64=bytes=>{let s='';for(let i=0;i<bytes.length;i+=0x8000)s+=String.fromCharCode.apply(null,bytes.subarray(i,i+0x8000));return btoa(s);};
  const mimeOf=path=>({png:'image/png',webp:'image/webp'})[path.split('.').pop()]||'image/jpeg';
  // Description HTML of one product with a given template, from the Cafe24 description export.
  function description(p,product,template,folder){
    const files=cafeDetailFiles({...p,detailTemplate:template,products:[product]});
    let html=(files.find(([path])=>/^detail\/\d.*\.html$/.test(path))||['',''])[1];
    let pictures=files.filter(([path])=>path.startsWith('web/'));
    const css=(files.find(([path])=>path==='detail/common.css')||['',''])[1];
    if(folder){
      pictures=pictures.map(([path,bytes])=>{const moved=path.replace('/detail/','/'+folder+'/');html=html.replaceAll('"/'+path+'"','"/'+moved+'"');return [moved,bytes];});
    }
    return {html,pictures,css};
  }
  function inline({html,pictures}){
    for(const [path,bytes] of pictures)html=html.replaceAll('src="/'+path+'"','src="data:'+mimeOf(path)+';base64,'+base64(bytes)+'"');
    return html;
  }
  const leadOf=(p,product,version)=>version==='b'?(settings(p).bLead||copyOf(p,product).headline):(product.benefit||p.headline||'');
  function landingHtml(p,product,version){
    const a=settings(p),t=api.tokens(p);
    const desc=description(p,product,version==='b'?bTemplate(p):p.detailTemplate,''),detail=inline(desc);
    const lead=leadOf(p,product,version);
    const price=product.price>0?won(product.price):'',list=product.listPrice>product.price?won(product.listPrice):'';
    const json=value=>JSON.stringify(value).replace(/</g,'\\u003c');
    const pixel=a.pixel?'<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};'+
      'if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];'+
      's.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");'+
      'fbq("init",'+json(a.pixel)+');fbq("track","PageView");fbq("track","ViewContent",{content_name:'+json(product.name)+',content_type:"product"'+
      (product.price>0?',value:'+product.price+',currency:"KRW"':'')+'});</script>':'';
    return '<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
      '<title>'+esc(product.name)+' | '+esc(p.brand)+'</title><meta name="robots" content="noindex">'+api.fontLinks(p)+
      '<style>'+api.fontRule(p)+'*{box-sizing:border-box}body{margin:0;background:'+t.page+';color:'+t.ink+';font:16px/1.7 '+t.body+';word-break:keep-all;overflow-wrap:anywhere}'+
      'body>header{padding:14px 20px;border-bottom:1px solid '+t.line+';font:'+t.headingWeight+' 18px/1.3 '+t.heading+'}main{max-width:860px;margin:0 auto}'+
      '.hero img{display:block;width:100%;aspect-ratio:1;object-fit:cover;background:'+t.wash+'}.hero-copy{padding:24px 20px 8px}'+
      'h1{margin:0 0 8px;font:'+t.headingWeight+' clamp(26px,6vw,36px)/1.3 '+t.heading+'}.lead{margin:0 0 12px;font-size:18px}'+
      '.price{margin:0;font-weight:700;font-size:20px}.price s{margin-left:8px;color:'+t.muted+';font-weight:400;font-size:16px}'+
      'body>footer{padding:24px 20px;border-top:1px solid '+t.line+';color:'+t.muted+';font-size:14px;white-space:pre-line}.space{height:96px}'+
      '.buy{position:fixed;left:0;right:0;bottom:0;display:flex;gap:12px;align-items:center;justify-content:space-between;padding:12px 16px calc(12px + env(safe-area-inset-bottom));background:'+t.surface+';border-top:1px solid '+t.line+'}'+
      '.buy strong{font-size:18px;white-space:nowrap}.buy a{flex:0 1 280px;display:flex;align-items:center;justify-content:center;min-height:52px;padding:0 20px;border-radius:'+t.rBtn+';background:'+t.accent+';color:'+t.onAccent+';font-weight:700;text-decoration:none}'+
      '.buy a:focus-visible{outline:3px solid '+t.focus+';outline-offset:3px}'+
      '@media (min-width:900px){.buy{padding-inline:calc(50vw - 410px)}.hero{display:grid;grid-template-columns:1fr 1fr;gap:32px;align-items:center;padding:32px 20px}.hero img{border-radius:'+t.rLg+'}}'+desc.css+'</style>'+pixel+'</head><body>'+
      '<header>'+esc(p.brand)+'</header><main><section class="hero">'+(product.image?'<img src="'+product.image+'" alt="'+esc(product.name)+'">':'')+
      '<div class="hero-copy"><h1>'+esc(product.name)+'</h1>'+(lead?'<p class="lead">'+esc(lead)+'</p>':'')+
      (price?'<p class="price">'+price+(list?'<s>'+list+'</s>':'')+'</p>':'')+'</div></section>'+detail+'</main>'+
      (p.business?'<footer>'+esc(p.business)+'</footer>':'')+'<div class="space"></div>'+
      '<div class="buy">'+(price?'<strong>'+price+'</strong>':'<span></span>')+'<a id="go" href="'+esc(a.storeUrl)+'">구매하러 가기</a></div>'+
      // Pass the ad tags on to the store so the sale is credited to this ad.
      '<script>(function(){var a=document.getElementById("go"),q=new URLSearchParams(location.search);try{var u=new URL(a.href);'+
      'q.forEach(function(v,k){if(/^utm_|^fbclid$/.test(k))u.searchParams.set(k,v);});a.href=u.href;}catch(e){}'+
      (a.pixel?'a.addEventListener("click",function(){if(window.fbq)fbq("trackCustom","GoToStore");});':'')+'})();</script></body></html>';
  }
  // The B description for Cafe24, with B's first line on top; pictures go to a separate folder.
  function cafeB(p,product){
    const t=api.tokens(p),d=description(p,product,bTemplate(p),'detail-b'),lead=leadOf(p,product,'b');
    const safe=s=>esc(s).replaceAll('{','&#123;').replaceAll('}','&#125;');
    const top=lead?'<p class="sf-lead">'+safe(lead)+'</p>':'';
    return {html:d.html.replace(/<div class="sf-detail[^"]*"[^>]*>\n?/,open=>open+top),pictures:d.pictures,css:d.css};
  }
  function links(p,product){
    const a=settings(p),campaign=copyOf(p,product).campaign,rows=[];
    for(const version of ['a','b'])for(const size of sizes){
      const base=version==='a'?a.urlA:a.urlB,params=new URLSearchParams({utm_source:'meta',utm_medium:'paid_social',utm_campaign:campaign,utm_content:version+'-'+size.key});
      let url='';
      if(base){const u=new URL(base);params.forEach((v,k)=>u.searchParams.set(k,v));url=u.href;}
      rows.push({version,size,url,params:params.toString(),file:fileBase(p,product)+'-'+size.key+'.png'});
    }
    return rows;
  }
  function findings(p,product){
    if(!window.StudioRules)return [];
    const a=settings(p),copy=copyOf(p,product);
    return StudioRules.checkText([
      ['광고 소재','헤드라인',copy.headline,{tab:'ads',field:'ad-headline'}],
      ['광고 소재','보조 문구',copy.sub,{tab:'ads',field:'ad-sub'}],
      ['광고 소재','버튼 문구',a.showCta?copy.cta:'',{tab:'ads',field:'ad-cta'}],
      ['랜딩 B안','첫 문구',leadOf(p,product||{},'b'),{tab:'ads',field:'ad-bLead'}]
    ],p.industry);
  }
  function guide(p,product,list,haveLanding){
    const a=settings(p),rows=links(p,product);
    const event=(where,when,name)=>'- '+where+' · '+when+' → '+name;
    return '﻿'+[
      '광고 준비물 안내 · '+(p.brand||'')+' · '+product.name+' · '+today(),'',
      '1. 광고 소재 (creative 폴더)',
      ...sizes.map(s=>'- '+fileBase(p,product)+'-'+s.key+'.png · '+s.w+'×'+s.h+' · '+s.label),
      '- 9:16은 위 14%, 아래 35%, 좌우 6%에 글자를 두지 않았습니다(Meta 비공식 가이드 기준). 광고 관리자 미리보기의 안전 영역 표시로 마지막에 확인하세요.',
      '- 광고 표현 검사: '+(list.length?list.length+'건':'걸린 표현 없음'),
      ...list.map(f=>'  · '+f.levelLabel+' · '+f.label+': "'+f.excerpt+'" ('+f.words.join(', ')+') — '+f.advice),
      '- 자동 검사는 법률 자문이 아닙니다. 기준 확인일 '+(window.StudioRules?.checkedOn||'')+'.','',
      '2. 광고용 상세 A/B',
      '- A안: 지금 상세 ('+templateName(p.detailTemplate)+'), 첫 문구 "'+leadOf(p,product,'a')+'"',
      '- B안: '+templateName(bTemplate(p))+', 첫 문구 "'+leadOf(p,product,'b')+'"',
      '- 방법 1. 카페24 안에서 비교: 상품을 복사해 진열하지 않는 B안 상품을 만들고, cafe24-b/detail.html 내용을 그 상품의 상세 설명(HTML)에 붙여 넣습니다. cafe24-b/common.css는 스킨 공통 CSS에 한 번만 등록합니다(상세 ZIP의 common.css를 이미 등록했다면 생략). web/upload 폴더의 사진은 같은 경로로 올립니다. 두 상품 주소를 대시보드의 A안·B안 주소 칸에 넣으세요. 복사 상품은 재고·후기가 따로 쌓이므로 시험 기간에만 쓰세요.',
      haveLanding?'- 방법 2. 독립 랜딩으로 비교: landing/a.html, landing/b.html을 웹에 올리고(카페24 파일 관리 등) 그 주소를 A안·B안 주소 칸에 넣습니다. "구매하러 가기"는 '+a.storeUrl+' 로 가며, 광고 꼬리표(utm_*, fbclid)를 그대로 넘깁니다.'
        :'- 방법 2. 독립 랜딩: 구매 버튼이 갈 카페24 상품 주소를 넣지 않아 랜딩 파일을 만들지 않았습니다.','',
      '3. 광고 링크 (광고마다 웹사이트 URL에 넣으세요)',
      ...rows.map(r=>'- '+versions[r.version]+' · '+r.size.label+' · '+r.file+'\n  '+(r.url||'[주소 필요: '+versions[r.version]+' 주소 칸]')),
      '- 광고 관리자 "URL 매개변수" 칸을 쓰는 경우 위 주소의 ? 뒤 값만 넣습니다. 예: '+rows[0].params,'',
      '4. 추적(이벤트) 명세 · Pixel·전환 API 설정 담당자용',
      event('독립 랜딩','페이지 열림','PageView, ViewContent'+(a.pixel?' (Pixel '+a.pixel+' 코드 포함)':' (Pixel ID를 넣지 않아 코드 없음)')),
      event('독립 랜딩','"구매하러 가기" 누름','GoToStore (맞춤 이벤트)'+(a.pixel?'':' — Pixel ID를 넣으면 포함')),
      event('카페24 상품 페이지','상세 보기','ViewContent'),
      event('카페24 상품 페이지','장바구니 담기','AddToCart'),
      event('카페24 주문서','주문서 작성 시작','InitiateCheckout'),
      event('카페24 주문 완료','결제 완료','Purchase'),
      '- 카페24 쪽 이벤트는 쇼핑몰의 Meta Pixel·전환 API 연동 설정에서 켭니다. 독립 랜딩과 같은 Pixel ID를 쓰세요.',
      '- 비교: 광고 관리자에서 광고별 구매·구매 전환율을 보거나, GA4에서 utm_content(a-4x5 등)별 구매를 봅니다. 구매가 충분히 쌓이기 전의 차이는 우연일 수 있습니다.',''
    ].join('\n');
  }
  async function packageFiles(p){
    const product=productOf(p),a=settings(p),list=findings(p,product);
    const files=await pngFiles(p);
    const b=cafeB(p,product);
    files.push(['cafe24-b/detail.html',b.html],['cafe24-b/common.css',b.css],...b.pictures);
    const haveLanding=!!a.storeUrl;
    if(haveLanding)files.push(['landing/a.html',landingHtml(p,product,'a')],['landing/b.html',landingHtml(p,product,'b')]);
    files.unshift(['광고-안내.txt',guide(p,product,list,haveLanding)]);
    return files;
  }
  function saveBlob(blob,name){
    const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=name;link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  }

  // ---------- Tab ----------
  const input=(key,label,value,{placeholder='',max=60,help='',type='text'}={})=>
    '<label class="field" for="field-ad-'+key+'">'+label+'<input id="field-ad-'+key+'" data-ad="'+key+'" type="'+type+'" maxlength="'+max+'" value="'+esc(value)+'" placeholder="'+esc(placeholder)+'"'+
    (type==='url'?' inputmode="url" spellcheck="false"':'')+'>'+(help?'<small>'+esc(help)+'</small>':'')+'</label>';
  const select=(key,label,value,options)=>'<label class="field" for="field-ad-'+key+'">'+label+'<select id="field-ad-'+key+'" data-ad="'+key+'">'+
    Object.entries(options).map(([k,v])=>'<option value="'+esc(k)+'"'+(k===value?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>';
  const check=(key,label,value)=>'<label class="check"><input type="checkbox" data-ad="'+key+'"'+(value?' checked':'')+'><span>'+esc(label)+'</span></label>';
  function wordingHtml(p,product){
    const list=findings(p,product),high=list.filter(x=>x.level==='high').length;
    return '<section id="ad-wording" class="wording" aria-live="polite" data-state="'+(high?'high':list.length?'check':'ok')+'">'+
      '<h3>광고 표현 검사 · '+(list.length?list.length+'건'+(high?' (금지 가능성 '+high+')':''):'걸린 표현 없음')+'</h3>'+
      (list.length?'<ul>'+list.map(item=>wordingItem(item,false)).join('')+'</ul>':'<p class="hint">광고 소재 문구와 B안 첫 문구를 검사했습니다.</p>')+'</section>';
  }
  function linksHtml(p,product){
    const rows=links(p,product);
    return '<div class="csv-table ad-links" tabindex="0" role="region" aria-label="광고 링크"><table><thead><tr><th>랜딩</th><th>소재</th><th>광고에 넣을 주소</th></tr></thead><tbody>'+
      rows.map(r=>'<tr><td>'+versions[r.version]+'</td><td>'+esc(r.size.label)+'</td><td>'+(r.url?'<code>'+esc(r.url)+'</code>':'<span class="csv-miss">'+versions[r.version]+' 주소를 넣으세요</span>')+'</td></tr>').join('')+
      '</tbody></table></div>';
  }
  function render(p){
    const a=settings(p),product=productOf(p);
    if(!product)return '<h3>광고 소재</h3><p>상품 탭에서 상품을 한 개 이상 입력하면 광고 소재를 만들 수 있습니다.</p>';
    const copy=copyOf(p,product),options=Object.fromEntries(named(p).map(x=>[x.id,x.name]));
    const templates=Object.fromEntries(api.detailTemplates.map(t=>[t.id,t.name+(t.id===p.detailTemplate?' (A안과 같음)':'')]));
    return '<h3>광고 소재</h3><p class="hint">사이트의 색·서체·상품 사진으로 Meta 광고 크기 세 가지를 만듭니다. 비워 둔 문구 칸은 상품 정보에서 가져옵니다.</p>'+
      select('product','광고할 상품',product.id,options)+select('layout','배치',a.layout,layouts)+
      input('headline','헤드라인',a.headline,{placeholder:copy.defaults.headline,max:60})+
      input('sub','보조 문구',a.sub,{placeholder:copy.defaults.sub,max:90})+
      '<div class="ad-checks">'+check('showBrand','브랜드 이름 넣기',a.showBrand)+check('showPrice','가격 넣기',a.showPrice)+check('showCta','이미지 안에 버튼 문구 넣기',a.showCta)+'</div>'+
      (a.showCta?input('cta','버튼 문구',a.cta,{placeholder:copy.defaults.cta,max:16,help:'Meta 광고는 이미지 아래에 버튼을 따로 붙입니다. 이미지 안 버튼은 선택입니다.'}):'')+
      '<div class="ad-previews">'+sizes.map(s=>'<figure><canvas id="ad-canvas-'+s.key+'" width="'+s.w+'" height="'+s.h+'" role="img" aria-label="'+esc(s.label)+' 광고 소재 미리보기"></canvas><figcaption>'+esc(s.label)+' · '+s.w+'×'+s.h+'</figcaption></figure>').join('')+'</div>'+
      '<p class="hint" id="ad-photo-note" role="status"></p>'+
      '<label class="check"><input type="checkbox" id="ad-overlay"'+(overlay?' checked':'')+'><span>9:16 가림 영역 표시 (미리보기에만)</span></label>'+
      wordingHtml(p,product)+
      '<div class="actions"><button type="button" class="button" id="ad-png">소재 PNG 3장 받기 (ZIP)</button></div>'+
      '<h3>광고용 상세 A/B</h3><p class="hint">같은 소재로 광고를 두 개 만들어 A안과 B안 상세에 나눠 보내고, 어느 쪽이 더 많이 팔리는지 비교합니다.</p>'+
      '<p class="ad-a"><strong>A안</strong> 지금 상세 · '+esc(templateName(p.detailTemplate))+' · 첫 문구 “'+esc(leadOf(p,product,'a')||'없음')+'”</p>'+
      select('bTemplate','B안 상세 템플릿',bTemplate(p),templates)+
      input('bLead','B안 첫 문구',a.bLead,{placeholder:copy.headline,max:120,help:'B안 상세 맨 위에 크게 보이는 한 줄입니다. 비우면 광고 헤드라인을 씁니다.'})+
      '<div class="actions"><button type="button" class="button" data-ad-view="a">A안 랜딩 미리보기</button><button type="button" class="button" data-ad-view="b">B안 랜딩 미리보기</button></div>'+
      '<h3>광고 링크</h3>'+
      input('urlA','A안 주소',a.urlA,{type:'url',max:500,placeholder:'https://',help:'카페24 상품 주소, 또는 landing/a.html을 올린 주소'})+
      input('urlB','B안 주소',a.urlB,{type:'url',max:500,placeholder:'https://',help:'B안 상세를 넣은 복사 상품 주소, 또는 landing/b.html을 올린 주소'})+
      input('campaign','캠페인 이름 (utm_campaign)',a.campaign,{placeholder:copy.defaults.campaign,max:60})+
      '<div id="ad-links">'+linksHtml(p,product)+'</div>'+
      '<div class="actions"><button type="button" class="button" id="ad-copy-links">링크 표 복사</button></div>'+
      '<h3>독립 랜딩과 추적</h3>'+
      input('storeUrl','구매 버튼이 갈 카페24 상품 주소',a.storeUrl,{type:'url',max:500,placeholder:'https://',help:'독립 랜딩의 "구매하러 가기"가 이 주소로 갑니다. 비우면 독립 랜딩 파일은 만들지 않습니다.'})+
      input('pixel','Meta Pixel ID (선택)',a.pixel,{max:20,placeholder:'숫자만',help:'넣으면 독립 랜딩에만 Pixel 코드가 들어갑니다. 카페24 쪽은 쇼핑몰의 Pixel 연동 설정을 쓰세요.'})+
      '<div class="actions"><button type="button" class="button primary" id="ad-package">광고 패키지 ZIP 받기</button></div>'+
      '<p class="hint" id="ad-status" role="status">소재 PNG, B안 카페24 상세, 독립 랜딩 A/B, 광고 링크·추적 명세서를 한 번에 받습니다.</p>';
  }
  function schedule(p){clearTimeout(drawTimer);drawTimer=setTimeout(()=>renderCanvases(p),160);}
  function refresh(p){
    const product=productOf(p);
    const box=byId('ad-wording');if(box)box.outerHTML=wordingHtml(p,product);
    const table=byId('ad-links');if(table)table.innerHTML=linksHtml(p,product);
    schedule(p);
  }
  editor.addEventListener('input',event=>{
    const key=event.target.dataset?.ad;
    if(!key||tab!=='ads')return;
    const p=active(),a=settings(p),el=event.target;
    if(el.type==='checkbox')a[key]=el.checked;
    else if(key==='pixel')a[key]=el.value.replace(/\D/g,'').slice(0,20);
    else if(el.type==='url'){
      const value=el.value.trim();let ok=!value;
      try{const u=new URL(value);ok=u.protocol==='https:'||u.protocol==='http:';}catch{}
      el.setCustomValidity(ok?'':'https://로 시작하는 주소를 넣으세요.');
      a[key]=ok?value:''; // the message shows when the field loses focus
    }else a[key]=el.value;
    if(key==='product'){a.headline='';a.sub='';}
    save(p);
    if(['product','showCta'].includes(key)){renderEditor();editor.querySelector('[data-ad="'+key+'"]')?.focus();return;}
    refresh(p);
  });
  editor.addEventListener('change',event=>{
    if(event.target.id==='ad-overlay'){overlay=event.target.checked;schedule(active());}
    if(event.target.dataset?.ad&&event.target.type==='url')event.target.reportValidity();
  });
  document.addEventListener('click',async event=>{
    const button=event.target.closest('button');
    if(!button||tab!=='ads')return;
    const p=active(),product=productOf(p),status=byId('ad-status');
    if(!product)return;
    try{
      if(button.id==='ad-png'){
        button.disabled=true;
        saveBlob(packFiles(await pngFiles(p)),fileBase(p,product)+'-광고소재.zip');
        report('광고 소재 PNG 3장을 ZIP으로 내려받았습니다.');
      }
      if(button.id==='ad-package'){
        button.disabled=true;status.textContent='만드는 중…';
        const files=await packageFiles(p);
        saveBlob(packFiles(files),fileBase(p,product)+'-광고패키지-'+today()+'.zip');
        log(p,'광고 패키지 내보냄');save(p);
        status.textContent='광고 패키지를 내려받았습니다. 광고-안내.txt에 순서가 있습니다.'+(settings(p).storeUrl?'':' 구매 버튼 주소가 없어 독립 랜딩은 빠졌습니다.');
      }
      if(button.dataset.adView){
        if(!settings(p).storeUrl&&!confirm('구매 버튼이 갈 주소가 비어 있습니다. 버튼이 동작하지 않는 상태로 미리볼까요?'))return;
        previewUrls.forEach(URL.revokeObjectURL);
        const url=URL.createObjectURL(new Blob([landingHtml(p,product,button.dataset.adView)],{type:'text/html'}));
        previewUrls=[url];
        const link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener';link.click();
      }
      if(button.id==='ad-copy-links'){
        const rows=links(p,product);
        await navigator.clipboard.writeText(['랜딩\t소재\t파일\t주소',...rows.map(r=>versions[r.version]+'\t'+r.size.label+'\t'+r.file+'\t'+(r.url||'[주소 필요]'))].join('\n'));
        report('광고 링크 표를 복사했습니다. 스프레드시트에 붙여 넣을 수 있습니다.');
      }
    }catch(error){
      report('광고 파일을 만들지 못했습니다. 사진과 입력값을 확인한 뒤 다시 시도하세요.','error');
      if(status)status.textContent='만들지 못했습니다: '+(error?.message||'알 수 없는 오류');
    }finally{if(button.id==='ad-png'||button.id==='ad-package')button.disabled=false;}
  });
  window.StudioAds={loadFonts,loadImage,wrap,render,mounted:p=>{if(productOf(p))schedule(p);},landingHtml,links,cafeB,packageFiles,sizes,SAFE};
})();
