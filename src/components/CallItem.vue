<script setup>
import { callSettings } from "@stores/calls";
import LocationIcon from "@icons/Location.vue";
import PhoneIcon from "@icons/Phone.vue";
import PersonIcon from "@icons/Person.vue";
import CarIcon from "@icons/Car.vue";

defineProps({ toast: { type: Object, required: true } });
</script>

<template>
  <div
    class="relative flex w-72 min-w-72 max-w-72 items-stretch overflow-hidden rounded-md bg-default"
  >
    <div
      class="pointer-events-none absolute left-0 top-0 z-0 size-full opacity-50"
    >
      <div
        class="absolute -left-24 -top-28 size-48 opacity-40"
        :class="callSettings.grayscale
          ? 'bg-shadow-circle-grayscale'
          : 'bg-shadow-circle'"
      />
      <div
        class="absolute -left-12 -top-14 size-48 opacity-20"
        :class="callSettings.grayscale
          ? 'bg-shadow-circle-grayscale'
          : 'bg-shadow-circle'"
      />
      <div
        class="absolute -bottom-12 -right-7 size-44 opacity-25"
        :class="callSettings.grayscale
          ? 'bg-shadow-circle-grayscale'
          : 'bg-shadow-circle'"
      />
      <div
        class="absolute -bottom-16 -right-14 size-48 opacity-15"
        :class="callSettings.grayscale
          ? 'bg-shadow-circle-grayscale'
          : 'bg-shadow-circle'"
      />
    </div>

    <div
      class="relative flex flex-1 flex-col items-start overflow-hidden px-5 py-4 text-sm font-medium"
    >
      <div
        class="rounded px-1.5 py-0.5 uppercase tracking-widest"
        :class="callSettings.grayscale
          ? 'bg-white text-black'
          : 'bg-main text-mainText'"
      >
        {{ toast.tag }}
      </div>
      <h1 class="mt-2 text-base font-medium">{{ toast.title }}</h1>
      <div
        v-if="toast.username"
        class="mt-2 flex w-full items-center gap-2 text-white/50"
      >
        <PersonIcon class="size-3 min-h-3 min-w-3" />
        <p class="flex-1 truncate">{{ toast.username }}</p>
      </div>
      <div
        v-if="toast.vehicle"
        class="mt-2 flex w-full items-center gap-2 text-white/50"
      >
        <CarIcon class="size-3 min-h-3 min-w-3" />
        <p class="flex-1 truncate">{{ toast.vehicle }}</p>
      </div>
      <div class="mt-1 flex w-full items-center justify-between gap-4">
        <div class="flex flex-1 items-center gap-2 overflow-hidden text-white/50">
          <LocationIcon class="size-3 min-h-3 min-w-3" />
          <p class="flex-1 truncate">{{ toast.location }}</p>
        </div>
        <p class="whitespace-nowrap font-normal text-white/50">{{ toast.time }}</p>
      </div>
    </div>

    <div
      v-if="callSettings.display"
      class="relative flex w-11 min-w-11 flex-col items-stretch"
    >
      <button
        class="flex flex-1 items-center justify-center bg-black/20"
        @click="callSettings.waypoint(toast.x, toast.y)"
      >
        <LocationIcon class="size-5" />
      </button>
      <button
        v-if="toast.phone"
        class="flex flex-1 items-center justify-center bg-black/20"
        @click="callSettings.phone(toast.phone)"
      >
        <PhoneIcon class="size-5" />
      </button>
    </div>
  </div>
</template>
