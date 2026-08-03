<script setup>
import { theme } from "@stores/theme";
import Container from "./Container.vue";

defineProps({
  label: {},
  modelValue: {},
  placeholder: {},
  rows: { default: 4 },
  disabled: { type: Boolean, default: false },
});
const emit = defineEmits(["update:modelValue"]);

function onInput(e) {
  emit("update:modelValue", e.target.value);
}
</script>

<template>
  <Container
    :class="[
      'relative transition overflow-hidden',
      theme.grayscale ? 'focus-within:ring-white' : 'focus-within:ring-main',
    ]"
  >
    <label
      class="absolute top-3 left-5 text-white/50 text-xs pointer-events-none"
      >{{ label }}</label
    >
    <textarea
      :rows="rows"
      class="w-full pt-7 pb-3 px-5 bg-transparent placeholder:text-white/50 resize-none"
      :placeholder="placeholder"
      :value="modelValue"
      @input="onInput"
      :disabled="disabled"
    ></textarea>
  </Container>
</template>
