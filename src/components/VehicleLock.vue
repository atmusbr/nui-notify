<script setup>
import { computed } from "vue";
import notificationBorder from "@utils/notificationBorder";
import NotificationSurface from "@components/NotificationSurface.vue";
import NotificationProgress from "@components/NotificationProgress.vue";
import Lock from "@icons/Lock.vue";
import Unlock from "@icons/Unlock.vue";

const props = defineProps({ state: { type: String, required: true } });
const locked = computed(() => props.state === "locked");
const styles = computed(() => {
  const color = locked.value ? "#f58585" : "#65dba5";
  return {
    "--background": "linear-gradient(120deg, #191b20f2, #101216f2)",
    ...notificationBorder(`linear-gradient(120deg, ${color}60, ${color}18)`),
    "--vehicle-color": color,
    "--vehicle-icon-background": `${color}10`,
    "--progress-background": "#ffffff0d",
    "--progress-color": `${color}80`,
    "--timeout": "5000ms",
  };
});
</script>

<template>
  <NotificationSurface class="vehicle-lock" :style="styles" role="status">
    <div class="vehicle-lock-icon">
      <Lock v-if="locked" aria-hidden="true" />
      <Unlock v-else aria-hidden="true" />
    </div>
    <div class="vehicle-lock-content">
      <p class="vehicle-lock-label">Veículo</p>
      <p class="vehicle-lock-state">{{ locked ? "Trancado" : "Destrancado" }}</p>
    </div>
    <NotificationProgress mode="bar" />
  </NotificationSurface>
</template>

<style scoped>
.vehicle-lock {
  align-items: center;
  gap: 0.75rem;
  width: auto;
  min-width: 12.5rem;
  padding: 0.75rem 1rem 1rem;
}
.vehicle-lock-icon {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  border: 1px solid rgb(255 255 255 / 0.07);
  border-radius: 0.5rem;
  background: var(--vehicle-icon-background);
  color: var(--vehicle-color);
}
.vehicle-lock-icon svg { width: 1.125rem; height: 1.125rem; }
.vehicle-lock-content p { letter-spacing: 0; }
.vehicle-lock-label { color: #B8BDC7; font-size: 0.625rem; line-height: 1.5; }
.vehicle-lock-state { color: #F4F4F5; font-size: 0.8125rem; font-weight: 600; line-height: 1.5; }
.vehicle-lock :deep(.notification-progress) { left: 1rem; right: 1rem; bottom: 0.375rem; }
</style>
