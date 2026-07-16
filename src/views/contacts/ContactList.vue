<template>
  <div class="contact-list">
    <div class="page-header">
      <h2>Contact Submissions</h2>
      <p class="breadcrumb">View and manage user contact form submissions</p>
    </div>

    <div class="content-card">
      <!-- Toolbar -->
      <div class="table-toolbar">
        <div class="toolbar-left">
          <el-select
            v-model="filterStatus"
            placeholder="All Status"
            clearable
            style="width: 140px"
            @change="handleFilterChange"
          >
            <el-option label="Unread" :value="false" />
            <el-option label="Read" :value="true" />
          </el-select>
        </div>
        <div class="toolbar-right">
          <el-button @click="fetchContacts" :icon="Refresh">Refresh</el-button>
        </div>
      </div>

      <!-- Table -->
      <el-table
        :data="contacts"
        v-loading="loading"
        stripe
        style="width: 100%"
        @row-click="handleViewDetail"
      >
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column label="Status" width="80">
          <template #default="{ row }">
            <el-tag :type="row.isRead ? 'info' : 'warning'" size="small" effect="plain">
              {{ row.isRead ? 'Read' : 'New' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="Name" width="140" />
        <el-table-column prop="email" label="Email" width="200" show-overflow-tooltip />
        <el-table-column prop="subject" label="Subject" min-width="200" show-overflow-tooltip />
        <el-table-column prop="createdAt" label="Date" width="180">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="Actions" width="180" fixed="right">
          <template #default="{ row }">
            <el-button
              text
              type="primary"
              size="small"
              :icon="View"
              @click.stop="handleViewDetail(row)"
            >
              View
            </el-button>
            <el-button
              v-if="!row.isRead"
              text
              type="success"
              size="small"
              :icon="Check"
              @click.stop="handleMarkRead(row.id)"
            >
              Mark Read
            </el-button>
            <el-popconfirm
              title="Delete this submission?"
              @confirm="handleDelete(row.id)"
              @click.stop
            >
              <template #reference>
                <el-button text type="danger" size="small" :icon="Delete" @click.stop>Delete</el-button>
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
          :page-sizes="[10, 20, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next"
          @size-change="handlePageSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </div>

    <!-- Detail Dialog -->
    <el-dialog v-model="detailVisible" title="Contact Detail" width="600px">
      <div v-if="currentDetail">
        <div class="detail-section">
          <div class="detail-label">Name</div>
          <div class="detail-value">{{ currentDetail.name }}</div>
        </div>
        <div class="detail-section">
          <div class="detail-label">Email</div>
          <div class="detail-value">{{ currentDetail.email }}</div>
        </div>
        <div class="detail-section">
          <div class="detail-label">Subject</div>
          <div class="detail-value">{{ currentDetail.subject }}</div>
        </div>
        <div class="detail-section">
          <div class="detail-label">Date</div>
          <div class="detail-value">{{ formatDate(currentDetail.createdAt) }}</div>
        </div>
        <div class="detail-section">
          <div class="detail-label">Status</div>
          <div class="detail-value">
            <el-tag :type="currentDetail.isRead ? 'info' : 'warning'" size="small">
              {{ currentDetail.isRead ? 'Read' : 'Unread' }}
            </el-tag>
          </div>
        </div>
        <div class="detail-section">
          <div class="detail-label">Message</div>
          <div class="detail-value" style="white-space: pre-wrap; background: #f9fafb; padding: 12px; border-radius: 8px; margin-top: 4px">
            {{ currentDetail.message }}
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="detailVisible = false">Close</el-button>
        <el-button
          v-if="currentDetail && !currentDetail.isRead"
          type="primary"
          @click="handleMarkRead(currentDetail.id)"
        >
          Mark as Read
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { View, Check, Delete, Refresh } from '@element-plus/icons-vue'
import { getContacts, getContact, deleteContact, markContactRead } from '@/api/contacts'
import type { ContactSubmission } from '@/types'

const loading = ref(false)
const contacts = ref<ContactSubmission[]>([])
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)
const filterStatus = ref<boolean | ''>('')

// Detail dialog
const detailVisible = ref(false)
const currentDetail = ref<ContactSubmission | null>(null)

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

async function fetchContacts() {
  loading.value = true
  try {
    const res = await getContacts({
      page: currentPage.value,
      limit: pageSize.value,
      isRead: filterStatus.value,
    })
    contacts.value = res.data
    total.value = res.pagination.total
  } catch {
    /* handled */
  } finally {
    loading.value = false
  }
}

function handleFilterChange() {
  currentPage.value = 1
  fetchContacts()
}

function handlePageChange(page: number) {
  currentPage.value = page
  fetchContacts()
}

function handlePageSizeChange(size: number) {
  pageSize.value = size
  currentPage.value = 1
  fetchContacts()
}

async function handleViewDetail(row: ContactSubmission) {
  try {
    const res = await getContact(row.id)
    currentDetail.value = res.data
    detailVisible.value = true
    // Mark as read if viewing an unread message
    if (!res.data.isRead) {
      try {
        await markContactRead(row.id)
        row.isRead = true
        // Update in list
        const idx = contacts.value.findIndex((c) => c.id === row.id)
        if (idx >= 0) contacts.value[idx].isRead = true
      } catch {
        /* ignore */
      }
    }
  } catch {
    /* handled */
  }
}

async function handleMarkRead(id: number) {
  try {
    await markContactRead(id)
    ElMessage.success('Marked as read')
    if (currentDetail.value) currentDetail.value.isRead = true
    // Update in list
    const idx = contacts.value.findIndex((c) => c.id === id)
    if (idx >= 0) contacts.value[idx].isRead = true
  } catch {
    /* handled */
  }
}

async function handleDelete(id: number) {
  try {
    await deleteContact(id)
    ElMessage.success('Deleted')
    if (detailVisible.value && currentDetail.value?.id === id) {
      detailVisible.value = false
    }
    fetchContacts()
  } catch {
    /* handled */
  }
}

onMounted(() => {
  fetchContacts()
})
</script>
