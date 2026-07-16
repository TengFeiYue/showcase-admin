<template>
  <div class="factory-image-list">
    <div class="page-header">
      <h2>Factory Images</h2>
      <p class="breadcrumb">Manage factory facility images displayed on the homepage carousel</p>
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
            <el-option label="Hidden" :value="false" />
          </el-select>
        </div>
        <div class="toolbar-right">
          <el-button type="primary" :icon="Plus" @click="router.push('/factory-images/create')">
            Add Factory Image
          </el-button>
          <el-button :icon="Refresh" @click="fetchData">Refresh</el-button>
        </div>
      </div>

      <!-- Table -->
      <el-table :data="images" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column label="Preview" width="160">
          <template #default="{ row }">
            <div class="thumb-cell">
              <img v-if="row.imageUrl" :src="row.imageUrl" :alt="row.altKey" class="thumb-img" />
              <span v-else class="no-img">—</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="imageUrl" label="Image Path" min-width="200" show-overflow-tooltip />
        <el-table-column prop="altKey" label="Alt Key" width="150" show-overflow-tooltip />
        <el-table-column prop="titleKey" label="Title Key" width="150" show-overflow-tooltip />
        <el-table-column prop="sortOrder" label="Sort" width="70" align="center" />
        <el-table-column label="Active" width="80" align="center">
          <template #default="{ row }">
            <el-switch
              :model-value="row.isActive"
              size="small"
              @change="handleToggleActive(row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="Updated" width="160">
          <template #default="{ row }">{{ formatDate(row.updatedAt) }}</template>
        </el-table-column>
        <el-table-column label="Actions" width="180" fixed="right">
          <template #default="{ row }">
            <el-button
              text type="primary" size="small" :icon="Edit"
              @click="router.push(`/factory-images/${row.id}/edit`)"
            >Edit</el-button>
            <el-popconfirm title="Delete this factory image?" @confirm="handleDelete(row.id)">
              <template #reference>
                <el-button text type="danger" size="small" :icon="Delete">Delete</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <el-empty v-if="!loading && images.length === 0" description="No factory images found" />

      <div style="display: flex; justify-content: flex-end; margin-top: 16px">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next"
          @size-change="handlePageSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Plus, Refresh, Edit, Delete } from '@element-plus/icons-vue'
import { getFactoryImages, deleteFactoryImage, toggleFactoryImageActive } from '@/api/factory-images'
import type { FactoryImage } from '@/types'

const router = useRouter()

const loading = ref(false)
const images = ref<FactoryImage[]>([])
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)
const filterActive = ref<boolean | ''>('')

function formatDate(dateStr: string): string {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

async function fetchData() {
  loading.value = true
  try {
    const res = await getFactoryImages({
      page: currentPage.value,
      limit: pageSize.value,
      isActive: filterActive.value,
    })
    images.value = res.data
    total.value = res.pagination.total
  } catch {
    /* handled */
  } finally {
    loading.value = false
  }
}

function handleFilterChange() { currentPage.value = 1; fetchData() }
function handlePageChange(page: number) { currentPage.value = page; fetchData() }
function handlePageSizeChange(size: number) { pageSize.value = size; currentPage.value = 1; fetchData() }

async function handleToggleActive(row: FactoryImage) {
  try {
    await toggleFactoryImageActive(row.id)
    row.isActive = !row.isActive
    ElMessage.success(row.isActive ? 'Activated' : 'Deactivated')
  } catch { /* handled */ }
}

async function handleDelete(id: number) {
  try {
    await deleteFactoryImage(id)
    ElMessage.success('Factory image deleted')
    fetchData()
  } catch { /* handled */ }
}

onMounted(() => { fetchData() })
</script>

<style scoped>
.thumb-cell {
  display: flex;
  align-items: center;
  justify-content: center;
}
.thumb-img {
  height: 40px;
  width: 100%;
  object-fit: cover;
  border-radius: 4px;
}
.no-img {
  color: #c0c4cc;
}
</style>
