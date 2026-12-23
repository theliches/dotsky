const state={
  language:"da",numberFormat:new Intl.NumberFormat("da-DK"),
  viewport:{width:0,height:0},
  view:{mode:"sky",enabledCategories:new Set(Object.keys(CATS)),showLines:true,selectedObject:null,hitTargets:[],flight:null,
    camera:{a:180,d:30,fov:90},solarSystem:{yaw:0,el:38,z:1},solarTime:0,solarEpoch:0,solarSpeed:1},
  location:{city:null,timeOffset:0,daylight:true,matrix:null,sunAltitude:-90,moonPhase:0,computedAt:0,crossingKey:"",crossingText:""},
  compass:{target:null,enabled:false,aim:null,iosOffset:null,lastReading:0,messageTimer:0,messageUntil:0,sensorTimer:0,sensorStartedAt:0,
    sensorsAttached:false,sensorsSuspended:false,guidePosition:null,guidePositionAt:0,feedbackTarget:null,feedbackSent:false},
  sheet:{stop:"closed",drag:null,skipHandleClick:false,returnFocus:null},
  render:{lastFrameTime:0,frameRequest:0,frameTimer:0,paused:false,labels:[],horizonNoteBox:null,uiZones:[],
    horizonNoteTop:0,horizonNoteBottom:0,solarTop:0,solarBottom:0,solarBackground:null,basis:{f:[0,0,0],r:[0,0,0],u:[0,0,0],k:0}},
  ui:{hintTimer:0,filterButtons:{},pointerPositions:new Map(),pointerMoved:0,dialogReturnFocus:null}
};
const $=id=>document.getElementById(id),sky=$("sky"),g=sky.getContext("2d");
const still=matchMedia("(prefers-reduced-motion:reduce)").matches;
function rng(s){return()=>(s=(s*16807)%2147483647)/2147483647}
const R=Math.PI/180;
const vec=(a,d)=>[Math.cos(d*R)*Math.cos(a*R),Math.cos(d*R)*Math.sin(a*R),Math.sin(d*R)];
O.forEach(o=>o.v=vec(o.ra*15,o.dec));

const P=vec(192.86,27.13),C=vec(266.4,-28.94),Q=[P[1]*C[2]-P[2]*C[1],P[2]*C[0]-P[0]*C[2],P[0]*C[1]-P[1]*C[0]];
const r0=rng(42),MW=[];
const gal=(l,b)=>[0,1,2].map(i=>Math.cos(b)*(Math.cos(l)*C[i]+Math.sin(l)*Q[i])+Math.sin(b)*P[i]);
const BG=STAR_CATALOG.map(([id,name,ra,dec,mag,d,spect,ci,con])=>{
  const col=ci===null?"#e8ecff":ci<.1?"#cfe0ff":ci<.6?"#fff4dc":"#ffd0a0";
  return{catalog:true,c:"star",n:name||id,hasName:!!name,id,ra,dec,mag,d,spect,con,col,shape:"star",v:vec(ra*15,dec),
    s:Math.max(.7,Math.min(3.5,2.8-mag*.3)),a:Math.max(.45,Math.min(1,1-mag*.07))};
});
for(const o of O.filter(o=>o.c==="star"||o.c==="exo")){
  let nearest=-1,best=Math.cos(.05*R);
  for(let i=0;i<BG.length;i++){
    const v=BG[i].v,score=o.v[0]*v[0]+o.v[1]*v[1]+o.v[2]*v[2];
    if(score>best){best=score;nearest=i}
  }
  if(nearest>=0)BG.splice(nearest,1);
}
for(let i=0;i<260;i++){
  const l=i/260*6.283,centre=Math.pow((1+Math.cos(l))/2,3);
  MW.push({v:gal(l,(r0()-.5)*.14),r:5+r0()*6+centre*7,a:.035+centre*.05,c:centre>.4?"255,214,170":"150,170,235"});
}
// stjernebilleder: punkter som [RA timer, Dec]
const LINES=[
["Orion",[[5.919,7.41],[5.679,-1.94],[5.796,-9.67],[5.242,-8.2],[5.533,-.3],[5.418,6.35],[5.919,7.41]]],
["Orion",[[5.679,-1.94],[5.604,-1.2],[5.533,-.3]]],
["Karlsvognen",[[11.062,61.75],[11.031,56.38],[11.897,53.69],[12.257,57.03],[12.9,55.96],[13.399,54.93],[13.792,49.31]]],
["Karlsvognen",[[12.257,57.03],[11.062,61.75]]],
["Cassiopeia",[[.153,59.15],[.675,56.54],[.945,60.72],[1.43,60.24],[1.907,63.67]]],
["Svanen",[[20.69,45.28],[20.37,40.26],[19.512,27.96]]],
["Svanen",[[19.75,45.13],[20.37,40.26],[20.77,33.97]]],
["Sydkorset",[[12.443,-63.1],[12.519,-57.11]]],
["Sydkorset",[[12.795,-59.69],[12.253,-58.75]]],
["Løven",[[10.139,11.97],[10.122,16.76],[10.333,19.84],[11.235,20.52],[11.818,14.57],[11.237,15.43],[10.139,11.97]]]
].map(([n,p])=>({n,p:p.map(q=>vec(q[0]*15,q[1]))}));

const B=state.render.basis;
function setBasis(){
  const a=state.view.camera.a*R,d=state.view.camera.d*R;
  B.f[0]=Math.cos(d)*Math.sin(a);B.f[1]=Math.cos(d)*Math.cos(a);B.f[2]=Math.sin(d);
  B.r[0]=Math.cos(a);B.r[1]=-Math.sin(a);B.r[2]=0;
  B.u[0]=-Math.sin(d)*Math.sin(a);B.u[1]=-Math.sin(d)*Math.cos(a);B.u[2]=Math.cos(d);
  B.k=Math.max(state.viewport.width,state.viewport.height)/2/Math.tan(state.view.camera.fov*R/2);
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function projH(h){const z=dot(h,B.f);if(z<.2)return null;return[state.viewport.width/2+dot(h,B.r)/z*B.k,state.viewport.height/2-dot(h,B.u)/z*B.k]}
const proj=v=>projH(toH(v));

