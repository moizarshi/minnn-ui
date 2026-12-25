<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue';
import gsap from 'gsap';
// countLoader() is the function from the HTML tab
const emit = defineEmits(['lift']);
const root = ref(null); let stop;
onMounted(() => { stop = countLoader(root.value, { onLift: () => emit('lift') }); });
onBeforeUnmount(() => stop && stop());
</script>

<template>
  <div ref="root" class="count-loader" role="status" aria-label="Loading" />
</template>
