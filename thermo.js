// Общий «тепловизор» для вариантов 17–21.
// Thermo(canvas, {people, mode, spots}) — рисует толпу/точки как тепловое изображение.
(function(){
  const STOPS=[[0,[8,3,20]],[.18,[58,10,107]],[.4,[196,32,110]],[.62,[255,138,31]],[.82,[255,232,74]],[1,[255,255,255]]];
  const LUT=new Uint8ClampedArray(256*3);
  for(let i=0;i<256;i++){const t=i/255;let k=0;while(k<STOPS.length-2&&t>STOPS[k+1][0])k++;
    const[a,A]=STOPS[k],[c,C]=STOPS[k+1],f=(t-a)/(c-a);for(let j=0;j<3;j++)LUT[i*3+j]=A[j]+(C[j]-A[j])*f}
  window.THERMO_COLOR=t=>{const i=Math.max(0,Math.min(255,Math.round(t*255)))*3;return`rgb(${LUT[i]},${LUT[i+1]},${LUT[i+2]})`};

  window.Thermo=function(cv,o={}){
    const W=o.w||240,H=o.h||150,N=o.people??160,gain=o.gain||3;
    cv.width=W;cv.height=H;const ctx=cv.getContext('2d');
    const buf=document.createElement('canvas');buf.width=W;buf.height=H;const b=buf.getContext('2d',{willReadFrequently:true});
    const img=ctx.createImageData(W,H);
    const P=[];for(let i=0;i<N;i++){const e=Math.random()<.5;P.push({x:e?(Math.random()<.5?8:W-8)+Math.random()*10-5:Math.random()*W,y:e?Math.random()*H:(Math.random()<.5?H-8:H*.35)+Math.random()*8,vx:0,vy:0,ph:Math.random()*6.28})}
    const api={heat:0,target:0,center:{x:W/2,y:H*.55},booth:o.booth??{x:W/2,y:H*.16},spots:o.spots||[],W,H,running:true};
    const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    function blob(x,y,r,a){const g=b.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(255,255,255,${a})`);g.addColorStop(1,'rgba(255,255,255,0)');b.fillStyle=g;b.fillRect(x-r,y-r,r*2,r*2)}
    function frame(t){
      api.heat+=(api.target-api.heat)*.02;const h=api.heat,cx=api.center.x,cy=api.center.y;
      P.forEach(p=>{let tx,ty;if(h>.12){const a=p.ph+t*.0006*(1+h),r=8+((p.ph*37)%1)*Math.min(W,H)*.32*(1-h*.35);tx=cx+Math.cos(a)*r*1.6;ty=cy+Math.sin(a)*r*.8}else{tx=p.x;ty=p.y}
        const k=.0025*(.3+h),j=.15+h*.6;p.vx+=(tx-p.x)*k+(Math.random()-.5)*j;p.vy+=(ty-p.y)*k+(Math.random()-.5)*j;p.vx*=.9;p.vy*=.9;p.x+=p.vx;p.y+=p.vy;
        p.x=Math.max(2,Math.min(W-2,p.x));p.y=Math.max(H*.2,Math.min(H-2,p.y))});
      b.globalCompositeOperation='source-over';b.fillStyle='#000';b.fillRect(0,0,W,H);b.globalCompositeOperation='lighter';
      const rad=7+h*4,al=.16+h*.08;P.forEach(p=>blob(p.x,p.y,rad,al));
      if(api.booth)blob(api.booth.x,api.booth.y,22,.5);
      api.spots.forEach(s=>blob(s.x,s.y,s.r*(1+(s.pulse?Math.sin(t*.003+s.x)*.08:0)),s.a));
      const d=b.getImageData(0,0,W,H).data,out=img.data;
      for(let i=0;i<d.length;i+=4){const v=Math.min(255,Math.round(d[i]*gain))*3;out[i]=LUT[v];out[i+1]=LUT[v+1];out[i+2]=LUT[v+2];out[i+3]=255}
      ctx.putImageData(img,0,0);
      if(o.onFrame)o.onFrame(h);
      if(api.running&&(!reduce||Math.abs(api.target-api.heat)>.005))requestAnimationFrame(frame);
    }
    api.set=v=>{api.target=Math.max(0,Math.min(1,v));if(reduce)requestAnimationFrame(frame)};
    requestAnimationFrame(frame);
    return api;
  };
})();
