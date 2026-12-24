import { createRouter, createWebHistory } from 'vue-router'

import Home from '../views/Home.vue'

const router = createRouter({
  history: createWebHistory(),

  routes: [
    {
      path: '/',
      component: Home,

      children: [
        {
          path: '',
          name: 'Dashboard',
          component: () => import('../views/Dashboard.vue'),
        },
        {
          path: 'category',
          name: 'Category',
          component: () => import('../views/Category.vue'),
        },
        {
          path: 'tasklogs',
          name: 'TaskLogs',
          component: () => import('../views/TaskLogs.vue'),
        },
        {
          path: 'tasks',
          name: 'Tasks',
          component: () => import('../views/Tasks.vue'),
        },
        {
          path: 'machines',
          name: 'Machines',
          component: () => import('../views/Machines.vue'),
        },
        {
          path: 'machines/add/:id?',
          name: 'AddMachine',
          component: () => import('../views/AddMachine.vue'),
        },
      ],
    },
  ],
})

export default router
