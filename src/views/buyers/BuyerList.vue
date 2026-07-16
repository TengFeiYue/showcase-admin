<template>
  <div class="buyer-list">
    <div class="page-header">
      <h2>Buyer Logos</h2>
      <p class="breadcrumb">Manage buyer brand logos displayed on the homepage showcase</p>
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
          <el-input
            v-model="searchText"
            placeholder="Search brand name..."
            clearable
            style="width: 220px; margin-left: 8px"
            :prefix-icon="Search"
            @input="handleSearchDebounce"
            @clear="handleSearchClear"
          />
        </div>
        <div class="toolbar-right">
          <el-button type="primary" :icon="Plus" @click="router.push('/buyers/create')">
            Add Buyer Logo
          </el-button>
          <el-button :icon="Refresh" @click="fetchBuyers">Refresh</el-button>
        </div>
      </div>

      <!-- Table -->
      <el-table :data="buyers" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column label="Logo" width="100">
          <template #default="{ row }">
            <div class="logo-cell">
              <img
                v-if="row.logoUrl"
                :src="row.logoUrl"
                :alt="row.name"
                class="logo-thumb"
              />
              <span v-else class="no-logo">—</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="Brand Name" min-width="180" />
        <el-table-column prop="sortOrder" label="Sort Order" width="110" align="center" sortable />
        <el-table-column label="Status" width="90" align="center">
          <template #default="{ row }">
            <el-switch
              :model-value="row.isActive"
              size="small"
              @change="handleToggleActive(row)"
            />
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
              @click="router.push(`/buyers/${row.id}/edit`)"
            >
              Edit
            </el-button>
            <el-popconfirm
              title="Delete this buyer logo?"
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
      <el-empty v-if="!loading && buyers.length === 0" description="No buyer logos found" />

      <!-- Pagination -->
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
import { Search, Plus, Refresh, Edit, Delete } from '@element-plus/icons-vue'
import { getBuyers, deleteBuyer, toggleBuyerActive } from '@/api/buyers'
import type { BuyerLogo } from '@/types'

const router = useRouter()

const loading = ref(false)
const buyers = ref<BuyerLogo[]>([])
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)
const filterActive = ref<boolean | ''>('')
const searchText = ref('')
let searchTimer: ReturnType<typeof setTimeout> | null = null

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

async function fetchBuyers() {
  loading.value = true
  try {
    const res = await getBuyers({
      page: currentPage.value,
      limit: pageSize.value,
      isActive: filterActive.value,
      search: searchText.value || undefined,
    })
    buyers.value = res.data
    total.value = res.pagination.total
  } catch {
    /* error handled by interceptor */
  } finally {
    loading.value = false
  }
}

function handleFilterChange() {
  currentPage.value = 1
  fetchBuyers()
}

function handleSearchDebounce() {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    currentPage.value = 1
    fetchBuyers()
  }, 400)
}

function handleSearchClear() {
  currentPage.value = 1
  fetchBuyers()
}

function handlePageChange(page: number) {
  currentPage.value = page
  fetchBuyers()
}

function handlePageSizeChange(size: number) {
  pageSize.value = size
  currentPage.value = 1
  fetchBuyers()
}

async function handleToggleActive(row: BuyerLogo) {
  try {
    await toggleBuyerActive(row.id)
    row.isActive = !row.isActive
    ElMessage.success(row.isActive ? 'Activated' : 'Deactivated')
  } catch {
    /* error handled by interceptor */
  }
}

async function handleDelete(id: number) {
  try {
    await deleteBuyer(id)
    ElMessage.success('Buyer logo deleted')
    fetchBuyers()
  } catch {
    /* error handled by interceptor */
  }
}

onMounted(() => {
  fetchBuyers()
})
</script>

<style scoped>
.logo-cell {
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo-thumb {
  height: 32px;
  max-width: 80px;
  object-fit: contain;
  filter: grayscale(100%);
  opacity: 0.7;
}

.no-logo {
  color: #c0c4cc;
}
</style>
