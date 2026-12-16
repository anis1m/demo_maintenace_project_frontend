<script setup lang="ts">
import Sidebar from "../components/Sidebar.vue";
import "../assets/styles/Home.css"
import { ref, provide } from "vue";
import { ScrollContextKey } from "../context/scrollContext";

const containerRef = ref<HTMLElement | null>(null);

const scrollToTop = ():void => {
  containerRef.value?.scrollTo({
    top: 0,
    behavior: "smooth",
  });
};

provide(ScrollContextKey, scrollToTop);
</script>

<template>
  <div class="app-layout">

    <Sidebar />

    <main class="main-content" ref="containerRef">
      <RouterView />
    </main>

  </div>
</template>