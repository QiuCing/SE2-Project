<template>
  <div class="auth-layout">
    <div class="auth-card">
      <router-link to="/" class="auth-logo">CampusHub</router-link>
      <router-view />
    </div>
  </div>
</template>

<style scoped>
.auth-layout {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.auth-card {
  background: var(--bg-white);
  border-radius: var(--radius-base);
  padding: 40px;
  width: 420px;
  max-width: 90vw;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
}

.auth-logo {
  display: block;
  text-align: center;
  font-size: 28px;
  font-weight: 700;
  color: var(--primary-color);
  margin-bottom: 32px;
}
</style>
