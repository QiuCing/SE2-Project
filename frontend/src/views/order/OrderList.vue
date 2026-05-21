<template>
  <div class="order-list-page">
    <h2 class="page-title">我的订单</h2>

    <el-tabs v-model="activeTab" @tab-change="fetchOrders">
      <el-tab-pane label="全部" name="" />
      <el-tab-pane v-for="(label, key) in ORDER_STATUS_MAP" :key="key" :label="label" :name="key" />
    </el-tabs>

    <div v-if="loading" class="loading-area">
      <el-skeleton :rows="2" animated v-for="i in 3" :key="i" style="margin-bottom:12px" />
    </div>

    <div v-else-if="orders.length === 0" class="empty-area">
      <el-empty description="暂无订单">
        <el-button type="primary" @click="$router.push('/')">去逛逛</el-button>
      </el-empty>
    </div>

    <div v-else class="order-items">
      <div v-for="o in orders" :key="o.id" class="order-item" @click="$router.push(`/orders/${o.id}`)">
        <div class="order-head">
          <span class="order-id">订单 #{{ o.id }}</span>
          <el-tag :type="tagType(o.status)" size="small">{{ ORDER_STATUS_MAP[o.status] || o.status }}</el-tag>
        </div>
        <div class="order-body">
          <span>商品ID: #{{ o.itemId }}</span>
          <span class="order-price">¥{{ o.price.toFixed(2) }}</span>
        </div>
        <div class="order-foot">{{ formatDateTime(o.createdAt) }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { orderApi } from '@/api/modules/order'
import { ORDER_STATUS_MAP } from '@/utils/constants'
import { formatDateTime } from '@/utils/format'
import { ElMessage } from 'element-plus'
import type { OrderDetail } from '@/api/types/order'

const orders = ref<OrderDetail[]>([])
const loading = ref(false)
const activeTab = ref('')

function tagType(status: string) {
  const map: Record<string, string> = { COMPLETED: 'success', CANCELLED: 'danger', REFUNDED: 'danger', PENDING: 'warning' }
  return map[status] || ''
}

async function fetchOrders() {
  loading.value = true
  try {
    const res = await orderApi.list({
      status: activeTab.value || undefined,
      page: 1,
      pageSize: 50,
    })
    orders.value = res.list
  } catch {
    ElMessage.error('加载订单失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => fetchOrders())
</script>

<style scoped>
.order-list-page { max-width: 800px; margin: 0 auto; }
.page-title { font-size: 22px; font-weight: 600; margin-bottom: 16px; }

.order-items { display: flex; flex-direction: column; gap: 12px; }
.order-item {
  background: var(--bg-white);
  border-radius: var(--radius-base);
  padding: 16px 20px;
  cursor: pointer;
  transition: box-shadow 0.2s;
}
.order-item:hover { box-shadow: var(--shadow-base); }

.order-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.order-id { font-weight: 600; font-size: 15px; }

.order-body {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 4px;
}
.order-price { font-weight: 600; color: #f56c6c; }
.order-foot { font-size: 12px; color: var(--text-placeholder); }

.loading-area, .empty-area { padding: 40px 0; }
</style>
