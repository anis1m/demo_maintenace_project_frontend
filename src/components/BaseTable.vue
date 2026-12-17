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
  action?: (id: string) => void
}>()

const hasData = computed(() => props.data.length > 0)
const router = useRouter()

function redirect(id: string) {
  router.push({
    name: 'Category',
    params: {
      id: id,
    },
  })
}

function handleDelete(id: string) {
  Swal.fire({
    title: 'Are you sure',
    showConfirmButton: true,
    showCancelButton: true,
  }).then((res) => {
    if (res.isConfirmed) {
      if (props.action) props.action(id)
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
          <th colspan="2">Action</th>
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
          <td @click="redirect(row.id)" title="Edit" class="table-action">
            <i class="bi bi-pen" />
          </td>
          <td @click="handleDelete(row.id)" title="Delete" class="table-action">
            <i class="bi bi-trash" />
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
