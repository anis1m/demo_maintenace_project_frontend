<script setup lang="ts">
import { ref, onMounted, reactive, watch, inject } from 'vue'

import { useToast } from 'vue-toast-notification'
import BaseTable from '../components/BaseTable.vue'
import { useRoute, useRouter } from 'vue-router'

import '@vueform/multiselect/themes/default.css'
import type { Machine, MachineForm } from '../types/machine.ts'
import {
  createMachine,
  deleteSingleMachine,
  getAllMachines,
  getSingleMachine,
  updateMachine,
} from '../services/machineService.ts'
import '../assets/styles/Form.css'
import '../assets/styles/Category.css'

const toast = useToast()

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

function redirect(id?: string): void {
  if (id) {
    router.push(`/machines/add/${id}`)
  } else {
    router.push('/machines/add')
  }
}

const fetchMachines = async () => {
  try {
    const result = await getAllMachines()
    machines.value = result.data ?? []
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

watch(refresh, fetchMachines, { immediate: true })
</script>

<template>
  <div class="category-page">
    <button class="btn-submit" @click="redirect()">Add Machine</button>
    <BaseTable :columns="columns" :data="machines" :delete="deleteMachine" :edit="redirect" />
  </div>
</template>

<style scoped>
.btn-submit {
  padding: 11px 20px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
  margin-left: auto;
}
</style>
