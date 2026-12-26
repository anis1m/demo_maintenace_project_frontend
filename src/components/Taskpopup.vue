<script setup lang="ts">
import type { TaskLog, TaskLogForm } from '../types/tasklog'
import { getSingleTask } from '../services/taskService'
import type { Category } from '../types/category'
import type { Machine } from '../types/machine'
import type { Task } from '../types/task'
import { ref, watch, reactive, computed } from 'vue'
import { getTaskLogsByDateRange } from '../services/tasklogservice'
import { dateformat } from '@/util/dateformatter'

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
    opentasklogtable.value = true
    Object.assign(form, initialForm())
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

function closePopup() {
  emit('close')
  opentasklogtable.value = false
  openform.value = false
  Object.assign(form, initialForm())
}

function checkoffset(dueDate?: Date, completedDate?: Date): string {
  if (!completedDate) {
    return 'N/A'
  }

  if (!dueDate) {
    return 'N/A'
  }

  const due = new Date(dueDate)
  const completed = new Date(completedDate)

  // Remove time component to compare calendar dates
  due.setHours(0, 0, 0, 0)
  completed.setHours(0, 0, 0, 0)

  const difference = Math.round((completed.getTime() - due.getTime()) / (1000 * 60 * 60 * 24))

  if (difference < 0) {
    return `Early by ${Math.abs(difference)} days`
  }

  if (difference > 0) {
    return `Overdue by ${difference} days`
  }

  return 'On time'
}
</script>
<template>
  <div v-if="props.isopen" class="overlay">
    <div class="popup">
      <h2>Task Details</h2>

      <div class="task-details">
        <p>
          <strong>Task Name: </strong>
          <span>{{ task?.tasks.name }}</span>
        </p>

        <p>
          <strong>Task Description: </strong>
          <span>{{ task?.tasks.description }}</span>
        </p>

        <p>
          <strong>Machine Name: </strong>
          <span>{{ task?.machines.name }}</span>
        </p>

        <p>
          <strong>Machine Description: </strong>
          <span>{{ task?.machines.description }}</span>
        </p>

        <p>
          <strong>Task Date Type: </strong>
          <span>{{ task?.tasks.taskdatetype }}</span>
        </p>

        <p>
          <strong>Recurring Duration: </strong>
          <span>{{ task?.tasks.taskdatevalue }}</span>
        </p>

        <p>
          <strong>Category Name: </strong>
          <span>{{ task?.categories.name }}</span>
        </p>

        <p>
          <strong>Category Description: </strong>
          <span>{{ task?.categories.description }}</span>
        </p>
      </div>
      <button @click="openform = true">View Logs</button>
      <button @click="closePopup">Close</button>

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
              <th>Offset</th>
              <th>Task Duration</th>
              <th>Remarks</th>
            </tr>
          </thead>

          <tbody>
            <tr v-if="!hasData">
              <td colspan="7">No records found</td>
            </tr>

            <tr v-else v-for="value in tasklogs">
              <td>{{ value.id }}</td>
              <td>{{ value.taskId }}</td>
              <td>{{ value.duedate ? dateformat(new Date(value.duedate)) : 'N/A' }}</td>
              <td>
                {{ value.completed_date ? dateformat(new Date(value.completed_date)) : 'N/A' }}
              </td>
              <td>{{ checkoffset(value.duedate, value.completed_date) }}</td>
              <td>{{ value.taskdatevalue ?? 'N/A' }} {{ value.taskdatetype ?? 'N/A' }}</td>
              <td>{{ value.remarks || 'N/A' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Background overlay */
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.55);
  backdrop-filter: blur(3px);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  z-index: 10;
}

/* Main popup */
.popup {
  background: #ffffff;
  width: 100%;
  max-width: 650px;
  max-height: 90vh;
  overflow-y: auto;
  padding: 28px;
  border-radius: 14px;
  color: #1e293b;
  box-shadow: 0 15px 45px rgba(0, 0, 0, 0.18);
  box-sizing: border-box;
}

/* Heading */
.popup h2 {
  font-size: 23px;
  font-weight: 700;
  color: #1e293b;
  margin: 0 0 24px;
  padding-bottom: 15px;
  border-bottom: 1px solid #e2e8f0;
}

/* Task details */
.popup > p {
  display: flex;
  justify-content: space-between;
  gap: 15px;
  font-size: 14px;
  line-height: 1.6;
  margin: 0;
  padding: 11px 0;
  border-bottom: 1px solid #f1f5f9;
  color: #475569;
}

.popup > p strong {
  color: #1e293b;
}

/* Buttons */
.popup button {
  cursor: pointer;
  border: none;
  border-radius: 7px;
  padding: 10px 17px;
  font-size: 14px;
  font-weight: 600;
  transition: 0.2s ease;
}

.popup > button {
  margin-top: 22px;
  margin-right: 10px;
}

.popup > button:first-of-type {
  background: #2563eb;
  color: white;
}

.popup > button:first-of-type:hover {
  background: #1d4ed8;
}

.popup > button:nth-of-type(2) {
  background: #e2e8f0;
  color: #334155;
}

.popup > button:nth-of-type(2):hover {
  background: #cbd5e1;
}

/* Form */
.popup form {
  margin-top: 25px;
  padding: 20px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 18px;
}

.form-group label {
  font-size: 14px;
  font-weight: 600;
  color: #334155;
}

.form-group label span {
  color: #ef4444;
}

.form-group input {
  width: 100%;
  padding: 11px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 7px;
  font-size: 14px;
  color: #1e293b;
  background: white;
  outline: none;
  box-sizing: border-box;
  transition:
    border-color 0.2s,
    box-shadow 0.2s;
}

.form-group input:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
}

/* Form buttons */
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 22px;
}

.btn-cancel {
  background: #e2e8f0;
  color: #334155;
}

.btn-submit {
  background: #2563eb;
  color: white;
}

.btn-submit:hover {
  background: #1d4ed8;
}

/* Logs table */
.table-container {
  margin-top: 25px;
  width: 100%;
  overflow-x: auto;
  border: 1px solid #e2e8f0;
  border-radius: 9px;
}

.table-container table {
  width: 100%;
  border-collapse: collapse;
  min-width: 480px;
  font-size: 13px;
}

.table-container thead {
  background: #eff6ff;
}

.table-container th {
  padding: 13px 12px;
  text-align: left;
  color: #1e40af;
  font-weight: 600;
  white-space: nowrap;
  border-bottom: 1px solid #dbeafe;
}

.table-container td {
  padding: 13px 12px;
  color: #475569;
  border-bottom: 1px solid #f1f5f9;
}

.table-container tbody tr:hover {
  background: #f8fafc;
}

.table-container tbody tr:last-child td {
  border-bottom: none;
}

/* Empty state */
.table-container td[colspan] {
  text-align: center;
  padding: 25px;
  color: #94a3b8;
}

/* Responsive */
@media (max-width: 600px) {
  .popup {
    padding: 20px;
    max-height: 92vh;
  }

  .popup h2 {
    font-size: 20px;
  }

  .popup > p {
    flex-direction: column;
    gap: 3px;
  }

  .popup > button {
    margin-top: 15px;
  }

  .popup form {
    padding: 15px;
  }
}
</style>
