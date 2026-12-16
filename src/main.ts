import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import "bootstrap-icons/font/bootstrap-icons.css";
import "vue-toast-notification/dist/theme-default.css";
import VueToast from "vue-toast-notification";

const app = createApp(App);

app.use(createPinia());
app.use(router);
app.use(VueToast);
app.mount('#app');
