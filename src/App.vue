<script setup lang="ts"></script>

<template>
  <div>
    <nav>
      <router-link to="/">Home</router-link>
      <router-link to="/category">Category</router-link>
      <router-link to="/subcategory">Subcategory</router-link>
    </nav>

    <router-view />
  </div>
</template>

<style scoped></style>
