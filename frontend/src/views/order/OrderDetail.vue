<template>
  <div class="order-detail-page" v-loading="loading">
    <div class="back-link">
      <el-button text :icon="ArrowLeft" @click="$router.push('/orders')">返回订单列表</el-button>
    </div>

    <template v-if="order">
      <div class="order-header">
        <h2>订单 #{{ order.id }}</h2>
        <el-tag :type="statusType" size="large">{{ statusLabel }}</el-tag>
      </div>

      <OrderTimeline :status="order.status" />

      <el-row :gutter="20">
        <el-col :span="12">
          <div class="info-card">
            <h3>订单信息</h3>
            <div class="info-row"><span>商品ID：</span><router-link :to="`/items/${order.itemId}`">#{{ order.itemId }}</router-link></div>
            <div class="info-row"><span>金额：</span><strong class="price">¥{{ order.price.toFixed(2) }}</strong></div>
            <div class="info-row"><span>买家ID：</span>{{ order.buyerId }}</div>
            <div class="info-row"><span>卖家ID：</span>{{ order.sellerId }}</div>
            <div class="info-row"><span>创建时间：</span>{{ formatDateTime(order.createdAt) }}</div>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="info-card">
            <h3>订单操作</h3>
            <div class="actions">
              <el-button
                v-if="order.status === 'PENDING'"
                type="primary"
                :disabled="statusChanging"
                @click="changeStatus('PAID')"
              >
                模拟支付
              </el-button>
              <el-button
                v-if="order.status === 'PAID'"
                type="success"
                :disabled="statusChanging"
                @click="changeStatus('SHIPPED')"
              >
                模拟发货
              </el-button>
              <el-button
                v-if="order.status === 'SHIPPED'"
                type="success"
                :disabled="statusChanging"
                @click="changeStatus('COMPLETED')"
              >
                确认收货
              </el-button>
              <el-button
                v-if="['PENDING', 'PAID', 'SHIPPED'].includes(order.status)"
                type="danger"
                plain
                :disabled="statusChanging"
                @click="changeStatus('CANCELLED')"
              >
                取消订单
              </el-button>
              <el-button
                v-if="order.status === 'COMPLETED'"
                type="primary"
                @click="showReviewDialog(order.id, order.buyerId === auth.userId ? order.sellerId : order.buyerId)"
              >
                提交评价
              </el-button>
              <el-button
                v-if="order.status === 'COMPLETED'"
                type="warning"
                @click="$router.push({ name: 'Reviews', query: { orderId: String(order.id) } })"
              >
                查看评价
              </el-button>
            </div>
          </div>
        </el-col>
      </el-row>

      <div class="chat-section">
        <h3>订单沟通</h3>
        <OrderChat
          :messages="order.messages"
          :my-user-id="auth.userId"
          @send="handleSendMessage"
        />
      </div>
    </template>

    <ReviewForm ref="reviewFormRef" @submitted="fetchOrder" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft } from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'
import { orderApi } from '@/api/modules/order'
import { ORDER_STATUS_MAP } from '@/utils/constants'
import { formatDateTime } from '@/utils/format'
import { ElMessage } from 'element-plus'
import OrderTimeline from '@/components/order/OrderTimeline.vue'
import OrderChat from '@/components/order/OrderChat.vue'
import ReviewForm from '@/components/review/ReviewForm.vue'
import type { OrderDetail } from '@/api/types/order'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const order = ref<OrderDetail | null>(null)
const loading = ref(true)
const statusChanging = ref(false)
const reviewFormRef = ref<InstanceType<typeof ReviewForm>>()

function showReviewDialog(orderId: number, reviewedId: number) {
  reviewFormRef.value?.open(orderId, reviewedId)
}

const statusLabel = computed(() => ORDER_STATUS_MAP[order.value?.status || ''] || '')
const statusType = computed(() => {
  const s = order.value?.status
  if (s === 'COMPLETED') return 'success'
  if (s === 'CANCELLED' || s === 'REFUNDED') return 'danger'
  if (s === 'PENDING') return 'warning'
  return ''
})

function validateRouteId(): number | null {
  const id = Number(route.params.id)
  if (!Number.isFinite(id) || id < 1) {
    router.replace({ name: 'NotFound' })
    return null
  }
  return id
}

async function fetchOrder() {
  loading.value = true
  try {
    const id = validateRouteId()
    if (id === null) return
    order.value = await orderApi.getById(id)
  } catch (e: any) {
    if (e.message !== 'Invalid order ID') {
      ElMessage.error('加载订单失败')
    }
  } finally {
    loading.value = false
  }
}

function changeStatus(newStatus: string) {
  if (!order.value || statusChanging.value) return
  statusChanging.value = true
  order.value.status = newStatus
  ElMessage.success(`订单状态已更新为：${ORDER_STATUS_MAP[newStatus]}`)
  if (newStatus === 'CANCELLED') {
    setTimeout(() => {
      router.push({ name: 'ItemDetail', params: { id: order.value!.itemId } })
    }, 600)
  } else {
    setTimeout(() => { statusChanging.value = false }, 500)
  }
}

async function handleSendMessage(content: string) {
  if (!order.value) return
  try {
    await orderApi.sendMessage(order.value.id, content)
    order.value = await orderApi.getById(order.value.id)
  } catch {
    ElMessage.error('发送失败，请重试')
  }
}

onMounted(() => fetchOrder())
</script>

<style scoped>
.order-detail-page { max-width: 1000px; margin: 0 auto; }
.back-link { margin-bottom: 16px; }

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.order-header h2 { font-size: 22px; font-weight: 600; }

.info-card {
  background: var(--bg-white);
  padding: 20px;
  border-radius: var(--radius-base);
  margin-bottom: 20px;
}
.info-card h3 { font-size: 15px; font-weight: 600; margin-bottom: 12px; }

.info-row {
  font-size: 14px;
  color: var(--text-regular);
  margin-bottom: 8px;
  display: flex;
  gap: 8px;
}
.info-row span { color: var(--text-secondary); }

.price { color: #f56c6c; font-size: 18px; }

.actions { display: flex; flex-wrap: wrap; gap: 8px; }

.chat-section { margin-top: 24px; }
.chat-section h3 { font-size: 16px; font-weight: 600; margin-bottom: 12px; }
</style>
