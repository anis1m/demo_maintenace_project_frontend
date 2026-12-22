<script setup lang="ts">
import { ref, onMounted, reactive, watch, inject } from 'vue'
import {
  getAllCategories,
  createCategory,
  getSingleCategory,
  deleteSingleCategory,
  updateCategory,
  getCategoriesDropdown,
} from '../services/categoryService'
import type { Category, CategoryForm } from '../types/category'
import '../assets/styles/Form.css'
import '../assets/styles/Category.css'
import { useToast } from 'vue-toast-notification'
import BaseTable from '../components/BaseTable.vue'
import { useRoute, useRouter } from 'vue-router'
import { ScrollContextKey } from '../context/scrollContext.ts'
import Multiselect from '@vueform/multiselect'
import '@vueform/multiselect/themes/default.css'
import type { Machine, MachineForm } from '../types/machine.ts'
import {
  createMachine,
  deleteSingleMachine,
  getAllMachines,
  getSingleMachine,
  updateMachine,
} from '../services/machineService.ts'
import type { TaskForm } from '../types/task.ts'

const toast = useToast()

const categories = ref<Category[]>([])
const refresh = ref<boolean>(false)
const machines = ref<Machine[]>([])

const columns = [
  { key: 'id', label: 'Machine ID' },
  { key: 'name', label: 'Machine Name' },
  { key: 'description', label: 'Description' },
  { key: 'categoryName', label: 'Category' },
]

const route = useRoute()
const router = useRouter()

const initialForm = (): MachineForm => ({
  id: 0,
  name: '',
  categoryId: 0,
  description: '',
  tasks: [],
})

const scrollToTop = inject(ScrollContextKey)

const form = reactive<MachineForm>(initialForm())

function addTask(): void {
  form.tasks.unshift({
    id: 0,
    name: '',
    description: '',
    taskdatetype: null,
    taskdatevalue: null,
    completed_date: null,
  })
}

function removeTask(i: number): void {
  form.tasks.splice(i, 1)
}

const fetchCategories = async () => {
  try {
    const result = await getCategoriesDropdown()
    categories.value = result.data ?? []
  } catch (error) {
    console.error(error)
  }
}

const handleTaskDateInput = (event: Event, task: TaskForm) => {
  const input = event.target as HTMLInputElement

  // Allow only digits and maximum 3 characters
  const value = input.value.replace(/\D/g, '').slice(0, 3)

  // Update displayed input
  input.value = value

  // Update task property
  task.taskdatevalue = value === '' ? null : Number(value)
}

const fetchMachines = async () => {
  try {
    const result = await getAllMachines()
    machines.value = result.data ?? []
  } catch (error) {
    console.error(error)
  }
}

const fetchSingleMachine = async (id: string) => {
  try {
    const result = await getSingleMachine(id)
    console.log(result.data)
    Object.assign(form, result.data)
    if (scrollToTop) scrollToTop()
  } catch (error) {
    console.error(error)
  }
}

const deleteMachine = async (id: string) => {
  try {
    const result = await deleteSingleMachine(id)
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

onMounted(fetchCategories)
watch(refresh, fetchMachines, { immediate: true })

async function handleSubmit() {
  try {
    let response = null
    if (form.id) {
      response = await updateMachine(form)
    } else {
      response = await createMachine(form)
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
}
</script>

<template>
  <div class="category-page">
    <div class="category-card">
      <!-- Header -->
      <div class="form-header">
        <div class="header-icon">
          <i class="bi bi-folder-plus"></i>
        </div>

        <div>
          <h2 v-if="form.id">Update Machine</h2>
          <h2 v-else>Add Machine</h2>
          <p>Create and manage your task categories.</p>
        </div>
      </div>

      <div class="form-divider"></div>

      <!-- Form -->
      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <label for="name">Machine Name <span>*</span></label>
          <input
            id="name"
            v-model.trim="form.name"
            type="text"
            placeholder="Enter Machine name"
            required
            maxlength="200"
          />
        </div>
        <div class="form-group">
          <label for="name">Category <span>*</span></label>
          <Multiselect
            v-model="form.categoryId"
            :options="categories"
            mode="single"
            value-prop="id"
            label="name"
            track-by="name"
            placeholder="Select category"
            :searchable="true"
          />
        </div>

        <div class="form-group">
          <label for="description">Description</label>
          <textarea
            id="description"
            v-model.trim="form.description"
            placeholder="Enter Machine description..."
            rows="4"
            maxlength="500"
          ></textarea>
        </div>

        <p>
          Add Tasks <i @click="addTask" class="bi bi-plus-circle-fill" style="cursor: pointer"></i>
        </p>

        <div v-for="(task, index) in form.tasks" :key="index">
          <div>
            <i
              @click="removeTask(index)"
              style="float: inline-end; cursor: pointer"
              class="bi bi-dash-circle-fill"
            ></i>
            <div class="form-group">
              <label for="task.name">Name <span>*</span></label>
              <input
                id="task.name"
                v-model.trim="task.name"
                placeholder="Enter Task Name..."
                type="text"
                maxlength="200"
              />
            </div>
            <div class="form-group">
              <label for="task.description">Description</label>
              <textarea
                id="task.description"
                v-model.trim="task.description"
                placeholder="Enter Task Description..."
                rows="4"
                maxlength="500"
              ></textarea>
            </div>
            <div class="form-group">
              <label for="task.taskdatetype">Task Date Type <span>*</span></label>
              <select id="task.taskdatetype" required v-model="task.taskdatetype">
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
                :value="task.taskdatevalue ?? ''"
                @input="handleTaskDateInput($event, task)"
                placeholder="Enter Task Date Value"
              />
            </div>

            <div class="form-group">
              <label for="task.completed_date">Completion Date</label>
              <input
                id="task.completed_date"
                v-model="task.completed_date"
                placeholder="Enter Last Completion Date..."
                type="date"
              />
            </div>
          </div>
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
      :data="machines"
      :edit="fetchSingleMachine"
      :delete="deleteMachine"
    />
  </div>
</template>
