<script setup>
import { nextTick, onMounted, onBeforeUnmount, ref } from "vue";
import { useNuiEvent } from "@composables/useNuiEvent";
import { callSettings } from "@stores/calls";
import registerCallTheme from "@utils/registerCallTheme";
import CallItem from "@components/CallItem.vue";
const viewport = ref(null);

useNuiEvent("Call", (payload) => {
  const call = payload?.Call;
  const total = payload?.Total;
  if (!call || typeof call !== "object") return;

  if (Number.isFinite(total) && total > 0) callSettings.total = Math.min(100, Math.max(1, Math.floor(total)));
  callSettings.create({
    tag: call.Code,
    title: call.Title,
    location: call.Street,
    username: call.Name,
    vehicle: call.Vehicle,
    phone: call.Phone,
    coords: call.Coords,
    theme: payload.Theme,
    overrides: call.Theme,
    timeout: call.Timer,
  });
});

useNuiEvent("OpenCalls", () => {
  callSettings.clearPopups();
  callSettings.display = true;
  nextTick(() => { if (viewport.value) viewport.value.scrollTop = 0; });
});

const handleKeydown = (event) => {
  if (callSettings.display && event.key === "Escape") callSettings.close();
};

onMounted(() => {
  registerCallTheme();
  document.addEventListener("keydown", handleKeydown);
});

onBeforeUnmount(() => document.removeEventListener("keydown", handleKeydown));
</script>

<template>
  <div
    v-if="callSettings.display"
    class="absolute inset-0 z-[1000] pointer-events-none"
    :style="callSettings.styles"
  >
    <div
      ref="viewport"
      :class="[
        'call-viewport absolute inset-y-10 w-80 overflow-hidden pr-1 scrollbar-hide',
        {
          'overflow-y-auto pointer-events-auto': callSettings.display,
        },
      ]"
    >
      <Transition name="call-fade" mode="out-in">
        <TransitionGroup
          name="calls"
          tag="div"
          class="call-list z-[999] w-full space-y-3"
          appear
        >
          <CallItem
            v-for="call in callSettings.calls"
            :key="call.id"
            :toast="call"
          />
        </TransitionGroup>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.call-viewport {
  display: flex;
  flex-direction: column;
  right: var(--notification-right-inset, 1.5rem);
  max-width: calc(100% - var(--notification-right-inset, 1.5rem) - 1.5rem);
}
.call-list { flex-shrink: 0; margin-block: auto; }
.call-fade-enter-active,
.call-fade-leave-active {
  transition: opacity 0.1s cubic-bezier(0.4, 0, 0.2, 1);
}

.call-fade-enter-from,
.call-fade-leave-to {
  opacity: 0;
}

.calls-enter-active,
.calls-leave-active,
.calls-move {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.calls-enter-from,
.calls-leave-to {
  opacity: 0;
  transform: translateX(100%);
}

.calls-leave-active {
  position: absolute;
}
</style>
