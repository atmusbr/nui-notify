<script setup>
import { useNuiEvent } from "@composables/useNuiEvent";
import { toasts, notify } from "@stores/notifications";

// Circunferência do círculo de progresso (r = 7).
const circumference = 2 * Math.PI * 7;

const positions = [
  "middle-left",
  "middle-right",
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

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

useNuiEvent("Notify", (payload) => {
  const { Title, Message, Timer, Theme, Position, Progress } = payload;
  notify({
    title: Title || "",
    text: Message || "",
    theme: Theme,
    timeout: Timer,
    position: Position,
    progress: Progress,
  });
});
</script>

<template>
  <div class="size-full flex items-center justify-center">
    <TransitionGroup
      v-for="position in positions"
      :key="position"
      :name="position"
      tag="ul"
      :class="[
        'absolute size-full flex flex-col gap-4 z-[999] p-6',
        justifyClass(position),
      ]"
    >
      <li
        v-for="toast in toasts.filter((t) => t.position === position)"
        :key="toast.id"
        class="flex flex-col w-full overflow-hidden"
        :class="alignClass(position)"
        :style="{
          '--background': toast.theme.background,
          '--border': toast.theme.border,
          '--icon-background': toast.theme.icon.background,
          '--title': toast.theme.title,
          '--text': toast.theme.text,
          '--bold': toast.theme.bold,
          '--progress-background': toast.theme.progress.background,
          '--progress-color': toast.theme.progress.color,
          '--icon-size': toast.theme.icon.size,
          '--timeout': `${toast.timeout}ms`,
        }"
      >
        <div
          class="relative overflow-hidden max-w-96 flex items-start gap-4 px-6 py-5 rounded-md border-solid"
          :class="{ 'pb-6': toast.progress == 'bar' }"
          :style="{
            background: 'var(--background)',
            borderColor: 'var(--border)',
            'border-left-width': toast.progress == 'circle' ? '0.1875rem' : '0',
          }"
        >
          <div
            class="relative shrink-0 rounded-md flex items-center justify-center notification-icon"
            :style="{ width: 'var(--icon-size)', height: 'var(--icon-size)' }"
          >
            <img
              :src="`./icons/${toast.theme.icon.image}.png`"
              class="size-full"
            />
          </div>
          <div>
            <h1
              v-if="toast.title"
              class="font-medium text-[var(--title)]"
              :class="{ 'pr-6': toast.progress == 'circle' }"
            >
              {{ toast.title }}
            </h1>
            <p
              v-if="toast.text"
              class="text-xs text-[var(--text)] [&>b]:text-[var(--bold)]"
              v-html="toast.text"
            ></p>
          </div>
          <div
            v-if="toast.progress == 'bar'"
            class="absolute bottom-0 left-0 w-full h-1"
            style="background: var(--progress-background)"
          >
            <div
              class="w-0 h-full animate-progressbar"
              style="background: var(--progress-color)"
            ></div>
          </div>
          <div
            v-if="toast.progress == 'circle'"
            class="absolute top-6 right-6 h-0.5"
          >
            <svg class="size-[1.125rem] -rotate-90" viewBox="0 0 18 18">
              <circle
                r="7"
                cx="9"
                cy="9"
                fill="transparent"
                stroke-width="2"
                style="stroke: var(--progress-background)"
              />
              <circle
                r="7"
                cx="9"
                cy="9"
                fill="transparent"
                stroke-width="2"
                :stroke-dasharray="circumference"
                :stroke-dashoffset="circumference"
                :style="{
                  '--total-progress': 0,
                  '--minimum-progress': circumference,
                  stroke: 'var(--progress-color)',
                }"
                class="transition-all animate-progresscircle"
              />
            </svg>
          </div>
        </div>
      </li>
    </TransitionGroup>
  </div>
</template>
