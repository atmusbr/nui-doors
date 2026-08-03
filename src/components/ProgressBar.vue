<script setup>
import { computed } from "vue";
import { theme } from "@stores/theme";

const props = defineProps({
  value: { default: 0 },
  max: { default: 100 },
});

const percent = computed(() =>
  Math.min(100, Math.max(0, (Number(props.value) / (props.max || 1)) * 100)),
);
</script>

<template>
  <div class="w-full h-2 rounded-full bg-white/10 overflow-hidden">
    <div
      :class="[
        'h-full rounded-full transition-all duration-300',
        theme.grayscale ? 'bg-white' : 'bg-main',
      ]"
      :style="{ width: percent + '%' }"
    ></div>
  </div>
</template>
