<script setup>
import { onMounted, onBeforeUnmount } from "vue";
import { useNuiEvent } from "@composables/useNuiEvent";
import { callSettings } from "@stores/calls";
import registerCallTheme from "@utils/registerCallTheme";
import CallItem from "@components/CallItem.vue";

useNuiEvent("Call", (payload) => {
  const call = payload?.Call;
  const total = payload?.Total;
  if (!call || typeof call !== "object") return;

  if (Number.isFinite(total) && total > 0) callSettings.total = total;
  callSettings.create({
    tag: call.Code,
    title: call.Title,
    location: call.Street,
    username: call.Name,
    vehicle: call.Vehicle,
    phone: call.Phone,
    coords: call.Coords,
  });
});

useNuiEvent("OpenCalls", () => {
  callSettings.display = true;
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
    class="absolute inset-0 z-[1000] pointer-events-none"
    :style="callSettings.styles"
  >
    <div
      :class="[
        'absolute inset-y-10 right-6 w-72 overflow-hidden pr-1 scrollbar-hide',
        {
          'overflow-y-auto pointer-events-auto': callSettings.display,
        },
      ]"
    >
      <Transition name="call-fade" mode="out-in">
        <TransitionGroup
          name="calls"
          tag="div"
          class="absolute top-1/2 z-[999] max-h-full -translate-y-1/2 space-y-4"
          appear
        >
          <CallItem
            v-for="call in callSettings.display
              ? callSettings.calls
              : callSettings.toasts"
            :key="call.id"
            :toast="call"
          />
        </TransitionGroup>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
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
