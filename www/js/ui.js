const MAX_CANVAS_DPR=1.5;
function resize(){const d=Math.min(MAX_CANVAS_DPR,devicePixelRatio||1);state.viewport.width=innerWidth;state.viewport.height=innerHeight;sky.width=state.viewport.width*d;sky.height=state.viewport.height*d;g.setTransform(d,0,0,d,0,0);if(innerWidth>860&&$("filterDrawer").classList.contains("is-expanded"))setMobileControlsOpen(false);$("filterToggle").hidden=innerWidth>860&&state.view.mode!=="sky";updateFilterToggleLabel();layout();requestRender()}
addEventListener("resize",resize);

function step(n){if(!state.view.selectedObject)return;const list=state.view.selectedObject.catalog?BG:state.view.selectedObject.c==="sol"?SOL:O.filter(o=>o.c===state.view.selectedObject.c);open(list[(list.indexOf(state.view.selectedObject)+n+list.length)%list.length],true)}
function updateFilterToggleLabel(){
  const open=$("filterDrawer").classList.contains("is-expanded"),skyMode=state.view.mode==="sky";
  $("filterToggleText").textContent=skyMode?tr("Kategorier og værktøjer","Categories & tools"):tr("Værktøjer","Tools");
  $("filterToggle").setAttribute("aria-label",open?tr("Luk værktøjer og kategorier","Close tools and categories"):
    skyMode?tr("Åbn kategorier og værktøjer","Open categories and tools"):tr("Åbn værktøjer","Open tools"));
  $("filterToggle").setAttribute("aria-expanded",innerWidth<=860?open:!$("filterDrawer").classList.contains("is-collapsed"));
}
function setMode(m){
  if($("filterDrawer").classList.contains("is-expanded"))setMobileControlsOpen(false);
  if(m==="sol"&&state.view.mode!=="sol"){state.view.solarEpoch=+now();state.view.solarTime=0;state.render.lastFrameTime=0}
  state.view.mode=m;close();state.view.flight=null;stopGuide();compassOff();
  $("searchPanel").hidden=$("settingsPanel").hidden=$("tonightPanel").hidden=true;$("results").hidden=true;
  $("tabSky").setAttribute("aria-pressed",m==="sky");$("tabSol").setAttribute("aria-pressed",m==="sol");
  $("tabSearch").setAttribute("aria-pressed","false");$("tabSettings").setAttribute("aria-pressed","false");
  $("filterDrawer").hidden=false;$("filters").hidden=$("starLegend").hidden=m!=="sky";$("filterToggle").hidden=innerWidth>860&&m!=="sky";
  $("compass").hidden=$("lines").hidden=$("tonightBtn").hidden=m!=="sky";$("solarControls").hidden=m!=="sol";
  updateFilterToggleLabel();layout();
  hintText();
}
function zoom(f){state.view.flight=null;if(state.view.mode==="sky")state.view.camera.fov=Math.max(12,Math.min(115,state.view.camera.fov/f));else state.view.solarSystem.z=Math.max(.5,Math.min(5,state.view.solarSystem.z*f))}
function pan(dx,dy){state.view.flight=null;if(state.compass.enabled)compassOff();
  if(state.view.mode==="sky"){const k=state.view.camera.fov/Math.max(state.viewport.width,state.viewport.height);state.view.camera.a=(state.view.camera.a-dx*k/Math.max(.25,Math.cos(state.view.camera.d*R))+360)%360;state.view.camera.d=Math.max(-89,Math.min(89,state.view.camera.d+dy*k))}
  else{state.view.solarSystem.yaw-=dx*.006;state.view.solarSystem.el=Math.max(-90,Math.min(90,state.view.solarSystem.el+dy*.35))}
}
const hit=(x,y)=>state.view.hitTargets.map(h=>[h,Math.hypot(h.x-x,h.y-y)]).filter(([h,d])=>d<h.r).sort((a,b)=>a[1]-b[1])[0]?.[0].o;
sky.onpointerdown=e=>{sky.setPointerCapture(e.pointerId);if(!state.ui.pointerPositions.size)state.ui.pointerMoved=0;state.ui.pointerPositions.set(e.pointerId,[e.clientX,e.clientY]);$("results").hidden=true};
sky.onpointermove=e=>{
  const p=state.ui.pointerPositions.get(e.pointerId);
  if(!p){sky.style.cursor=hit(e.clientX,e.clientY)?"pointer":"grab";return}
  const n=[e.clientX,e.clientY];
  if(state.ui.pointerPositions.size===2){const q=[...state.ui.pointerPositions].find(([i])=>i!==e.pointerId)[1],a=Math.hypot(p[0]-q[0],p[1]-q[1]),b=Math.hypot(n[0]-q[0],n[1]-q[1]);if(a)zoom(b/a);state.ui.pointerMoved=99}
  else{state.ui.pointerMoved+=Math.hypot(n[0]-p[0],n[1]-p[1]);if(state.ui.pointerMoved>=7)pan(n[0]-p[0],n[1]-p[1])}
  state.ui.pointerPositions.set(e.pointerId,n);
};
sky.onpointerup=e=>{state.ui.pointerPositions.delete(e.pointerId);if(state.ui.pointerMoved<7){const o=hit(e.clientX,e.clientY);if(o&&$("filterDrawer").classList.contains("is-expanded"))setMobileControlsOpen(false);o?open(o):close()}};
sky.onpointercancel=e=>state.ui.pointerPositions.delete(e.pointerId);
sky.addEventListener("wheel",e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0012))},{passive:false});
addEventListener("keydown",e=>{
  if(!$("welcome").hidden&&e.key==="Escape"){$("welcomeClose").click();return}
  const dialog=["aboutPanel","appSettingsPanel","helpPanel","feedbackPanel"].find(id=>!$(id).hidden);
  if(dialog){
    if(e.key==="Escape"){closeAppDialog(dialog);return}
    if(e.key==="Tab"){
      const items=[...$(dialog).querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled])')];
      if(items.length){
        const first=items[0],last=items[items.length-1];
        if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
        else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
      }
      return;
    }
    return;
  }
  if(!$("appMenu").hidden&&e.key==="Escape"){closeAppMenu();return}
  if(e.key==="Escape"&&$("filterDrawer").classList.contains("is-expanded")){setMobileControlsOpen(false);e.preventDefault();return}
  if(e.key==="Escape"){
    if(state.view.selectedObject){close();return}
    if(!$("results").hidden){$("results").hidden=true;layout();return}
    if(!$("tonightPanel").hidden){$("tonightPanel").hidden=true;layout();return}
    if(!$("searchPanel").hidden){closeSearchPanel();return}
    if(!$("settingsPanel").hidden){closeMapControlsPanel();return}
    close();return;
  }
  if(e.target.id==="search")return;
  const m={ArrowLeft:[60,0],ArrowRight:[-60,0],ArrowUp:[0,60],ArrowDown:[0,-60]}[e.key];
  if(m){e.preventDefault();pan(...m)}
  if(e.key==="+")zoom(1.25);if(e.key==="-")zoom(.8);
});
function search(){
  const q=$("search").value.trim().toLowerCase(),panel=$("results"),box=$("resultItems");
  if(!q){panel.hidden=true;layout();return}
  const list=[...O,...SOL].filter(o=>[o.n,o.k,o.facts.join(" "),...EN[o.n].flat(2),CATS[o.c]?.[0]||"planet",CATEN[o.c]?.[0]||""].join(" ").toLowerCase().includes(q));
  const stars=q.length>=2?BG.filter(o=>o.n.toLowerCase().includes(q)||o.id.toLowerCase().includes(q)):[];
  list.push(...stars.slice(0,40));
  box.replaceChildren(...list.map(o=>{const b=document.createElement("button"),k=document.createElement("small");b.textContent=nm(o);k.textContent=kd(o);b.append(k);
    b.onclick=()=>{panel.hidden=true;$("search").value="";const m=o.c==="sol"?"sol":"sky";if(m!==state.view.mode)setMode(m);if(m==="sky"&&!state.view.enabledCategories.has(o.c))toggle(o.c);open(o,true)};return b}));
  if(stars.length>40){const note=document.createElement("p");note.textContent=tr("Viser de første 40 katalogstjerner. Skriv mere for at indsnævre søgningen.","Showing the first 40 catalogue stars. Type more to narrow the search.");box.append(note)}
  if(!list.length)box.textContent=tr(" Intet fundet. Prøv et andet navn."," Nothing found. Try another name.");
  panel.style.top=$("search").getBoundingClientRect().bottom+8+"px";panel.hidden=false;layout();
}
function showTonight(){
  const list=$("tonightList"),set=sunset(now());
  list.replaceChildren();
  if(!set){
    $("tonightIntro").textContent=tr("Solnedgangen kunne ikke beregnes for dette sted og tidspunkt.","Sunset could not be calculated for this location and time.");
    $("tonightPanel").hidden=false;layout();return;
  }
  $("tonightIntro").textContent=tr("Solnedgang ca. kl. "+clockTime(set)+" · "+state.location.city[0],"Sunset about "+clockTime(set)+" · "+state.location.city[0]);
  const start=new Date(+set+90*6e4),end=new Date(start);
  end.setHours(1,0,0,0);if(end<=start)end.setDate(end.getDate()+1);
  const candidates=O.filter(o=>o.n!=="Solen"&&o.c!=="hole"&&
    (o.c==="live"||o.c==="star"||EYE.includes(o.n)||BINO.includes(o.n)));
  const visible=[];
  for(const o of candidates){
    let peak={alt:-90,date:start};
    for(let time=+start;time<=+end;time+=15*6e4){
      const date=new Date(time),alt=horiz(o,date).alt;
      if(alt>peak.alt)peak={alt,date};
    }
    if(peak.alt>10){
      const priority=o.c==="live"?20:EYE.includes(o.n)?12:BINO.includes(o.n)?6:0;
      visible.push({o,peak,score:peak.alt+priority});
    }
  }
  visible.sort((a,b)=>b.score-a.score);
  const items=visible.slice(0,6).map(({o,peak})=>{
    const button=document.createElement("button"),name=document.createElement("span"),detail=document.createElement("small");
    button.className="tonightItem";name.textContent=nm(o);
    detail.textContent=tr("Højest "+Math.round(peak.alt)+"° ca. kl. "+clockTime(peak.date)+" · "+gear(o),
      "Highest at "+Math.round(peak.alt)+"° around "+clockTime(peak.date)+" · "+gear(o));
    button.append(name,detail);button.onclick=()=>{
      $("tonightPanel").hidden=true;
      if(!state.view.enabledCategories.has(o.c))toggle(o.c);
      open(o,true);
    };
    return button;
  });
  if(!items.length){
    const empty=document.createElement("p");empty.className="tonightEmpty";
    empty.textContent=tr("Ingen af objekterne på listen kommer højt nok over horisonten i aften.","None of the listed objects gets high enough above the horizon tonight.");
    items.push(empty);
  }
  list.replaceChildren(...items);$("tonightPanel").hidden=false;layout();
}
$("search").oninput=$("search").onfocus=search;
function paintTiles(){$("all").setAttribute("aria-pressed",Object.keys(CATS).every(c=>state.view.enabledCategories.has(c)))}
function toggle(c){state.view.enabledCategories.has(c)?state.view.enabledCategories.delete(c):state.view.enabledCategories.add(c);state.ui.filterButtons[c].setAttribute("aria-pressed",state.view.enabledCategories.has(c));paintTiles();if(state.view.selectedObject&&state.view.selectedObject.c===c&&!state.view.enabledCategories.has(c))close()}
const ICON={live:{shape:"planet",n:"Saturn",col:"#e6cf94"},star:{shape:"star",col:"#cfe0ff"},neb:{shape:"ring",col:"#ff7aa8"},gal:{shape:"spiral",col:"#b9a5ff"},clu:{shape:"open",col:"#7fd8ff"},hole:{shape:"hole",col:"#ff9f45"},exo:{shape:"planet",n:"Jorden",col:"#4f9dff"}};
function tile(label,name,color,count,draw){
  const b=document.createElement("button"),c=document.createElement("canvas"),t=document.createElement("span"),n=document.createElement("small");
  c.width=c.height=96;const x=c.getContext("2d");x.translate(48,48);draw(x);
  t.textContent=label;n.textContent=count;b.style.setProperty("--c",color);b.title=name;b.dataset.count=count;b.setAttribute("aria-pressed","true");b.append(c,t,n);$("filters").append(b);return b;
}
for(const[c,[name,col]] of Object.entries(CATS)){
  const i=ICON[c],r=c==="live"?25:c==="exo"?34:c==="clu"?52:46;
  state.ui.filterButtons[c]=tile(name,name,col,O.filter(o=>o.c===c).length+(c==="star"?BG.length:0),x=>paint(x,i,r,11));
  state.ui.filterButtons[c].onclick=()=>toggle(c);
}
const all=tile("Alle","Vis eller skjul alle","#ffcf6e",O.length+BG.length,x=>[["#ffd257",-17,-17],["#ff7aa8",17,-17],["#7fd8ff",-17,17],["#a78bfa",17,17]].forEach(([k,px,py])=>disc(x,px,py,12,k)));
all.id="all";
const solarKeyButtons=SOL.map(o=>{
  const button=document.createElement("button"),number=document.createElement("span"),name=document.createElement("span");
  number.className="solarNumber";number.style.setProperty("--planet-color",o.col);number.textContent=solarNumber(o);
  number.setAttribute("aria-hidden","true");button.append(number,name);
  button.onclick=()=>{if($("filterDrawer").classList.contains("is-expanded"))setMobileControlsOpen(false);open(o)};
  $("solarKey").append(button);return button;
});
function applyLang(){
  document.documentElement.lang=state.language;state.numberFormat=new Intl.NumberFormat(loc());$("lang").value=state.language;
  const set=(id,da,en)=>$(id).textContent=tr(da,en);
  $("appMenuButton").setAttribute("aria-label",tr("Åbn menu","Open menu"));
  $("appMenu").setAttribute("aria-label",tr("Appmenu","App menu"));
  set("appMenuTitle","Menu","Menu");$("appMenuClose").setAttribute("aria-label",tr("Luk","Close"));
  set("menuAppSettings","Appindstillinger","App settings");set("menuHelp","Hjælp","Help");
  set("menuAbout","Om DotSky","About DotSky");set("menuPrivacy","Privatliv","Privacy");
  set("menuShare","Del DotSky","Share DotSky");set("menuFeedback","Feedback","Feedback");
  set("aboutTitle","Om DotSky","About DotSky");
  set("aboutText","En interaktiv stjernehimmel over Danmark med planeter, stjerner og andre himmelobjekter.","An interactive night sky over Denmark with planets, stars, and other celestial objects.");
  set("catalogCreditStart","Stjernedata:","Star data:");set("catalogCreditChanges","Udvalg og omregning: DotSky.","Selection and conversion: DotSky.");
  $("aboutPanel").setAttribute("aria-label",tr("Om DotSky","About DotSky"));
  $("aboutClose").setAttribute("aria-label",tr("Luk","Close"));
  set("appSettingsTitle","Appindstillinger","App settings");$("appSettingsClose").setAttribute("aria-label",tr("Luk","Close"));
  set("helpTitle","Hjælp","Help");$("helpClose").setAttribute("aria-label",tr("Luk","Close"));
  set("helpText","Træk i himlen for at dreje den, og knib eller brug zoomknapperne for at zoome. Vælg et himmelobjekt for at læse om det. Brug kategorierne til at filtrere, og Kompas til at finde et objekt på himlen.",
    "Drag the sky to turn it, and pinch or use the zoom buttons to zoom. Select an object to learn about it. Use categories to filter, and Compass to find an object in the sky.");
  set("feedbackTitle","Feedback","Feedback");$("feedbackClose").setAttribute("aria-label",tr("Luk","Close"));
  set("feedbackIntro","Skriv din feedback, og vælg derefter en app eller modtager i delingsmenuen.","Write your feedback, then choose an app or recipient in the share menu.");
  set("feedbackMessageLabel","Din besked","Your message");set("feedbackSend","Del feedback","Share feedback");
  set("title","DotSky","DotSky");set("tabSky","Himlen","Sky");set("tabSol","Solsystemet","Solar system");set("tabSearch","Søg","Search");set("tabSettings","Kortindstillinger","Map controls");
  set("searchTitle","Søg","Search");$("searchClose").setAttribute("aria-label",tr("Luk søgning","Close search"));
  $("settingsClose").setAttribute("aria-label",tr("Luk kortindstillinger","Close map controls"));
  set("resultsTitle","Søgeresultater","Search results");$("resultsClose").setAttribute("aria-label",tr("Luk resultater","Close results"));
  $("results").setAttribute("aria-label",tr("Søgeresultater","Search results"));
  set("tonightBtn","I aften","Tonight");set("tonightTitle","I aften","Tonight");
  $("tonightClose").setAttribute("aria-label",tr("Luk","Close"));
  set("welcomeTitle","Velkommen til DotSky","Welcome to DotSky");set("welcomeIntro","Vælg sprog og by, så viser DotSky himlen over dig.","Choose your language and city to see the sky above you.");
  $("welcomeClose").setAttribute("aria-label",tr("Luk velkomst","Close welcome"));
  set("welcomeLangLabel","Sprog","Language");set("welcomeCityLabel","By","City");
  set("welcomeCompass","Kompas: Tryk på Kompas, hold telefonen op mod himlen som når du tager et billede, og følg pilen. Tillad bevægelsessensorer, hvis telefonen spørger.","Compass: Tap Compass, hold your phone up to the sky as if taking a photo, then follow the arrow. Allow motion access if your phone asks.");
  set("welcomeStart","Start","Get started");$("welcomeLang").value=state.language;
  updateFilterToggleLabel();
  $("sheetHandle").setAttribute("aria-label",state.sheet.stop==="full"?tr("Træk ned for at minimere infokortet","Drag down to collapse details"):tr("Træk op for at åbne infokortet. Træk ned for at lukke.","Drag up to expand details. Drag down to close."));
  set("settingsTitle","Kortindstillinger","Map controls");set("langText","Sprog","Language");set("cityText","By","City");
  set("funFactTitle","Vidste du?","Fun fact");
  set("tback","−1 t","−1 h");set("tfwd","+1 t","+1 h");set("now","Nu","Now");set("lines","Stjernebilleder","Constellations");set("day","Dagslys","Daylight");set("compass","Kompas","Compass");
  $("lines").setAttribute("aria-label",tr("Stjernebilleder","Constellations"));$("compass").setAttribute("aria-label",tr("Kompas","Compass"));
  set("random","Overrask mig","Surprise me");set("zin","Zoom ind","Zoom in");set("zout","Zoom ud","Zoom out");
  set("starLegendText","Større prik = klarere stjerne · Farve ≈ stjernens farve","Larger dot = brighter star · Colour ≈ star colour");
  set("prev","← Forrige","← Previous");set("next","Næste →","Next →");set("caption","Tegnet illustration, ikke et foto","Drawn illustration, not a photo");
  $("close").setAttribute("aria-label",tr("Luk","Close"));$("search").placeholder=tr("Søg, fx Orion","Search, e.g. Orion");
  $("search").setAttribute("aria-label",tr("Søg efter objekt","Search for an object"));$("city").setAttribute("aria-label",tr("Sted i Danmark","Location in Denmark"));
  $("sky").setAttribute("aria-label",tr("Interaktivt rum. Træk for at dreje, scroll for at zoome, klik på et objekt.","Interactive sky. Drag to rotate, scroll to zoom, and select an object."));
  $("zin").setAttribute("aria-label",tr("Zoom ind","Zoom in"));$("zout").setAttribute("aria-label",tr("Zoom ud","Zoom out"));
  $("lang").setAttribute("aria-label",tr("Sprog","Language"));$("tback").setAttribute("aria-label",tr("En time tilbage","One hour back"));$("tfwd").setAttribute("aria-label",tr("En time frem","One hour forward"));
  $("searchPanel").setAttribute("aria-label",tr("Søg","Search"));$("tabs").setAttribute("aria-label",tr("Hovednavigation","Main navigation"));
  $("filters").setAttribute("aria-label",tr("Vis eller skjul kategorier","Show or hide categories"));
  $("timeControls").setAttribute("aria-label",tr("Tid","Time"));
  set("solarScale","Illustration · ikke i målestok","Illustration · not to scale");
  $("solarControls").setAttribute("aria-label",tr("Solsystemet","Solar system"));
  $("solarKey").setAttribute("aria-label",tr("Vælg et objekt i solsystemet","Choose a solar system object"));
  $("speed").disabled=still;
  $("speed").textContent=still?tr("Bevægelse slået fra","Motion reduced"):state.view.solarSpeed===1?tr("1 dag/sek.","1 day/sec"):state.view.solarSpeed?tr("5 dage/sek.","5 days/sec"):tr("Pause","Paused");
  $("speed").setAttribute("aria-label",still?tr("Bevægelse er slået fra i enhedens indstillinger","Motion is reduced in device settings"):
    tr("Animationshastighed: ","Animation speed: ")+$("speed").textContent+tr(" Tryk for at ændre."," Press to change."));
  solarKeyButtons.forEach((button,i)=>{button.lastElementChild.textContent=nm(SOL[i])});
  for(const[c,b]of[...Object.entries(state.ui.filterButtons),["all",all]]){
    const[da,en]=c==="all"?["Vis eller skjul alle","Show or hide all"]:[CATS[c][0],CATEN[c][0]];
    const[labelDa,labelEn]=c==="all"?["Alle","All"]:[CATS[c][0],CATEN[c][0]];
    b.title=tr(da,en);b.querySelector("span").textContent=tr(labelDa,labelEn);b.setAttribute("aria-label",tr(da,en)+", "+b.dataset.count+tr(" objekter"," objects"));
  }
  hintText();layout();state.location.computedAt=0;update();if(state.view.selectedObject)open(state.view.selectedObject);
}
function pauseUiTimers(){clearTimeout(state.ui.hintTimer);state.ui.hintTimer=0;$("hint").hidden=true;layout()}
function hintText(){
  clearTimeout(state.ui.hintTimer);
  const hint=$("hint");
  hint.textContent=tr("Træk for at se 360° rundt, også ned gennem Jorden.","Drag to look 360° around, even down through the Earth.");
  if(state.view.mode==="sol"||state.viewport.height<480){hint.hidden=true;layout();return}
  hint.hidden=false;layout();
  state.ui.hintTimer=setTimeout(()=>{hint.hidden=true;layout()},7000);
}
$("lang").onchange=e=>{state.language=e.target.value;try{localStorage.setItem("rummet-lang",state.language)}catch(x){}applyLang()};
all.onclick=()=>{const show=!Object.keys(CATS).every(c=>state.view.enabledCategories.has(c));Object.keys(CATS).forEach(c=>{if(state.view.enabledCategories.has(c)!==show)toggle(c)})};
$("tabSky").onclick=()=>setMode("sky");$("tabSol").onclick=()=>setMode("sol");
$("tonightBtn").onclick=()=>{if($("filterDrawer").classList.contains("is-expanded"))setMobileControlsOpen(false);showTonight()};$("tonightClose").onclick=()=>{$("tonightPanel").hidden=true;layout()};
$("filterToggle").onclick=()=>{
  if(innerWidth<=860){setMobileControlsOpen(!$("filterDrawer").classList.contains("is-expanded"));return}
  const expanded=$("filterToggle").getAttribute("aria-expanded")!=="true";
  $("filterDrawer").classList.toggle("is-collapsed",!expanded);
  $("filterToggle").setAttribute("aria-expanded",expanded);
  $("filterToggle").lastElementChild.textContent=expanded?"⌃":"⌄";
  layout();
};
function setMobileControlsOpen(open){
  const drawer=$("filterDrawer"),toggle=$("filterToggle");
  drawer.classList.toggle("is-expanded",open);
  if(open)drawer.classList.remove("is-collapsed");
  toggle.lastElementChild.textContent=open?"✕":"⌃";
  updateFilterToggleLabel();layout();requestRender();
  toggle.focus({preventScroll:true});
}
function closeSearchPanel(){
  $("searchPanel").hidden=$("results").hidden=true;
  $("tabSearch").setAttribute("aria-pressed","false");
  $(state.view.mode==="sky"?"tabSky":"tabSol").setAttribute("aria-pressed","true");
  $("tabSearch").focus({preventScroll:true});layout();
}
function closeMapControlsPanel(){
  $("settingsPanel").hidden=true;$("tabSettings").setAttribute("aria-pressed","false");
  $(state.view.mode==="sky"?"tabSky":"tabSol").setAttribute("aria-pressed","true");
  $("tabSettings").focus({preventScroll:true});layout();
}
$("tabSearch").onclick=()=>{
  if(!$("searchPanel").hidden){closeSearchPanel()}
  else{close();$("tonightPanel").hidden=true;$("settingsPanel").hidden=true;$("tabSettings").setAttribute("aria-pressed","false");$("tabSky").setAttribute("aria-pressed","false");$("tabSol").setAttribute("aria-pressed","false");$("tabSearch").setAttribute("aria-pressed","true");$("searchPanel").hidden=false;$("search").focus()}
  layout();
};
$("searchClose").onclick=closeSearchPanel;
$("resultsClose").onclick=()=>{$("results").hidden=true;$("searchClose").focus({preventScroll:true});layout()};
$("settingsClose").onclick=closeMapControlsPanel;
$("tabSettings").onclick=()=>{
  if(!$("settingsPanel").hidden){closeMapControlsPanel()}
  else{close();$("tonightPanel").hidden=true;$("searchPanel").hidden=true;$("results").hidden=true;$("tabSearch").setAttribute("aria-pressed","false");$("tabSky").setAttribute("aria-pressed","false");$("tabSol").setAttribute("aria-pressed","false");$("tabSettings").setAttribute("aria-pressed","true");$("settingsPanel").hidden=false}
  layout();
};
$("compass").onclick=()=>{if($("filterDrawer").classList.contains("is-expanded"))setMobileControlsOpen(false);state.compass.enabled?compassOff():compassStart()};
$("stop").onclick=()=>{stopGuide();compassOff()};
$("go").onclick=()=>{const o=state.view.selectedObject;close();stopGuide();state.compass.target=o;$("guide").hidden=false;
  const touch=matchMedia("(pointer:coarse)").matches;
  if(touch)compassStart();else{const h=horiz(o,now());state.view.flight={t:0,a0:state.view.camera.a,da:((h.az-state.view.camera.a)%360+540)%360-180,d0:state.view.camera.d,d1:Math.max(-89,Math.min(89,h.alt)),f0:state.view.camera.fov,f1:state.view.camera.fov}}};$("prev").onclick=()=>step(-1);$("next").onclick=()=>step(1);
$("zin").onclick=()=>zoom(1.3);$("zout").onclick=()=>zoom(1/1.3);
$("lines").onclick=()=>{state.view.showLines=!state.view.showLines;$("lines").setAttribute("aria-pressed",state.view.showLines)};
$("speed").onclick=()=>{state.view.solarSpeed=state.view.solarSpeed===1?5:state.view.solarSpeed===5?0:1;state.render.lastFrameTime=0;applyLang()};
$("random").onclick=()=>{const l=(state.view.mode==="sol"?SOL:O.filter(o=>state.view.enabledCategories.has(o.c))).filter(o=>o!==state.view.selectedObject);if(l.length){if($("filterDrawer").classList.contains("is-expanded"))setMobileControlsOpen(false);open(l[Math.random()*l.length|0],true)}};
CITIES.forEach((c,i)=>$("city").add(new Option(c[0],i)));
CITIES.forEach((c,i)=>$("welcomeCity").add(new Option(c[0],i)));
const retime=()=>{state.location.computedAt=0;update()};
$("city").value=CITIES.indexOf(state.location.city);
$("welcomeCity").value=CITIES.indexOf(state.location.city);
$("city").onchange=e=>{state.location.city=CITIES[e.target.value];store.set("rummet-city",state.location.city[0]);retime();if(state.view.selectedObject&&state.view.selectedObject.c!=="sol")$("hereTitle").textContent=tr("Fra ","From ")+state.location.city[0]};
$("welcomeLang").onchange=e=>{state.language=e.target.value;applyLang()};
$("welcomeStart").onclick=()=>{
  state.language=$("welcomeLang").value;
  state.location.city=CITIES[Number($("welcomeCity").value)];
  $("lang").value=state.language;$("city").value=CITIES.indexOf(state.location.city);
  try{localStorage.setItem("rummet-lang",state.language)}catch(e){}
  store.set("rummet-city",state.location.city[0]);store.set("dotsky-welcome-v1","1");
  $("welcome").hidden=true;applyLang();retime();$("tabSky").focus();
};
$("welcomeClose").onclick=()=>$("welcomeStart").click();
$("tback").onclick=()=>{state.location.timeOffset-=36e5;retime()};$("tfwd").onclick=()=>{state.location.timeOffset+=36e5;retime()};$("now").onclick=()=>{state.location.timeOffset=0;retime()};
$("day").onclick=()=>{state.location.daylight=!state.location.daylight;$("day").setAttribute("aria-pressed",state.location.daylight)};
function closeAppMenu(restoreFocus=true){
  $("appMenu").hidden=true;$("appMenuButton").setAttribute("aria-expanded","false");
  if(restoreFocus)$("appMenuButton").focus({preventScroll:true});
}
$("appMenuClose").onclick=()=>closeAppMenu();
function openAppDialog(id){
  closeAppMenu(false);state.ui.dialogReturnFocus=$("appMenuButton");$(id).hidden=false;
  $(id).querySelector("button").focus({preventScroll:true});
}
function closeAppDialog(id){
  $(id).hidden=true;
  const target=state.ui.dialogReturnFocus;state.ui.dialogReturnFocus=null;
  if(target&&target.isConnected)target.focus({preventScroll:true});
}
function openAbout(){openAppDialog("aboutPanel")}
function closeAbout(){closeAppDialog("aboutPanel")}
function showActionMessage(message){
  clearTimeout(state.ui.hintTimer);
  $("hint").textContent=message;$("hint").hidden=false;layout();
  state.ui.hintTimer=setTimeout(()=>{$("hint").hidden=true;layout()},5000);
}
async function shareContent(title,text,status,url){
  try{
    const content=url?text+"\n"+url:text,payload={title,text};
    if(url)payload.url=url;
    if(typeof navigator.share==="function")await navigator.share(payload);
    else if(window.isSecureContext&&navigator.clipboard)await navigator.clipboard.writeText(content);
    else{window.prompt(tr("Kopiér teksten og del den i en app efter eget valg.","Copy the text and share it using an app of your choice."),content);return}
    const message=typeof navigator.share==="function"
      ?tr("Delingsmenuen er lukket.","The share menu is closed.")
      :tr("Teksten er kopieret. Del den i en app efter eget valg.","Text copied. Share it using an app of your choice.");
    if(status)status.textContent=message;else showActionMessage(message);
  }catch(error){
    if(error&&error.name==="AbortError")return;
    const message=tr("Deling mislykkedes: ","Sharing failed: ")+(error&&error.message||String(error));
    if(status)status.textContent=message;else window.alert(message);
  }
}
$("appMenuButton").onclick=()=>{
  const open=$("appMenu").hidden;
  $("appMenu").hidden=!open;$("appMenuButton").setAttribute("aria-expanded",open);
  if(open)$("menuAppSettings").focus({preventScroll:true});
};
document.addEventListener("pointerdown",e=>{
  if(!$("appMenu").hidden&&!$("appMenu").contains(e.target)&&e.target!==$("appMenuButton"))closeAppMenu(false);
});
$("menuAppSettings").onclick=()=>openAppDialog("appSettingsPanel");
$("menuHelp").onclick=()=>openAppDialog("helpPanel");
$("menuShare").onclick=()=>{
  closeAppMenu(false);
  const url=location.protocol==="https:"&&!["localhost","127.0.0.1"].includes(location.hostname)?location.href:"";
  shareContent("DotSky",tr("Udforsk nattehimlen med DotSky.","Explore the night sky with DotSky."),null,url);
};
$("menuFeedback").onclick=()=>{
  $("feedbackMessage").value="";$("feedbackStatus").textContent="";
  openAppDialog("feedbackPanel");$("feedbackMessage").focus({preventScroll:true});
};
$("feedbackSend").onclick=()=>{
  const message=$("feedbackMessage").value.trim();
  if(!message){$("feedbackStatus").textContent=tr("Skriv en besked først.","Enter a message first.");$("feedbackMessage").focus();return}
  shareContent("Feedback til DotSky",message,$("feedbackStatus"));
};
$("menuAbout").onclick=()=>openAppDialog("aboutPanel");
for(const[id,closeId]of[["aboutPanel","aboutClose"],["appSettingsPanel","appSettingsClose"],["helpPanel","helpClose"],["feedbackPanel","feedbackClose"]]){
  $(closeId).onclick=()=>closeAppDialog(id);
  $(id).addEventListener("click",e=>{if(e.target===$(id))closeAppDialog(id)});
}
