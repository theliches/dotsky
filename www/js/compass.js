const Haptics=window.Capacitor?.isNativePlatform?.()?window.Capacitor.registerPlugin("Haptics"):null;
function targetFeedback(){
  if(Haptics)Haptics.impact({style:"LIGHT"}).catch(e=>console.error("Compass haptic feedback failed",e));
  else if(navigator.vibrate)navigator.vibrate(18);
}
function guideDraw(){
  if(!state.compass.target||state.view.mode!=="sky"){state.compass.feedbackTarget=null;state.compass.feedbackSent=false;state.compass.guidePosition=null;return}
  if(state.compass.target!==state.compass.feedbackTarget){state.compass.feedbackTarget=state.compass.target;state.compass.feedbackSent=false;state.compass.guidePosition=null}
  const timestamp=Date.now();
  if(!state.compass.guidePosition||timestamp-state.compass.guidePositionAt>=1000){state.compass.guidePosition=horiz(state.compass.target,new Date(timestamp+state.location.timeOffset));state.compass.guidePositionAt=timestamp}
  const h=state.compass.guidePosition,dAz=((h.az-state.view.camera.a)%360+540)%360-180,dAlt=h.alt-state.view.camera.d;
  const t=[Math.cos(h.alt*R)*Math.sin(h.az*R),Math.cos(h.alt*R)*Math.cos(h.az*R),Math.sin(h.alt*R)];
  const sep=Math.acos(Math.max(-1,Math.min(1,dot(t,B.f))))/R,p=projH(t);
  let text;
  if(sep<7){
    if(state.compass.enabled&&!state.compass.feedbackSent){state.compass.feedbackSent=true;targetFeedback()}
    text=tr("Du kigger på "+nm(state.compass.target)+" ✓","You are looking at "+nm(state.compass.target)+" ✓");
  }
  else{const parts=[];
    if(sep>9)state.compass.feedbackSent=false;
    if(Math.abs(dAz)>4)parts.push(tr("drej "+Math.round(Math.abs(dAz))+"° til "+(dAz>0?"højre":"venstre"),"turn "+Math.round(Math.abs(dAz))+"° "+(dAz>0?"right":"left")));
    if(Math.abs(dAlt)>4)parts.push(tr("kig "+Math.round(Math.abs(dAlt))+"° "+(dAlt>0?"op":"ned"),"look "+Math.round(Math.abs(dAlt))+"° "+(dAlt>0?"up":"down")));
    text=nm(state.compass.target)+": "+parts.join(tr(" og "," and "));
    const ang=Math.atan2(-dAlt,dAz*Math.max(.2,Math.cos(state.view.camera.d*R))),r=Math.min(state.viewport.width,state.viewport.height)*.22;
    g.save();g.translate(state.viewport.width/2+Math.cos(ang)*r,state.viewport.height/2+Math.sin(ang)*r);g.rotate(ang);g.fillStyle="#ffcf6e";g.beginPath();g.moveTo(24,0);g.lineTo(-10,-18);g.lineTo(-2,0);g.lineTo(-10,18);g.fill();g.restore();
  }
  if(h.alt<=0)text+=tr(" (under horisonten lige nu)"," (below the horizon right now)");
  if(p)marker(p[0],p[1],14);
  g.strokeStyle="rgba(232,236,248,.55)";g.lineWidth=1.5;g.beginPath();g.arc(state.viewport.width/2,state.viewport.height/2,16,0,7);g.stroke();
  if(Date.now()>state.compass.messageUntil&&$("guideText").textContent!==text)$("guideText").textContent=text;
}
function scheduleMessageHide(){
  clearTimeout(state.compass.messageTimer);
  state.compass.messageTimer=setTimeout(()=>{state.compass.messageTimer=0;if(!state.compass.target)$("guide").hidden=true},Math.max(0,state.compass.messageUntil-Date.now()));
}
function say(da,en){ // kort besked
  state.compass.messageUntil=Date.now()+7000;$("guide").hidden=false;$("guideText").textContent=tr(da,en);scheduleMessageHide();
}
function orient(e){
  if(!state.compass.enabled||e.beta==null||e.gamma==null)return;
  let a=e.alpha;
  if(e.webkitCompassHeading!=null){ // iPhone: kalibrer mod kompasset, mens telefonen holdes fladt nok
    if(state.compass.iosOffset===null||Math.abs(e.beta)<60)state.compass.iosOffset=360-e.webkitCompassHeading-e.alpha;
    a=e.alpha+state.compass.iosOffset;
  }else if(!e.absolute)return;
  if(a==null)return;state.compass.lastReading=Date.now();
  const al=a*R,b=e.beta*R,c=e.gamma*R;
  const v=[-(Math.cos(al)*Math.sin(c)+Math.sin(al)*Math.sin(b)*Math.cos(c)),-(Math.sin(al)*Math.sin(c)-Math.cos(al)*Math.sin(b)*Math.cos(c)),-Math.cos(b)*Math.cos(c)];
  state.compass.aim=state.compass.aim?state.compass.aim.map((x,i)=>x+(v[i]-x)*.2):v;
  state.view.flight=null;const n=Math.hypot(...state.compass.aim);
  state.view.camera.d=Math.max(-89,Math.min(89,Math.asin(state.compass.aim[2]/n)/R));
  state.view.camera.a=(Math.atan2(state.compass.aim[0],state.compass.aim[1])/R+5+360)%360; // +5°: misvisning i Danmark
}
function attachSensors(){
  if(!state.compass.enabled||state.compass.sensorsSuspended||state.compass.sensorsAttached)return;
  addEventListener("deviceorientationabsolute",orient);
  addEventListener("deviceorientation",orient);
  state.compass.sensorsAttached=true;
}
function detachSensors(){
  if(!state.compass.sensorsAttached)return;
  removeEventListener("deviceorientationabsolute",orient);
  removeEventListener("deviceorientation",orient);
  state.compass.sensorsAttached=false;
}
function scheduleSensorCheck(){
  clearTimeout(state.compass.sensorTimer);state.compass.sensorTimer=0;
  if(!state.compass.enabled||state.compass.sensorsSuspended||state.compass.lastReading)return;
  state.compass.sensorTimer=setTimeout(()=>{state.compass.sensorTimer=0;if(state.compass.enabled&&!state.compass.lastReading)noSensor()},Math.max(0,1500-(Date.now()-state.compass.sensorStartedAt)));
}
function setCompassSuspended(suspended){
  if(state.compass.sensorsSuspended===suspended)return;
  state.compass.sensorsSuspended=suspended;
  if(suspended){
    detachSensors();clearTimeout(state.compass.sensorTimer);state.compass.sensorTimer=0;clearTimeout(state.compass.messageTimer);state.compass.messageTimer=0;
  }else{
    attachSensors();scheduleSensorCheck();
    if(state.compass.messageUntil)scheduleMessageHide();
  }
}
function compassOff(){state.compass.enabled=false;state.compass.aim=null;state.compass.feedbackSent=false;detachSensors();clearTimeout(state.compass.sensorTimer);state.compass.sensorTimer=0;$("compass").setAttribute("aria-pressed","false")}
const noSensor=()=>{compassOff();say("Kompasset virker ikke på denne enhed. Brug retningen i info-boksen sammen med et kompas.","The compass does not work on this device. Use the direction in the info box with a compass.")};
async function compassStart(){
  if(state.compass.enabled)return;
  try{
    if(window.DeviceOrientationEvent?.requestPermission&&await DeviceOrientationEvent.requestPermission()!=="granted")return noSensor();
  }catch(e){return noSensor()}
  state.compass.enabled=true;state.compass.aim=null;state.compass.lastReading=0;state.compass.sensorStartedAt=Date.now();$("compass").setAttribute("aria-pressed","true");attachSensors();
  say("Hold telefonen op mod himlen, som om du tager et billede.","Hold your phone up to the sky, as if taking a photo.");
  scheduleSensorCheck();
}
function stopGuide(){state.compass.target=null;state.compass.messageUntil=0;state.compass.guidePosition=null;clearTimeout(state.compass.messageTimer);state.compass.messageTimer=0;$("guide").hidden=true}
