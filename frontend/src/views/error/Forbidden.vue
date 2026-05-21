<template>
  <div class="error-page">
    <h1>403</h1>
    <p>您没有权限访问此页面</p>
    <el-button type="primary" @click="$router.push('/')">返回首页</el-button>
  </div>
</template>

<style scoped>
.error-page {
  text-align: center;
  padding: 100px 20px;
}
.error-page h1 {
  font-size: 72px;
  color: var(--warning-color);
  margin-bottom: 16px;
}
.error-page p {
  font-size: 16px;
  color: var(--text-secondary);
  margin-bottom: 24px;
}
</style>
