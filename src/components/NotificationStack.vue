<script setup>
import positions from "@utils/notificationPositions";
defineProps({ items: { type: Array, required: true }, pending: { type: Array, default: () => [] } });
const alignClass = (position) =>
  ({
    "top-left": "items-start",
    "top-center": "items-center",
    "top-right": "items-end",
    "middle-left": "items-start",
    "middle-right": "items-end",
    "bottom-left": "items-start",
    "bottom-center": "items-center",
    "bottom-right": "items-end",
  })[position];

const justifyClass = (position) =>
  ({
    "top-left": "",
    "top-center": "",
    "top-right": "",
    "middle-left": "justify-center",
    "middle-right": "justify-center",
    "bottom-left": "justify-end",
    "bottom-center": "justify-end",
    "bottom-right": "justify-end",
  })[position];


</script>
<template>
  <TransitionGroup v-for="position in positions" :key="position" :name="position" tag="ul"
    :class="['absolute size-full flex flex-col gap-3 z-[999] py-6 pointer-events-none', justifyClass(position)]">
    <li v-for="toast in items.filter((item) => item.position === position)" :key="toast.id"
      class="flex flex-col w-full px-6" :class="alignClass(position)"
      :style="position.endsWith('right') ? { paddingRight: 'calc(var(--notification-right-inset, 1.5rem) + var(--notification-right-space, 0rem))' } : {}">
      <slot :toast="toast" />
    </li>
    <li v-if="pending.some((item) => item.position === position)" :key="`pending-${position}`"
      class="flex flex-col w-full px-6" :class="alignClass(position)"
      :style="position.endsWith('right') ? { paddingRight: 'calc(var(--notification-right-inset, 1.5rem) + var(--notification-right-space, 0rem))' } : {}">
      <span class="notification-queue-count">+{{ pending.filter((item) => item.position === position).length }} na fila</span>
    </li>
  </TransitionGroup>
</template>

<style scoped>
.notification-queue-count {
  padding: 0.25rem 0.5rem;
  border-radius: 0.375rem;
  background: #101216ed;
  color: #CDD0D7;
  font-size: 0.625rem;
  line-height: 1.5;
}
</style>
