<template>
  <div class="publish-page">
    <h2 class="page-title">发布商品</h2>
    <div class="form-card">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px" label-position="top">
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" placeholder="商品标题，2-80字" maxlength="80" show-word-limit />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="4" placeholder="详细描述商品情况，10-2000字" maxlength="2000" show-word-limit />
        </el-form-item>
        <el-form-item label="价格" prop="price">
          <el-input-number v-model="form.price" :min="0.01" :precision="2" :step="1" style="width:200px" />
        </el-form-item>
        <el-form-item label="成色" prop="condition">
          <el-select v-model="form.condition" placeholder="选择商品成色" style="width:200px">
            <el-option v-for="(label, key) in ITEM_CONDITION_MAP" :key="key" :label="label" :value="key" />
          </el-select>
        </el-form-item>
        <el-form-item label="图片" prop="imageUrls">
          <div class="image-inputs">
            <div v-for="(_, i) in form.imageUrls" :key="i" class="image-input-row">
              <el-input v-model="form.imageUrls[i]" placeholder="输入图片URL" />
              <el-button type="danger" :icon="Delete" circle size="small" @click="form.imageUrls.splice(i, 1)" />
            </div>
            <el-button v-if="form.imageUrls.length < 9" @click="form.imageUrls.push('')" :icon="Plus" size="small">添加图片URL</el-button>
          </div>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" size="large" :loading="submitting" @click="handlePublish">
            发布商品
          </el-button>
          <el-button @click="goBack">取消</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Plus, Delete } from '@element-plus/icons-vue'
import { itemApi } from '@/api/modules/item'
import { ITEM_CONDITION_MAP } from '@/utils/constants'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'

const router = useRouter()

function goBack() {
  if (window.history.length > 1) {
    router.back()
  } else {
    router.push('/')
  }
}

const formRef = ref<FormInstance>()
const submitting = ref(false)

const form = reactive({
  title: '',
  description: '',
  price: 0,
  condition: 'GOOD',
  imageUrls: [] as string[],
})

const rules: FormRules = {
  title: [
    { required: true, message: '请输入标题', trigger: 'blur' },
    { min: 2, max: 80, message: '标题2-80字', trigger: 'blur' },
  ],
  description: [
    { required: true, message: '请输入描述', trigger: 'blur' },
    { min: 10, max: 2000, message: '描述10-2000字', trigger: 'blur' },
  ],
  price: [
    { required: true, message: '请输入价格', trigger: 'blur' },
    { type: 'number', min: 0.01, message: '价格必须大于0', trigger: 'blur' },
  ],
  condition: [{ required: true, message: '请选择成色', trigger: 'change' }],
}

async function handlePublish() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  submitting.value = true
  try {
    const res = await itemApi.create({
      title: form.title.trim(),
      description: form.description.trim(),
      price: form.price,
      categoryId: 101,
      condition: form.condition,
      imageUrls: form.imageUrls.filter(Boolean),
    })
    ElMessage.success('发布成功')
    router.push({ name: 'ItemDetail', params: { id: res.itemId } })
  } catch {
    ElMessage.error('发布失败，请重试')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.publish-page { max-width: 720px; margin: 0 auto; }
.page-title { font-size: 22px; font-weight: 600; margin-bottom: 20px; }
.form-card { background: var(--bg-white); padding: 32px; border-radius: var(--radius-base); }
.image-inputs { display: flex; flex-direction: column; gap: 8px; width: 100%; }
.image-input-row { display: flex; gap: 8px; align-items: center; }
.image-input-row .el-input { flex: 1; }
</style>
