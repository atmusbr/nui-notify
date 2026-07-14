<script setup>
import { onMounted, onBeforeUnmount } from "vue";
import { useNuiEvent } from "@composables/useNuiEvent";
import { callSettings } from "@stores/calls";
import registerCallTheme from "@utils/registerCallTheme";
import CallItem from "@components/CallItem.vue";

useNuiEvent("Call", (payload) => {
  // Formato atual: Payload é um objeto com campos em PascalCase, igual ao
  // evento Notify. O array antigo continua aceito durante a migração.
  const legacy = Array.isArray(payload);
  const call = legacy ? payload[0] : (payload?.Call ?? payload);
  const total = legacy ? payload[1] : (payload?.Total ?? payload?.total);
  if (!call || typeof call !== "object") return;

  if (Number.isFinite(total) && total > 0) callSettings.total = total;
  callSettings.create({
    tag: call.Code ?? call.code,
    title: call.Title ?? call.title,
    location: call.Street ?? call.street,
    username: call.Name ?? call.name,
    vehicle: call.Vehicle ?? call.vehicle,
    phone: call.Phone ?? call.phone,
    x: call.X ?? call.x,
    y: call.Y ?? call.y,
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
