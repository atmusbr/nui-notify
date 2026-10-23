import { reactive } from "vue";
import positions from "@utils/notificationPositions";

const state = reactive({ id: 0, toasts: [], pending: [] });
export const STACK_LIMIT = 5;
export const QUEUE_LIMIT = 50;
const timers = new Map();

/** Lista reativa de toasts ativos. */
export const toasts = state.toasts;
export const pendingNotifications = state.pending;

function nextPending(position) {
  const call = state.pending.findIndex((item) => item.position === position && item.type === "call");
  return call !== -1 ? call : state.pending.findIndex((item) => item.position === position);
}

function show(toast) {
  state.toasts.push(toast);
  timers.set(toast.id, setTimeout(() => {
    timers.delete(toast.id);
    const index = state.toasts.findIndex((item) => item.id === toast.id);
    if (index !== -1) state.toasts.splice(index, 1);
    const next = nextPending(toast.position);
    if (next !== -1) show(state.pending.splice(next, 1)[0]);
  }, toast.timeout));
}

/** Limpa a fila e cancela os timers, inclusive em testes ou recarga do módulo. */
export function clearNotifications() {
  for (const timer of timers.values()) clearTimeout(timer);
  timers.clear();
  state.toasts.splice(0, state.toasts.length);
  state.pending.splice(0, state.pending.length);
}

if (import.meta.hot) import.meta.hot.dispose(clearNotifications);

/** px → rem (base 16). Aceita número (px) ou string já pronta (passa direto). */
const toRem = (value) =>
  typeof value === "number" ? `${value / 16}rem` : value;

/**
 * Cria uma notificação, aplicando os defaults de tema, e a remove
 * automaticamente após o `timeout`.
 * @param {{ title?: string, text?: string, theme?: object, timeout?: number, position?: string, progress?: string }} options
 */
export function notify({
  title,
  text,
  theme,
  timeout,
  position,
  progress,
} = {}) {
  const toast = {
    title,
    text,
    theme: {
      background:
        theme?.background ?? "linear-gradient(90deg, #332413ec, #07090bec)",
      border: theme?.border ?? "#fda84f",
      icon: {
        image: theme?.icon?.image ?? "amarelo",
        background: theme?.icon?.background ?? "#0000004d",
        size: toRem(theme?.icon?.size ?? 24),
      },
      title: theme?.title ?? "#fda84f",
      text: theme?.text ?? "#ffffff80",
      bold: theme?.bold ?? "#ffffff",
      progress: {
        background: theme?.progress?.background ?? "#ffffff40",
        color: theme?.progress?.color ?? "#fda84f",
      },
    },
    position: positions.includes(position || "middle-right")
      ? position || "middle-right"
      : "middle-right",
    progress: ["bar", "circle", "icon"].includes(progress) ? progress : "bar",
    timeout: Number.isFinite(timeout) && timeout > 0 ? Math.min(timeout, 3600000) : 5000,
    id: state.id++,
  };

  enqueueToast(toast);
}

/** Compartilha as vagas entre notify e chamados da mesma posição. */
export function enqueueToast(toast) {
  if (state.toasts.filter((item) => item.position === toast.position && item.type !== "vehicle").length < STACK_LIMIT) {
    show(toast);
  } else {
    const waiting = state.pending.filter((item) => item.position === toast.position);
    if (waiting.length >= QUEUE_LIMIT) {
      const oldest = state.pending.findIndex((item) => item.position === toast.position);
      state.pending.splice(oldest, 1);
    }
    state.pending.push(toast);
  }
}

/** Remove um conjunto e promove os próximos avisos sem deixar timers órfãos. */
export function removeToasts(predicate) {
  for (let i = state.pending.length - 1; i >= 0; i--) {
    if (predicate(state.pending[i])) state.pending.splice(i, 1);
  }
  const freed = new Set();
  for (let i = state.toasts.length - 1; i >= 0; i--) {
    const toast = state.toasts[i];
    if (!predicate(toast)) continue;
    clearTimeout(timers.get(toast.id));
    timers.delete(toast.id);
    freed.add(toast.position);
    state.toasts.splice(i, 1);
  }
  for (const position of freed) {
    while (state.toasts.filter((item) => item.position === position && item.type !== "vehicle").length < STACK_LIMIT) {
      const next = nextPending(position);
      if (next === -1) break;
      show(state.pending.splice(next, 1)[0]);
    }
  }
}
