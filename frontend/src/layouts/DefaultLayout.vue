<template>
  <div class="layout">
    <header class="header">
      <div class="header-inner">
        <router-link to="/" class="logo">
          <span class="logo-text">CampusHub</span>
        </router-link>
        <div class="header-actions">
          <template v-if="auth.isLoggedIn">
            <router-link to="/items/new">
              <el-button type="primary" size="small">发布商品</el-button>
            </router-link>
            <router-link to="/orders">
              <el-button text>我的订单</el-button>
            </router-link>
            <el-dropdown trigger="click">
              <span class="user-trigger">
                <el-avatar :size="32" icon="UserFilled" />
                <span class="username">{{ auth.user?.username }} <span class="user-id">#{{ auth.userId }}</span></span>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="$router.push('/orders')">我的订单</el-dropdown-item>
                  <el-dropdown-item @click="$router.push('/items/new')">发布商品</el-dropdown-item>
                  <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
          <template v-else>
            <router-link to="/auth/login">
              <el-button text>登录</el-button>
            </router-link>
            <router-link to="/auth/register">
              <el-button type="primary" size="small">注册</el-button>
            </router-link>
          </template>
        </div>
      </div>
    </header>
    <main class="main">
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

const auth = useAuthStore()
const router = useRouter()

function handleLogout() {
  auth.logout()
  router.push({ name: 'Login' })
}
</script>

<style scoped>
.layout {
  min-height: 100vh;
}

.header {
  background: var(--bg-white);
  border-bottom: 1px solid var(--border-light);
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: var(--shadow-base);
}

.header-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo-text {
  font-size: 20px;
  font-weight: 700;
  color: var(--primary-color);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-trigger {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.username {
  font-size: 14px;
  color: var(--text-regular);
}
.user-id {
  font-size: 12px;
  color: var(--text-placeholder);
}

.main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}
</style>
