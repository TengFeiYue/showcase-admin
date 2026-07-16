<template>
  <div class="factory-image-form">
    <div class="page-header">
      <h2>{{ isEdit ? 'Edit Factory Image' : 'Add Factory Image' }}</h2>
      <p class="breadcrumb">
        <el-button text size="small" @click="router.push('/factory-images')">← Back to Factory Images</el-button>
      </p>
    </div>

    <div class="content-card" style="max-width: 640px">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
      >
        <el-form-item label="Image / Video" prop="imageUrl">
          <div style="width: 100%">
            <el-upload
              v-model:file-list="imageFileList"
              list-type="picture-card"
              accept="image/*,video/*"
              :limit="1"
              :http-request="handleMediaUpload"
              :on-remove="handleMediaRemove"
              :before-upload="beforeMediaUpload"
            >
              <el-icon><Plus /></el-icon>
            </el-upload>
            <div class="form-tip">Upload an image or video file</div>
          </div>
        </el-form-item>

        <el-form-item label="Alt Text Key" prop="altKey">
          <el-input v-model="form.altKey" placeholder="factory.production" maxlength="100" />
          <div class="form-tip">i18n key in home.json → factory.* (e.g. factory.production)</div>
        </el-form-item>

        <el-form-item label="Title Overlay Key" prop="titleKey">
          <el-input v-model="form.titleKey" placeholder="factory.line1" maxlength="100" />
          <div class="form-tip">i18n key for the text overlay shown on the image</div>
        </el-form-item>

        <el-form-item label="Sort Order" prop="sortOrder">
          <el-input-number v-model="form.sortOrder" :min="0" :max="9999" />
          <div class="form-tip">Lower numbers appear first in the carousel</div>
        </el-form-item>

        <el-form-item label="Active">
          <el-switch v-model="form.isActive" active-text="Visible" inactive-text="Hidden" />
        </el-form-item>

        <!-- Preview -->
        <el-form-item label="Media Preview">
          <div class="image-preview-box">
            <template v-if="form.imageUrl">
              <video v-if="isVideoUrl" :src="form.imageUrl" controls class="image-preview-video" />
              <img v-else :src="form.imageUrl" :alt="form.altKey" class="image-preview-img" />
            </template>
            <span v-else class="image-preview-placeholder">Upload an image or video to preview</span>
          </div>
        </el-form-item>

        <el-divider />

        <el-form-item>
          <el-button type="primary" :loading="submitting" @click="handleSubmit">
            {{ isEdit ? 'Save Changes' : 'Create Factory Image' }}
          </el-button>
          <el-button @click="router.push('/factory-images')">Cancel</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules, type UploadFile, type UploadFiles, type UploadProgressEvent, type UploadRequestOptions, type UploadUserFile } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { createFactoryImage, updateFactoryImage, getFactoryImage } from '@/api/factory-images'
import { uploadFile } from '@/utils'

const route = useRoute()
const router = useRouter()

const isEdit = computed(() => !!route.params.id)
const formRef = ref<FormInstance>()
const submitting = ref(false)
const imageFileList = ref<UploadUserFile[]>([])

const VIDEO_EXTENSIONS = ['.mp4', '.webm', '.mov', '.avi']
const isVideoUrl = computed(() => {
  if (!form.imageUrl) return false
  const url = form.imageUrl.toLowerCase()
  return VIDEO_EXTENSIONS.some((ext) => url.endsWith(ext))
})

const form = reactive({
  imageUrl: '',
  altKey: '',
  titleKey: '',
  sortOrder: 0,
  isActive: true,
})

const rules: FormRules = {
  imageUrl: [
    { required: true, message: 'Please upload an image or video', trigger: 'change' },
  ],
  altKey: [
    { required: true, message: 'Please enter the alt text key', trigger: 'blur' },
    { max: 100, message: 'Key must be 100 characters or less', trigger: 'blur' },
  ],
  titleKey: [
    { required: true, message: 'Please enter the title key', trigger: 'blur' },
    { max: 100, message: 'Key must be 100 characters or less', trigger: 'blur' },
  ],
}

async function handleMediaUpload(options: UploadRequestOptions) {
  const rawFile = options.file
  const category = rawFile.type.startsWith('video/') ? 'video' : 'image'

  try {
    const result = await uploadFile(rawFile, {
      category,
      onProgress: (percent) => {
        options.onProgress({ percent } as UploadProgressEvent)
      },
    })
    form.imageUrl = result.url
    options.onSuccess(result)
  } catch (error) {
    options.onError(error as Parameters<typeof options.onError>[0])
  }
}

function handleMediaRemove(_file: UploadFile, _uploadFiles: UploadFiles) {
  form.imageUrl = ''
}

function beforeMediaUpload(rawFile: File) {
  const type = rawFile.type.toLowerCase()
  if (!type.startsWith('image/') && !type.startsWith('video/')) {
    ElMessage.error('Only image or video files are allowed')
    return false
  }
  return true
}

function syncImageFileListFromUrl() {
  imageFileList.value = form.imageUrl
    ? [{ name: form.imageUrl.split('/').pop() || 'file', url: form.imageUrl, status: 'success' }]
    : []
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitting.value = true
  try {
    const payload = {
      imageUrl: form.imageUrl.trim(),
      altKey: form.altKey.trim(),
      titleKey: form.titleKey.trim(),
      sortOrder: form.sortOrder,
      isActive: form.isActive,
    }

    if (isEdit.value) {
      await updateFactoryImage(Number(route.params.id), payload)
      ElMessage.success('Factory image updated')
    } else {
      await createFactoryImage(payload)
      ElMessage.success('Factory image created')
    }
    router.push('/factory-images')
  } catch {
    /* error handled by interceptor */
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  if (isEdit.value) {
    try {
      const res = await getFactoryImage(Number(route.params.id))
      form.imageUrl = res.data.imageUrl
      form.altKey = res.data.altKey
      form.titleKey = res.data.titleKey
      form.sortOrder = res.data.sortOrder
      form.isActive = res.data.isActive
      syncImageFileListFromUrl()
    } catch {
      ElMessage.error('Failed to load factory image')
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

.image-preview-box {
  width: 100%;
  height: 160px;
  border: 1px dashed var(--el-border-color);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #1a1a2e;
  overflow: hidden;
}

.image-preview-img {
  max-width: 100%;
  max-height: 100%;
  object-fit: cover;
}

.image-preview-video {
  max-width: 100%;
  max-height: 100%;
  outline: none;
}

.image-preview-placeholder {
  color: #555;
  font-size: 13px;
}
</style>
