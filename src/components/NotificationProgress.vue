<script setup>
defineProps({ mode: { type: String, default: "bar" } });
const circumference = 2 * Math.PI * 7;
</script>
<template>
  <div v-if="mode === 'bar'" class="notification-progress" style="background: var(--progress-background)">
    <div class="w-0 h-full animate-progressbar" style="background: var(--progress-color)" />
  </div>
  <div v-else-if="mode === 'circle'" class="notification-timer">
    <svg class="size-[1.125rem] -rotate-90" viewBox="0 0 18 18" aria-hidden="true">
      <circle r="7" cx="9" cy="9" fill="none" stroke-width="2" style="stroke: var(--progress-background)" />
      <circle r="7" cx="9" cy="9" fill="none" stroke-width="2"
        :stroke-dasharray="circumference" :stroke-dashoffset="circumference"
        :style="{ '--total-progress': 0, '--minimum-progress': circumference, stroke: 'var(--progress-color)' }"
        class="animate-progresscircle" />
    </svg>
  </div>
  <template v-else-if="mode === 'icon'">
    <svg class="notification-icon-progress" viewBox="0 0 40 40" aria-hidden="true">
      <rect class="notification-icon-track" x="1" y="1" width="38" height="38" rx="7" />
    </svg>
    <svg class="notification-icon-progress notification-icon-countdown" viewBox="0 0 40 40" aria-hidden="true">
      <rect x="1" y="1" width="38" height="38" rx="7" />
    </svg>
  </template>
</template>

<style>
.notification-icon-progress {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.notification-icon-progress rect {
  fill: none;
  stroke-width: 1.5;
}

.notification-icon-track {
  stroke: var(--progress-background);
}

.notification-icon-countdown {
  stroke: var(--progress-color);
  clip-path: inset(0 0 0 0);
  animation: notification-icon-countdown var(--timeout, 5s) linear forwards;
}

@keyframes notification-icon-countdown {
  to { clip-path: inset(100% 0 0 0); }
}

.notification-progress {
  position: absolute;
  right: 1rem;
  bottom: 0.5rem;
  left: calc(1.75rem + max(2.5rem, var(--icon-size)));
  height: 0.125rem;
  overflow: hidden;
  border-radius: 999px;
}

.notification-timer {
  position: absolute;
  top: 1.125rem;
  right: 1rem;
}
</style>
