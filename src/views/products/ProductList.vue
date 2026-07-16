<template>
  <div class="product-list">
    <div class="page-header">
      <h2>Products</h2>
      <p class="breadcrumb">Manage your product catalog</p>
    </div>

    <div class="content-card">
      <!-- Toolbar -->
      <div class="table-toolbar">
        <div class="toolbar-left">
          <el-input
            v-model="searchQuery"
            placeholder="Search by name, SKU..."
            clearable
            style="width: 260px"
            :prefix-icon="Search"
            @input="handleSearch"
            @clear="handleSearch"
          />
          <el-select
            v-model="filterCategory"
            placeholder="All Categories"
            clearable
            style="width: 180px"
            @change="handleFilterChange"
          >
            <el-option
              v-for="cat in categories"
              :key="cat"
              :label="cat"
              :value="cat"
            />
          </el-select>
          <el-select
            v-model="filterStatus"
            placeholder="All Status"
            clearable
            style="width: 140px"
            @change="handleFilterChange"
          >
            <el-option label="Active" :value="true" />
            <el-option label="Inactive" :value="false" />
          </el-select>
          <el-select
            v-model="displayLocale"
            style="width: 120px"
            @change="fetchProducts"
          >
            <el-option
              v-for="loc in supportedLocales"
              :key="loc"
              :label="localeLabels[loc]"
              :value="loc"
            />
          </el-select>
        </div>
        <div class="toolbar-right">
          <el-button type="primary" :icon="Plus" @click="$router.push('/products/create')">
            Add Product
          </el-button>
        </div>
      </div>

      <!-- Table -->
      <el-table
        :data="products"
        v-loading="loading"
        stripe
        style="width: 100%"
        @sort-change="handleSortChange"
      >
        <el-table-column prop="id" label="ID" width="60" sortable="custom" />
        <el-table-column label="Image" width="80">
          <template #default="{ row }">
            <img
              v-if="row.thumbnail"
              :src="row.thumbnail"
              class="product-thumb"
              @error="(e: any) => { e.target.style.display = 'none' }"
            />
            <div v-else class="product-thumb" style="display: flex; align-items: center; justify-content: center; color: #ccc; font-size: 12px">
              N/A
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="sku" label="SKU" width="120" />
        <el-table-column prop="name" label="Name" min-width="160" show-overflow-tooltip />
        <el-table-column prop="category" label="Category" width="120" />
        <el-table-column prop="price" label="Price" width="100" sortable="custom">
          <template #default="{ row }">
            ${{ row.price.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column label="3D" width="60" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.has3D" type="success" size="small">3D</el-tag>
            <span v-else style="color: #ccc">-</span>
          </template>
        </el-table-column>
        <el-table-column label="Status" width="90">
          <template #default="{ row }">
            <el-switch
              :model-value="row.isActive"
              @change="(val: boolean) => handleToggleActive(row.id, val)"
              active-text=""
              inactive-text=""
            />
          </template>
        </el-table-column>
        <el-table-column prop="sortOrder" label="Sort" width="70" />
        <el-table-column label="Actions" width="200" fixed="right">
          <template #default="{ row }">
            <el-button
              text
              type="primary"
              size="small"
              :icon="Edit"
              @click="$router.push(`/products/${row.id}/edit`)"
            >
              Edit
            </el-button>
            <el-button
              text
              type="primary"
              size="small"
              :icon="View"
              @click="handleViewDetail(row.id)"
            >
              Detail
            </el-button>
            <el-popconfirm
              title="Delete this product?"
              confirm-button-text="Delete"
              cancel-button-text="Cancel"
              @confirm="handleDelete(row.id)"
            >
              <template #reference>
                <el-button text type="danger" size="small" :icon="Delete">Delete</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <!-- Pagination -->
      <div style="display: flex; justify-content: flex-end; margin-top: 16px">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[12, 24, 48, 96]"
          :total="total"
          layout="total, sizes, prev, pager, next"
          @size-change="handlePageSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </div>

    <!-- Detail Dialog -->
    <el-dialog v-model="detailVisible" title="Product Detail" width="700px">
      <div v-if="currentDetail" style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px">
        <div class="detail-section">
          <div class="detail-label">ID</div>
          <div class="detail-value">{{ currentDetail.id }}</div>
        </div>
        <div class="detail-section">
          <div class="detail-label">SKU</div>
          <div class="detail-value">{{ currentDetail.sku }}</div>
        </div>
        <div class="detail-section">
          <div class="detail-label">Category</div>
          <div class="detail-value">{{ currentDetail.category }}</div>
        </div>
        <div class="detail-section">
          <div class="detail-label">Price</div>
          <div class="detail-value">${{ currentDetail.price.toFixed(2) }}</div>
        </div>
        <div class="detail-section">
          <div class="detail-label">Status</div>
          <div class="detail-value">
            <el-tag :type="currentDetail.isActive ? 'success' : 'info'">
              {{ currentDetail.isActive ? 'Active' : 'Inactive' }}
            </el-tag>
          </div>
        </div>
        <div class="detail-section">
          <div class="detail-label">Sort Order</div>
          <div class="detail-value">{{ currentDetail.sortOrder }}</div>
        </div>
        <div class="detail-section" style="grid-column: 1 / -1">
          <div class="detail-label">Images</div>
          <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 4px">
            <img
              v-for="(url, i) in currentDetail.imageUrls"
              :key="i"
              :src="url"
              style="width: 80px; height: 80px; object-fit: cover; border-radius: 6px"
              @error="(e: any) => { e.target.style.display = 'none' }"
            />
            <span v-if="!currentDetail.imageUrls.length" style="color: #ccc">No images</span>
          </div>
        </div>
        <div class="detail-section" style="grid-column: 1 / -1">
          <div class="detail-label">3D Model URL</div>
          <div class="detail-value">{{ currentDetail.model3dUrl || 'None' }}</div>
        </div>

        <!-- Translations -->
        <div class="detail-section" style="grid-column: 1 / -1">
          <div class="detail-label">Translations</div>
          <div v-for="t in currentDetail.translations" :key="t.locale" style="margin-top: 8px; padding: 8px; background: #f9fafb; border-radius: 6px">
            <strong>{{ localeLabels[t.locale] || t.locale }}</strong>
            <div style="margin-top: 2px">{{ t.name }}</div>
            <div style="font-size: 12px; color: #909399; margin-top: 2px">{{ t.description }}</div>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Plus, Edit, Delete, View } from '@element-plus/icons-vue'
import {
  getProducts,
  deleteProduct,
  toggleProductActive,
  getProduct,
} from '@/api/products'
import type { ProductListItem, ProductDetail } from '@/types'
import { SUPPORTED_LOCALES, LOCALE_LABELS } from '@/types'

const supportedLocales = [...SUPPORTED_LOCALES]
const localeLabels = { ...LOCALE_LABELS }

// State
const loading = ref(false)
const products = ref<ProductListItem[]>([])
const categories = ref<string[]>([])
const currentPage = ref(1)
const pageSize = ref(12)
const total = ref(0)
const searchQuery = ref('')
const filterCategory = ref('')
const filterStatus = ref<boolean | ''>('')
const displayLocale = ref('en')
const sortField = ref('newest')
let searchTimer: ReturnType<typeof setTimeout> | null = null

// Detail dialog
const detailVisible = ref(false)
const currentDetail = ref<ProductDetail | null>(null)

async function fetchProducts() {
  loading.value = true
  try {
    const res = await getProducts({
      locale: displayLocale.value,
      page: currentPage.value,
      limit: pageSize.value,
      sort: sortField.value,
      search: searchQuery.value || undefined,
      category: filterCategory.value || undefined,
      isActive: filterStatus.value,
    })
    products.value = res.data
    total.value = res.pagination.total
    categories.value = res.filters?.categories || []
  } catch {
    /* handled */
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    currentPage.value = 1
    fetchProducts()
  }, 400)
}

function handleFilterChange() {
  currentPage.value = 1
  fetchProducts()
}

function handleSortChange({ prop, order }: any) {
  if (!order) {
    sortField.value = 'newest'
  } else if (prop === 'price') {
    sortField.value = order === 'ascending' ? 'price_asc' : 'price_desc'
  } else if (prop === 'id') {
    sortField.value = order === 'ascending' ? 'name_asc' : 'newest'
  }
  fetchProducts()
}

function handlePageChange(page: number) {
  currentPage.value = page
  fetchProducts()
}

function handlePageSizeChange(size: number) {
  pageSize.value = size
  currentPage.value = 1
  fetchProducts()
}

async function handleToggleActive(id: number, active: boolean) {
  try {
    await toggleProductActive(id)
    ElMessage.success(`Product ${active ? 'activated' : 'deactivated'}`)
    fetchProducts()
  } catch {
    /* handled */
  }
}

async function handleDelete(id: number) {
  try {
    await deleteProduct(id)
    ElMessage.success('Product deleted')
    fetchProducts()
  } catch {
    /* handled */
  }
}

async function handleViewDetail(id: number) {
  try {
    const res = await getProduct(id)
    currentDetail.value = res.data
    detailVisible.value = true
  } catch {
    /* handled */
  }
}

onMounted(() => {
  fetchProducts()
})
</script>
