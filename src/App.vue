<script setup>
import { toasts, pendingNotifications } from "@stores/notifications";
import { callSettings } from "@stores/calls";
import useNotificationEvents from "@composables/useNotificationEvents";
import CallNotifications from "@components/CallNotifications.vue";
import NotificationStack from "@components/NotificationStack.vue";
import NotificationToast from "@components/NotificationToast.vue";
import VehicleLock from "@components/VehicleLock.vue";
import CallItem from "@components/CallItem.vue";

useNotificationEvents();
</script>

<template>
  <div class="size-full flex items-center justify-center"
    :style="{ ...callSettings.styles, '--notification-right-space': callSettings.display ? '21rem' : '0rem' }">
    <CallNotifications />
    <NotificationStack :items="toasts" :pending="pendingNotifications" v-slot="{ toast }">
      <VehicleLock v-if="toast.type === 'vehicle'" :state="toast.state" />
      <CallItem v-else-if="toast.type === 'call'" :toast="toast" compact />
      <NotificationToast v-else :toast="toast" />
    </NotificationStack>
  </div>
</template>
