<template>
  <div class="brand-form">
    <div class="page-header">
      <h2>{{ isEdit ? 'Edit Brand' : 'Add Brand' }}</h2>
      <p class="breadcrumb">{{ isEdit ? 'Update brand information' : 'Create a new brand for multi-brand management' }}</p>
    </div>

    <div class="content-card">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="130px"
        style="max-width: 600px"
        v-loading="loading"
      >
        <el-form-item label="Brand Code" prop="code">
          <el-input
            v-model="form.code"
            placeholder="e.g. my-brand"
            :disabled="isEdit"
            maxlength="50"
          />
          <div style="color: #909399; font-size: 12px; margin-top: 4px">
            URL-safe slug used in the website path: /my-brand/en/products
          </div>
        </el-form-item>

        <el-form-item label="Brand Name" prop="name">
          <el-input v-model="form.name" placeholder="e.g. My Brand" maxlength="255" />
        </el-form-item>

        <el-form-item label="Logo URL" prop="logoUrl">
          <el-input v-model="form.logoUrl" placeholder="https://example.com/logo.png" maxlength="500" />
        </el-form-item>

        <el-form-item label="Active" prop="isActive">
          <el-switch v-model="form.isActive" />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="submitting" @click="handleSubmit">
            {{ isEdit ? 'Update' : 'Create' }}
          </el-button>
          <el-button @click="router.push('/brands')">Cancel</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- SEO Settings (only shown when editing) -->
    <div v-if="isEdit" class="content-card" style="margin-top: 20px">
      <h3 style="margin-bottom: 16px">SEO Settings</h3>
      <p style="color: #909399; font-size: 13px; margin-bottom: 16px">
        Configure custom title, keywords, and description for each language and page. Leave fields empty to use the default values from language files.
      </p>

      <el-tabs v-model="activeLocale" type="border-card">
        <el-tab-pane v-for="locale in locales" :key="locale.value" :label="locale.label" :name="locale.value">
          <div v-for="page in pages" :key="page.value" style="margin-bottom: 20px">
            <h4 style="margin-bottom: 10px; color: #303133; font-weight: 600">
              {{ page.label }} Page
            </h4>

            <el-form label-width="120px" size="default">
              <el-form-item label="Meta Title">
                <el-input
                  v-model="seoForm[locale.value][page.value].metaTitle"
                  placeholder="Leave empty to use default"
                  maxlength="255"
                />
              </el-form-item>

              <el-form-item label="Meta Keywords">
                <el-input
                  v-model="seoForm[locale.value][page.value].metaKeywords"
                  placeholder="comma, separated, keywords"
                  maxlength="500"
                  type="textarea"
                  :rows="2"
                />
              </el-form-item>

              <el-form-item label="Meta Description">
                <el-input
                  v-model="seoForm[locale.value][page.value].metaDescription"
                  placeholder="Leave empty to use default"
                  maxlength="500"
                  type="textarea"
                  :rows="3"
                />
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>
      </el-tabs>

      <div style="margin-top: 16px">
        <el-button type="primary" :loading="savingSeo" @click="handleSaveSeo">
          Save SEO Settings
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { createBrand, updateBrand, getBrand, getBrandSeo, updateBrandSeo } from '@/api/brands'
import { SUPPORTED_LOCALES, LOCALE_LABELS } from '@/types'

const route = useRoute()
const router = useRouter()

const formRef = ref<FormInstance>()
const loading = ref(false)
const submitting = ref(false)
const savingSeo = ref(false)
const activeLocale = ref('en')
const isEdit = computed(() => !!route.params.id)

const locales = SUPPORTED_LOCALES.map((l) => ({ value: l, label: LOCALE_LABELS[l] || l }))

const pages = [
  { value: 'home', label: 'Home' },
  { value: 'products', label: 'Products' },
  { value: 'about', label: 'About' },
  { value: 'contact', label: 'Contact' },
]

const form = reactive({
  code: '',
  name: '',
  logoUrl: '',
  isActive: true,
})

// Initialize empty SEO form structure
function createEmptySeoForm() {
  const data: Record<string, Record<string, { metaTitle: string; metaKeywords: string; metaDescription: string }>> = {}
  for (const l of SUPPORTED_LOCALES) {
    data[l] = {}
    for (const p of pages) {
      data[l][p.value] = { metaTitle: '', metaKeywords: '', metaDescription: '' }
    }
  }
  return data
}

const seoForm = reactive(createEmptySeoForm())

const rules: FormRules = {
  code: [
    { required: true, message: 'Brand code is required', trigger: 'blur' },
    { pattern: /^[a-z0-9][a-z0-9-]*[a-z0-9]$|^[a-z0-9]$/, message: 'Must be alphanumeric with optional hyphens', trigger: 'blur' },
  ],
  name: [
    { required: true, message: 'Brand name is required', trigger: 'blur' },
  ],
}

async function loadBrand() {
  if (!isEdit.value) return
  const id = Number(route.params.id)
  if (isNaN(id)) {
    router.push('/brands')
    return
  }

  loading.value = true
  try {
    const res = await getBrand(id)
    const brand = res.data
    form.code = brand.code
    form.name = brand.name
    form.logoUrl = brand.logoUrl || ''
    form.isActive = brand.isActive

    // Load SEO data
    await loadSeoData(id)
  } catch {
    router.push('/brands')
  } finally {
    loading.value = false
  }
}

async function loadSeoData(brandId: number) {
  try {
    const res = await getBrandSeo(brandId)
    const data = res.data
    if (data) {
      for (const locale of SUPPORTED_LOCALES) {
        if (data[locale]) {
          for (const page of pages) {
            if (data[locale][page.value]) {
              seoForm[locale][page.value].metaTitle = data[locale][page.value].metaTitle || ''
              seoForm[locale][page.value].metaKeywords = data[locale][page.value].metaKeywords || ''
              seoForm[locale][page.value].metaDescription = data[locale][page.value].metaDescription || ''
            }
          }
        }
      }
    }
  } catch {
    // SEO data may not exist yet, that's fine
  }
}

async function handleSubmit() {
  const valid = await formRef.value?.validate()
  if (!valid) return

  submitting.value = true
  try {
    if (isEdit.value) {
      const id = Number(route.params.id)
      await updateBrand(id, {
        code: form.code,
        name: form.name,
        logoUrl: form.logoUrl || undefined,
        isActive: form.isActive,
      })
      ElMessage.success('Brand updated')
    } else {
      await createBrand({
        code: form.code,
        name: form.name,
        logoUrl: form.logoUrl || undefined,
        isActive: form.isActive,
      })
      ElMessage.success('Brand created')
    }
    router.push('/brands')
  } catch {
    /* error handled by interceptor */
  } finally {
    submitting.value = false
  }
}

async function handleSaveSeo() {
  const brandId = Number(route.params.id)
  if (isNaN(brandId)) return

  savingSeo.value = true
  try {
    const seoData: { locale: string; page: string; metaTitle: string; metaKeywords: string; metaDescription: string }[] = []
    for (const locale of SUPPORTED_LOCALES) {
      for (const page of pages) {
        const item = seoForm[locale][page.value]
        seoData.push({
          locale,
          page: page.value,
          metaTitle: item.metaTitle,
          metaKeywords: item.metaKeywords,
          metaDescription: item.metaDescription,
        })
      }
    }
    await updateBrandSeo(brandId, seoData)
    ElMessage.success('SEO settings saved')
  } catch {
    /* error handled by interceptor */
  } finally {
    savingSeo.value = false
  }
}

onMounted(() => {
  loadBrand()
})
</script>
