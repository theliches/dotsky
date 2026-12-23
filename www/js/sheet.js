const SHEET_DRAG_THRESHOLD=6,SHEET_FAST_SWIPE_PX_PER_MS=.65;
const SHEET_STOPS=["full","half","closed"];
function setSheetStop(stop){
  state.sheet.stop=stop;
  const panel=$("info");
  panel.classList.toggle("is-half",stop==="half");
  panel.classList.toggle("is-closed",stop==="closed");
  panel.classList.remove("is-dragging");
  panel.style.removeProperty("transform");
  const full=stop==="full";
  $("sheetHandle").setAttribute("aria-expanded",full);
  $("sheetHandle").setAttribute("aria-label",full?tr("Træk ned for at minimere infokortet","Drag down to collapse details"):
    tr("Træk op for at åbne infokortet. Træk ned for at lukke.","Drag up to expand details. Drag down to close."));
}
function rememberSheetFocus(){
  const active=document.activeElement;
  state.sheet.returnFocus=active&&active!==document.body&&!active.closest("[hidden]")?active:$("sky");
}
function restoreSheetFocus(){
  const target=state.sheet.returnFocus;
  state.sheet.returnFocus=null;
  if(target&&target.isConnected&&!target.closest("[hidden]"))target.focus({preventScroll:true});
  else $("sky").focus({preventScroll:true});
}
function finishSheetClose(){
  if(state.sheet.stop!=="closed")return;
  $("info").hidden=true;state.view.selectedObject=null;restoreSheetFocus();
  requestRender();
}
function snapSheet(stop){
  const panel=$("info");
  panel.hidden=false;
  setSheetStop(stop);
  requestRender();
  if(stop!=="closed")return;
  if(still){finishSheetClose();return}
  const onEnd=e=>{
    if(e.target!==panel||e.propertyName!=="transform")return;
    panel.removeEventListener("transitionend",onEnd);
    finishSheetClose();
  };
  panel.addEventListener("transitionend",onEnd);
}
function nearestSheetStop(offset,height){
  const progress=offset/height;
  return progress<.25?"full":progress<.75?"half":"closed";
}
function startSheetDrag(e){
  if(innerWidth>700||$("info").hidden)return;
  state.sheet.skipHandleClick=false;
  const target=e.target instanceof Element?e.target:null;
  const handle=target&&target.closest("#sheetHandle");
  const content=$("infoContent");
  const inContent=target&&content.contains(target)&&!target.closest("button,input,select,textarea,a");
  if(!handle&&(!inContent||content.scrollTop>0))return;
  const panel=$("info"),height=panel.clientHeight;
  state.sheet.drag={pointerId:e.pointerId,startY:e.clientY,startTime:e.timeStamp,startOffset:state.sheet.stop==="half"?height*.5:0,
    currentOffset:state.sheet.stop==="half"?height*.5:0,height,delta:0,moved:false,active:!!handle,handle:!!handle,startStop:state.sheet.stop};
  if(handle){handle.setPointerCapture(e.pointerId);panel.classList.add("is-dragging");e.preventDefault()}
}
function moveSheetDrag(e){
  if(!state.sheet.drag||state.sheet.drag.pointerId!==e.pointerId)return;
  const delta=e.clientY-state.sheet.drag.startY;
  if(Math.abs(delta)>=SHEET_DRAG_THRESHOLD)state.sheet.drag.moved=true;
  if(!state.sheet.drag.moved)return;
  if(!state.sheet.drag.active){
    if(state.sheet.drag.startStop==="full"&&delta<0){state.sheet.drag=null;return}
    state.sheet.drag.active=true;$("info").setPointerCapture(e.pointerId);$("info").classList.add("is-dragging");
  }
  state.sheet.drag.delta=delta;
  state.sheet.drag.currentOffset=Math.max(0,Math.min(state.sheet.drag.height,state.sheet.drag.startOffset+delta));
  $("info").style.transform="translateY("+state.sheet.drag.currentOffset+"px)";
  e.preventDefault();
}
function endSheetDrag(e){
  if(!state.sheet.drag||state.sheet.drag.pointerId!==e.pointerId)return;
  const drag=state.sheet.drag;
  state.sheet.drag=null;
  if(!drag.moved){$("info").classList.remove("is-dragging");return}
  if(drag.handle)state.sheet.skipHandleClick=true;
  const velocity=drag.delta/Math.max(1,e.timeStamp-drag.startTime);
  let stop;
  if(Math.abs(velocity)>=SHEET_FAST_SWIPE_PX_PER_MS){
    const index=SHEET_STOPS.indexOf(drag.startStop);
    stop=SHEET_STOPS[Math.max(0,Math.min(SHEET_STOPS.length-1,index+Math.sign(velocity)))];
  }else stop=nearestSheetStop(drag.currentOffset,drag.height);
  snapSheet(stop);
}
function cancelSheetDrag(e){
  if(!state.sheet.drag||state.sheet.drag.pointerId!==e.pointerId)return;
  const drag=state.sheet.drag;state.sheet.drag=null;
  if(drag.moved)snapSheet(nearestSheetStop(drag.currentOffset,drag.height));
  else $("info").classList.remove("is-dragging");
}
function dist(d){return d>=1e9?state.numberFormat.format(d/1e9)+tr(" mia. lysår"," billion light-years"):d>=1e6?state.numberFormat.format(d/1e6)+tr(" mio. lysår"," million light-years"):state.numberFormat.format(d)+tr(" lysår"," light-years")}
function lightText(d){
  if(d<2000)return tr("Lyset, du ser, blev sendt afsted omkring år ","The light you see set off around the year ")+Math.round(now().getFullYear()-d)+".";
  if(d<1e5)return tr("Lyset har været undervejs i cirka ","The light has been travelling for about ")+state.numberFormat.format(d)+tr(" år."," years.");
  return tr("Lyset forlod objektet, længe før moderne mennesker byggede byer.","The light left long before modern humans built cities.");
}
function open(o,go){
  const panel=$("info"),opening=panel.hidden;
  if(opening)rememberSheetFocus();
  state.view.selectedObject=o;panel.hidden=false;setSheetStop("full");$("infoContent").scrollTop=0;
  $("iName").textContent=nm(o);$("iKind").textContent=kd(o);$("iText").textContent=tx(o);
  const facts=[];
  if(Number.isInteger(o.identifiedYear))facts.push([tr("Identificeret som","Identified as"),kd(o)+tr(" i "," in ")+o.identifiedYear]);
  if(o.c!=="sol"&&!o.body&&Number.isFinite(o.d)&&o.d>0)facts.push([tr("Afstand","Distance"),tr("ca. ","about ")+dist(o.d)]);
  facts.push(...fc(o));
  if(o.c!=="sol"&&!o.body&&Number.isFinite(o.d)&&o.d>0)facts.push([tr("Lysets rejse","Light's journey"),lightText(o.d)]);
  $("here").hidden=$("hereTitle").hidden=o.c==="sol";
  if(o.c!=="sol"){$("hereTitle").textContent=tr("Fra ","From ")+state.location.city[0];here(o)}
  $("iFacts").replaceChildren(...facts.flatMap(([a,b])=>{const t=document.createElement("dt"),d=document.createElement("dd");t.textContent=a;d.textContent=b;return[t,d]}));
  const fact=funFact(o),factBox=$("funFact");
  factBox.hidden=!fact;
  if(fact)$("funFactText").textContent=fact;
  const p=$("portrait").getContext("2d");p.clearRect(0,0,640,400);
  const q=rng(3);for(let i=0;i<120;i++)disc(p,q()*640,q()*400,q()*1.3,"#8894bb");
  p.save();p.translate(320,200);const big=o.n==="Saturn"?100:o.shape==="sun"?90:o.shape==="planet"||o.shape==="moon"?135:175;
  if(o.shape==="moon")paintMoon(p,big,state.location.moonPhase);else paint(p,o,big,o.c==="sol"?o.r+5:O.indexOf(o)+7);p.restore();
  if(go&&o.c!=="sol"){
    const h=horiz(o,now()),da=((h.az-state.view.camera.a)%360+540)%360-180;
    const fov=Math.min(state.view.camera.fov,55),off=innerWidth>700?0:fov*.22;
    state.view.flight={t:0,a0:state.view.camera.a,da,d0:state.view.camera.d,d1:Math.max(-89,Math.min(89,h.alt-off)),f0:state.view.camera.fov,f1:fov};
  }
  if(opening)$("close").focus({preventScroll:true});
  layout();
  requestRender();
}
function close(){
  const panel=$("info"),wasOpen=!panel.hidden;
  panel.hidden=true;state.view.selectedObject=null;state.sheet.stop="closed";state.sheet.drag=null;
  panel.classList.remove("is-half","is-dragging");panel.classList.add("is-closed");panel.style.removeProperty("transform");
  if(wasOpen)restoreSheetFocus();
  layout();
  requestRender();
}
$("info").addEventListener("pointerdown",startSheetDrag);
$("info").addEventListener("pointermove",moveSheetDrag);
$("info").addEventListener("pointerup",endSheetDrag);
$("info").addEventListener("pointercancel",cancelSheetDrag);
$("sheetHandle").onclick=e=>{
  if(state.sheet.skipHandleClick&&e.detail){state.sheet.skipHandleClick=false;return}
  state.sheet.skipHandleClick=false;snapSheet(state.sheet.stop==="full"?"half":"full");
};
$("close").onclick=close;
