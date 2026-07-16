<template>
  <div class="admin-layout">
    <!-- Sidebar -->
    <aside class="admin-sidebar" :class="{ collapsed: isCollapsed }">
      <div class="sidebar-logo">
        <el-icon :size="24"><Goods /></el-icon>
        <span class="logo-text">Admin Panel</span>
      </div>

      <div class="sidebar-menu">
        <el-menu
          :default-active="activeMenu"
          :collapse="isCollapsed"
          router
          background-color="transparent"
          text-color="#a6a7b3"
          active-text-color="#ffffff"
        >
          <el-menu-item index="/dashboard">
            <el-icon><HomeFilled /></el-icon>
            <span>Dashboard</span>
          </el-menu-item>
          <el-menu-item index="/products">
            <el-icon><Goods /></el-icon>
            <span>Products</span>
          </el-menu-item>
          <el-menu-item index="/contacts">
            <el-icon><Message /></el-icon>
            <span>Contacts</span>
          </el-menu-item>
          <el-menu-item index="/buyers">
            <el-icon><Avatar /></el-icon>
            <span>Buyer Logos</span>
          </el-menu-item>
          <el-menu-item index="/factory-images">
            <el-icon><Picture /></el-icon>
            <span>Factory Images</span>
          </el-menu-item>
          <el-menu-item index="/brands">
            <el-icon><CollectionTag /></el-icon>
            <span>Brands</span>
          </el-menu-item>
        </el-menu>
      </div>

      <div class="sidebar-bottom">
        <el-button
          text
          style="color: #a6a7b3; width: 100%"
          @click="handleLogout"
        >
          <el-icon><SwitchButton /></el-icon>
          <span v-if="!isCollapsed" style="margin-left: 8px">Logout</span>
        </el-button>
      </div>
    </aside>

    <!-- Main -->
    <div class="admin-main">
      <header class="admin-header">
        <div style="display: flex; align-items: center; gap: 12px">
          <!-- Brand Selector -->
          <el-select
            v-model="currentBrandCode"
            placeholder="Select Brand"
            size="small"
            style="width: 180px"
            @change="handleBrandChange"
            @visible-change="handleBrandDropdownVisible"
          >
            <el-option
              v-for="brand in brands"
              :key="brand.code"
              :label="brand.name"
              :value="brand.code"
            >
              <span style="float: left">{{ brand.name }}</span>
              <span style="float: right; color: #909399; font-size: 12px; margin-left: 8px">{{ brand.code }}</span>
            </el-option>
          </el-select>

          <el-button text @click="isCollapsed = !isCollapsed">
            <el-icon :size="20"><Fold v-if="!isCollapsed" /><Expand v-else /></el-icon>
          </el-button>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/dashboard' }">Home</el-breadcrumb-item>
            <el-breadcrumb-item v-if="currentTitle">{{ currentTitle }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div style="display: flex; align-items: center; gap: 12px">
          <span style="color: #909399; font-size: 13px">
            {{ username }}
          </span>
        </div>
      </header>

      <main class="admin-content">
        <router-view :key="routeRefreshKey" />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getBrands } from '@/api/brands'
import type { Brand } from '@/types'

const route = useRoute()
const router = useRouter()

const isCollapsed = ref(false)
const username = ref(localStorage.getItem('admin_username') || 'Admin')
const brands = ref<Brand[]>([])
const currentBrandCode = ref(localStorage.getItem('admin_brand_code') || 'default')
const routeRefreshKey = ref(0)

const activeMenu = computed(() => {
  const path = route.path
  if (path.startsWith('/products')) return '/products'
  if (path.startsWith('/contacts')) return '/contacts'
  if (path.startsWith('/buyers')) return '/buyers'
  if (path.startsWith('/factory-images')) return '/factory-images'
  if (path.startsWith('/brands')) return '/brands'
  if (path.startsWith('/dashboard')) return '/dashboard'
  return '/dashboard'
})

const currentTitle = computed(() => {
  return (route.meta.title as string) || ''
})

// Fetch brands for the selector
async function fetchBrands() {
  try {
    const res = await getBrands({ isActive: true })
    brands.value = res.data || []
  } catch {
    // Errors handled by the Axios interceptor
  }
}

// Handle brand selection change
function handleBrandChange(code: string) {
  const brand = brands.value.find((b) => b.code === code)
  if (brand) {
    localStorage.setItem('admin_brand_code', brand.code)
    localStorage.setItem('admin_brand_name', brand.name)
  }
  // Force all router-view children to remount so they re-fetch with new brand
  routeRefreshKey.value++
}

// Fetch brands when dropdown opens (refresh list)
function handleBrandDropdownVisible(visible: boolean) {
  if (visible) {
    fetchBrands()
  }
}

function handleLogout() {
  localStorage.removeItem('admin_token')
  localStorage.removeItem('admin_username')
  localStorage.removeItem('admin_brand_code')
  localStorage.removeItem('admin_brand_name')
  router.push('/login')
}

onMounted(() => {
  fetchBrands()
  // Sync initial brand name
  const savedCode = localStorage.getItem('admin_brand_code') || 'default'
  if (!localStorage.getItem('admin_brand_code')) {
    localStorage.setItem('admin_brand_code', 'default')
  }
  if (!localStorage.getItem('admin_brand_name')) {
    localStorage.setItem('admin_brand_name', 'Default Brand')
  }
  currentBrandCode.value = savedCode
})
</script>
