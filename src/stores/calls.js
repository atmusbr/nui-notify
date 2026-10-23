import { computed, reactive } from "vue";
import fetchNui from "@utils/fetchNui";
import { toasts as activeToasts, enqueueToast, removeToasts } from "@stores/notifications";

const pad = (value) => String(value).padStart(2, "0");
const state = reactive({
  display: false,
  id: 0,
  total: 5,
  calls: [],
  grayscale: false,
  theme: {
    main: "88 101 242",
    mainText: "255 255 255",
    from: "2 3 18",
    to: "3 5 31",
  },
});

Object.defineProperty(state, "toasts", {
  get: () => activeToasts.filter((toast) => toast.type === "call"),
});

const styles = computed(() =>
  Object.fromEntries(
    Object.entries(state.theme).map(([name, value]) => [`--${name}`, value]),
  ),
);

export const callSettings = Object.assign(state, {
  styles,
  clearPopups() {
    removeToasts((toast) => toast.type === "call");
  },
  create({ tag, title, username, vehicle, location, phone, coords, timeout, theme, overrides }) {
    const now = new Date();
    const call = {
      tag,
      title,
      username,
      vehicle,
      location,
      phone,
      coords,
      theme: {
        ...(theme && typeof theme === "object" ? theme : {}),
        ...(overrides && typeof overrides === "object" ? overrides : {}),
        tag: { ...theme?.tag, ...overrides?.tag },
        actions: { ...theme?.actions, ...overrides?.actions },
      },
      time: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
      timeout: Number.isFinite(timeout) && timeout > 0 ? Math.min(timeout, 3600000) : 10000,
      id: state.id++,
    };

    state.calls.unshift(call);
    const removed = new Set(state.calls.splice(state.total).map((item) => item.id));
    removeToasts((toast) => toast.type === "call" && removed.has(toast.callId));

    if (!state.display) {
      enqueueToast({ ...call, id: `call-${call.id}`, callId: call.id, type: "call", position: "middle-right" });
    }
  },
  waypoint(coords) {
    fetchNui("Waypoint", { Coords: coords });
    state.display = false;
  },
  phone(phone) {
    fetchNui("Phone", { Phone: phone });
    state.display = false;
  },
  close() {
    fetchNui("Close");
    state.display = false;
  },
});

if (import.meta.hot) import.meta.hot.dispose(() => callSettings.clearPopups());
