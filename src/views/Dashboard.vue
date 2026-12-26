<script setup lang="ts">
import { getDueTaskLog } from '@/services/tasklogservice'
import { updateTask } from '@/services/taskService'
import type { Category } from '@/types/category'
import type { Machine } from '@/types/machine'
import type { Task, TaskForm } from '@/types/task'
import type { TaskLog, TaskLogForm } from '@/types/tasklog'
import { dateformat } from '@/util/dateformatter'
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useToast } from 'vue-toast-notification'

const form = reactive<TaskLogForm>({
  taskId: 0,
  startDate: dateformat(new Date()),
  endDate: dateformat(new Date(new Date().setDate(new Date().getDate() + 3))),
})

const toast = useToast()

const calender = ref<HTMLInputElement | null>(null)
const openform = ref<boolean>(false)

const initialtaskform: TaskForm = {
  id: 0,
  name: '',
  description: '',
  taskdatetype: null,
  taskdatevalue: 0,
  completed_date: null,
  markascompleted: false,
  remarks: '',
}

const taskform = reactive<TaskForm>(initialtaskform)

const taskdata = ref<
  {
    ranked_logs: TaskLog
    tasks: Task
    machines: Machine
    categories: Category
  }[]
>([])

const isLoading = ref(false)
const errorMessage = ref('')
const refresh = ref<boolean>(false)

async function getTaskLogs() {
  try {
    isLoading.value = true
    errorMessage.value = ''

    const result = await getDueTaskLog(form)
    if (result.success) {
      if (result.message) toast.success(result.message)
    } else {
      if (result.message) toast.error(result.message)
    }
    taskdata.value = result.data ?? []
  } catch (error) {
    console.log(error)
    errorMessage.value = 'Unable to fetch pending tasks. Please try again.'
  } finally {
    isLoading.value = false
  }
}

watch(
  () => [form.endDate, refresh.value],
  () => {
    getTaskLogs()
  },
  { immediate: true },
)

const differenceDays = computed(() => {
  if (form.startDate && form.endDate) {
    const start = new Date(form.startDate)
    const end = new Date(form.endDate)

    return Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  }
  return 0
})

async function markcompletehandler() {
  try {
    const result = await updateTask({ ...taskform, markascompleted: true })
    if (result.success) {
      if (result.message) toast.success(result.message)
      refresh.value = !refresh.value
      openform.value = false
    } else {
      if (result.message) toast.error(result.message)
    }
  } catch (error) {
    console.log(error)
  }
}

function opentaskform(task: Task) {
  openform.value = true
  Object.assign(taskform, task)
}

function resetform() {
  openform.value = false
  Object.assign(taskform, initialtaskform)
}
</script>

<template>
  <div class="pending-container">
    <!-- Header -->
    <div class="page-header">
      <div>
        <h2>Pending Tasks</h2>
        <p v-if="form.startDate && form.endDate">
          Tasks that are due within the next
          {{ differenceDays }} days. click <a href="#" @click="calender?.showPicker()">here</a> to
          enter custom date
        </p>
        <input
          type="date"
          ref="calender"
          hidden
          :min="dateformat(new Date())"
          v-model="form.endDate"
        />
      </div>

      <div class="task-count">
        <span class="count-number">{{ taskdata.length }}</span>
        <span class="count-label">Pending Tasks</span>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="isLoading" class="message-card">
      <div class="loader"></div>
      <p>Loading pending tasks...</p>
    </div>

    <!-- Error -->
    <div v-else-if="errorMessage" class="message-card error-message">
      <span>{{ errorMessage }}</span>
      <button @click="getTaskLogs">Retry</button>
    </div>

    <!-- Empty state -->
    <div v-else-if="taskdata.length === 0" class="message-card empty-state">
      <div class="empty-icon">✓</div>
      <h3>No Pending Tasks</h3>
      <p>There are no tasks due within the selected date range.</p>
    </div>

    <!-- Task Cards -->
    <div v-else class="task-list">
      <div v-for="(value, index) in taskdata" :key="value.ranked_logs.id" class="task-card">
        <!-- Card Header -->
        <div class="card-header">
          <div class="task-heading">
            <span class="task-number">TASK #{{ index + 1 }}</span>
            <h3>{{ value.tasks.name }}</h3>
          </div>
          <button @click="opentaskform(value.tasks)">Mark as complete</button>
          <div class="due-badge" v-if="value.ranked_logs.duedate">
            <span class="due-dot"></span>
            Due: {{ dateformat(new Date(value.ranked_logs.duedate)) }}
          </div>
        </div>

        <!-- Task Description -->
        <div class="task-description">
          <span class="section-label">TASK DESCRIPTION</span>
          <p>{{ value.tasks.description || 'No description available' }}</p>
        </div>

        <!-- Details Grid -->
        <div class="details-grid">
          <!-- Task Information -->
          <div class="detail-section">
            <div class="section-heading">
              <span class="section-icon task-icon">T</span>
              <h4>Task Information</h4>
            </div>

            <div class="detail-item">
              <span>Task Date Type</span>
              <strong>{{ value.tasks.taskdatetype }}</strong>
            </div>

            <div class="detail-item">
              <span>Recurring Duration</span>
              <strong>{{ value.tasks.taskdatevalue }}</strong>
            </div>
          </div>

          <!-- Machine Information -->
          <div class="detail-section">
            <div class="section-heading">
              <span class="section-icon machine-icon">M</span>
              <h4>Machine Information</h4>
            </div>

            <div class="detail-item">
              <span>Machine Name</span>
              <strong>{{ value.machines.name }}</strong>
            </div>

            <div class="detail-item">
              <span>Description</span>
              <strong>{{ value.machines.description || 'N/A' }}</strong>
            </div>
          </div>

          <!-- Category Information -->
          <div class="detail-section">
            <div class="section-heading">
              <span class="section-icon category-icon">C</span>
              <h4>Category Information</h4>
            </div>

            <div class="detail-item">
              <span>Category Name</span>
              <strong>{{ value.categories.name }}</strong>
            </div>

            <div class="detail-item">
              <span>Description</span>
              <strong>{{ value.categories.description || 'N/A' }}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div v-if="openform" class="overlay">
      <form class="popup" @submit.prevent="markcompletehandler">
        <div class="form-group">
          <label for="start-date">Enter Completion Date <span>*</span></label>
          <input
            id="start-date"
            v-model="taskform.completed_date"
            type="date"
            placeholder="Enter Completion Date"
            required
          />
        </div>
        <div class="form-group">
          <label for="description">Description</label>
          <textarea
            id="description"
            v-model.trim="taskform.remarks"
            placeholder="Enter Remarks"
            rows="4"
            maxlength="500"
          ></textarea>
        </div>

        <!-- Actions -->
        <div class="form-actions">
          <button type="button" class="btn-cancel" @click="resetform">Cancel</button>

          <button type="submit" class="btn-submit">Submit</button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.pending-container {
  padding: 25px;
  background: #f8fafc;
  min-height: 100%;
  color: #1e293b;
}

/* Page Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-bottom: 25px;
}

.page-header h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: #1e293b;
}

.page-header p {
  margin: 7px 0 0;
  font-size: 14px;
  color: #64748b;
}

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
  padding: 0.5rem;
  cursor: pointer;
}

.btn-submit {
  background: #2563eb;
  color: white;
  padding: 0.5rem;
  cursor: pointer;
}

.btn-submit:hover {
  background: #1d4ed8;
}

.task-count {
  display: flex;
  align-items: center;
  gap: 10px;
  background: white;
  border: 1px solid #e2e8f0;
  padding: 10px 16px;
  border-radius: 9px;
}

.count-number {
  font-size: 23px;
  font-weight: 700;
  color: #2563eb;
}

.count-label {
  font-size: 13px;
  color: #64748b;
  font-weight: 500;
}

/* Task List */
.task-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* Task Card */
.task-card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 22px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
  transition:
    box-shadow 0.2s ease,
    transform 0.2s ease;
}

.task-card:hover {
  box-shadow: 0 5px 18px rgba(15, 23, 42, 0.08);
  transform: translateY(-2px);
}

/* Card Header */
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  flex-wrap: wrap;
  padding-bottom: 17px;
  border-bottom: 1px solid #f1f5f9;
}

.card-header button {
  padding: 9px 18px;
  background-color: #e8f5e9;
  color: #2e7d32;
  border: 1px solid #c8e6c9;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.card-header button:hover {
  background-color: #2e7d32;
  color: #ffffff;
  border-color: #2e7d32;
}

.card-header button:active {
  transform: scale(0.97);
}

.card-header button:focus-visible {
  outline: 3px solid rgba(46, 125, 50, 0.25);
  outline-offset: 2px;
}

.task-number {
  font-size: 11px;
  color: #64748b;
  font-weight: 700;
  letter-spacing: 0.7px;
}

.task-heading h3 {
  margin: 5px 0 0;
  font-size: 18px;
  color: #1e293b;
  font-weight: 650;
}

.due-badge {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 8px 12px;
  background: #fff7ed;
  border: 1px solid #fed7aa;
  border-radius: 7px;
  color: #c2410c;
  font-size: 12px;
  font-weight: 600;
}

.due-dot {
  width: 7px;
  height: 7px;
  background: #f97316;
  border-radius: 50%;
}

/* Description */
.task-description {
  margin: 18px 0;
  padding: 13px 15px;
  background: #f8fafc;
  border-radius: 8px;
}

.section-label {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.6px;
  color: #64748b;
}

.task-description p {
  margin: 7px 0 0;
  font-size: 13px;
  line-height: 1.6;
  color: #475569;
}

/* Details Grid */
.details-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 15px;
}

.detail-section {
  padding: 15px;
  border: 1px solid #e2e8f0;
  border-radius: 9px;
  min-width: 0;
}

.section-heading {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 15px;
}

.section-heading h4 {
  margin: 0;
  font-size: 13px;
  font-weight: 650;
  color: #334155;
}

.section-icon {
  width: 27px;
  height: 27px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 7px;
  font-size: 12px;
  font-weight: 700;
}

.task-icon {
  color: #2563eb;
  background: #eff6ff;
}

.machine-icon {
  color: #08916b;
  background: #ecfdf5;
}

.category-icon {
  color: #9333ea;
  background: #faf5ff;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 10px 0;
  border-bottom: 1px solid #f1f5f9;
}

.detail-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.detail-item span {
  font-size: 11px;
  color: #94a3b8;
  font-weight: 500;
}

.detail-item strong {
  font-size: 13px;
  color: #334155;
  font-weight: 600;
  overflow-wrap: anywhere;
}

/* Loading / Empty / Error */
.message-card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 45px 20px;
  text-align: center;
  color: #64748b;
}

.message-card p {
  font-size: 14px;
}

.loader {
  width: 30px;
  height: 30px;
  margin: 0 auto 12px;
  border: 3px solid #dbeafe;
  border-top-color: #2563eb;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.empty-icon {
  width: 48px;
  height: 48px;
  margin: 0 auto 12px;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 50%;
  background: #ecfdf5;
  color: #059669;
  font-size: 24px;
}

.empty-state h3 {
  margin: 0;
  color: #334155;
  font-size: 17px;
}

.empty-state p {
  color: #94a3b8;
}

.error-message {
  color: #dc2626;
}

.error-message button {
  display: block;
  margin: 15px auto 0;
  padding: 9px 18px;
  background: #2563eb;
  color: white;
  border: none;
  border-radius: 7px;
  cursor: pointer;
}

/* Responsive */
@media (max-width: 900px) {
  .details-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .pending-container {
    padding: 15px;
  }

  .page-header {
    align-items: flex-start;
  }

  .page-header h2 {
    font-size: 20px;
  }

  .task-count {
    padding: 8px 10px;
  }

  .count-label {
    display: none;
  }

  .task-card {
    padding: 16px;
  }

  .card-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .details-grid {
    grid-template-columns: 1fr;
  }
}
</style>
