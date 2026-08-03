import { createApp } from "vue";
import App from "./App.vue";
import "./style.css";
import { maska } from "@directives/maska";
import tooltip from "@directives/tooltip";
import isBrowser from "@utils/isBrowser";

async function bootstrap() {
  if (import.meta.env.DEV && isBrowser()) {
    await import("./mock/browser");
  }

  createApp(App)
    .directive("maska", maska)
    .directive("tooltip", tooltip)
    .mount("#app");
}

bootstrap();
