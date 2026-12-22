<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import '../assets/styles/BaseTable.css'
import Swal from 'sweetalert2'

interface TableColumn {
  key: string
  label: string
  align?: 'left' | 'center' | 'right'
}

const route = useRoute()

const props = defineProps<{
  columns: TableColumn[]
  data: Record<string, any>[]
  loading?: boolean
  view?: (id: string) => void
  edit?: (id: string) => void
  delete?: (id: string) => void
}>()

const hasData = computed(() => props.data.length > 0)
const router = useRouter()

function handleDelete(id: string) {
  Swal.fire({
    icon: 'question',
    title: 'Are you sure',
    showConfirmButton: true,
    showCancelButton: true,
  }).then((res) => {
    if (res.isConfirmed) {
      if (props.delete) props.delete(id)
    }
  })
}
</script>

<template>
  <div class="table-container">
    <table>
      <thead>
        <tr>
          <th
            v-for="column in columns"
            :key="column.key"
            :style="{ textAlign: column.align || 'left' }"
          >
            {{ column.label }}
          </th>
          <th colspan="3">Action</th>
        </tr>
      </thead>

      <tbody>
        <tr v-if="loading">
          <td :colspan="columns.length" class="message">Loading...</td>
        </tr>

        <tr v-else-if="!hasData">
          <td :colspan="columns.length" class="message">No records found</td>
        </tr>

        <tr v-else v-for="(row, index) in data" :key="index">
          <td
            v-for="column in columns"
            :key="column.key"
            :style="{ textAlign: column.align || 'left' }"
          >
            {{ row[column.key] }}
          </td>

          <td v-if="props.view" @click="props.view(row.id)" title="View" class="table-action">
            <i class="bi bi-eye-fill" />
          </td>

          <td v-if="props.edit" @click="props.edit(row.id)" title="Edit" class="table-action">
            <i class="bi bi-pen-fill" />
          </td>
          <td v-if="props.delete" @click="handleDelete(row.id)" title="Delete" class="table-action">
            <i class="bi bi-trash-fill" />
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
