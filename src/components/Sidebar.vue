<script setup lang="ts">
import { ref, computed } from "vue";
import { useRoute } from "vue-router";
import "../assets/styles/Sidebar.css"

const route = useRoute();

const isMasterOpen = ref(
  ["/category", "/subcategory", "/tasks", "/machines"].includes(route.path)
);

const isMasterActive = computed(() =>
  ["/category", "/subcategory", "/tasks", "/machines"].includes(route.path)
);

const toggleMaster = () => {
  isMasterOpen.value = !isMasterOpen.value;
};
</script>

<template>
  <aside class="sidebar">

    <!-- Logo -->
    <div class="sidebar-logo">
      <div class="logo-icon">A</div>
      <span>Machine Maintenance</span>
    </div>

    <!-- Navigation -->
    <nav class="sidebar-nav">

      <p class="menu-heading">MENU</p>

      <!-- Dashboard -->
      <RouterLink to="/" class="nav-link">
        <span class="nav-icon">▦</span>
        <span>Dashboard</span>
      </RouterLink>

      <!-- Master Menu -->
      <button
        class="nav-link master-toggle"
        :class="{ active: isMasterActive }"
        @click="toggleMaster"
      >
        <span class="nav-icon">⚙</span>
        <span>Master</span>

        <span class="arrow" :class="{ rotated: isMasterOpen }">
          ›
        </span>
      </button>

      <!-- Master Submenu -->
      <div v-if="isMasterOpen" class="submenu">

        <RouterLink to="/category" class="submenu-link">
          Category
        </RouterLink>

        <RouterLink to="/subcategory" class="submenu-link">
          Subcategory
        </RouterLink>

        <RouterLink to="/tasks" class="submenu-link">
          Tasks
        </RouterLink>

        <RouterLink to="/machines" class="submenu-link">
          Machines
        </RouterLink>

      </div>

    </nav>
  </aside>
</template>
