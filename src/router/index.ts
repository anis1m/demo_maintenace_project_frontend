
import { createRouter, createWebHistory } from "vue-router";

import Home from "../views/Home.vue";

const router = createRouter({
  history: createWebHistory(),

  routes: [
    {
      path: "/",
      component: Home,

      children: [
        {
          path: "",
          name: "Dashboard",
          component: () => import("../views/Dashboard.vue")
        },
        {
          path: "category",
          name: "Category",
          component: () => import("../views/Category.vue")
        },
        {
          path: "subcategory",
          name: "Subcategory",
          component: () => import("../views/Subcategory.vue")
        },
        {
          path: "tasks",
          name: "Tasks",
          component: () => import("../views/Tasks.vue")
        },
        {
          path: "machines",
          name: "Machines",
          component: () => import("../views/Machines.vue")
        }
      ]
    }
  ]
});

export default router;
