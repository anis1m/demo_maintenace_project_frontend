<script setup lang="ts">
import type { TaskLog, TaskLogForm } from '../types/tasklog'
import { getSingleTask } from '../services/taskService'
import type { Category } from '../types/category'
import type { Machine } from '../types/machine'
import type { Task } from '../types/task'
import { ref, watch, reactive, computed } from 'vue'
import { getTaskLogsByDateRange } from '../services/tasklogservice'

const props = defineProps<{
  isopen: boolean
  taskId: number
}>()

const task = ref<{
  tasks: Task
  machines: Machine
  categories: Category
}>()

const emit = defineEmits(['close'])

const openform = ref<boolean>(false)
const opentasklogtable = ref<boolean>(false)
const tasklogs = ref<TaskLog[]>([])

const initialForm = (): TaskLogForm => ({
  taskId: 0,
  startDate: '',
  endDate: '',
})

const form = reactive<TaskLogForm>(initialForm())

async function fetchTask(id: number) {
  try {
    const getTask = await getSingleTask(id)
    task.value = getTask.data
    opentasklogtable.value = true
  } catch (error) {
    console.log(error)
  }
}

function resetform(): void {
  openform.value = false
  Object.assign(form, initialForm())
  tasklogs.value = []
}

async function handlesubmitTaskLogs() {
  try {
    const logs = await getTaskLogsByDateRange({ ...form, taskId: task.value?.tasks.id ?? 0 })
    tasklogs.value = logs.data ?? []
  } catch (error) {
    console.log(error)
  }
}

const hasData = computed(() => tasklogs.value.length > 0)

watch(
  () => props.taskId,
  (id) => {
    fetchTask(id)
  },
  { immediate: true },
)
</script>
<template>
  <div v-if="props.isopen" class="overlay">
    <div class="popup">
      <h2>Task Details</h2>

      <p>Task Name: {{ task?.tasks.name }}</p>
      <p>Task Description: {{ task?.tasks.description }}</p>
      <p>Machine Name: {{ task?.machines.name }}</p>
      <p>Machine Description: {{ task?.machines.description }}</p>
      <p>Task Date Type: {{ task?.tasks.taskdatetype }}</p>
      <p>Recurring Duration: {{ task?.tasks.taskdatevalue }}</p>
      <p>Category Name: {{ task?.categories.name }}</p>
      <p>Category Description: {{ task?.categories.description }}</p>
      <button @click="openform = true">View Logs</button>
      <button @click="emit('close')">Close</button>

      <form v-if="openform" @submit.prevent="handlesubmitTaskLogs">
        <div class="form-group">
          <label for="start-date">Start Date <span>*</span></label>
          <input
            id="start-date"
            v-model="form.startDate"
            type="date"
            placeholder="Enter Start Date"
            required
          />
        </div>

        <div class="form-group">
          <label for="end-date">End Date</label>
          <input
            id="end-date"
            type="date"
            placeholder="Enter End Date"
            required
            v-model="form.endDate"
            :min="form.startDate"
          />
        </div>

        <!-- Actions -->
        <div class="form-actions">
          <button type="button" class="btn-cancel" @click="resetform">Cancel</button>

          <button type="submit" class="btn-submit">Submit</button>
        </div>
      </form>

      <div class="table-container" v-if="opentasklogtable">
        <table>
          <thead>
            <tr>
              <th>Id</th>
              <th>Task Id</th>
              <th>Expected Completion Date</th>
              <th>Actual Completed Date</th>
            </tr>
          </thead>

          <tbody>
            <tr v-if="!hasData">
              <td>No records found</td>
            </tr>

            <tr v-else v-for="value in tasklogs">
              <td>{{ value.id }}</td>
              <td>{{ value.taskId }}</td>
              <td>{{ value.duedate }}</td>
              <td>{{ value.completed_date ?? 'Not Yet Completed' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 10;
}

.popup {
  background: white;
  padding: 25px;
  border-radius: 10px;
  width: 350px;
  color: black;
}
</style>
