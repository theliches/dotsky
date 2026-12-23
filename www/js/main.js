if(!AE){delete CATS.live;state.ui.filterButtons.live.hidden=true}
update();resize();setMode("sky");applyLang();
if(store.get("dotsky-welcome-v1")!=="1"){
  if(store.get("rummet-lang")||store.get("rummet-city"))store.set("dotsky-welcome-v1","1");
  else{$("welcome").hidden=false;$("welcomeLang").focus()}
}
const DESKTOP_HORIZON_CONTROL_GAP=85,MOBILE_HORIZON_CONTROL_GAP=35;
const horizonControlGap=innerWidth<=860?MOBILE_HORIZON_CONTROL_GAP:DESKTOP_HORIZON_CONTROL_GAP;
state.view.camera.d=Math.atan((state.viewport.height/2-$("filterDrawer").offsetHeight-$("tabs").offsetHeight-horizonControlGap)/(Math.max(state.viewport.width,state.viewport.height)/2/Math.tan(state.view.camera.fov*R/2)))/R;
requestRender();
