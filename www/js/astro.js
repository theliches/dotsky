// Måne, Sol og planeter med beregnede positioner
const AE=window.Astronomy;
if(AE)for(const[body,n]of[["Moon","Månen"],["Sun","Solen"],["Mercury","Merkur"],["Venus","Venus"],["Mars","Mars"],["Jupiter","Jupiter"],["Saturn","Saturn"],["Uranus","Uranus"],["Neptune","Neptun"]]){
  const src=SOL.find(o=>o.n===n)||{k:"Jordens måne",col:"#d9d9d2",text:"Vores nærmeste nabo i rummet. Den viser altid den samme side mod Jorden, og dens tyngdekraft skaber tidevandet.",facts:[["Diameter","3.474 km"],["Omløbstid","27,3 døgn"]]};
  add("live",n,src.k,0,0,0,src.col,n==="Månen"?13:n==="Solen"?14:n==="Jupiter"||n==="Venus"?7:5.5,n==="Månen"?"moon":n==="Solen"?"sun":"planet",src.text,src.facts);
  O[O.length-1].body=body;
}
const CITIES=[["København",55.68,12.57],["Kirke Såby",55.637,11.871],["Aarhus",56.16,10.20],["Odense",55.40,10.39],["Aalborg",57.05,9.92],["Esbjerg",55.48,8.45],["Skagen",57.72,10.58],["Rønne",55.10,14.70]];
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
state.location.city=CITIES.find(c=>c[0]===store.get("rummet-city"))||CITIES[0];
const now=()=>new Date(Date.now()+state.location.timeOffset);
function lst(date){ // lokal stjernetid i grader
  const gst=AE?AE.SiderealTime(date):((18.697374558+24.06570982441908*(date/864e5-10957.5))%24+24)%24;
  return(gst*15+state.location.city[2])%360;
}
const equ=(o,date)=>AE.Equator(o.body,date,new AE.Observer(state.location.city[1],state.location.city[2],0),false,true);
function matrix(date){const t=lst(date)*Math.PI/180,p=state.location.city[1]*Math.PI/180,ct=Math.cos(t),st=Math.sin(t),cp=Math.cos(p),sp=Math.sin(p);
  return[[-st,ct,0],[-sp*ct,-sp*st,cp],[cp*ct,cp*st,sp]]} // øst, nord, op
const toH=(v,m=state.location.matrix)=>m.map(r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]);
function horiz(o,date){
  let v=o.v;if(o.body){const e=equ(o,date);v=vec(e.ra*15,e.dec)}
  const h=toH(v,matrix(date));
  return{alt:Math.asin(Math.max(-1,Math.min(1,h[2])))/R,az:(Math.atan2(h[0],h[1])/R+360)%360};
}
function sunset(date){
  const sun=O.find(o=>o.n==="Solen");
  if(!sun)return null;
  const start=new Date(date);start.setHours(12,0,0,0);
  let before=new Date(start),altBefore=horiz(sun,before).alt;
  for(let minutes=5;minutes<=720;minutes+=5){
    const after=new Date(+start+minutes*6e4),altAfter=horiz(sun,after).alt;
    if(altBefore>=-.833&&altAfter<-.833){
      let low=+before,high=+after;
      for(let i=0;i<10;i++){
        const mid=(low+high)/2;
        if(horiz(sun,new Date(mid)).alt>=-.833)low=mid;else high=mid;
      }
      return new Date((low+high)/2);
    }
    before=after;altBefore=altAfter;
  }
  return null;
}
function update(){
  const timestamp=Date.now();
  if(timestamp-state.location.computedAt<1000)return;state.location.computedAt=timestamp;
  const date=now();state.location.matrix=matrix(date);
  for(const o of O)if(o.body){const e=equ(o,date);o.ra=e.ra;o.dec=e.dec;o.au=e.dist;o.v=vec(e.ra*15,e.dec)}
  if(AE){state.location.sunAltitude=horiz(O.find(o=>o.n==="Solen"),date).alt;state.location.moonPhase=AE.MoonPhase(date)}
  const txt=date.toLocaleString(loc(),{timeZone:"Europe/Copenhagen",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit",second:"2-digit"});
  const label=state.location.timeOffset?tr("TIDSREJSE","TIME TRAVEL"):"● LIVE",clock=$("clock");
  if(clock.textContent!==label+txt){const b=document.createElement("b");b.textContent=label;clock.replaceChildren(b,txt)}
  if(state.view.selectedObject&&state.view.selectedObject.c!=="sol")here(state.view.selectedObject);
}
function paintMoon(c,r,ph){
  c.save();disc(c,0,0,r,"#2a2e3c");
  if(ph>180){c.scale(-1,1);ph=360-ph}
  const k=Math.cos(ph*R);c.fillStyle="#e8e6da";c.beginPath();c.arc(0,0,r,-Math.PI/2,Math.PI/2);c.ellipse(0,0,Math.abs(k)*r,r,0,Math.PI/2,-Math.PI/2,k>0);c.fill();
  [[-.3,-.3,.22],[.25,-.1,.18],[.05,.4,.25],[-.45,.2,.12],[.45,.4,.1]].forEach(([x,y,s])=>disc(c,x*r,y*r,s*r,"rgba(60,60,75,.22)"));
  c.restore();
}
const DIRS={da:["nord","nordøst","øst","sydøst","syd","sydvest","vest","nordvest"],en:["north","north-east","east","south-east","south","south-west","west","north-west"]};
const EYE=["Månen","Venus","Mars","Jupiter","Saturn","Sirius","Arcturus","Vega","Capella","Rigel","Betelgeuse","Procyon","Altair","Aldebaran","Antares","Spica","Deneb","Regulus","Polaris","Canopus","Alpha Centauri","Plejaderne","Hyaderne","Oriontågen (M42)","Andromedagalaksen (M31)"];
const BINO=["Merkur","Uranus","Dobbelthoben i Perseus","Herkuleshoben (M13)","Lagunetågen (M8)","Triangulumgalaksen (M33)","51 Pegasi"];
function gear(o){
  if(o.n==="Solen")return tr("Se aldrig direkte på Solen uden godkendt solfilter.","Never look straight at the Sun without an approved solar filter.");
  if(o.catalog)return o.mag<=5.5?tr("Det blotte øje under en mørk, klar himmel","Naked eye under a dark, clear sky"):tr("Kikkert eller det blotte øje under en meget mørk himmel","Binoculars or naked eye under very dark skies");
  if(o.n==="Merkur")return tr("Kikkert eller blotte øje, lavt i tusmørket. Vent til Solen er nede.","Binoculars or naked eye, low in twilight. Wait until the Sun has set.");
  if(EYE.includes(o.n))return tr("Det blotte øje, når det er mørkt og klart","Naked eye, when it is dark and clear");
  if(BINO.includes(o.n))return tr("Kikkert, på et mørkt sted","Binoculars, from a dark place");
  if(["Sagittarius A*","Gaia BH1","Vela-pulsaren","PSR B1257+12"].includes(o.n))return tr("Kan ikke ses i amatørudstyr","Cannot be seen with amateur equipment");
  return tr("Kræver teleskop","Needs a telescope");
}
const clockTime=d=>d.toLocaleTimeString(loc(),{timeZone:"Europe/Copenhagen",hour:"2-digit",minute:"2-digit"});
function nextCross(o,date){
  const up=horiz(o,date).alt>0;
  const key=[o.c,o.n,state.location.city[0],date.toDateString(),up,state.language].join("|");
  if(key===state.location.crossingKey)return state.location.crossingText;
  let result;
  for(let m=5;m<=1440;m+=5){const d=new Date(+date+m*6e4);if(horiz(o,d).alt>0!==up){
    result=(up?tr("Går ned ca. kl. ","Sets about "):tr("Står op ca. kl. ","Rises about "))+clockTime(d);
    state.location.crossingKey=key;state.location.crossingText=result;return result;
  }}
  result=up?tr("Går ikke ned det næste døgn","Does not set in the next 24 hours"):tr("Står ikke op det næste døgn","Does not rise in the next 24 hours");
  state.location.crossingKey=key;state.location.crossingText=result;return result;
}
function dial(h){
  const c=$("dial").getContext("2d");c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,120,120);c.save();c.translate(60,60);
  c.strokeStyle="#3a4670";c.lineWidth=2;c.beginPath();c.arc(0,0,55,0,7);c.stroke();
  for(let i=0;i<24;i++){const a=i*Math.PI/12,r=i%6?50:47;c.beginPath();c.moveTo(Math.sin(a)*r,-Math.cos(a)*r);c.lineTo(Math.sin(a)*55,-Math.cos(a)*55);c.stroke()}
  c.font="bold 12px system-ui";c.textAlign="center";c.textBaseline="middle";
  tr(["N","Ø","S","V"],["N","E","S","W"]).forEach((t,i)=>{c.fillStyle=i?"#9aa6c8":"#ff6b6b";c.fillText(t,Math.sin(i*Math.PI/2)*38,-Math.cos(i*Math.PI/2)*38)});
  c.rotate(h.az*R);c.fillStyle="#ffcf6e";c.beginPath();c.moveTo(0,-54);c.lineTo(8,-32);c.lineTo(2,-35);c.lineTo(2,0);c.lineTo(-2,0);c.lineTo(-2,-35);c.lineTo(-8,-32);c.fill();disc(c,0,0,4,"#e8ecf8");c.restore();
}
function howText(h){
  if(h.alt<=0)return tr("Den er under horisonten, så du kan ikke se den lige nu.","It is below the horizon, so you cannot see it right now.");
  const dir=DIRS[state.language][Math.round(h.az/45)%8],az=Math.round(h.az),alt=Math.round(h.alt),f=Math.round(h.alt/10);
  const fist=alt>75?tr("næsten lige over hovedet","almost straight overhead"):f<1?tr("lige over horisonten","just above the horizon"):tr("ca. "+f+(f===1?" knytnæve":" knytnæver")+" i strakt arm over horisonten","about "+f+(f===1?" fist":" fists")+" at arm's length above the horizon");
  return tr("Vend dig mod "+dir+" ("+az+"°) og kig "+alt+"° op, "+fist+".","Face "+dir+" ("+az+"°) and look "+alt+"° up, "+fist+".");
}
function here(o){
  const date=now(),h=horiz(o,date),up=h.alt>0;
  dial(h);const description=howText(h),how=$("how"),go=$("go"),goText=tr("Led mig derhen","Guide me there");
  if(how.textContent!==description)how.textContent=description;
  if(go.textContent!==goText)go.textContent=goText;
  const dir=DIRS[state.language][Math.round(h.az/45)%8];
  const rows=[[tr("Lige nu","Right now"),up?Math.round(h.alt)+tr("° over horisonten mod ","° above the horizon, ")+dir:tr("Under horisonten mod ","Below the horizon, ")+dir],[tr("Næste","Next"),nextCross(o,date)],[tr("Se den med","See it with"),gear(o)]];
  if(o.body){const km=o.au*149597870.7;rows.push([tr("Afstand nu","Distance now"),o.n==="Månen"?state.numberFormat.format(Math.round(km/100)*100)+" km":state.numberFormat.format(Math.round(km/1e5)/10)+tr(" mio. km"," million km")])}
  if(o.n==="Månen")rows.push([tr("Belyst","Lit"),Math.round((1-Math.cos(state.location.moonPhase*R))*50)+" % ("+(state.location.moonPhase<180?tr("tiltagende","waxing"):tr("aftagende","waning"))+")"]);
  const values=rows.flat(),list=$("here"),children=list.children;
  if(children.length!==values.length||values.some((value,i)=>children[i].textContent!==value)){
    list.replaceChildren(...rows.flatMap(([a,b])=>{const t=document.createElement("dt"),d=document.createElement("dd");t.textContent=a;d.textContent=b;return[t,d]}));
  }
}
