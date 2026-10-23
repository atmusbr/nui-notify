<script setup>
import { computed } from "vue";
import { callSettings } from "@stores/calls";
import LocationIcon from "@icons/Location.vue";
import PhoneIcon from "@icons/Phone.vue";
import PersonIcon from "@icons/Person.vue";
import CarIcon from "@icons/Car.vue";
import notificationBorder from "@utils/notificationBorder";
import NotificationSurface from "@components/NotificationSurface.vue";

const props = defineProps({ toast: { type: Object, required: true }, compact: { type: Boolean, default: false } });
const value = (input, fallback) =>
  typeof input === "string" && input.trim() ? input : fallback;
const styles = computed(() => {
  const theme = props.toast.theme ?? {};
  return {
    "--background": value(theme.background, "linear-gradient(120deg, #191b20f2, #101216f2)"),
    ...notificationBorder(value(theme.border, "linear-gradient(120deg, rgb(var(--main) / 0.6), rgb(var(--main) / 0.12))")),
    "--call-title": value(theme.title, "#F4F4F5"),
    "--call-text": value(theme.text, "#B8BDC7"),
    "--call-tag-background": value(theme.tag?.background, "rgb(var(--main) / 0.12)"),
    "--call-tag-color": value(theme.tag?.color, "#E4E4E7"),
    "--call-action-background": value(theme.actions?.background, "rgb(255 255 255 / 0.035)"),
    "--call-action-color": value(theme.actions?.color, "#E4E4E7"),
  };
});
</script>

<template>
  <NotificationSurface as="article" class="call-card" :class="{ 'call-card--compact': compact }" :style="styles">
    <div class="call-content">
      <header class="call-header">
        <span class="call-tag">{{ toast.tag }}</span>
        <time class="call-time">{{ toast.time }}</time>
      </header>
      <h1 class="call-title">{{ toast.title }}</h1>
      <div class="call-details">
        <div v-if="toast.username && !compact" class="call-detail">
          <PersonIcon /><p>{{ toast.username }}</p>
        </div>
        <div v-if="toast.vehicle && !compact" class="call-detail">
          <CarIcon /><p>{{ toast.vehicle }}</p>
        </div>
        <div v-if="toast.location" class="call-detail">
          <LocationIcon /><p>{{ toast.location }}</p>
        </div>
      </div>
    </div>
    <div v-if="!compact && callSettings.display && (toast.coords || toast.phone)" class="call-actions">
      <button v-if="toast.coords" type="button" aria-label="Marcar local" title="Marcar local" @click="callSettings.waypoint(toast.coords)">
        <LocationIcon />
      </button>
      <button v-if="toast.phone" type="button" aria-label="Ligar" title="Ligar" @click="callSettings.phone(toast.phone)">
        <PhoneIcon />
      </button>
    </div>
  </NotificationSurface>
</template>

<style scoped>
.call-card {
  align-items: stretch;
  gap: 0.625rem;
  width: 100%;
  padding: 0.875rem;
}
.call-content {
  flex: 1;
  min-width: 0;
}
.call-card--compact {
  width: 21rem;
  max-width: 100%;
  padding: 0.875rem 1rem;
}
.call-card--compact .call-title {
  margin-top: 0.375rem;
  font-size: 0.875rem;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}
.call-card--compact .call-details { margin-top: 0.25rem; }
.call-card--compact .call-detail p { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.call-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  width: 100%;
}
.call-tag {
  display: inline-flex;
  align-items: center;
  min-height: 1.25rem;
  padding: 0.1875rem 0.375rem;
  border-radius: 0.375rem;
  background: var(--call-tag-background);
  color: var(--call-tag-color);
  font-size: 0.625rem;
  font-weight: 700;
  line-height: 1;
  letter-spacing: 0.025em;
  overflow-wrap: anywhere;
}
.call-time {
  flex-shrink: 0;
  color: var(--call-text);
  font-size: 0.625rem;
  font-variant-numeric: tabular-nums;
  line-height: 1.5;
  letter-spacing: 0;
  opacity: 0.75;
}
.call-title {
  margin-top: 0.5rem;
  color: var(--call-title);
  font-size: 0.8125rem;
  font-weight: 600;
  line-height: 1.5;
  letter-spacing: 0;
  overflow-wrap: anywhere;
}
.call-details {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-top: 0.5rem;
  width: 100%;
  color: var(--call-text);
}
.call-detail {
  display: grid;
  grid-template-columns: 0.875rem minmax(0, 1fr);
  align-items: start;
  gap: 0.5rem;
  font-size: 0.6875rem;
  font-weight: 400;
  line-height: 1.5;
}
.call-detail p {
  min-width: 0;
  letter-spacing: 0;
  overflow-wrap: anywhere;
}
.call-detail svg,
.call-actions svg {
  width: 0.875rem;
  height: 0.875rem;
  flex-shrink: 0;
}
.call-detail svg { margin-top: 0.078125rem; opacity: 0.8; }
.call-actions {
  display: flex;
  flex-direction: column;
  justify-content: center;
  flex-shrink: 0;
  gap: 0.375rem;
  padding-left: 0.625rem;
  border-left: 1px solid rgb(255 255 255 / 0.07);
}
.call-actions button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border: 1px solid rgb(255 255 255 / 0.07);
  border-radius: 0.375rem;
  background: var(--call-action-background);
  color: var(--call-action-color);
  font-size: 0.6875rem;
  font-weight: 500;
  transition: box-shadow 120ms ease, border-color 120ms ease;
}
.call-actions button:hover {
  border-color: rgb(255 255 255 / 0.18);
  box-shadow: inset 0 0 0 2rem rgb(255 255 255 / 0.04);
}
.call-actions button:focus-visible {
  outline: 2px solid var(--call-action-color);
  outline-offset: 2px;
}
</style>
