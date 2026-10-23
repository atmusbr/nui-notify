<script setup>
import { computed } from "vue";
import notificationBorder from "@utils/notificationBorder";
import NotificationSurface from "@components/NotificationSurface.vue";
import NotificationProgress from "@components/NotificationProgress.vue";
const props = defineProps({ toast: { type: Object, required: true } });
const styles = computed(() => {
  const { theme, timeout } = props.toast;
  return {
    "--background": theme.background,
    ...notificationBorder(theme.border),
    "--icon-background": theme.icon.background,
    "--title": theme.title,
    "--text": theme.text,
    "--bold": theme.bold,
    "--progress-background": theme.progress.background,
    "--progress-color": theme.progress.color,
    "--icon-size": theme.icon.size || "1.5rem",
    "--timeout": `${timeout}ms`,
  };
});
</script>
<template>
  <NotificationSurface
    :style="styles"
    :class="{
      'notification-card--bar': toast.progress === 'bar',
      'notification-card--circle': toast.progress == 'circle',
      'notification-card--icon': toast.progress == 'icon',
    }"
  >
    <div
      class="notification-icon"
    >
      <NotificationProgress v-if="toast.progress === 'icon'" mode="icon" />
      <img
        :src="`./icons/${toast.theme.icon.image}.webp`"
        class="object-contain object-center"
        :style="{ width: 'var(--icon-size)', height: 'var(--icon-size)' }"
        alt=""
      />
    </div>
    <div class="notification-content">
      <h1
        v-if="toast.title"
        class="notification-title"
      >
        {{ toast.title }}
      </h1>
      <p
        v-if="toast.text"
        class="notification-message [&>b]:text-[var(--bold)] [&>b]:font-semibold"
        v-html="toast.text"
      ></p>
    </div>
    <NotificationProgress v-if="toast.progress !== 'icon'" :mode="toast.progress" />
  </NotificationSurface>
</template>

<style>
.notification-icon {
  position: relative;
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: max(2.5rem, var(--icon-size));
  height: max(2.5rem, var(--icon-size));
  border: 1px solid rgb(255 255 255 / 0.07);
  border-radius: 0.5rem;
  background: var(--icon-background);
}

.notification-card--icon .notification-icon {
  border: 0;
}

.notification-card--bar {
  padding-bottom: 1.25rem;
}

.notification-content {
  flex: 1;
  min-width: 0;
  align-self: center;
  overflow-wrap: anywhere;
}

.notification-title {
  max-height: 3rem;
  overflow-y: auto;
  pointer-events: auto;
  color: var(--title);
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.5;
  letter-spacing: 0;
}

.notification-message {
  max-height: min(10rem, calc((100vh - 9rem) / 5 - 5rem));
  overflow-y: auto;
  pointer-events: auto;
  scrollbar-width: none;
  color: var(--text);
  font-size: 0.75rem;
  font-weight: 400;
  line-height: 1.5;
  letter-spacing: 0;
}

.notification-message::-webkit-scrollbar,
.notification-title::-webkit-scrollbar { display: none; }
.notification-message::-webkit-scrollbar-thumb,
.notification-title::-webkit-scrollbar-thumb { background: #ffffff30; border-radius: 3px; }

.notification-title + .notification-message {
  margin-top: 0.25rem;
}

.notification-card--circle .notification-content {
  padding-right: 1.75rem;
}
</style>
