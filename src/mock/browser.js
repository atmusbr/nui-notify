/**
 * Mock de ambiente NUI (FiveM) para rodar no navegador durante o dev.
 *
 * Simula o resource, callbacks NUI, mensagens do client e a cena atrás da UI.
 * O gate duplo mantém este módulo fora do bundle de produção e do CEF do jogo.
 */
import isBrowser from "@utils/isBrowser";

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
        border: color,
        title: color,
        icon: { image },
        progress: { color },
      },
    ]),
  );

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
  const call = (payload = {}) =>
    send("Call", {
      Code: payload.Code ?? payload.code ?? `10-${nextCallCode++}`,
      Title: payload.Title ?? payload.title ?? "Roubo em andamento",
      Street: payload.Street ?? payload.street ?? "Av. Vespucci, Downtown",
      X: payload.X ?? payload.x ?? 215.7,
      Y: payload.Y ?? payload.y ?? -810.2,
      Name: payload.Name ?? payload.name,
      Vehicle: payload.Vehicle ?? payload.vehicle,
      Phone: payload.Phone ?? payload.phone,
      Total: payload.Total ?? payload.total ?? 5,
    });

  window.nui = {
    send,
    notify,
    raw: (Payload) => send("Notify", Payload),
    vehicle: (state) => send("Vehicle", state),
    call,
    openCalls: () => send("OpenCalls"),
  };

  const seed = () => {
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
      code: "10-31",
      title: "Roubo à mão armada",
      street: "Legion Square",
      name: "Carlos Pereira",
      vehicle: "Sultan RS preto",
      phone: "555-0142",
    });
    call({
      code: "10-50",
      title: "Acidente de trânsito",
      street: "Del Perro Freeway",
      name: "Ana Souza",
    });

    console.log(
      [
        "%c[mock] Helpers de teste (window.nui):",
        "  nui.notify('verde', 'Título', 'Mensagem')                  // toast",
        "  nui.raw({ Title:'X', Message:'Y', Position:'top-left' })   // payload cru",
        "  nui.vehicle('locked')                                      // veículo",
        "  nui.call({ title, street, name, phone })                   // chamado",
        "  nui.openCalls()                                             // abre chamados",
        "  nui.send('Evento', { chave: 'valor' })                     // evento cru",
      ].join("\n"),
      "font-weight:bold",
    );
  };

  // Aguarda o mount e o registro dos listeners useNuiEvent.
  setTimeout(seed, 50);
}
