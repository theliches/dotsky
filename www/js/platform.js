// Det, der afhænger af hvor siden kører: Android-app eller browser
const App=window.Capacitor?.Plugins?.App;
if(App)App.addListener("backButton",()=>{ // Androids tilbage-knap lukker først det, der er åbent
  if(!$("welcome").hidden)$("welcomeClose").click();
  else if(!$("feedbackPanel").hidden)closeAppDialog("feedbackPanel");
  else if(!$("helpPanel").hidden)closeAppDialog("helpPanel");
  else if(!$("appSettingsPanel").hidden)closeAppDialog("appSettingsPanel");
  else if(!$("aboutPanel").hidden)closeAbout();
  else if(!$("appMenu").hidden)closeAppMenu();
  else if($("filterDrawer").classList.contains("is-expanded"))setMobileControlsOpen(false);
  else if(state.view.selectedObject)close();
  else if(!$("results").hidden){$("results").hidden=true;layout();requestRender()}
  else if(!$("tonightPanel").hidden){$("tonightPanel").hidden=true;layout();requestRender()}
  else if(!$("searchPanel").hidden)closeSearchPanel();
  else if(!$("settingsPanel").hidden)closeMapControlsPanel();
  else if(state.compass.target){stopGuide();compassOff();requestRender()}
  else if(state.view.mode==="sol")setMode("sky");
  else App.exitApp();
});
else if("serviceWorker"in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js");
