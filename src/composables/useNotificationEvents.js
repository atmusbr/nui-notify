import { onBeforeUnmount } from "vue";
import { useNuiEvent } from "@composables/useNuiEvent";
import { toasts, notify } from "@stores/notifications";

/** Liga as mensagens do FiveM à pilha, substituindo avisos de veículo repetidos. */
export default function useNotificationEvents() {
  let vehicleTimeout = null;
  let vehicleVersion = 0;
  const removeVehicle = () => {
    const index = toasts.findIndex((toast) => toast.type === "vehicle");
    if (index !== -1) toasts.splice(index, 1);
  };
  useNuiEvent("Notify", (payload) => {
    if (!payload || typeof payload !== "object") return;
    const { Title, Message, Timer, Theme, Position, Progress } = payload;
    notify({ title: Title || "", text: Message || "", theme: Theme, timeout: Timer, position: Position, progress: Progress });
  });
  useNuiEvent("Vehicle", (state) => {
    if (state !== "locked" && state !== "unlocked") return;
    clearTimeout(vehicleTimeout);
    removeVehicle();
    toasts.push({ id: `vehicle-${vehicleVersion++}`, type: "vehicle", state, position: "bottom-center", timeout: 5000 });
    vehicleTimeout = setTimeout(removeVehicle, 5000);
  });
  onBeforeUnmount(() => {
    clearTimeout(vehicleTimeout);
    removeVehicle();
  });
}
