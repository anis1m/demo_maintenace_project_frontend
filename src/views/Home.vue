<script setup lang="ts">
import Sidebar from "../components/Sidebar.vue";
import "../assets/styles/Home.css"
</script>

<template>
  <div class="app-layout">

    <Sidebar />

    <main class="main-content">
      <RouterView />
    </main>

  </div>
</template>