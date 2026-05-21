<template>
  <div class="auth-form">
    <h2 class="form-title">注册</h2>
    <el-form ref="formRef" :model="form" :rules="rules" label-position="top" @submit.prevent="handleRegister">
      <el-form-item label="用户名" prop="username">
        <el-input v-model="form.username" placeholder="3-20位字母、数字或下划线" size="large" />
      </el-form-item>
      <el-form-item label="邮箱" prop="email">
        <el-input v-model="form.email" placeholder="请输入邮箱地址" size="large" />
      </el-form-item>
      <el-form-item label="手机号" prop="phone">
        <el-input v-model="form.phone" placeholder="请输入手机号" size="large" />
      </el-form-item>
      <el-form-item label="密码" prop="password">
        <el-input v-model="form.password" type="password" placeholder="至少8位，包含字母和数字" size="large" show-password />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" size="large" :loading="loading" native-type="submit" style="width:100%">
          注册
        </el-button>
      </el-form-item>
    </el-form>
    <div class="form-footer">
      已有账号？<router-link to="/auth/login">去登录</router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { isValidUsername, isValidEmail, isValidPhone, isValidPassword } from '@/utils/validators'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'

const router = useRouter()
const auth = useAuthStore()
const formRef = ref<FormInstance>()
const loading = ref(false)

const form = reactive({
  username: '',
  email: '',
  phone: '',
  password: '',
})

const rules: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { validator: (_r, v, cb) => isValidUsername(v) ? cb() : cb(new Error('3-20位字母、数字或下划线')), trigger: 'blur' },
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { validator: (_r, v, cb) => isValidEmail(v) ? cb() : cb(new Error('邮箱格式不正确')), trigger: 'blur' },
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { validator: (_r, v, cb) => isValidPhone(v) ? cb() : cb(new Error('手机号格式不正确')), trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { validator: (_r, v, cb) => isValidPassword(v) ? cb() : cb(new Error('至少8位，包含字母和数字')), trigger: 'blur' },
  ],
}

async function handleRegister() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  loading.value = true
  try {
    await auth.register({
      username: form.username.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      password: form.password,
    })
    ElMessage.success('注册成功，请登录')
    router.push({ name: 'Login' })
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.form-title {
  font-size: 22px;
  font-weight: 600;
  margin-bottom: 24px;
  text-align: center;
}

.form-footer {
  text-align: center;
  font-size: 14px;
  color: var(--text-secondary);
}
</style>
