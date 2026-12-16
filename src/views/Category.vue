<script setup lang="ts">
import { ref, onMounted, reactive, watch, inject } from "vue";
import { getAllCategories, createCategory, getSingleCategory, deleteSingleCategory } from "../services/categoryService";
import type { Category, CategoryForm } from "../types/category";
import "../assets/styles/Form.css";
import "../assets/styles/Category.css";
import { useToast } from "vue-toast-notification";
import BaseTable from "../components/BaseTable.vue";
import { useRoute } from "vue-router";
import { ScrollContextKey } from "../context/scrollContext.ts";

const toast = useToast();

const categories = ref<Category[]>([]);
const refresh = ref<boolean>(false);



const columns = [
  { key: "id", label: "Category ID" },
  { key: "name", label: "Category Name" },
  { key: "description", label: "Description" },
];

const route = useRoute();

const initialForm = (): CategoryForm => ({
  name: "",
  description: ""
});

const scrollToTop = inject(ScrollContextKey);

const form = reactive<CategoryForm>(initialForm());

const fetchCategories = async () => {
  try {
    const result = await getAllCategories();
    categories.value = result.data ?? [];
    
  } catch (error) {
    console.error(error);
  }
};

const fetchSingleCategory = async (id: string) => {
  try {
    const result = await getSingleCategory(id);
    Object.assign(form, result.data);
    if(scrollToTop){
      scrollToTop();
    }
  } catch (error) {
    console.error(error);
  }
};

const deleteCategory = async (id: string) => {
  try {
    const result = await deleteSingleCategory(id);
    if(result.success){
       toast.success(result.message ?? "");
       refresh.value = !refresh.value;
    }
    else{
      toast.error(result.message ?? "");
    }
    
  } catch (error) {
    console.error(error);
  }
};

watch(refresh, fetchCategories,  { immediate: true });

watch(()=> route.params.id, 
      (newId)=>{
        fetchSingleCategory(String(newId ?? "0"));
      }, 
      { immediate: true }
);

async function handleSubmit() {
  try {
    const response = await createCategory(form);
    if(response.success){
       toast.success(response.message ?? "");
       refresh.value = !refresh.value;
    }
    else{
      toast.error(response.message ?? "");
    }
    resetForm();
  } catch (error) {
    console.error(error);
  }
}

function resetForm() {
  Object.assign(form, initialForm());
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
          <h2>Add Category</h2>
          <p>Create and manage your task categories.</p>
        </div>
      </div>

      <div class="form-divider"></div>

      <!-- Form -->
      <form @submit.prevent="handleSubmit">

        <div class="form-group">
          <label for="name">Category Name <span>*</span></label>
          <input
            id="name"
            v-model.trim="form.name"
            type="text"
            placeholder="Enter category name"
            required
          />
        </div>

        <div class="form-group">
          <label for="description">Description</label>
          <textarea
            id="description"
            v-model.trim="form.description"
            placeholder="Enter category description..."
            rows="4"
          ></textarea>
        </div>

        

        <!-- Actions -->
        <div class="form-actions">
          <button
            type="button"
            class="btn-cancel"
            @click="resetForm"
          >
            Cancel
          </button>

          <button type="submit" class="btn-submit">
            <i class="bi bi-plus-lg"></i>
            Save Category
          </button>
        </div>

      </form>
    </div>
    <BaseTable :columns="columns" :data="categories" :action="deleteCategory"/>
  </div>
</template>