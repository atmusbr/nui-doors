<script setup>
import { theme } from "@stores/theme";

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
});
const emit = defineEmits(["update:modelValue"]);

const toggle = () => {
  if (!props.disabled) emit("update:modelValue", !props.modelValue);
};
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="modelValue"
    :disabled="disabled"
    @click="toggle"
    :class="[
      'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors',
      disabled ? 'opacity-50 cursor-default' : 'cursor-pointer',
      modelValue ? (theme.grayscale ? 'bg-white' : 'bg-main') : 'bg-white/15',
    ]"
  >
    <span
      :class="[
        'inline-block h-4 w-4 rounded-full transition-transform',
        modelValue ? 'translate-x-6' : 'translate-x-1',
        theme.grayscale && modelValue ? 'bg-from' : 'bg-white',
      ]"
    ></span>
  </button>
</template>
