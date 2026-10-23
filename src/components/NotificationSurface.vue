<script setup>
defineProps({ as: { type: String, default: "div" } });
</script>

<template>
  <component :is="as" class="notification-card"><slot /></component>
</template>

<style>
.notification-card {
  --card-radius: 0.625rem;
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  width: 21rem;
  max-width: 100%;
  padding: 1rem;
  overflow: visible;
  border: 1px solid var(--border-color, transparent);
  border-radius: var(--card-radius);
  background: var(--background);
  background-clip: padding-box;
  box-shadow: 0 0.375rem 1rem rgb(0 0 0 / 0.16);
}

/* Só gradientes usam máscara. A borda real define as curvas interna e externa,
   sem escala ou recorte adicional sobre o arredondamento. */
.notification-card::before {
  content: "";
  position: absolute;
  inset: -1px;
  border: 1px solid transparent;
  border-radius: inherit;
  background: var(--border-image, none) border-box;
  -webkit-mask: linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0) border-box;
  -webkit-mask-composite: xor;
  mask: linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0) border-box;
  mask-composite: exclude;
  pointer-events: none;
}
</style>
