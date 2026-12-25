<script setup lang="ts">
import type { MachineForm } from '@/types/machine'
import { inject, onMounted, reactive, ref, watch } from 'vue'
import {
  getAllCategories,
  createCategory,
  getSingleCategory,
  deleteSingleCategory,
  updateCategory,
  getCategoriesDropdown,
} from '../services/categoryService'
import '../assets/styles/Form.css'
import '../assets/styles/Category.css'
import type { Category, CategoryForm } from '../types/category'
import type { TaskForm } from '../types/task.ts'
import Multiselect from '@vueform/multiselect'
import { ScrollContextKey } from '../context/scrollContext.ts'
import {
  createMachine,
  deleteSingleMachine,
  getAllMachines,
  getSingleMachine,
  updateMachine,
} from '../services/machineService.ts'
import { useToast } from 'vue-toast-notification'
import { useRoute, useRouter } from 'vue-router'
import '@vueform/multiselect/themes/default.css'
import { dateformat } from '@/util/dateformatter.ts'
import Swal from 'sweetalert2'
const scrollToTop = inject(ScrollContextKey)
const toast = useToast()
const categories = ref<Category[]>([])
const initialForm = (): MachineForm => ({
  id: 0,
  name: '',
  categoryId: 0,
  description: '',
  tasks: [],
})
const form = reactive<MachineForm>(initialForm())
const route = useRoute()
const router = useRouter()

function addTask(): void {
  form.tasks.unshift({
    id: 0,
    name: '',
    description: '',
    taskdatetype: null,
    taskdatevalue: null,
    completed_date: null,
    markascompleted: false,
  })
}

function removeTask(i: number, task: TaskForm): void {
  if (Object.values(task).some((x) => (x ? true : false))) {
    Swal.fire({
      icon: 'warning',
      title: 'Are you sure?',
      text: 'Are you sure you want to remove non empty task?. This action cannot be undone.',
      showConfirmButton: true,
      showCancelButton: true,
    }).then((result) => {
      if (result.isConfirmed) {
        form.tasks.splice(i, 1)
      }
    })
  } else {
    form.tasks.splice(i, 1)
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
const fetchCategories = async () => {
  try {
    const result = await getCategoriesDropdown()
    categories.value = result.data ?? []
  } catch (error) {
    console.error(error)
  }
}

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
      router.push('/machines')
      //refresh.value = !refresh.value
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

onMounted(fetchCategories)

const fetchSingleMachine = async (id: string) => {
  try {
    const result = await getSingleMachine(id)
    if (result.data) {
      const refinedresult = {
        ...result.data,
        tasks: result.data.tasks
          ? result.data.tasks.map((x) => ({
              ...x,
              completed_date: dateformat(new Date(x.completed_date)),
            }))
          : [],
      }
      Object.assign(form, refinedresult)
    }
  } catch (error) {
    console.error(error)
  }
}

watch(
  () => route.params.id,
  (newId) => {
    fetchSingleMachine(String(newId))
  },
  {
    immediate: true,
  },
)
</script>

<template>
  <div class="machine-form-page">
    <div class="machine-form-card">
      <!-- Header -->
      <div class="machine-header">
        <div class="machine-header-icon">
          <i class="bi bi-cpu"></i>
        </div>

        <div class="machine-header-content">
          <h2>{{ form.id ? 'Update Machine' : 'Add New Machine' }}</h2>
          <p>Manage machine information and configure its maintenance tasks.</p>
        </div>

        <span class="machine-status">
          <i class="bi bi-circle-fill"></i>
          {{ form.id ? 'Editing' : 'New Entry' }}
        </span>
      </div>

      <div class="machine-divider"></div>

      <form @submit.prevent="handleSubmit">
        <!-- Machine Information -->
        <section class="form-section">
          <div class="section-heading">
            <div>
              <h3>Machine Information</h3>
              <p>Enter the basic details of your machine.</p>
            </div>
            <i class="bi bi-info-circle"></i>
          </div>

          <div class="machine-fields-grid">
            <div class="form-group">
              <label for="machineName"> Machine Name <span>*</span> </label>

              <input
                id="machineName"
                v-model.trim="form.name"
                type="text"
                placeholder="Enter machine name"
                maxlength="200"
                required
              />
            </div>

            <div class="form-group">
              <label for="machineCategory"> Category <span>*</span> </label>

              <select id="machineCategory" v-model="form.categoryId" required>
                <option value="" disabled>Select category</option>

                <option v-for="category in categories" :key="category.id" :value="category.id">
                  {{ category.name }}
                </option>
              </select>
            </div>

            <div class="form-group full-width">
              <label for="machineDescription"> Description </label>

              <textarea
                id="machineDescription"
                v-model.trim="form.description"
                placeholder="Add a brief description about this machine..."
                rows="3"
                maxlength="500"
              ></textarea>
            </div>
          </div>
        </section>

        <div class="section-divider"></div>

        <!-- Tasks Section -->
        <section class="form-section">
          <div class="section-heading task-section-heading">
            <div>
              <h3>Maintenance Tasks</h3>
              <p>Configure the maintenance schedule for this machine.</p>
            </div>

            <button type="button" class="add-task-btn" @click="addTask">
              <i class="bi bi-plus-lg"></i>
              Add Task
            </button>
          </div>

          <!-- Empty State -->
          <div v-if="form.tasks.length === 0" class="empty-tasks">
            <div class="empty-task-icon">
              <i class="bi bi-clipboard-plus"></i>
            </div>

            <h4>No tasks added yet</h4>
            <p>Add maintenance tasks to define the machine's service schedule.</p>

            <button type="button" class="empty-add-btn" @click="addTask">
              <i class="bi bi-plus-lg"></i>
              Create First Task
            </button>
          </div>

          <!-- Task Cards -->
          <div v-else class="task-list">
            <div v-for="(task, index) in form.tasks" :key="task.id || index" class="task-card">
              <div class="task-card-header">
                <div class="task-title">
                  <span class="task-number">
                    {{ form.tasks.length - index }}
                  </span>

                  <div>
                    <h4>Task {{ form.tasks.length - index }}</h4>
                    <span>Maintenance configuration</span>
                  </div>
                </div>

                <button
                  type="button"
                  class="remove-task-btn"
                  @click="removeTask(index, task)"
                  title="Remove task"
                >
                  <i class="bi bi-trash3"></i>
                  <span>Remove</span>
                </button>
              </div>

              <div class="task-fields-grid">
                <div class="form-group full-width">
                  <label :for="`task-name-${index}`"> Task Name <span>*</span> </label>

                  <input
                    :id="`task-name-${index}`"
                    v-model.trim="task.name"
                    type="text"
                    placeholder="Enter task name"
                    maxlength="200"
                    required
                  />
                </div>

                <div class="form-group full-width">
                  <label :for="`task-description-${index}`"> Task Description </label>

                  <textarea
                    :id="`task-description-${index}`"
                    v-model.trim="task.description"
                    placeholder="Describe the maintenance activity..."
                    rows="2"
                    maxlength="500"
                  ></textarea>
                </div>

                <div class="form-group">
                  <label :for="`task-type-${index}`"> Frequency Type <span>*</span> </label>

                  <select :id="`task-type-${index}`" v-model="task.taskdatetype" required>
                    <option value="" disabled>Select frequency</option>
                    <option value="Day">Days</option>
                    <option value="Month">Months</option>
                    <option value="Year">Years</option>
                  </select>
                </div>

                <div class="form-group">
                  <label :for="`task-value-${index}`"> Frequency Value <span>*</span> </label>

                  <input
                    :id="`task-value-${index}`"
                    type="text"
                    inputmode="numeric"
                    maxlength="3"
                    :value="task.taskdatevalue ?? ''"
                    @input="handleTaskDateInput($event, task)"
                    placeholder="e.g. 30"
                    required
                  />
                </div>

                <div class="form-group full-width">
                  <label :for="`task-date-${index}`"> Last Completion Date <span>*</span> </label>

                  <input
                    :id="`task-date-${index}`"
                    v-model="task.completed_date"
                    type="date"
                    required
                  />

                  <small class="field-hint">
                    <i class="bi bi-calendar-check"></i>
                    Select the most recent completion date.
                  </small>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Footer Actions -->
        <div class="form-footer">
          <div class="footer-info">
            <i class="bi bi-info-circle"></i>
            Fields marked with <span>*</span> are required.
          </div>

          <div class="form-actions">
            <button type="button" class="cancel-btn" @click="resetForm">Cancel</button>

            <button type="submit" class="submit-btn">
              <i :class="form.id ? 'bi bi-check2' : 'bi bi-plus-lg'"></i>
              {{ form.id ? 'Update Machine' : 'Save Machine' }}
            </button>
          </div>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
/* Main Container */
.machine-form-page {
  width: 100%;
  padding: 24px;
  background: #f5f7fb;
  min-height: 100%;
}

.machine-form-card {
  max-width: 1100px;
  margin: 0 auto;
  background: #ffffff;
  border: 1px solid #e8edf4;
  border-radius: 14px;
  box-shadow: 0 4px 20px rgba(15, 23, 42, 0.04);
  padding: 28px 32px;
}

/* Header */
.machine-header {
  display: flex;
  align-items: center;
  gap: 16px;
}

.machine-header-icon {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  background: #eff6ff;
  color: #2563eb;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  flex-shrink: 0;
}

.machine-header-content {
  flex: 1;
}

.machine-header-content h2 {
  font-size: 21px;
  font-weight: 700;
  color: #172033;
  margin: 0 0 5px;
}

.machine-header-content p {
  font-size: 13px;
  color: #8490a3;
  margin: 0;
}

.machine-status {
  padding: 7px 12px;
  border-radius: 20px;
  background: #eff6ff;
  color: #2563eb;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

.machine-status i {
  font-size: 7px;
  margin-right: 5px;
}

/* Dividers */
.machine-divider {
  height: 1px;
  background: #edf0f5;
  margin: 25px 0;
}

.section-divider {
  height: 1px;
  background: #edf0f5;
  margin: 28px 0;
}

/* Sections */
.form-section {
  width: 100%;
}

.section-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-bottom: 22px;
}

.section-heading h3 {
  font-size: 16px;
  font-weight: 700;
  color: #263247;
  margin: 0 0 5px;
}

.section-heading p {
  font-size: 12px;
  color: #929bad;
  margin: 0;
}

.section-heading > i {
  font-size: 19px;
  color: #a4afbf;
}

/* Fields */
.machine-fields-grid,
.task-fields-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px 22px;
}

.form-group {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.form-group.full-width {
  grid-column: 1 / -1;
}

.form-group label {
  font-size: 13px;
  font-weight: 600;
  color: #39465b;
  margin-bottom: 8px;
}

.form-group label span,
.footer-info span {
  color: #e5484d;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  box-sizing: border-box;
  border: 1px solid #dfe5ed;
  border-radius: 8px;
  background: #ffffff;
  padding: 11px 13px;
  font-size: 13px;
  color: #344054;
  outline: none;
  transition: all 0.2s ease;
  font-family: inherit;
}

.form-group input,
.form-group select {
  min-height: 43px;
}

.form-group textarea {
  resize: vertical;
  min-height: 85px;
}

.form-group input::placeholder,
.form-group textarea::placeholder {
  color: #aab3c1;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  border-color: #5b8def;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.field-hint {
  font-size: 11px;
  color: #8994a5;
  margin-top: 7px;
}

.field-hint i {
  margin-right: 4px;
}

/* Add Task Button */
.add-task-btn,
.empty-add-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: none;
  background: #2563eb;
  color: white;
  padding: 10px 16px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
  white-space: nowrap;
}

.add-task-btn:hover,
.empty-add-btn:hover {
  background: #1d4ed8;
}

/* Empty Tasks */
.empty-tasks {
  border: 1px dashed #cbd5e1;
  background: #fafcff;
  border-radius: 12px;
  padding: 35px 20px;
  text-align: center;
}

.empty-task-icon {
  width: 54px;
  height: 54px;
  margin: 0 auto 12px;
  border-radius: 50%;
  background: #eff6ff;
  color: #3b82f6;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.empty-tasks h4 {
  font-size: 14px;
  color: #344054;
  margin: 0 0 7px;
}

.empty-tasks p {
  font-size: 12px;
  color: #98a2b3;
  margin: 0 0 18px;
}

.empty-add-btn {
  margin: auto;
}

/* Task Cards */
.task-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.task-card {
  border: 1px solid #e5eaf1;
  border-radius: 11px;
  background: #fbfcfe;
  padding: 20px;
  transition:
    border-color 0.2s,
    box-shadow 0.2s;
}

.task-card:hover {
  border-color: #cbdaf5;
  box-shadow: 0 3px 12px rgba(15, 23, 42, 0.035);
}

.task-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #edf0f5;
}

.task-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.task-number {
  width: 38px;
  height: 38px;
  border-radius: 9px;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #eff6ff;
  color: #2563eb;
  font-size: 13px;
  font-weight: 700;
}

.task-title h4 {
  font-size: 14px;
  font-weight: 700;
  color: #344054;
  margin: 0 0 4px;
}

.task-title span:not(.task-number) {
  font-size: 11px;
  color: #98a2b3;
}

/* Remove Task */
.remove-task-btn {
  border: 1px solid #fee2e2;
  background: #fff7f7;
  color: #dc4545;
  border-radius: 7px;
  padding: 8px 11px;
  font-size: 11px;
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  transition: 0.2s;
}

.remove-task-btn:hover {
  background: #fee2e2;
}

/* Footer */
.form-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-top: 30px;
  padding-top: 22px;
  border-top: 1px solid #edf0f5;
}

.footer-info {
  font-size: 11px;
  color: #929bad;
}

.footer-actions,
.form-actions {
  display: flex;
  gap: 10px;
}

.form-actions button {
  border-radius: 8px;
  padding: 11px 19px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: 0.2s;
}

.cancel-btn {
  border: 1px solid #dfe5ed;
  background: #ffffff;
  color: #536176;
}

.cancel-btn:hover {
  background: #f5f7fa;
}

.submit-btn {
  border: 1px solid #2563eb;
  background: #2563eb;
  color: #ffffff;
}

.submit-btn:hover {
  background: #1d4ed8;
}

/* Responsive */
@media (max-width: 768px) {
  .machine-form-page {
    padding: 12px;
  }

  .machine-form-card {
    padding: 20px 16px;
  }

  .machine-header {
    flex-wrap: wrap;
  }

  .machine-status {
    margin-left: auto;
  }

  .machine-fields-grid,
  .task-fields-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .form-group.full-width {
    grid-column: auto;
  }

  .section-heading {
    align-items: flex-start;
  }

  .task-section-heading {
    flex-direction: column;
  }

  .add-task-btn {
    width: 100%;
  }

  .form-footer {
    flex-direction: column;
    align-items: stretch;
  }

  .form-actions {
    width: 100%;
  }

  .form-actions button {
    flex: 1;
  }
}

@media (max-width: 420px) {
  .machine-header-content h2 {
    font-size: 18px;
  }

  .task-card {
    padding: 14px;
  }

  .remove-task-btn span {
    display: none;
  }
}
</style>
