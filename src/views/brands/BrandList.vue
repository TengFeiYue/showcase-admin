<template>
  <div class="brand-list">
    <div class="page-header">
      <h2>Brands</h2>
      <p class="breadcrumb">Manage brands for multi-brand switching — each brand has isolated data</p>
    </div>

    <div class="content-card">
      <!-- Toolbar -->
      <div class="table-toolbar">
        <div class="toolbar-left">
          <el-select
            v-model="filterActive"
            placeholder="All Status"
            clearable
            style="width: 140px"
            @change="handleFilterChange"
          >
            <el-option label="Active" :value="true" />
            <el-option label="Inactive" :value="false" />
          </el-select>
        </div>
        <div class="toolbar-right">
          <el-button type="primary" :icon="Plus" @click="router.push('/brands/create')">
            Add Brand
          </el-button>
          <el-button :icon="Refresh" @click="fetchBrands">Refresh</el-button>
        </div>
      </div>

      <!-- Table -->
      <el-table :data="brands" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="code" label="Code" width="140" />
        <el-table-column prop="name" label="Brand Name" min-width="180" />
        <el-table-column prop="logoUrl" label="Logo URL" min-width="200">
          <template #default="{ row }">
            <span v-if="row.logoUrl" style="color: #409eff; font-size: 12px">{{ row.logoUrl }}</span>
            <span v-else style="color: #c0c4cc">—</span>
          </template>
        </el-table-column>
        <el-table-column label="Status" width="90" align="center">
          <template #default="{ row }">
            <el-tag :type="row.isActive ? 'success' : 'info'" size="small">
              {{ row.isActive ? 'Active' : 'Inactive' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="Updated" width="180">
          <template #default="{ row }">
            {{ formatDate(row.updatedAt) }}
          </template>
        </el-table-column>
        <el-table-column label="Actions" width="180" fixed="right">
          <template #default="{ row }">
            <el-button
              text
              type="primary"
              size="small"
              :icon="Edit"
              @click="router.push(`/brands/${row.id}/edit`)"
            >
              Edit
            </el-button>
            <el-popconfirm
              title="Deactivate this brand?"
              @confirm="handleDelete(row.id)"
            >
              <template #reference>
                <el-button text type="danger" size="small" :icon="Delete">Delete</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <!-- Empty state -->
      <el-empty v-if="!loading && brands.length === 0" description="No brands found" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Plus, Refresh, Edit, Delete } from '@element-plus/icons-vue'
import { getBrands, deleteBrand } from '@/api/brands'
import type { Brand } from '@/types'

const router = useRouter()

const loading = ref(false)
const brands = ref<Brand[]>([])
const filterActive = ref<boolean | ''>('')

function formatDate(dateStr: string): string {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

async function fetchBrands() {
  loading.value = true
  try {
    const params: any = {}
    if (filterActive.value !== '') {
      params.isActive = filterActive.value
    }
    const res = await getBrands(params)
    brands.value = res.data || []
  } catch {
    /* error handled by interceptor */
  } finally {
    loading.value = false
  }
}

function handleFilterChange() {
  fetchBrands()
}

async function handleDelete(id: number) {
  try {
    await deleteBrand(id)
    ElMessage.success('Brand deactivated')
    fetchBrands()
  } catch {
    /* error handled by interceptor */
  }
}

onMounted(() => {
  fetchBrands()
})
</script>
