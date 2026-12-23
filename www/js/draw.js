function glow(c,x,y,r,col,a){
  const gr=c.createRadialGradient(x,y,0,x,y,r);
  gr.addColorStop(0,col);gr.addColorStop(1,"transparent");
  c.globalAlpha=a;c.fillStyle=gr;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.globalAlpha=1;
}
function disc(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
// tegner et objekt centreret i (0,0) med radius r
function paint(c,o,r,seed){
  const q=rng(seed),col=o.col,n=()=>q()-.5;
  c.save();c.globalCompositeOperation="lighter";
  if(o.shape==="star"){
    glow(c,0,0,r,col,.55);glow(c,0,0,r*.45,col,1);disc(c,0,0,r*.17,"#fff");
    c.strokeStyle=col;c.globalAlpha=.5;c.lineWidth=Math.max(1,r*.025);c.beginPath();c.moveTo(-r,0);c.lineTo(r,0);c.moveTo(0,-r);c.lineTo(0,r);c.stroke();
  }else if(o.shape==="cloud"||o.shape==="horse"||o.shape==="pillars"||o.shape==="trifid"){
    for(let i=0;i<46;i++){const x=n()*r*1.3,y=n()*r;glow(c,x,y,r*(.12+q()*.4),i%5?col:(i%2?"#5a78ff":"#ffd2a0"),.17)}
    c.globalCompositeOperation="source-over";
    if(o.shape==="horse"){c.fillStyle="#0a0508";c.beginPath();c.moveTo(-r*.3,r*.7);c.quadraticCurveTo(-r*.1,0,-r*.35,-r*.15);c.quadraticCurveTo(0,-r*.6,r*.25,-r*.3);c.lineTo(r*.4,0);c.lineTo(r*.1,-r*.05);c.quadraticCurveTo(r*.15,r*.3,r*.45,r*.7);c.fill()}
    if(o.shape==="pillars"){c.strokeStyle="#1d1108";c.lineCap="round";[[-.3,-.35,.16],[0,-.08,.13],[.28,.15,.1]].forEach(([x,y,w])=>{c.lineWidth=r*w;c.beginPath();c.moveTo(x*r*.7,r*.65);c.quadraticCurveTo(x*r*1.3,r*.3,x*r,y*r);c.stroke()})}
    if(o.shape==="trifid"){c.strokeStyle="rgba(8,4,12,.85)";c.lineWidth=r*.07;for(let i=0;i<3;i++){const a=i*2.094+.4;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(Math.cos(a+.5)*r*.3,Math.sin(a+.5)*r*.3,Math.cos(a)*r*.65,Math.sin(a)*r*.65);c.stroke()}}
    for(let i=0;i<22;i++)disc(c,n()*r*1.4,n()*r*1.2,q()*r*.014+.5,"#fff");
  }else if(o.shape==="ring"){
    for(let i=0;i<90;i++){const a=q()*6.283,d=r*(.48+n()*.22);glow(c,Math.cos(a)*d,Math.sin(a)*d*.8,r*.18,i%3?col:"#ff7a59",.2)}
    glow(c,0,0,r*.45,col,.25);disc(c,0,0,Math.max(1,r*.03),"#fff");
  }else if(o.shape==="filament"){
    glow(c,0,0,r*.7,"#4a6cff",.3);c.lineWidth=Math.max(.6,r*.012);
    for(let i=0;i<80;i++){const a=q()*6.283,d=q()*r*.6;let x=Math.cos(a)*d,y=Math.sin(a)*d*.75;c.strokeStyle=i%4?col:"#ff6d6d";c.globalAlpha=.55;c.beginPath();c.moveTo(x,y);for(let j=0;j<4;j++){x+=Math.cos(a)*r*.07+n()*r*.14;y+=Math.sin(a)*r*.05+n()*r*.14;c.lineTo(x,y)}c.stroke()}
  }else if(o.shape==="spiral"){
    c.rotate(-.5);c.scale(1,.5);glow(c,0,0,r,col,.25);
    for(let i=0;i<700;i++){const t=q(),a=t*7+(i%2)*3.14+n()*.6,d=t*r*.95;disc(c,Math.cos(a)*d,Math.sin(a)*d,q()*r*.016+.4,i%9?col:"#ff8fc0")}
    glow(c,0,0,r*.35,"#ffe7bd",1);
  }else if(o.shape==="edge"){
    c.rotate(-.15);c.save();c.scale(1,.34);glow(c,0,0,r,col,.8);c.restore();glow(c,0,0,r*.45,"#fff3d8",.9);
    c.globalCompositeOperation="source-over";c.fillStyle="rgba(25,10,8,.85)";c.beginPath();c.ellipse(0,r*.06,r*.82,r*.055,0,0,7);c.fill();
  }else if(o.shape==="open"){
    for(let i=0;i<34;i++){const x=n()*r*1.4,y=n()*r*1.2,s=q()*q()*r*.06+.6;glow(c,x,y,s*5,col,.45);disc(c,x,y,s,"#fff")}
  }else if(o.shape==="globe"){
    glow(c,0,0,r*.8,col,.5);
    for(let i=0;i<650;i++){const a=q()*6.283,d=Math.pow(q(),1.8)*r*.85;disc(c,Math.cos(a)*d,Math.sin(a)*d,q()*r*.012+.4,i%6?col:"#ffb27a")}
  }else if(o.shape==="hole"){
    c.rotate(-.3);glow(c,0,0,r,col,.3);
    c.save();c.scale(1,.3);c.strokeStyle=col;for(let i=0;i<26;i++){c.globalAlpha=.5;c.lineWidth=r*.035;c.beginPath();c.arc(0,0,r*(.38+q()*.45),q()*7,q()*7+4);c.stroke()}c.restore();
    c.globalAlpha=1;c.globalCompositeOperation="source-over";disc(c,0,0,r*.27,"#000");
    c.strokeStyle="#ffe2ad";c.lineWidth=Math.max(1,r*.045);c.beginPath();c.arc(0,0,r*.29,0,7);c.stroke();
    c.strokeStyle=col;c.lineWidth=r*.06;c.beginPath();c.ellipse(0,0,r*.62,r*.18,0,.1,3.04);c.stroke();
  }else if(o.shape==="pulsar"){
    c.rotate(.6);const gr=c.createLinearGradient(0,-r,0,r);gr.addColorStop(0,"transparent");gr.addColorStop(.5,col);gr.addColorStop(1,"transparent");
    c.fillStyle=gr;c.beginPath();c.moveTo(-r*.16,-r);c.lineTo(r*.16,-r);c.lineTo(-r*.16,r);c.lineTo(r*.16,r);c.fill();
    glow(c,0,0,r*.55,col,.9);disc(c,0,0,r*.1,"#fff");
  }else if(o.shape==="belt"){
    c.globalCompositeOperation="source-over";for(let i=0;i<70;i++)disc(c,n()*r*2,n()*r*.8,q()*r*.07+.5,col);
  }else{
    c.globalCompositeOperation="source-over";
    if(o.shape==="sun")glow(c,0,0,r*2,"#ff9d2e",.7);
    const ringed=o.n==="Saturn";
    const ring=(from,to)=>{c.strokeStyle="rgba(230,210,160,.75)";c.lineWidth=r*.28;c.beginPath();c.ellipse(0,0,r*1.75,r*.5,-.3,from,to);c.stroke()};
    if(ringed)ring(3.14,6.29);
    disc(c,0,0,r,col);c.save();c.beginPath();c.arc(0,0,r,0,7);c.clip();
    if(o.n==="Jupiter"||ringed){for(let i=-4;i<5;i++){c.fillStyle=i%2?"rgba(120,70,40,.35)":"rgba(255,240,215,.22)";c.fillRect(-r,i*r*.22,r*2,r*.12)}if(!ringed){c.fillStyle="#b9502f";c.beginPath();c.ellipse(r*.35,r*.3,r*.22,r*.13,0,0,7);c.fill()}}
    else if(o.n==="Jorden"){for(let i=0;i<9;i++)disc(c,n()*r*1.6,n()*r*1.6,r*(.12+q()*.2),"#4c9a5a");c.fillStyle="#fff";c.fillRect(-r,-r,r*2,r*.18)}
    else for(let i=0;i<14;i++)disc(c,n()*r*1.8,n()*r*1.8,r*q()*.2,o.shape==="sun"?"rgba(255,150,40,.35)":"rgba(0,0,0,.12)");
    if(o.shape!=="sun"){const sh=c.createRadialGradient(-r*.4,-r*.4,r*.2,0,0,r*1.35);sh.addColorStop(0,"transparent");sh.addColorStop(1,"rgba(0,0,0,.8)");c.fillStyle=sh;c.fillRect(-r,-r,r*2,r*2)}
    c.restore();if(ringed)ring(0,3.14);
  }
  c.restore();
}
const cache=new Map();
function sprite(o){
  if(!cache.has(o)){const c=document.createElement("canvas");c.width=c.height=360;const x=c.getContext("2d");x.translate(180,180);paint(x,o,170,O.indexOf(o)+7);cache.set(o,c)}
  return cache.get(o);
}
const glowCache=new Map();
function glowSprite(color){
  if(!glowCache.has(color)){
    const c=document.createElement("canvas");c.width=c.height=128;
    const x=c.getContext("2d"),gr=x.createRadialGradient(64,64,0,64,64,64);
    gr.addColorStop(0,"rgb("+color+")");gr.addColorStop(1,"transparent");x.fillStyle=gr;x.fillRect(0,0,128,128);glowCache.set(color,c);
  }
  return glowCache.get(color);
}
function label(text,x,y,strong,italic=false,clampToViewport=true,color){
  g.font=italic?"italic 14px Georgia,serif":(strong?"600 14px ":"13px ")+'"Atkinson Hyperlegible",system-ui,sans-serif';
  const w=g.measureText(text).width;
  if(clampToViewport&&w>state.viewport.width-12)return;
  const labelX=clampToViewport?Math.max(w/2+6,Math.min(state.viewport.width-w/2-6,x)):x,labelY=clampToViewport?Math.max(6,Math.min(state.viewport.height-20,y)):y;
  if(!clampToViewport&&(labelX+w/2<=0||labelX-w/2>=state.viewport.width||labelY+16<=0||labelY>=state.viewport.height))return;
  const box=[labelX-w/2,labelY,w,16];
  if(state.render.uiZones.some(z=>box[0]<z[0]+z[2]&&box[0]+w>z[0]&&labelY<z[1]+z[3]&&labelY+16>z[1]))return;
  if(state.render.horizonNoteBox&&box[0]<state.render.horizonNoteBox[0]+state.render.horizonNoteBox[2]&&box[0]+w>state.render.horizonNoteBox[0]&&labelY<state.render.horizonNoteBox[1]+state.render.horizonNoteBox[3]&&labelY+16>state.render.horizonNoteBox[1])return;
  if(!strong&&state.render.labels.some(b=>box[0]<b[0]+b[2]&&box[0]+w>b[0]&&labelY<b[1]+b[3]&&labelY+16>b[1]))return;
  state.render.labels.push(box);g.textAlign="center";g.textBaseline="top";g.lineWidth=3;g.strokeStyle="#03050c";g.strokeText(text,labelX,labelY);g.fillStyle=strong?"#ffcf6e":color||(italic?"#7f93cc":"#c3cce6");g.fillText(text,labelX,labelY);
}
function marker(x,y,r){g.strokeStyle="#ffcf6e";g.lineWidth=1.5;g.setLineDash([5,5]);g.beginPath();g.arc(x,y,r+7,0,7);g.stroke();g.setLineDash([])}

