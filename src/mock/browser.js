/**
 * Mock de ambiente NUI (FiveM) para rodar no navegador durante o dev.
 *
 * Fora do jogo o client nunca dispara os `SendNUIMessage` e não há cena de
 * fundo. Esta NUI só consome o evento `Notify` (sem callbacks de `fetch`),
 * então o mock só precisa: pôr favicon + fundo e injetar toasts de exemplo
 * via `postMessage`. Todo o corpo fica atrás de `import.meta.env.DEV &&
 * isBrowser()` → em produção (`vite build`) vira código morto e some do
 * bundle, e dentro do CEF do FiveM não ativa.
 */
import isBrowser from "@utils/isBrowser";

if (import.meta.env.DEV && isBrowser()) {
  const BACKGROUND_URL = "https://atmusbr.github.io/background.jpg";
  const FAVICON_URL = "https://atmusbr.github.io/favicon.png";

  // 1) Favicon + fundo (simula a cena do jogo atrás da NUI transparente).
  const applyAssets = () => {
    let icon = document.querySelector("link[rel~='icon']");
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }
    icon.href = FAVICON_URL;

    const s = document.body.style;
    s.backgroundImage = `url("${BACKGROUND_URL}")`;
    s.backgroundSize = "cover";
    s.backgroundPosition = "center";
    s.backgroundRepeat = "no-repeat";
  };
  if (document.body) applyAssets();
  else document.addEventListener("DOMContentLoaded", applyAssets);

  // 2) Presets de tema, um por ícone de public/icons (cor + image). O store
  // aplica os defaults amarelos quando o campo vem undefined.
  const ICON_COLORS = {
    alert: "#fbbf24",
    amarelo: "#fda84f",
    announcement: "#818cf8",
    backpack: "#ec4899",
    blood: "#dc2626",
    default: "#fda84f",
    error: "#f87171",
    food: "#f59e0b",
    hospital: "#ef4444",
    info: "#38bdf8",
    mechanic: "#eab308",
    money: "#34d399",
    phone: "#22c55e",
    police: "#3b82f6",
    server: "#a78bfa",
    success: "#34d399",
    water: "#22d3ee",
  };

  const makeTheme = (image, color) => ({
    border: color,
    title: color,
    icon: { image },
    progress: { color },
  });

  const THEMES = Object.fromEntries(
    Object.entries(ICON_COLORS).map(([image, color]) => [
      image,
      makeTheme(image, color),
    ]),
  );

  // 3) Helpers para testar QUALQUER notificação pelo console (window.nui).
  const send = (Action, Payload) =>
    window.postMessage({ Action, Payload }, "*");

  const notify = (theme, Title, Message, extra = {}) =>
    send("Notify", { Theme: THEMES[theme] ?? theme, Title, Message, ...extra });

  window.nui = {
    send,
    notify,
    // Dispara um toast cru, passando o Payload inteiro do evento Notify.
    raw: (Payload) => send("Notify", Payload),
  };

  // Todas as posições suportadas pelo App.vue.
  const POSITIONS = [
    "top-left",
    "top-center",
    "top-right",
    "middle-left",
    "middle-right",
    "bottom-left",
    "bottom-center",
    "bottom-right",
  ];

  const seed = () => {
    // Um toast por ícone, distribuído ciclicamente pelas 8 posições e
    // alternando barra/círculo de progresso. Timer alto pra todos ficarem
    // visíveis ao mesmo tempo.
    Object.keys(ICON_COLORS).forEach((icon, i) => {
      notify(icon, icon, `Toast de exemplo: <b>${icon}</b>.`, {
        Position: POSITIONS[i % POSITIONS.length],
        Progress: i % 2 === 0 ? "bar" : "circle",
        Timer: 60000,
      });
    });

    // Exemplo de ícone grande (36px).
    notify("police", "Ícone 48px", "size convertido pra rem.", {
      Position: "top-center",
      Theme: { ...THEMES.police, icon: { ...THEMES.police.icon, size: 48 } },
      Progress: "circle",
      Timer: 60000,
    });

    console.log(
      [
        "%c[mock] Helpers de teste (window.nui):",
        "  nui.notify('verde', 'Título', 'Mensagem')                  // toast verde",
        "  nui.notify('vermelho', 'Erro', 'Algo deu errado')          // toast vermelho",
        "  nui.notify('amarelo', 'Aviso', 'Atenção', {Position:'top-center'})",
        "  nui.raw({ Title:'X', Message:'Y', Position:'top-left', Progress:'circle', Timer:6000 })",
      ].join("\n"),
      "font-weight:bold",
    );
  };

  // Espera o mount/listeners (useNuiEvent registra no onMounted).
  setTimeout(seed, 50);
}
