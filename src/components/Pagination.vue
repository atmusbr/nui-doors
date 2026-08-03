<script setup>
import { computed } from "vue";
import { theme } from "@stores/theme";
import ChevronLeft from "@icons/ChevronLeft.vue";
import ChevronRight from "@icons/ChevronRight.vue";

const props = defineProps({
  modelValue: { default: 1 },
  total: { default: 1 },
});
const emit = defineEmits(["update:modelValue"]);

const pages = computed(() =>
  Array.from({ length: props.total }, (_, i) => i + 1),
);

const go = (page) => {
  if (page >= 1 && page <= props.total && page !== props.modelValue)
    emit("update:modelValue", page);
};

const navClass =
  "size-8 rounded-md flex items-center justify-center bg-white/[0.025] ring-1 ring-white/5 hover:bg-white/5 disabled:opacity-40 disabled:cursor-default transition-colors";
</script>

<template>
  <div class="flex items-center gap-1.5">
    <button
      type="button"
      :class="navClass"
      :disabled="modelValue <= 1"
      @click="go(modelValue - 1)"
    >
      <ChevronLeft class="size-4" />
    </button>

    <button
      v-for="page in pages"
      :key="page"
      type="button"
      @click="go(page)"
      :class="[
        'size-8 rounded-md text-sm transition-colors',
        page === modelValue
          ? theme.grayscale
            ? 'bg-white text-from'
            : 'bg-main text-mainText'
          : 'bg-white/[0.025] ring-1 ring-white/5 hover:bg-white/5',
      ]"
    >
      {{ page }}
    </button>

    <button
      type="button"
      :class="navClass"
      :disabled="modelValue >= total"
      @click="go(modelValue + 1)"
    >
      <ChevronRight class="size-4" />
    </button>
  </div>
</template>
