'use strict';
// Event banner images for Cafe24 main banners, browser only: mobile 1024×1024 and PC 1920×650 PNG,
// drawn from the event's promotion fields. Skins crop banners differently, so every word stays inside
// the central safe area (mall-design-expert references/20 §8: keep text in the middle 60–70%).
(function(){
  const SIZES=[
    {key:'mobile',label:'모바일 메인 배너',w:1024,h:1024,safe:{x:.15,y:.15}},
    {key:'pc',label:'PC 메인 배너',w:1920,h:650,safe:{x:.175,y:.12}}
  ];
  const pk=typeof StudioPromoKit==='function'?StudioPromoKit():null;
  const ads=()=>window.StudioAds;

  function imageOf(project,e){
    if(e.image)return e.image;
    const p=e.products.map(id=>project.products.find(x=>x.id===id)).find(x=>x&&x.image);
    return p?p.image:'';
  }
  // Fits one line of text into width by stepping the font size down.
  function fitSize(ctx,text,font,width,max,min){
    let size=max;
    while(size>min){ctx.font=font.replace('{s}',size);if(ctx.measureText(text).width<=width)break;size-=2;}
    ctx.font=font.replace('{s}',size);return size;
  }
  function pill(ctx,x,y,text,size,fg,bg){
    ctx.font='700 '+size+'px '+ctx.bodyFace;
    const w=ctx.measureText(text).width+size*1.2,h=size*1.9;
    ctx.fillStyle=bg;ctx.beginPath();ctx.roundRect(x,y,w,h,h/2);ctx.fill();
    ctx.fillStyle=fg;ctx.textBaseline='middle';ctx.fillText(text,x+size*.6,y+h/2+1);ctx.textBaseline='alphabetic';
    return h;
  }
  function cover(ctx,img,x,y,w,h,r){
    const s=Math.max(w/img.naturalWidth,h/img.naturalHeight),sw=w/s,sh=h/s;
    ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.clip();
    ctx.drawImage(img,(img.naturalWidth-sw)/2,(img.naturalHeight-sh)/2,sw,sh,x,y,w,h);ctx.restore();
  }
  // Draws the hero value with a smaller unit ("30" big, "%" smaller), returns its width.
  function hero(ctx,value,x,y,size,face){
    const m=/^([^\d]*)([\d][\d,.]*)(.*)$/.exec(value)||['',value,'',''];
    let cx=x;
    const part=(t,s)=>{if(!t)return;ctx.font='900 '+s+'px '+face;ctx.fillText(t,cx,y);cx+=ctx.measureText(t).width+s*.02;};
    part(m[1],size*.45);part(m[2]||value,size);part(m[3],size*.42);
    return cx-x;
  }
  function paint(canvas,project,e,size,img,showSafe){
    const t=api.tokens(project),p=e.promo;
    const bg=p.color||t.accent,fg=pk.onColor(bg);
    const ctx=canvas.getContext('2d');canvas.width=size.w;canvas.height=size.h;
    ctx.bodyFace=t.body;
    ctx.fillStyle=bg;ctx.fillRect(0,0,size.w,size.h);
    const sx=size.w*size.safe.x,sy=size.h*size.safe.y,sw=size.w-sx*2,sh=size.h-sy*2;
    const soft=fg==='#ffffff'?'rgba(255,255,255,.16)':'rgba(17,17,17,.1)';
    const kicker=p.kicker||e.title||'',head=p.headline,cond=[pk.conditions(e)[0],p.min].filter(Boolean).join(' · ');
    ctx.fillStyle=fg;ctx.textBaseline='alphabetic';
    if(size.key==='pc'){
      // Text left half of the safe area, photo right half.
      const textW=img?sw*.56:sw;
      let y=sy+sh*.18;
      fitSize(ctx,kicker,'800 {s}px '+t.heading,textW,40,24);ctx.fillText(kicker,sx,y);
      let heroH=0;
      if(p.hero){const s=Math.min(210,sh*.5);y+=s*.95;const w=hero(ctx,p.hero,sx,y,s,t.heading);heroH=s;
        if(p.heroLabel){ctx.font='800 44px '+t.heading;ctx.fillText(p.heroLabel,sx+w+22,y-s*.36+16);}}
      if(head){y+=heroH?70:90;fitSize(ctx,head,'800 {s}px '+t.heading,textW,60,32);ctx.fillText(head,sx,y);}
      if(cond){y+=30;pill(ctx,sx,y,cond,26,fg,soft);}
      if(img){const s=sh,ix=sx+sw-s;cover(ctx,img,ix,sy,s,s,16);}
    }else{
      // Stack the lines, then centre the block vertically inside the safe area.
      const photoH=img&&p.look==='product'?sh*.5:0,steps=[];
      const heroS=Math.min(300,sw*.42);
      steps.push({h:56,draw:y=>{fitSize(ctx,kicker,'800 {s}px '+t.heading,sw,44,26);ctx.fillText(kicker,sx,y+44);}});
      if(p.hero&&!photoH){
        ctx.font='900 '+heroS+'px '+t.heading;
        steps.push({h:heroS*.9,draw:y=>{const base=y+heroS*.78,w=hero(ctx,p.hero,sx,base,heroS,t.heading);
          if(p.heroLabel){ctx.font='800 42px '+t.heading;const lw=ctx.measureText(p.heroLabel).width;
            if(w+lw+24<sw)ctx.fillText(p.heroLabel,sx+w+20,base-heroS*.36+16);else ctx.fillText(p.heroLabel,sx,base+58);}}});
        ctx.font='900 '+heroS+'px '+t.heading;
        const wHero=ctx.measureText(p.hero).width;ctx.font='800 42px '+t.heading;
        if(p.heroLabel&&wHero+ctx.measureText(p.heroLabel).width+24>=sw)steps.push({h:52,draw:()=>{}});
      }else if(p.hero)steps.push({h:80,draw:y=>{ctx.font='900 64px '+t.heading;ctx.fillText(p.hero+(p.heroLabel?' '+p.heroLabel:''),sx,y+66);}});
      if(head)steps.push({h:86,draw:y=>{fitSize(ctx,head,'800 {s}px '+t.heading,sw,62,34);ctx.fillText(head,sx,y+70);}});
      if(cond)steps.push({h:76,draw:y=>pill(ctx,sx,y+22,cond,28,fg,soft)});
      if(photoH)cover(ctx,img,sx,sy,sw,photoH,20);
      const total=steps.reduce((n,x)=>n+x.h,0),room=sh-photoH-(photoH?40:0);
      let y=sy+(photoH?photoH+40:0)+Math.max(0,(room-total)/2);
      ctx.fillStyle=fg;
      for(const step of steps){ctx.fillStyle=fg;step.draw(y);y+=step.h;}
    }
    if(showSafe){
      ctx.save();ctx.setLineDash([14,10]);ctx.lineWidth=Math.max(3,size.w/400);ctx.strokeStyle='#ff3b30';
      ctx.strokeRect(sx,sy,sw,sh);ctx.restore();
    }
  }
  async function draw(canvas,project,e,key,showSafe){
    if(!pk||!e.promo||typeof api==='undefined')return;
    const size=SIZES.find(s=>s.key===key);
    project=api.normalize(project);e=project.pages.events.find(x=>x.id===e.id)||e;
    const t=api.tokens(project);
    if(ads())await ads().loadFonts(project,t);
    const img=ads()?await ads().loadImage(imageOf(project,e)):null;
    paint(canvas,project,e,size,img,showSafe);
  }
  async function files(project,root){
    const out=[];
    const P=api.normalize(project).pages;if(!pk||!P)return out;
    const day=new Date().toISOString().slice(0,10);
    for(const e of P.events.filter(x=>x.title&&x.promo&&pk.has(x.promo)&&!(x.end&&x.end<day))){
      for(const size of SIZES){
        const c=document.createElement('canvas');
        await draw(c,project,e,size.key,false);
        const blob=await new Promise(done=>c.toBlob(done,'image/png'));
        if(blob)out.push([root+'event-'+e.id+'-'+size.key+'-'+size.w+'x'+size.h+'.png',new Uint8Array(await blob.arrayBuffer())]);
      }
    }
    return out;
  }
  window.StudioPromoBanner={SIZES,draw,files};
})();
