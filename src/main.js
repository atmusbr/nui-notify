import { createApp } from "vue";
import App from "./App.vue";
import "./style.css";
import isBrowser from "@utils/isBrowser";

async function bootstrap() {
  // Mock de ambiente NUI só no dev e no navegador (fora do CEF do FiveM).
  // Import dinâmico → em produção o branch some e o mock nem entra no bundle.
  if (import.meta.env.DEV && isBrowser()) {
    await import("./mock/browser");
  }
  createApp(App).mount("#app");
}

bootstrap();
