<script setup>
import { ref } from "vue";
import { theme } from "@stores/theme";
import Container from "./Container.vue";

defineProps({
  label: {},
  modelValue: {},
  placeholder: {},
  type: { default: "text" },
  disabled: { type: Boolean, default: false },
  number: { type: Boolean, default: false },
  max: { default: 255 },
  maska: {},
  maskaTokens: {},
});
const emit = defineEmits(["update:modelValue"]);
const inputRef = ref(null);

function onInput(event) {
  emit("update:modelValue", event.target.value);
}

defineExpose({ focus: () => inputRef.value?.focus?.() });
</script>

<template>
  <Container
    :class="[
      'relative transition',
      theme.grayscale ? 'focus-within:ring-white' : 'focus-within:ring-main',
    ]"
  >
    <label
      class="absolute top-3 left-5 text-white/50 text-xs pointer-events-none"
    >
      {{ label }}
    </label>
    <input
      ref="inputRef"
      v-maska="maska || (number ? '0' : undefined)"
      :type="type"
      class="w-full pt-7 pb-3 px-5 bg-transparent placeholder:text-white/50"
      :placeholder="placeholder"
      :value="modelValue"
      :disabled="disabled"
      :maxlength="max"
      :data-maska-tokens="
        maskaTokens || (number ? '0:[0-9]:multiple' : undefined)
      "
      @input="onInput"
    />
  </Container>
</template>
