<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue';
import gsap from 'gsap';
// imageTrail() is the function from the HTML tab
const props = defineProps({ images: Array });
const root = ref(null); let stop;
onMounted(() => { stop = imageTrail(root.value, { images: props.images }); });
onBeforeUnmount(() => stop && stop());
</script>

<template>
  <section ref="root" class="image-trail" aria-label="Image trail" />
</template>
