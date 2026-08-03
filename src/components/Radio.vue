<script setup>
import { theme } from "@stores/theme";

const props = defineProps({
  modelValue: {},
  options: { default: () => [] },
  disabled: { type: Boolean, default: false },
});
const emit = defineEmits(["update:modelValue"]);

const select = (value) => {
  if (!props.disabled) emit("update:modelValue", value);
};
</script>

<template>
  <div class="flex flex-col gap-2.5">
    <button
      v-for="opt in options"
      :key="opt.Value"
      type="button"
      :disabled="disabled"
      @click="select(opt.Value)"
      class="flex items-center gap-2.5 text-left disabled:opacity-50 disabled:cursor-default cursor-pointer"
    >
      <span
        :class="[
          'size-5 rounded-full ring-1 flex items-center justify-center transition-colors',
          modelValue === opt.Value
            ? theme.grayscale
              ? 'ring-white'
              : 'ring-main'
            : 'ring-white/15',
        ]"
      >
        <span
          v-if="modelValue === opt.Value"
          :class="[
            'size-2.5 rounded-full',
            theme.grayscale ? 'bg-white' : 'bg-main',
          ]"
        ></span>
      </span>
      <span class="text-sm text-white/80">{{ opt.Label }}</span>
    </button>
  </div>
</template>
