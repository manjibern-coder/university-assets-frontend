<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Lock, User } from '@lucide/vue'
import request from '../api/request'

const router = useRouter()
const formRef = ref(null)
const loading = ref(false)
const errorMessage = ref('')

const form = reactive({
  username: '',
  password: '',
})

const rules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
}

async function handleLogin() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  errorMessage.value = ''
  try {
    const data = await request.post('/auth/login', {
      username: form.username.trim(),
      password: form.password,
    })
    localStorage.setItem('token', data?.token ?? '')
    localStorage.setItem('userId', String(data?.userId ?? ''))
    localStorage.setItem('username', data?.username ?? '')
    localStorage.setItem('realName', data?.realName ?? '')
    localStorage.setItem(
      'roles',
      typeof data?.roles === 'string'
        ? data.roles
        : JSON.stringify(data?.roles ?? []),
    )
    await router.push('/dashboard')
  } catch (err) {
    errorMessage.value = err?.message || '登录失败'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <div class="login-card app-card">
      <div class="login-header">
        <h1 class="login-title">高校固定资产信息管理系统</h1>
        <p class="login-subtitle">请使用账号密码登录系统</p>
      </div>

      <el-alert
        v-if="errorMessage"
        :title="errorMessage"
        type="error"
        show-icon
        :closable="false"
        class="login-alert"
      />

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        @keyup.enter="handleLogin"
      >
        <el-form-item label="账号" prop="username">
          <el-input
            v-model="form.username"
            placeholder="请输入账号"
            autocomplete="username"
          >
            <template #prefix>
              <User :size="18" :stroke-width="1.75" />
            </template>
          </el-input>
        </el-form-item>

        <el-form-item label="密码" prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="请输入密码"
            show-password
            autocomplete="current-password"
          >
            <template #prefix>
              <Lock :size="18" :stroke-width="1.75" />
            </template>
          </el-input>
        </el-form-item>

        <el-form-item class="login-submit-item">
          <el-button
            type="primary"
            :loading="loading"
            class="login-submit"
            @click="handleLogin"
          >
            登录
          </el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f7fa;
  padding: 24px;
}

.login-card {
  width: 100%;
  max-width: 400px;
  padding: 32px;
}

.login-header {
  margin-bottom: 24px;
  text-align: center;
}

.login-title {
  margin: 0 0 8px;
  font-size: 20px;
  font-weight: 600;
  color: #1f2a44;
}

.login-subtitle {
  margin: 0;
  font-size: 13px;
  color: #6b7280;
}

.login-alert {
  margin-bottom: 16px;
}

.login-submit-item {
  margin-top: 24px;
  margin-bottom: 0;
}

.login-submit {
  width: 100%;
}
</style>
