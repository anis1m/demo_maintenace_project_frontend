
<script setup lang="ts">
import { computed } from "vue";
import "../assets/styles/BaseTable.css"

interface TableColumn {
  key: string;
  label: string;
  align?: "left" | "center" | "right";
}

const props = defineProps<{
  columns: TableColumn[];
  data: Record<string, any>[];
  loading?: boolean;
}>();

const hasData = computed(() => props.data.length > 0);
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
          <td :colspan="columns.length" class="message">
            Loading...
          </td>
        </tr>

        <tr v-else-if="!hasData">
          <td :colspan="columns.length" class="message">
            No records found
          </td>
        </tr>

        <tr v-else v-for="(row, index) in data" :key="index">
          <td
            v-for="column in columns"
            :key="column.key"
            :style="{ textAlign: column.align || 'left' }"
          >
            {{ row[column.key] }}
          </td>
          <td title="Edit" class="table-action"><i class="bi bi-pen"/></td>
          <td title="Delete" class="table-action"><i class="bi bi-trash"/></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>


