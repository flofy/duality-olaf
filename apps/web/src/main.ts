import { mount } from "svelte";
import App from "./App.svelte";
import { checkForUpdates, forceRefreshApp, updateSW } from "./lib/pwa";
import "./style.css";

mount(App, {
  target: document.getElementById("app")!,
  props: { updateSW, checkForUpdates, forceRefreshApp },
});
