<template>
  <div class="buyer-form">
    <div class="page-header">
      <h2>{{ isEdit ? 'Edit Buyer Logo' : 'Add Buyer Logo' }}</h2>
      <p class="breadcrumb">
        <el-button text size="small" @click="router.push('/buyers')">← Back to Buyer Logos</el-button>
      </p>
    </div>

    <div class="content-card" style="max-width: 640px">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        @submit.prevent="handleSubmit"
      >
        <el-form-item label="Brand Name" prop="name">
          <el-input v-model="form.name" placeholder="e.g. Walmart" maxlength="255" />
        </el-form-item>

        <el-form-item label="Logo Image Path" prop="logoUrl">
          <el-input v-model="form.logoUrl" placeholder="/images/buyers/walmart.svg" maxlength="500" />
          <div class="form-tip">Path relative to the public directory, e.g. /images/buyers/walmart.svg</div>
        </el-form-item>

        <el-form-item label="Sort Order" prop="sortOrder">
          <el-input-number v-model="form.sortOrder" :min="0" :max="9999" />
          <div class="form-tip">Lower numbers appear first</div>
        </el-form-item>

        <el-form-item label="Active">
          <el-switch v-model="form.isActive" active-text="Visible" inactive-text="Hidden" />
        </el-form-item>

        <!-- Logo preview -->
        <el-form-item label="Logo Preview">
          <div class="logo-preview-box">
            <img v-if="form.logoUrl" :src="form.logoUrl" :alt="form.name" class="logo-preview-img" />
            <span v-else class="logo-preview-placeholder">Enter a logo URL to preview</span>
          </div>
        </el-form-item>

        <el-divider />

        <el-form-item>
          <el-button type="primary" :loading="submitting" @click="handleSubmit">
            {{ isEdit ? 'Save Changes' : 'Create Buyer Logo' }}
          </el-button>
          <el-button @click="router.push('/buyers')">Cancel</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { createBuyer, updateBuyer, getBuyer } from '@/api/buyers'

const route = useRoute()
const router = useRouter()

const isEdit = computed(() => !!route.params.id)
const formRef = ref<FormInstance>()
const submitting = ref(false)

const form = reactive({
  name: '',
  logoUrl: '',
  sortOrder: 0,
  isActive: true,
})

const rules: FormRules = {
  name: [
    { required: true, message: 'Please enter the brand name', trigger: 'blur' },
    { max: 255, message: 'Name must be 255 characters or less', trigger: 'blur' },
  ],
  logoUrl: [
    { required: true, message: 'Please enter the logo image path', trigger: 'blur' },
    { max: 500, message: 'URL must be 500 characters or less', trigger: 'blur' },
  ],
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitting.value = true
  try {
    const payload = {
      name: form.name.trim(),
      logoUrl: form.logoUrl.trim(),
      sortOrder: form.sortOrder,
      isActive: form.isActive,
    }

    if (isEdit.value) {
      await updateBuyer(Number(route.params.id), payload)
      ElMessage.success('Buyer logo updated')
    } else {
      await createBuyer(payload)
      ElMessage.success('Buyer logo created')
    }
    router.push('/buyers')
  } catch {
    /* error handled by interceptor */
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  if (isEdit.value) {
    try {
      const res = await getBuyer(Number(route.params.id))
      form.name = res.data.name
      form.logoUrl = res.data.logoUrl
      form.sortOrder = res.data.sortOrder
      form.isActive = res.data.isActive
    } catch {
      ElMessage.error('Failed to load buyer logo')
    }
  }
})
</script>

<style scoped>
.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.logo-preview-box {
  width: 200px;
  height: 80px;
  border: 1px dashed var(--el-border-color);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fafafa;
  overflow: hidden;
}

.logo-preview-img {
  max-width: 80%;
  max-height: 60%;
  object-fit: contain;
  filter: grayscale(100%);
  opacity: 0.7;
}

.logo-preview-placeholder {
  color: #c0c4cc;
  font-size: 13px;
}
</style>
