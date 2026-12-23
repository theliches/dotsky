const SOLAR_BACKGROUND_STARS=400,ASTEROID_COUNT=500,ASTEROID_CIRCLE=2*Math.PI;
const SOLAR_DAY_MS=86400000,SOLAR_SAMPLE_DAYS=4,ASTEROID_CANVAS_SIZE=400;
// Eccentricities and approximate J2000 perihelion longitudes for the schematic orbits.
const SOLAR_ORBITS={
  Merkur:["Mercury",.20563,77.46,"1"],Venus:["Venus",.00677,131.53,"2"],Jorden:["Earth",.01671,102.94,"3"],
  Mars:["Mars",.0934,336.04,"4"],Jupiter:["Jupiter",.0484,14.73,"5"],Saturn:["Saturn",.05415,92.6,"6"],
  Uranus:["Uranus",.04717,170.96,"7"],Neptun:["Neptune",.0086,44.97,"8"],Pluto:["Pluto",.2488,224.07,"P"]
};
const solarNumber=o=>o.n==="Solen"?"☉":o.shape==="belt"?"A":SOLAR_ORBITS[o.n][3];
const STAR_NAME_FOV=55,STAR_ID_FOV=25;
const namedConstellations=new Set();
const solarSamples={epoch:null,index:null,from:new Float64Array(SOL.length*2),to:new Float64Array(SOL.length*2)};
let asteroidCanvas=null,solarDateKey="";
function asteroidSprite(){
  if(asteroidCanvas)return asteroidCanvas;
  asteroidCanvas=document.createElement("canvas");asteroidCanvas.width=asteroidCanvas.height=ASTEROID_CANVAS_SIZE;
  const c=asteroidCanvas.getContext("2d"),random=rng(9),centre=ASTEROID_CANVAS_SIZE/2;
  c.fillStyle="#8d8377";
  for(let i=0;i<ASTEROID_COUNT;i++){
    const a=random()*ASTEROID_CIRCLE,d=163+(random()-.5)*24;
    c.fillRect(centre+Math.cos(a)*d,centre+Math.sin(a)*d,2,2);
  }
  return asteroidCanvas;
}
function sampleSolarPositions(days,positions){
  const date=new Date(state.view.solarEpoch+days*SOLAR_DAY_MS),rotation=AE.Rotation_EQJ_ECL();
  for(let i=0;i<SOL.length;i++){
    const orbit=SOLAR_ORBITS[SOL[i].n];if(!orbit)continue;
    const v=AE.RotateVector(rotation,AE.HelioVector(orbit[0],date));
    positions[i*2]=v.x;positions[i*2+1]=v.y;
  }
}
function updateSolarSamples(){
  if(!AE)return;
  const index=Math.floor(state.view.solarTime/SOLAR_SAMPLE_DAYS);
  if(solarSamples.epoch===state.view.solarEpoch&&solarSamples.index===index)return;
  if(solarSamples.epoch===state.view.solarEpoch&&solarSamples.index===index-1)solarSamples.from.set(solarSamples.to);
  else sampleSolarPositions(index*SOLAR_SAMPLE_DAYS,solarSamples.from);
  sampleSolarPositions((index+1)*SOLAR_SAMPLE_DAYS,solarSamples.to);
  solarSamples.epoch=state.view.solarEpoch;solarSamples.index=index;
}
function updateSolarDate(){
  const time=state.view.solarEpoch+state.view.solarTime*SOLAR_DAY_MS,key=state.language+":"+Math.floor(time/SOLAR_DAY_MS);
  if(key===solarDateKey)return;
  solarDateKey=key;
  $("solarDate").textContent=new Date(time).toLocaleDateString(loc(),{timeZone:"UTC",day:"numeric",month:"short",year:"numeric"});
}
const backgroundPositions=new Float32Array(BG.length*2),milkyWayPositions=new Float32Array(MW.length*2);
const backgroundHorizontal=new Float32Array(BG.length*3),milkyWayHorizontal=new Float32Array(MW.length*3);
let backgroundMatrix=null;
function drawSolarBackground(){
  if(!state.render.solarBackground||state.render.solarBackground.width!==state.viewport.width||state.render.solarBackground.height!==state.viewport.height){
    state.render.solarBackground=document.createElement("canvas");state.render.solarBackground.width=state.viewport.width;state.render.solarBackground.height=state.viewport.height;
    const context=state.render.solarBackground.getContext("2d");
    for(let i=0;i<Math.min(SOLAR_BACKGROUND_STARS,BG.length);i++){const star=BG[i];context.globalAlpha=star.a*.6;context.fillStyle=star.col;context.fillRect((star.v[0]+1)/2*state.viewport.width,(star.v[1]+1)/2*state.viewport.height,star.s,star.s)}
    context.globalAlpha=1;
  }
  g.drawImage(state.render.solarBackground,0,0);
}
function updateBackgroundCoordinates(stars,horizontal){
  const m=state.location.matrix;
  for(let i=0;i<stars.length;i++){
    const v=stars[i].v;
    for(let j=0;j<3;j++)horizontal[i*3+j]=m[j][0]*v[0]+m[j][1]*v[1]+m[j][2]*v[2];
  }
}
function projectBackgroundStars(horizontal,positions){
  for(let i=0;i<positions.length/2;i++){
    const h0=horizontal[i*3],h1=horizontal[i*3+1],h2=horizontal[i*3+2];
    const z=h0*B.f[0]+h1*B.f[1]+h2*B.f[2];
    if(z<.2){positions[i*2]=positions[i*2+1]=NaN;continue}
    positions[i*2]=state.viewport.width/2+(h0*B.r[0]+h1*B.r[1]+h2*B.r[2])/z*B.k;positions[i*2+1]=state.viewport.height/2-(h0*B.u[0]+h1*B.u[1]+h2*B.u[2])/z*B.k;
  }
}
function drawHorizonNote(yh){
  const text=tr("Jordens horisont","Earth horizon");
  g.font='12px "Atkinson Hyperlegible",system-ui,sans-serif';
  const width=Math.min(g.measureText(text).width,state.viewport.width-24);
  if(state.render.horizonNoteBottom<state.render.horizonNoteTop)return;
  const y=Math.max(state.render.horizonNoteTop,Math.min(yh-30,state.render.horizonNoteBottom)),x=(state.viewport.width-width)/2;
  g.fillStyle="rgba(3,5,12,.86)";g.fillRect(x-6,y-4,width+12,22);
  g.fillStyle="#a9dbb6";g.textAlign="left";g.textBaseline="top";g.fillText(text,x,y);
  state.render.horizonNoteBox=[x-6,y-4,width+12,22];state.render.labels.push(state.render.horizonNoteBox);
}
function drawSky(){
  state.render.labels.length=0;state.render.horizonNoteBox=null;
  setBasis();
  const deg=B.k*R,light=state.location.daylight?Math.max(0,Math.min(1,(state.location.sunAltitude+14)/18)):0;
  if(light){const mix=(a,b)=>Math.round(a+(b-a)*light),gr=g.createLinearGradient(0,0,0,state.viewport.height);
    gr.addColorStop(0,"rgb("+mix(3,35)+","+mix(5,85)+","+mix(12,160)+")");gr.addColorStop(1,"rgb("+mix(3,95)+","+mix(5,140)+","+mix(12,195)+")");g.fillStyle=gr;g.fillRect(0,0,state.viewport.width,state.viewport.height)}
  // horisonten er en lige linje i denne projektion; under den ser man gennem jorden
  const yh=state.viewport.height/2+Math.tan(state.view.camera.d*R)*B.k,top=Math.max(0,yh);
  if(light&&yh<state.viewport.height){g.fillStyle="#03050c";g.fillRect(0,top,state.viewport.width,state.viewport.height-top)}
  if(backgroundMatrix!==state.location.matrix){
    updateBackgroundCoordinates(MW,milkyWayHorizontal);updateBackgroundCoordinates(BG,backgroundHorizontal);
    backgroundMatrix=state.location.matrix;
  }
  projectBackgroundStars(milkyWayHorizontal,milkyWayPositions);projectBackgroundStars(backgroundHorizontal,backgroundPositions);
  g.globalCompositeOperation="lighter";
  for(let i=0;i<MW.length;i++){const x=milkyWayPositions[i*2],y=milkyWayPositions[i*2+1];if(Number.isNaN(x))continue;
    const m=MW[i],r=Math.min(m.r*deg,600);g.globalAlpha=m.a*(y>yh?1:1-light);g.drawImage(glowSprite(m.c),x-r,y-r,r*2,r*2)}
  g.globalCompositeOperation="source-over";
  const zs=Math.min(1.8,Math.sqrt(80/state.view.camera.fov));
  if(state.view.enabledCategories.has("star"))for(let i=0;i<BG.length;i++){const x=backgroundPositions[i*2],y=backgroundPositions[i*2+1];if(Number.isNaN(x)||x<0||x>state.viewport.width||y<0||y>state.viewport.height)continue;
    const s=BG[i];g.globalAlpha=s.a*(y>yh?1:1-light);g.fillStyle=s.col;g.fillRect(x,y,s.s*zs,s.s*zs);
    if(state.view.camera.fov<=STAR_NAME_FOV)state.view.hitTargets.push({o:s,x,y,r:12})}
  g.globalAlpha=1;
  if(state.view.showLines){namedConstellations.clear();
    for(const L of LINES){g.strokeStyle="rgba(130,160,235,.38)";g.lineWidth=1;g.beginPath();let prev=null;
      for(const v of L.p){const p=proj(v);if(p){prev?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}prev=p}g.stroke();
      const p=proj(L.p[0]);if(p&&p[0]>=0&&p[0]<=state.viewport.width&&p[1]>=0&&p[1]<=state.viewport.height&&!namedConstellations.has(L.n)){namedConstellations.add(L.n);const name=state.language==="en"&&LINEEN[L.n]||L.n;g.font="italic 14px Georgia,serif";label(name,p[0]+12+g.measureText(name).width/2,p[1]-18,false,true,false)}
      for(const v of L.p){const q=proj(v);if(q)disc(g,q[0],q[1],1.8,"#dbe4ff")}
    }
  }
  const small=Math.min(1,Math.max(.6,state.viewport.width/900)),zoom=Math.pow(80/state.view.camera.fov,.6)*small;
  const vis=O.filter(o=>state.view.enabledCategories.has(o.c)).map(o=>{const h=toH(o.v);return[o,projH(h),h[2]>0]}).filter(([o,p])=>p&&p[0]>-200&&p[0]<state.viewport.width+200&&p[1]>-200&&p[1]<state.viewport.height+200);
  for(const[o,p,up] of vis){
    const r=o.s*zoom*(o.shape==="star"?1.9:1.35);
    g.globalAlpha=up?1:.8;
    if(o.body){if(o.shape==="moon"){g.save();g.translate(p[0],p[1]);paintMoon(g,o.s*zoom,state.location.moonPhase);g.restore()}
      else{const size=360*o.s*zoom/170;g.drawImage(sprite(o),p[0]-size/2,p[1]-size/2,size,size)}}
    else g.drawImage(sprite(o),p[0]-r,p[1]-r,r*2,r*2);
    g.globalAlpha=1;
    state.view.hitTargets.push({o,x:p[0],y:p[1],r:Math.max(16,r*.7)});
  }
  if(yh<state.viewport.height){ // svagt slør og horisontstreg
    g.fillStyle="rgba(62,112,78,.1)";g.fillRect(0,top,state.viewport.width,state.viewport.height-top);
    if(yh>0){const gr=g.createLinearGradient(0,yh,0,yh+60);gr.addColorStop(0,"rgba(110,190,130,.12)");gr.addColorStop(1,"transparent");g.fillStyle=gr;g.fillRect(0,yh,state.viewport.width,60);
      g.fillStyle="rgba(127,196,146,.55)";g.fillRect(0,yh-.5,state.viewport.width,1)}
  }
  if(yh<state.viewport.height)drawHorizonNote(yh);
  const compass=tr(["N","NØ","Ø","SØ","S","SV","V","NV"],["N","NE","E","SE","S","SW","W","NW"]);
  for(let i=0;i<8;i++){const a=i*45*R,p=projH([Math.sin(a),Math.cos(a),0]);if(p)label(compass[i],p[0],p[1]+(i%2?7:26),i%2===0)}
  vis.sort((a,b)=>(b[0]===state.view.selectedObject)-(a[0]===state.view.selectedObject)||(b[0].c==="live")-(a[0].c==="live")||b[0].s-a[0].s);
  for(const[o,p] of vis){const r=o.s*zoom,visibleRadius=r*(o.shape==="star"?1.9:1.35);if(o===state.view.selectedObject)marker(p[0],p[1],r*1.3);
    if(p[0]+visibleRadius>=0&&p[0]-visibleRadius<=state.viewport.width&&p[1]+visibleRadius>=0&&p[1]-visibleRadius<=state.viewport.height)label(nm(o),p[0],p[1]+r*1.25+3,o===state.view.selectedObject,false,false)}
  if(state.view.enabledCategories.has("star")&&state.view.camera.fov<=STAR_NAME_FOV){
    const passes=state.view.camera.fov<=STAR_ID_FOV?2:1;
    for(let pass=0;pass<passes;pass++)for(let i=0;i<BG.length;i++){
      const x=backgroundPositions[i*2],y=backgroundPositions[i*2+1];if(!Number.isFinite(x)||x<0||x>state.viewport.width||y<0||y>state.viewport.height)continue;
      const o=BG[i];if(pass===0&&o===state.view.selectedObject)marker(x,y,o.s*zs);
      if((o.hasName?0:1)===pass)label(o.n,x,y+o.s*zs+4,o===state.view.selectedObject,false,false,o.hasName?"#e0eaff":"#9aa7bf");
    }
  }
}
function drawSol(){
  const outerDiameter=2*SOL[SOL.length-1].r*(1+SOLAR_ORBITS.Pluto[1]);
  const tilt=Math.sin(state.view.solarSystem.el*R),yaw=state.view.solarSystem.yaw;
  const fit=Math.max(.04,Math.min((state.viewport.width-32)/outerDiameter,(state.render.solarBottom-state.render.solarTop-24)/(outerDiameter*Math.max(.25,Math.abs(tilt)))));
  const k=fit*state.view.solarSystem.z,cx=state.viewport.width/2,cy=(state.render.solarTop+state.render.solarBottom)/2;
  drawSolarBackground();state.render.labels.length=0;state.render.horizonNoteBox=null;
  updateSolarSamples();updateSolarDate();
  for(const o of SOL){
    const orbit=SOLAR_ORBITS[o.n];
    if(orbit){
      const e=orbit[1];
      g.save();g.translate(cx,cy);g.scale(k,k*tilt);g.rotate(orbit[2]*R+yaw);
      g.strokeStyle=o===state.view.selectedObject?"rgba(255,207,110,.7)":"rgba(130,160,235,.28)";
      g.lineWidth=1/k;g.beginPath();g.ellipse(-e*o.r,0,o.r,o.r*Math.sqrt(1-e*e),0,0,2*Math.PI);g.stroke();g.restore();
    }else if(o.shape==="belt"){
      g.save();g.translate(cx,cy);g.scale(k,k*tilt);g.rotate(yaw);
      g.drawImage(asteroidSprite(),-ASTEROID_CANVAS_SIZE/2,-ASTEROID_CANVAS_SIZE/2);g.restore();
    }
  }
  for(let i=0;i<SOL.length;i++){
    const o=SOL[i],orbit=SOLAR_ORBITS[o.n];
    let a=0,d=0;
    if(orbit){
      const fraction=(state.view.solarTime/SOLAR_SAMPLE_DAYS)%1;
      const vx=solarSamples.from[i*2]*(1-fraction)+solarSamples.to[i*2]*fraction;
      const vy=solarSamples.from[i*2+1]*(1-fraction)+solarSamples.to[i*2+1]*fraction;
      a=AE?Math.atan2(vy,vx):o.ph+state.view.solarTime*2*Math.PI/(o.p*365.25);
      d=o.r*(1-orbit[1]*orbit[1])/(1+orbit[1]*Math.cos(a-orbit[2]*R));a+=yaw;
    }else if(o.shape==="belt"){a=3.8+yaw;d=o.r}
    const x=cx+Math.cos(a)*d*k,y=cy+Math.sin(a)*d*k*tilt,r=o.s*Math.max(.7,Math.sqrt(k));
    o.x=x;o.y=y;
    const size=360*r/170;g.drawImage(sprite(o),x-size/2,y-size/2,size,size);
    state.view.hitTargets.push({o,x,y,r:Math.max(15,r+4)});
    if(o===state.view.selectedObject)marker(x,y,r);
    if(x+r<0||x-r>state.viewport.width||y+r<0||y-r>state.viewport.height)continue;
    const bx=x+r+7,by=y-r-7;
    disc(g,bx,by,9,"#080e1a");g.strokeStyle=o.col;g.lineWidth=1;g.beginPath();g.arc(bx,by,9,0,2*Math.PI);g.stroke();
    g.font='600 11px "Atkinson Hyperlegible",system-ui,sans-serif';g.textAlign="center";g.textBaseline="middle";g.fillStyle="#fff";g.fillText(solarNumber(o),bx,by);
  }
}
const RENDER_INTERVAL=1000,SOLAR_FRAME_INTERVAL=1000/30,COMPASS_FRAME_INTERVAL=1000/30;
function renderVisible(){
  return document.visibilityState!=="hidden"&&$("welcome").hidden&&!(state.viewport.width<700&&!$("info").hidden&&state.sheet.stop==="full");
}
function scheduleRender(delay){
  clearTimeout(state.render.frameTimer);
  state.render.frameTimer=setTimeout(()=>{state.render.frameTimer=0;requestRender()},delay);
}
function requestRender(){
  if(state.render.frameTimer){clearTimeout(state.render.frameTimer);state.render.frameTimer=0}
  if(!renderVisible()){pauseRendering();return}
  if(state.render.paused){state.render.paused=false;setCompassSuspended(false)}
  const interval=state.view.mode==="sol"&&!still&&state.view.solarSpeed||state.compass.enabled?COMPASS_FRAME_INTERVAL:0;
  const wait=interval-(performance.now()-state.render.lastFrameTime);
  if(interval&&state.render.lastFrameTime&&wait>0){if(!state.render.frameTimer)scheduleRender(wait);return}
  if(!state.render.frameRequest)state.render.frameRequest=requestAnimationFrame(frame);
}
function pauseRendering(){
  clearTimeout(state.render.frameTimer);state.render.frameTimer=0;
  if(state.render.frameRequest)cancelAnimationFrame(state.render.frameRequest);
  state.render.frameRequest=0;state.render.lastFrameTime=0;
  if(!state.render.paused){state.render.paused=true;setCompassSuspended(true);pauseUiTimers()}
}
function frame(t){
  state.render.frameRequest=0;
  if(!renderVisible()){pauseRendering();return}
  const elapsed=state.render.lastFrameTime?Math.max(0,(t-state.render.lastFrameTime)/1000):0,dt=Math.min(.05,elapsed);state.render.lastFrameTime=t;
  if(state.view.mode==="sol"&&!still)state.view.solarTime+=elapsed*state.view.solarSpeed;
  if(state.view.flight){state.view.flight.t=Math.min(1,state.view.flight.t+(still?1:dt*1.3));const e=state.view.flight.t<.5?2*state.view.flight.t*state.view.flight.t:1-2*(1-state.view.flight.t)**2;
    state.view.camera.a=state.view.flight.a0+state.view.flight.da*e;state.view.camera.d=state.view.flight.d0+(state.view.flight.d1-state.view.flight.d0)*e;state.view.camera.fov=state.view.flight.f0+(state.view.flight.f1-state.view.flight.f0)*e;if(state.view.flight.t===1)state.view.flight=null}
  g.clearRect(0,0,state.viewport.width,state.viewport.height);state.view.hitTargets.length=0;update();
  state.view.mode==="sky"?drawSky():drawSol();guideDraw();
  const animated=state.view.flight||(state.view.mode==="sol"&&!still&&state.view.solarSpeed)||state.compass.enabled;
  scheduleRender(animated?(state.view.mode==="sol"&&!still&&state.view.solarSpeed?SOLAR_FRAME_INTERVAL:COMPASS_FRAME_INTERVAL):RENDER_INTERVAL);
}
function handleVisibilityChange(){
  if(document.visibilityState==="hidden")pauseRendering();
  else requestRender();
}
document.addEventListener("visibilitychange",handleVisibilityChange);
for(const event of["click","change","input","pointerdown","pointerup","wheel","keydown"]){
  addEventListener(event,requestRender,{passive:true});
}
addEventListener("pointermove",e=>{if(e.buttons)requestRender()},{passive:true});
addEventListener("deviceorientation",requestRender,{passive:true});
addEventListener("deviceorientationabsolute",requestRender,{passive:true});
function layout(){
  const sheetTop=document.querySelector("header").getBoundingClientRect().bottom+8;
  document.documentElement.style.setProperty("--top",sheetTop+"px");
  document.documentElement.style.setProperty("--sheet-top",sheetTop+"px");
  const tabs=$("tabs").offsetHeight||0,filters=$("filterDrawer").hidden?0:$("filterDrawer").offsetHeight||0;
  document.documentElement.style.setProperty("--tabbar",tabs+12+"px");
  document.documentElement.style.setProperty("--dock",filters+tabs+24+"px");
  if(state.viewport.height<480)$("hint").hidden=true;
  state.render.horizonNoteTop=document.querySelector("header").getBoundingClientRect().bottom+4;
  state.render.horizonNoteBottom=state.viewport.height-28;
  state.render.solarTop=$("solarControls").hidden?state.render.horizonNoteTop:$("solarControls").getBoundingClientRect().bottom+4;
  state.render.solarBottom=state.viewport.height-28;
  for(const id of["filterDrawer","tabs"]){
    const element=$(id);
    if(!element.hidden&&getComputedStyle(element).display!=="none")state.render.solarBottom=Math.min(state.render.solarBottom,element.getBoundingClientRect().top-8);
  }
  for(const id of["tools","filterDrawer","tabs"]){
    const element=$(id);
    if(!element.hidden&&getComputedStyle(element).display!=="none")state.render.horizonNoteBottom=Math.min(state.render.horizonNoteBottom,element.getBoundingClientRect().top-30);
  }
  state.render.uiZones.length=0;
  for(const id of["header","solarControls","appMenu","aboutPanel","tools","tabs","searchPanel","settingsPanel","tonightPanel","info","guide","results","hint","welcome"]){
    const element=id==="header"?document.querySelector("header"):$(id),rect=element.getBoundingClientRect();
    if(!element.hidden&&getComputedStyle(element).display!=="none"&&rect.width&&rect.height)state.render.uiZones.push([rect.left,rect.top,rect.width,rect.height]);
  }
  if($("filterDrawer").classList.contains("is-expanded")){
    const rect=$("filterDrawer").getBoundingClientRect();
    state.render.uiZones.push([rect.left,rect.top,rect.width,rect.height]);
  }else{
    for(const id of["filterToggle","filters"]){
      const element=$(id),rect=element.getBoundingClientRect();
      if(!element.hidden&&getComputedStyle(element).display!=="none"&&rect.width&&rect.height)state.render.uiZones.push([rect.left,rect.top,rect.width,rect.height]);
    }
  }
}
