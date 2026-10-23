/**
 * Mock de ambiente NUI (FiveM) para rodar no navegador durante o dev.
 *
 * Simula o resource, callbacks NUI, mensagens do client e a cena atrás da UI.
 * O gate duplo mantém este módulo fora do bundle de produção e do CEF do jogo.
 */
import isBrowser from "@utils/isBrowser";
import notifyThemes from "./themes.json";
import callThemes from "./callThemes.json";

if (import.meta.env.DEV && isBrowser()) {
  const RESOURCE = "notify";
  const THEME_URL = "https://cdn.atmus.dev.br/theme.json";
  const BACKGROUND_URL = "https://cdn.atmus.dev.br/background-blur.jpg";
  const FAVICON_URL = "https://cdn.atmus.dev.br/favicon.png";

  // 1) Stub do resource usado por fetchNui/registerCallTheme.
  if (typeof window.GetParentResourceName !== "function") {
    window.GetParentResourceName = () => RESOURCE;
  }

  // 2) Intercepta os callbacks feitos por fetchNui.
  const realFetch = window.fetch.bind(window);
  let themeCache = null;

  const getTheme = async () => {
    if (themeCache) return themeCache;

    try {
      const response = await realFetch(THEME_URL);
      themeCache = await response.json();
    } catch (error) {
      console.warn("[mock] falha ao buscar theme.json, usando defaults", error);
      themeCache = {};
    }

    return themeCache;
  };

  const callbacks = {
    Theme: () => getTheme(),
    Waypoint: (body) => {
      console.log("[mock] Waypoint", body);
      return {};
    },
    Phone: (body) => {
      console.log("[mock] Phone", body);
      return {};
    },
    Close: (body) => {
      console.log("[mock] Close", body);
      return {};
    },
  };

  window.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : (input?.url ?? "");
    const match = /^https?:\/\/(?:notify|vrp|nui-fallback)\/(.+)$/.exec(url);
    if (!match) return realFetch(input, init);

    const method = match[1];
    let body = {};
    try {
      if (init?.body) body = JSON.parse(init.body);
    } catch {
      // Corpo não-JSON: mantém o objeto vazio.
    }

    const handler = callbacks[method];
    const data = handler ? await handler(body) : {};
    return new Response(JSON.stringify(data ?? {}), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  // 3) Simula a cena do jogo e o favicon padrão do projeto.
  const applyAssets = () => {
    let icon = document.querySelector("link[rel~='icon']");
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }
    icon.href = FAVICON_URL;

    const style = document.body.style;
    style.backgroundImage = `url("${BACKGROUND_URL}")`;
    style.backgroundSize = "cover";
    style.backgroundPosition = "center";
    style.backgroundRepeat = "no-repeat";
  };

  if (document.body) applyAssets();
  else document.addEventListener("DOMContentLoaded", applyAssets);

  // 4) Helpers equivalentes aos SendNUIMessage enviados pelo client.
  const ICON_COLORS = {
    amarelo: "#fda84f",
    anuncio: "#818cf8",
    backpack: "#ec4899",
    sangue: "#dc2626",
    default: "#fda84f",
    vermelho: "#f87171",
    fome: "#f59e0b",
    hospital: "#ef4444",
    info: "#38bdf8",
    mechanic: "#eab308",
    dollar: "#34d399",
    phone: "#22c55e",
    policia: "#3b82f6",
    server: "#a78bfa",
    verde: "#34d399",
    sede: "#22d3ee",
  };

  const themes = Object.fromEntries(
    Object.entries(ICON_COLORS).map(([image, color]) => [
      image,
      {
        background: "#0f0f0fcc",
        border: color,
        title: color,
        text: "#D1D1D1",
        icon: { image, background: "transparent" },
        progress: { color, background: "#0f0f0fcc" },
      },
    ]),
  );
  // Espelha os presets de Config.Themes para conferir o visual real fora do jogo.
  Object.assign(themes, notifyThemes);

  const send = (Action, Payload) =>
    window.postMessage({ Action, Payload }, "*");

  const notify = (theme, Title, Message, extra = {}) =>
    send("Notify", {
      Theme: themes[theme] ?? theme,
      Title,
      Message,
      ...extra,
    });

  let nextCallCode = 31;
  const preview = (options = {}) => {
    const extra = { Position: "middle-right", Timer: 120000, ...options };
    notify("amarelo", "Atenção", "Você entrou em uma área onde a circulação está restrita. Pedimos que se dirija a um local autorizado ou siga as orientações para garantir sua segurança e a de todos. Agradecemos pela compreensão.", extra);
    notify("verde", "Pagamento recebido", "Você recebeu <b>R$ 2.500</b> pelo serviço concluído.", extra);
    notify("vermelho", "Acesso negado", "Você não tem permissão para acessar este local.", { ...extra, Progress: "circle" });
    notify("info", "Informação", "Seu veículo foi guardado na garagem.", { ...extra, Progress: "icon" });
  };

  const call = (payload = {}, theme = "default") =>
    send("Call", {
      Theme: callThemes[theme] ?? callThemes.default,
      Call: {
      Code: payload.Code ?? `10-${nextCallCode++}`,
      Title: payload.Title ?? "Roubo em andamento",
      Street: payload.Street ?? "Av. Vespucci, Downtown",
      Coords: payload.Coords ?? { x: 215.7, y: -810.2 },
      Name: payload.Name,
      Vehicle: payload.Vehicle,
      Phone: payload.Phone,
      Timer: payload.Timer,
      Theme: payload.Theme,
      },
      Total: payload.Total ?? 5,
    });

  const previewCalls = () => {
    call({ Title: "Roubo em andamento", Name: "Carlos Pereira", Vehicle: "Sultan RS preto", Phone: "555-0142" });
    call({
      Code: "10-50", Title: "Acidente de trânsito", Street: "Del Perro Freeway",
      Theme: {
        background: "linear-gradient(120deg, #282018f2, #111315f2)",
        border: "linear-gradient(120deg, #fda84f, #fda84f22)",
        tag: { background: "#fda84f18", color: "#fda84f" },
        actions: { background: "#fda84f12", color: "#fda84f" },
      },
    });
    call({
      Code: "10-90", Title: "Solicitação de apoio para ocorrência com múltiplos veículos na rodovia",
      Street: "Great Ocean Highway, próximo ao acesso de Chumash",
      Theme: { border: "#a1a1aa", tag: { background: "#ffffff12", color: "#e4e4e7" } },
    });
    send("OpenCalls");
  };

  const stress = ({ notifications = 60, calls = 30, timer = 12000, history = false } = {}) => {
    const count = (value) => Math.min(1000, Math.max(0, Math.floor(Number(value) || 0)));
    for (let i = 0; i < Math.max(count(notifications), count(calls)); i++) {
      if (i < count(notifications)) notify(["amarelo", "verde", "vermelho"][i % 3], `Aviso ${i + 1}`, i % 4 === 0
        ? "Mensagem longa de teste para verificar a organização da pilha durante uma rajada de notificações. ".repeat(4)
        : "Mensagem de teste da fila de notificações.", { Timer: timer, Progress: ["bar", "circle", "icon"][i % 3] });
      if (i < count(calls)) {
        const theme = ["default", "policia", "emergencia", "servico"][i % 4];
        call({ Title: `Ocorrência ${i + 1} · ${theme}`, Name: "Pessoa de teste", Vehicle: "Sultan RS", Total: 10 }, theme);
      }
    }
    if (history) send("OpenCalls");
    console.log("[mock] stress enviado", { notifications: count(notifications), calls: count(calls), timer });
  };

  window.nui = {
    send,
    notify,
    preview,
    raw: (Payload) => send("Notify", Payload),
    vehicle: (state) => send("Vehicle", state),
    call,
    previewCalls,
    stress,
    openCalls: () => send("OpenCalls"),
  };

  const seed = () => {
    printHelp();
    if (new URLSearchParams(window.location.search).has("stress")) {
      stress({ history: new URLSearchParams(window.location.search).has("history") });
      return;
    }
    const vehicleState = new URLSearchParams(window.location.search).get("vehicle");
    if (vehicleState) {
      send("Vehicle", vehicleState);
      return;
    }
    if (new URLSearchParams(window.location.search).has("review")) {
      preview({ Position: "middle-left" });
      previewCalls();
      send("Vehicle", "locked");
      return;
    }
    if (new URLSearchParams(window.location.search).has("calls")) {
      previewCalls();
      return;
    }
    if (new URLSearchParams(window.location.search).has("preview")) {
      preview();
      return;
    }
    notify("verde", "Sucesso", "Mock do <b>notify</b> carregado.", {
      Position: "top-right",
      Progress: "bar",
      Timer: 10000,
    });
    notify("info", "Informação", "Notificação com progresso circular.", {
      Position: "middle-left",
      Progress: "circle",
      Timer: 10000,
    });
    send("Vehicle", "locked");

    call({
      Code: "10-31",
      Title: "Roubo à mão armada",
      Street: "Legion Square",
      Name: "Carlos Pereira",
      Vehicle: "Sultan RS preto",
      Phone: "555-0142",
    });
    call({
      Code: "10-50",
      Title: "Acidente de trânsito",
      Street: "Del Perro Freeway",
      Name: "Ana Souza",
    });

  };

  const printHelp = () => {
    console.log(
      [
        "%c[mock] notify — helpers disponíveis em window.nui:",
        "  nui.notify('verde', 'Título', 'Mensagem', { Timer: 60000, Progress: 'icon' }) // bar | circle | icon; aceita objeto de tema",
        "  nui.preview()                                            // exemplos com gradientes e textos longos",
        "  nui.raw({ Title:'X', Message:'Y', Position:'top-left' })   // payload cru",
        "  nui.vehicle('locked')                                      // veículo",
        "  nui.call({ Title: 'Ocorrência' }, 'policia')               // default | policia | emergencia | servico",
        "  nui.previewCalls()                                        // chamados com temas e textos longos",
        "  nui.stress({ notifications: 60, calls: 30, timer: 12000 }) // rajada de teste",
        "  nui.openCalls()                                            // abre chamados",
        "  nui.send('Evento', { chave: 'valor' })                     // evento cru",
      ].join("\n"),
      "font-weight:bold",
    );
  };

  // Aguarda o mount e o registro dos listeners useNuiEvent.
  setTimeout(seed, 50);
}
