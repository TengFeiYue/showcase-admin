<template>
  <div class="dashboard">
    <div class="page-header">
      <h2>Dashboard</h2>
      <p class="breadcrumb">Overview of your product showcase</p>
    </div>

    <!-- Stats Cards -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon" style="background: #eef2ff; color: #6366f1">
          <el-icon :size="24"><Goods /></el-icon>
        </div>
        <div>
          <div class="stat-label">Total Products</div>
          <div class="stat-value">{{ stats.totalProducts }}</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon" style="background: #ecfdf5; color: #10b981">
          <el-icon :size="24"><Check /></el-icon>
        </div>
        <div>
          <div class="stat-label">Active Products</div>
          <div class="stat-value">{{ stats.activeProducts }}</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon" style="background: #fef3c7; color: #f59e0b">
          <el-icon :size="24"><Close /></el-icon>
        </div>
        <div>
          <div class="stat-label">Inactive Products</div>
          <div class="stat-value">{{ stats.inactiveProducts }}</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon" style="background: #fce7f3; color: #ec4899">
          <el-icon :size="24"><Message /></el-icon>
        </div>
        <div>
          <div class="stat-label">Unread Contacts</div>
          <div class="stat-value">
            {{ stats.unreadContacts }}
            <span style="font-size: 14px; font-weight: 400; color: #909399">
              / {{ stats.totalContacts }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Recent Products & Contacts -->
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 8px">
      <div class="content-card">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px">
          <h3 style="font-size: 16px; font-weight: 600">Recent Products</h3>
          <el-button text type="primary" @click="$router.push('/products')">View All</el-button>
        </div>
        <el-table :data="recentProducts" style="width: 100%" v-loading="loading">
          <el-table-column prop="id" label="ID" width="60" />
          <el-table-column prop="name" label="Name" min-width="140" show-overflow-tooltip />
          <el-table-column prop="category" label="Category" width="100" />
          <el-table-column label="Status" width="80">
            <template #default="{ row }">
              <el-tag :type="row.isActive ? 'success' : 'info'" size="small">
                {{ row.isActive ? 'Active' : 'Inactive' }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="content-card">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px">
          <h3 style="font-size: 16px; font-weight: 600">Recent Contacts</h3>
          <el-button text type="primary" @click="$router.push('/contacts')">View All</el-button>
        </div>
        <el-table :data="recentContacts" style="width: 100%" v-loading="loadingContacts">
          <el-table-column prop="name" label="Name" width="100" />
          <el-table-column prop="subject" label="Subject" min-width="160" show-overflow-tooltip />
          <el-table-column label="Status" width="80">
            <template #default="{ row }">
              <el-tag :type="row.isRead ? 'info' : 'warning'" size="small">
                {{ row.isRead ? 'Read' : 'New' }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { getDashboardStats } from '@/api/dashboard'
import { getProducts } from '@/api/products'
import { getContacts } from '@/api/contacts'
import type { DashboardStats, ProductListItem, ContactSubmission } from '@/types'

const loading = ref(false)
const loadingContacts = ref(false)

const stats = reactive<DashboardStats>({
  totalProducts: 0,
  activeProducts: 0,
  inactiveProducts: 0,
  totalContacts: 0,
  unreadContacts: 0,
})

const recentProducts = ref<ProductListItem[]>([])
const recentContacts = ref<ContactSubmission[]>([])

onMounted(async () => {
  // Fetch stats
  try {
    const res = await getDashboardStats()
    Object.assign(stats, res.data)
  } catch {
    // handled by interceptor
  }

  // Fetch recent products
  loading.value = true
  try {
    const res = await getProducts({ limit: 5, sort: 'newest' })
    recentProducts.value = res.data
  } catch {
    /* empty */
  } finally {
    loading.value = false
  }

  // Fetch recent contacts
  loadingContacts.value = true
  try {
    const res = await getContacts({ limit: 5 })
    recentContacts.value = res.data
  } catch {
    /* empty */
  } finally {
    loadingContacts.value = false
  }
})
</script>
