<script setup lang="ts">
import { ref, onMounted, reactive, watch, inject } from 'vue'
import {
  getAllCategories,
  createCategory,
  getSingleCategory,
  deleteSingleCategory,
  updateCategory,
} from '../services/categoryService'
import type { Category, CategoryForm } from '../types/category'
import '../assets/styles/Form.css'
import '../assets/styles/Category.css'
import { useToast } from 'vue-toast-notification'
import BaseTable from '../components/BaseTable.vue'
import { useRoute, useRouter } from 'vue-router'
import { ScrollContextKey } from '../context/scrollContext.ts'
import { getAllTasks } from '../services/taskService.ts'
import type { Task } from '../types/task.ts'
import Taskpopup from '@/components/Taskpopup.vue'

const toast = useToast()

const tasks = ref<Task[]>([])
const refresh = ref<boolean>(false)
const isopen = ref<boolean>(false)
const taskId = ref<number>(0)

const columns = [
  { key: 'id', label: 'Task ID' },
  { key: 'name', label: 'Task Name' },
  { key: 'description', label: 'Task Description' },
  { key: 'machine', label: 'Machine Name' },
  { key: 'taskdatetype', label: 'Date Type' },
  { key: 'taskdatevalue', label: 'Recurring Duration' },
  { key: 'last_completion_date', label: 'Last Completion Date' },
  { key: 'next_due_date', label: 'Next Due Date' },
]

const route = useRoute()
const router = useRouter()

const initialForm = (): CategoryForm => ({
  name: '',
  description: '',
})

const scrollToTop = inject(ScrollContextKey)

const form = reactive<CategoryForm>(initialForm())

const fetchtasks = async () => {
  try {
    const result = await getAllTasks()
    tasks.value = result.data ?? []
  } catch (error) {
    console.error(error)
  }
}

const fetchSingleCategory = async (id: string) => {
  try {
    const result = await getSingleCategory(id)
    Object.assign(form, result.data)
    if (scrollToTop) scrollToTop()
  } catch (error) {
    console.error(error)
  }
}

const deleteCategory = async (id: string) => {
  try {
    const result = await deleteSingleCategory(id)
    if (result.success) {
      if (result.message) toast.success(result.message)
      refresh.value = !refresh.value
    } else {
      if (result.message) toast.error(result.message)
    }
  } catch (error) {
    console.error(error)
  }
}

function viewtask(id: string): void {
  taskId.value = Number(id)
  isopen.value = true
}

watch(refresh, fetchtasks, { immediate: true })

async function handleSubmit() {
  try {
    let response = null
    if (route.params.id) {
      response = await updateCategory({ id: Number(route.params.id ?? '0'), ...form })
    } else {
      response = await createCategory(form)
    }
    if (response.success) {
      if (response.message) toast.success(response.message)
      refresh.value = !refresh.value
    } else {
      if (response.message) toast.error(response.message)
    }
    resetForm()
  } catch (error) {
    if (error) toast.error(String(error))
  }
}

function resetForm() {
  Object.assign(form, initialForm())
  router.push('/category')
}
</script>

<template>
  <div class="category-page">
    <!-- 
    <div class="category-card">
      
      <div class="form-header">
        <div class="header-icon">
          <i class="bi bi-folder-plus"></i>
        </div>

        <div>
          <h2 v-if="route.params.id">Update Category</h2>
          <h2 v-else>Add Category</h2>
          <p>Create and manage your task categories.</p>
        </div>
      </div>

      <div class="form-divider"></div>

      
      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <label for="name">Category Name <span>*</span></label>
          <input
            id="name"
            v-model.trim="form.name"
            type="text"
            placeholder="Enter category name"
            required
          />
        </div>

        <div class="form-group">
          <label for="description">Description</label>
          <textarea
            id="description"
            v-model.trim="form.description"
            placeholder="Enter category description..."
            rows="4"
          ></textarea>
        </div>

        
        <div class="form-actions">
          <button type="button" class="btn-cancel" @click="resetForm">Cancel</button>

          <button type="submit" class="btn-submit">
            <i :class="route.params.id ? 'bi bi-pen' : 'bi bi-plus-lg'"></i>
            {{ route.params.id ? 'Update ' : 'Save ' }}
          </button>
        </div>
      </form> 
    </div>-->
    <BaseTable :columns="columns" :data="tasks" :view="viewtask" />
    <Taskpopup :isopen="isopen" @close="isopen = false" :taskId="taskId" />
  </div>
</template>
