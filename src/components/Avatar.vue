<script setup>
import imageError from "@utils/imageError";

defineProps({
  src: {},
  alt: { default: "" },
});
</script>

<template>
  <img
    :src="src"
    :alt="alt"
    @error="imageError"
    class="size-10 rounded-full object-cover ring-1 ring-white/10 bg-white/5"
  />
</template>
