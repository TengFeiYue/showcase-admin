<template>
  <div class="product-form-page">
    <div class="page-header">
      <h2>{{ isEdit ? 'Edit Product' : 'Create Product' }}</h2>
      <p class="breadcrumb">
        <router-link to="/products">Products</router-link>
        / {{ isEdit ? 'Edit' : 'Create' }}
      </p>
    </div>

    <div class="content-card product-form">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="140px"
        label-position="left"
        @submit.prevent="handleSubmit"
      >
        <!-- Basic Info -->
        <h3 style="font-size: 15px; font-weight: 600; margin-bottom: 16px; padding-bottom: 8px; border-bottom: 1px solid #e4e7ed">
          Basic Information
        </h3>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="SKU" prop="sku">
              <el-input v-model="form.sku" placeholder="e.g. PROD-001" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="Category" prop="category">
              <el-input v-model="form.category" placeholder="e.g. Electronics" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="Price" prop="price">
              <el-input-number
                v-model="form.price"
                :min="0"
                :precision="2"
                :step="1"
                style="width: 100%"
                placeholder="0.00"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="Sort Order" prop="sortOrder">
              <el-input-number
                v-model="form.sortOrder"
                :min="0"
                :step="1"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="Active">
          <el-switch v-model="form.isActive" />
        </el-form-item>

        <el-form-item label="3D Model URL" prop="model3dUrl">
          <el-input v-model="form.model3dUrl" placeholder="Optional .gltf/.glb URL" />
        </el-form-item>

        <!-- Product Video -->
        <el-form-item label="Product Video" prop="videoUrl">
          <div style="width: 100%">
            <el-upload
              v-model:file-list="videoFileList"
              list-type="picture-card"
              accept="video/*"
              :limit="1"
              :http-request="handleVideoUpload"
              :on-remove="handleVideoRemove"
            >
              <el-icon><Plus /></el-icon>
            </el-upload>
            <div class="form-tip">Upload a product demo video (max 100 MB)</div>
          </div>
        </el-form-item>

        <!-- Product Images -->
        <el-form-item label="Product Images" prop="imageUrls">
          <div style="width: 100%">
            <el-upload
              v-model:file-list="imageFileList"
              multiple
              list-type="picture-card"
              accept="image/*"
              :http-request="handleImageUpload"
              :on-remove="handleImageRemove"
            >
              <el-icon><Plus /></el-icon>
            </el-upload>

            <!-- <div v-if="form.imageUrls.length" class="uploaded-image-urls">
              <div
                v-for="(url, index) in form.imageUrls"
                :key="url"
                class="uploaded-image-url-item"
              >
                <el-image
                  :src="url"
                  fit="cover"
                  class="uploaded-image-preview"
                  :preview-src-list="form.imageUrls"
                  :initial-index="index"
                />
                <el-link :href="url" target="_blank" type="primary" class="uploaded-image-url">
                  {{ url }}
                </el-link>
              </div>
            </div> -->
          </div>
        </el-form-item>

        <!-- Translations -->
        <h3 style="font-size: 15px; font-weight: 600; margin-bottom: 16px; margin-top: 24px; padding-bottom: 8px; border-bottom: 1px solid #e4e7ed">
          Translations
        </h3>

        <el-tabs v-model="activeLocale" type="card">
          <el-tab-pane
            v-for="loc in supportedLocales"
            :key="loc"
            :label="localeLabels[loc]"
            :name="loc"
          >
            <el-form-item
              :label="`Name (${loc})`"
              :prop="`translations.${getTransIndex(loc)}.name`"
              :rules="[{ required: true, message: 'Name is required' }]"
            >
              <el-input
                v-model="getTranslation(loc).name"
                :placeholder="`Product name in ${localeLabels[loc]}`"
              />
            </el-form-item>
            <el-form-item
              :label="`Description (${loc})`"
              :prop="`translations.${getTransIndex(loc)}.description`"
              :rules="[{ required: true, message: 'Description is required' }]"
            >
              <el-input
                v-model="getTranslation(loc).description"
                type="textarea"
                :rows="3"
                :placeholder="`Product description in ${localeLabels[loc]}`"
              />
            </el-form-item>
          </el-tab-pane>
        </el-tabs>

        <!-- Submit -->
        <div style="margin-top: 24px; display: flex; gap: 12px">
          <el-button type="primary" :loading="submitting" @click="handleSubmit">
            {{ isEdit ? 'Update Product' : 'Create Product' }}
          </el-button>
          <el-button @click="$router.back()">Cancel</el-button>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules, type UploadFile, type UploadFiles, type UploadProgressEvent, type UploadRequestOptions, type UploadUserFile } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { createProduct, updateProduct, getProduct } from '@/api/products'
import type { ProductFormData, ProductTranslation } from '@/types'
import { SUPPORTED_LOCALES, LOCALE_LABELS } from '@/types'
import { uploadFile } from '@/utils'

const route = useRoute()
const router = useRouter()

const supportedLocales = [...SUPPORTED_LOCALES]
const localeLabels = { ...LOCALE_LABELS }

const isEdit = computed(() => !!route.params.id)
const productId = computed(() => Number(route.params.id))

const formRef = ref<FormInstance>()
const submitting = ref(false)
const activeLocale = ref('en')
const loading = ref(false)
const imageFileList = ref<UploadUserFile[]>([])
const videoFileList = ref<UploadUserFile[]>([])
const serverUrl = ref(import.meta.env.VITE_SERVER_URL)

const form = reactive<ProductFormData>({
  sku: '',
  price: 0,
  category: '',
  imageUrls: [],
  videoUrl: null,
  model3dUrl: null,
  isActive: true,
  sortOrder: 0,
  translations: SUPPORTED_LOCALES.map((loc) => ({
    locale: loc,
    name: '',
    description: '',
  })),
})

const rules: FormRules = {
  sku: [{ required: true, message: 'SKU is required', trigger: 'blur' }],
  category: [{ required: true, message: 'Category is required', trigger: 'blur' }],
  price: [{ required: true, message: 'Price is required', trigger: 'blur' }],
}

function getTransIndex(locale: string): number {
  return form.translations.findIndex((t) => t.locale === locale)
}

function getTranslation(locale: string): ProductTranslation {
  let t = form.translations.find((t) => t.locale === locale)
  if (!t) {
    t = { locale, name: '', description: '' }
    form.translations.push(t)
  }
  return t
}

async function handleImageUpload(options: UploadRequestOptions) {
  const rawFile = options.file

  try {
    const result = await uploadFile(rawFile, {
      category: 'image',
      onProgress: (percent) => {
        options.onProgress({ percent } as UploadProgressEvent)
      },
    })
    form.imageUrls.push(result.url)
    options.onSuccess(result)
  } catch (error) {
    options.onError(error as Parameters<typeof options.onError>[0])
  }
}

function handleImageRemove(file: UploadFile, uploadFiles: UploadFiles) {
  const removedUrl = file.url || (file.response as { url?: string } | undefined)?.url

  if (removedUrl) {
    form.imageUrls = form.imageUrls.filter((url) => url !== removedUrl)
    return
  }

  form.imageUrls = uploadFiles
    .map((item) => item.url || (item.response as { url?: string } | undefined)?.url)
    .filter((url): url is string => Boolean(url))
}

async function handleVideoUpload(options: UploadRequestOptions) {
  const rawFile = options.file

  try {
    const result = await uploadFile(rawFile, {
      category: 'video',
      onProgress: (percent) => {
        options.onProgress({ percent } as UploadProgressEvent)
      },
    })
    form.videoUrl = result.url
    options.onSuccess(result)
  } catch (error) {
    options.onError(error as Parameters<typeof options.onError>[0])
  }
}

function handleVideoRemove(_file: UploadFile, _uploadFiles: UploadFiles) {
  form.videoUrl = null
}

function syncImageFileListFromUrls() {
  imageFileList.value = form.imageUrls.map((url, index) => ({
    name: `image-${index + 1}`,
    url,
    status: 'success',
  }))
}

function syncVideoFileListFromUrl() {
  videoFileList.value = form.videoUrl
    ? [{ name: form.videoUrl.split('/').pop() || 'video', url: form.videoUrl, status: 'success' }]
    : []
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  submitting.value = true
  try {
    if (isEdit.value) {
      await updateProduct(productId.value, { ...form })
      ElMessage.success('Product updated')
    } else {
      await createProduct({ ...form })
      ElMessage.success('Product created')
    }
    router.push('/products')
  } catch {
    /* handled by interceptor */
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  if (isEdit.value) {
    loading.value = true
    try {
      const res = await getProduct(productId.value)
      const data = res.data
      form.sku = data.sku
      form.price = data.price
      form.category = data.category
      form.imageUrls = [...data.imageUrls]
      syncImageFileListFromUrls()
      form.videoUrl = data.videoUrl || null
      syncVideoFileListFromUrl()
      form.model3dUrl = data.model3dUrl
      form.isActive = data.isActive
      form.sortOrder = data.sortOrder
      // Merge translations - ensure all locales exist
      form.translations = SUPPORTED_LOCALES.map((loc) => {
        const existing = data.translations.find((t) => t.locale === loc)
        return existing
          ? { ...existing }
          : { locale: loc, name: '', description: '' }
      })
    } catch {
      ElMessage.error('Failed to load product')
      router.push('/products')
    } finally {
      loading.value = false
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
</style>
