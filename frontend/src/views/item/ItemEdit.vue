<template>
  <div class="publish-page" v-loading="loading">
    <h2 class="page-title">编辑商品</h2>
    <div class="form-card">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px" label-position="top">
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" maxlength="80" show-word-limit />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="4" maxlength="2000" show-word-limit />
        </el-form-item>
        <el-form-item label="价格" prop="price">
          <el-input-number v-model="form.price" :min="0.01" :precision="2" style="width:200px" />
        </el-form-item>
        <el-form-item label="成色" prop="condition">
          <el-select v-model="form.condition" style="width:200px">
            <el-option v-for="(label, key) in ITEM_CONDITION_MAP" :key="key" :label="label" :value="key" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="submitting" @click="handleUpdate">保存修改</el-button>
          <el-button @click="$router.push(`/items/${itemId}`)">取消</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { itemApi } from '@/api/modules/item'
import { ITEM_CONDITION_MAP } from '@/utils/constants'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'

const route = useRoute()
const router = useRouter()
const formRef = ref<FormInstance>()
const loading = ref(true)
const submitting = ref(false)
const itemId = Number(route.params.id)
if (!Number.isFinite(itemId) || itemId < 1) {
  router.replace({ name: 'NotFound' })
  throw new Error('Invalid item ID')
}

const form = reactive({
  title: '',
  description: '',
  price: 0,
  condition: 'GOOD',
  imageUrls: [] as string[],
})

const rules: FormRules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }, { min: 2, max: 80, message: '标题2-80字', trigger: 'blur' }],
  description: [{ required: true, message: '请输入描述', trigger: 'blur' }, { min: 10, max: 2000, message: '描述10-2000字', trigger: 'blur' }],
  price: [{ required: true, message: '请输入价格', trigger: 'blur' }, { type: 'number', min: 0.01, message: '价格必须大于0', trigger: 'blur' }],
  condition: [{ required: true, message: '请选择成色', trigger: 'change' }],
}

onMounted(async () => {
  try {
    const item = await itemApi.getById(itemId)
    form.title = item.title
    form.description = item.description
    form.price = item.price
    form.condition = item.condition
    form.imageUrls = [...(item.images || [])]
  } catch {
    ElMessage.error('加载商品失败')
  } finally {
    loading.value = false
  }
})

async function handleUpdate() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  submitting.value = true
  try {
    await itemApi.update(itemId, { ...form, categoryId: 101, imageUrls: form.imageUrls.filter(Boolean) })
    ElMessage.success('修改成功')
    router.push({ name: 'ItemDetail', params: { id: itemId } })
  } catch {
    ElMessage.error('修改失败，请重试')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.publish-page { max-width: 720px; margin: 0 auto; }
.page-title { font-size: 22px; font-weight: 600; margin-bottom: 20px; }
.form-card { background: var(--bg-white); padding: 32px; border-radius: var(--radius-base); }
</style>
