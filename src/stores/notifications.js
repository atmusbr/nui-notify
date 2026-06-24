import { reactive } from "vue";

const state = reactive({ id: 0, toasts: [] });

/** Lista reativa de toasts ativos. */
export const toasts = state.toasts;

/** px → rem (base 16). Aceita número (px) ou string já pronta (passa direto). */
const toRem = (value) =>
  typeof value === "number" ? `${value / 16}rem` : value;

const POSITIONS = [
  "middle-left",
  "middle-right",
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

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
    position: POSITIONS.includes(position || "middle-right")
      ? position || "middle-right"
      : "middle-right",
    progress:
      (progress || "bar") !== "bar" && (progress || "bar") !== "circle"
        ? "bar"
        : progress || "bar",
    timeout: (timeout ?? 5000) + 50,
    id: state.id++,
  };

  state.toasts.push(toast);
  setTimeout(() => {
    const index = state.toasts.findIndex((t) => t.id === toast.id);
    if (index > -1) state.toasts.splice(index, 1);
  }, timeout ?? 5000);
}
