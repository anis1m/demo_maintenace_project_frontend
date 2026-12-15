import { createRouter, createWebHistory } from 'vue-router'

import Home from "../views/Home.vue";
import Category from "../views/Category.vue";
import Subcategory from "../views/Subcategory.vue";

const routes = [
  {
    path: "/",
    component: Home
  },
  {
    path: "/category",
    component: Category
  },
  {
    path: "/subcategory",
    component: Subcategory
  }
];


const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
