<template>
  <el-dialog v-model="visible" title="提交评价" width="480px" @close="reset">
    <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
      <el-form-item label="订单ID" prop="orderId">
        <el-input-number v-model="form.orderId" :min="1" style="width:100%" />
      </el-form-item>
      <el-form-item label="被评价用户ID" prop="reviewedId">
        <el-input-number v-model="form.reviewedId" :min="1" style="width:100%" />
      </el-form-item>
      <el-form-item label="评分" prop="rating">
        <el-rate v-model="form.rating" />
      </el-form-item>
      <el-form-item label="评价内容" prop="content">
        <el-input v-model="form.content" type="textarea" :rows="3" maxlength="500" show-word-limit placeholder="分享你的交易体验..." />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="submit">提交评价</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { reviewApi } from '@/api/modules/review'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'

const visible = ref(false)
const formRef = ref<FormInstance>()
const submitting = ref(false)

const form = reactive({
  orderId: 0,
  reviewedId: 0,
  rating: 5,
  content: '',
})

const rules: FormRules = {
  orderId: [{ required: true, message: '请输入订单ID', trigger: 'blur' }],
  reviewedId: [{ required: true, message: '请输入被评价用户ID', trigger: 'blur' }],
  rating: [
    { required: true, message: '请评分', trigger: 'change' },
    { type: 'number', min: 1, max: 5, message: '评分1-5', trigger: 'change' },
  ],
}

const emit = defineEmits<{ submitted: [] }>()

function open(orderId?: number, reviewedId?: number) {
  if (orderId) form.orderId = orderId
  if (reviewedId) form.reviewedId = reviewedId
  visible.value = true
}

function reset() {
  form.orderId = 0
  form.reviewedId = 0
  form.rating = 5
  form.content = ''
}

async function submit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  submitting.value = true
  try {
    await reviewApi.submit({
      orderId: form.orderId,
      reviewedId: form.reviewedId,
      rating: form.rating,
      content: form.content || undefined,
    })
    ElMessage.success('评价提交成功')
    visible.value = false
    emit('submitted')
  } catch {
    ElMessage.error('提交评价失败，请重试')
  } finally {
    submitting.value = false
  }
}

defineExpose({ open })
</script>
