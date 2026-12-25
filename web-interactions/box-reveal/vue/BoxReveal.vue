<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue';
import gsap from 'gsap';
// boxReveal() is the function from the HTML tab
defineProps({ paragraphs: Array });
const root = ref(null); let stop;
onMounted(() => { stop = boxReveal(root.value); });
onBeforeUnmount(() => stop && stop());
</script>

<template>
  <section ref="root" class="box-reveal">
    <div class="mf-stick">
      <div class="mf-body">
        <p v-for="(p, i) in paragraphs" :key="i">{{ p }}</p>
      </div>
    </div>
  </section>
</template>
