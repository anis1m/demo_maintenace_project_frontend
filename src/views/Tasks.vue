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
import {
  deleteSingleTask,
  getAllTasks,
  getSingleTask,
  updateTask,
} from '../services/taskService.ts'
import type { Task, TaskForm } from '../types/task.ts'
import Taskpopup from '@/components/Taskpopup.vue'

const toast = useToast()

const tasks = ref<Task[]>([])
const refresh = ref<boolean>(false)
const isopen = ref<boolean>(false)
const taskId = ref<number>(0)
const openform = ref<boolean>(false)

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

const initialForm = (): TaskForm => ({
  id: 0,
  name: '',
  description: '',
  taskdatetype: null,
  taskdatevalue: null,
  completed_date: null,
  markascompleted: false,
})

const scrollToTop = inject(ScrollContextKey)

const fetchSingleTask = async (id: string) => {
  try {
    const result = await getSingleTask(Number(id))
    Object.assign(form, result.data?.tasks)
    openform.value = true
    if (scrollToTop) scrollToTop()
  } catch (error) {
    console.error(error)
  }
}

const form = reactive<TaskForm>(initialForm())

const fetchtasks = async () => {
  try {
    const result = await getAllTasks()
    tasks.value = result.data ?? []
  } catch (error) {
    console.error(error)
  }
}

const handleTaskDateInput = (event: Event) => {
  const input = event.target as HTMLInputElement

  // Allow only digits and maximum 3 characters
  const value = input.value.replace(/\D/g, '').slice(0, 3)

  // Update displayed input
  input.value = value

  // Update task property
  form.taskdatevalue = value === '' ? null : Number(value)
}

const deleteTask = async (id: string) => {
  try {
    const result = await deleteSingleTask(id)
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
    if (form.id) {
      const response = await updateTask(form)

      if (response.success) {
        if (response.message) toast.success(response.message)
        refresh.value = !refresh.value
      } else {
        if (response.message) toast.error(response.message)
      }

      resetForm()
    }
  } catch (error) {
    if (error) toast.error(String(error))
  }
}

function resetForm() {
  Object.assign(form, initialForm())
  openform.value = false
}
</script>

<template>
  <div class="category-page">
    <div class="category-card" v-if="openform">
      <div class="form-header">
        <div class="header-icon">
          <i class="bi bi-folder-plus"></i>
        </div>

        <div>
          <h2 v-if="form.id">Update Task</h2>
          <p>Create and manage your task categories.</p>
        </div>
      </div>

      <div class="form-divider"></div>

      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <label for="task.name">Name <span>*</span></label>
          <input
            id="task.name"
            v-model.trim="form.name"
            placeholder="Enter Task Name..."
            type="text"
            maxlength="200"
            required
          />
        </div>
        <div class="form-group">
          <label for="task.description">Description</label>
          <textarea
            id="task.description"
            v-model.trim="form.description"
            placeholder="Enter Task Description..."
            rows="4"
            maxlength="500"
          ></textarea>
        </div>
        <div class="form-group">
          <label for="task.taskdatetype">Task Date Type <span>*</span></label>
          <select id="task.taskdatetype" required v-model="form.taskdatetype">
            <option value="">Select Date Type</option>
            <option value="Day">Day</option>
            <option value="Month">Month</option>
            <option value="Year">Year</option>
          </select>
        </div>
        <div class="form-group">
          <label for="task.taskdatevalue">Task Date Value <span>*</span></label>
          <input
            type="text"
            inputmode="numeric"
            maxlength="3"
            id="task.taskdatevalue"
            :value="form.taskdatevalue ?? ''"
            @input="handleTaskDateInput"
            placeholder="Enter Task Date Value"
            required
          />
        </div>

        <div class="form-group">
          <label for="task.completed_date">Completion Date <span>*</span></label>
          <input
            id="task.completed_date"
            v-model="form.completed_date"
            placeholder="Enter Last Completion Date..."
            type="date"
            required
          />
        </div>
        <!-- Actions -->
        <div class="form-actions">
          <button type="button" class="btn-cancel" @click="resetForm">Cancel</button>

          <button type="submit" class="btn-submit">
            <i :class="form.id ? 'bi bi-pen' : 'bi bi-plus-lg'"></i>
            {{ form.id ? 'Update ' : 'Save ' }}
          </button>
        </div>
      </form>
    </div>
    <BaseTable
      :columns="columns"
      :data="tasks"
      :view="viewtask"
      :edit="fetchSingleTask"
      :delete="deleteTask"
    />
    <Taskpopup :isopen="isopen" @close="isopen = false" :taskId="taskId" />
  </div>
</template>
