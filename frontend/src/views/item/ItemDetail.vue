<template>
  <div class="item-detail" v-loading="loading">
    <template v-if="item">
      <div class="detail-main">
        <div class="detail-image">
          <el-image :src="item.images?.[0] || 'https://picsum.photos/seed/detail/600/400'" fit="cover" style="width:100%;height:400px;border-radius:8px" />
        </div>
        <div class="detail-info">
          <h1 class="detail-title">{{ item.title }}</h1>
          <div class="detail-price">¥{{ item.price.toFixed(2) }}</div>
          <div class="detail-meta">
            <el-tag :type="conditionType">{{ conditionLabel }}</el-tag>
            <span class="meta-item"><el-icon><View /></el-icon> {{ item.viewCount }} 次浏览</span>
            <span class="meta-item"><el-icon><Star /></el-icon> {{ item.favoriteCount }} 人收藏</span>
            <span class="meta-item">发布于 {{ formatDateTime(item.createdAt) }}</span>
          </div>
          <div class="detail-actions" v-if="item.status === 'PUBLISHED'">
            <el-button type="primary" size="large" @click="showOrderDialog = true" :disabled="auth.userId === item.sellerId">
              立即购买
            </el-button>
          </div>
          <el-tag v-else type="info" size="large">{{ statusLabel }}</el-tag>

          <div class="detail-desc">
            <h3>商品描述</h3>
            <p>{{ item.description }}</p>
          </div>
        </div>
      </div>

      <el-dialog v-model="showOrderDialog" title="确认下单" width="420px">
        <div class="order-confirm">
          <p><strong>商品：</strong>{{ item.title }}</p>
          <p><strong>金额：</strong>¥{{ item.price.toFixed(2) }}</p>
          <div class="payment-method">
            <p><strong>支付方式：</strong></p>
            <el-radio-group v-model="paymentMethod">
              <el-radio value="WALLET">钱包</el-radio>
              <el-radio value="ALIPAY">支付宝</el-radio>
              <el-radio value="WECHATPAY">微信支付</el-radio>
            </el-radio-group>
          </div>
        </div>
        <template #footer>
          <el-button @click="showOrderDialog = false">取消</el-button>
          <el-button type="primary" :loading="ordering" @click="handleOrder">确认下单</el-button>
        </template>
      </el-dialog>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { itemApi } from '@/api/modules/item'
import { orderApi } from '@/api/modules/order'
import { ITEM_CONDITION_MAP, ITEM_STATUS_MAP } from '@/utils/constants'
import { formatDateTime } from '@/utils/format'
import { ElMessage } from 'element-plus'
import type { ItemDetail } from '@/api/types/item'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const item = ref<ItemDetail | null>(null)
const loading = ref(true)
const showOrderDialog = ref(false)
const ordering = ref(false)
const paymentMethod = ref('WALLET')

const conditionLabel = computed(() => ITEM_CONDITION_MAP[item.value?.condition || ''] || '')
const conditionType = computed(() => {
  const c = item.value?.condition
  if (c === 'NEW') return 'success'
  if (c === 'LIKE_NEW') return ''
  if (c === 'GOOD') return 'warning'
  return 'info'
})
const statusLabel = computed(() => ITEM_STATUS_MAP[item.value?.status || ''] || '')

async function fetchItem() {
  loading.value = true
  try {
    const id = Number(route.params.id)
    if (!Number.isFinite(id) || id < 1) {
      router.replace({ name: 'NotFound' })
      return
    }
    item.value = await itemApi.getById(id)
  } catch {
    ElMessage.error('加载商品失败')
  } finally {
    loading.value = false
  }
}

async function handleOrder() {
  if (!auth.isLoggedIn) {
    router.push({ name: 'Login', query: { redirect: route.fullPath } })
    return
  }
  ordering.value = true
  try {
    const res = await orderApi.create({
      itemId: item.value!.id,
      price: item.value!.price,
      paymentMethod: paymentMethod.value,
    })
    ElMessage.success('下单成功')
    showOrderDialog.value = false
    router.push({ name: 'OrderDetail', params: { id: res.orderId } })
  } catch {
    ElMessage.error('下单失败，请重试')
  } finally {
    ordering.value = false
  }
}

onMounted(() => fetchItem())
</script>

<style scoped>
.detail-main {
  display: flex;
  gap: 32px;
  background: var(--bg-white);
  border-radius: var(--radius-base);
  padding: 24px;
}

.detail-image {
  flex: 0 0 400px;
}

.detail-info {
  flex: 1;
}

.detail-title {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 12px;
}

.detail-price {
  font-size: 28px;
  font-weight: 700;
  color: #f56c6c;
  margin-bottom: 16px;
}

.detail-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: center;
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 24px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.detail-actions {
  margin-bottom: 24px;
}

.detail-desc {
  border-top: 1px solid var(--border-light);
  padding-top: 20px;
}

.detail-desc h3 {
  font-size: 16px;
  margin-bottom: 12px;
}

.detail-desc p {
  font-size: 14px;
  color: var(--text-regular);
  line-height: 1.8;
  white-space: pre-wrap;
}

.order-confirm p {
  margin-bottom: 12px;
}

.payment-method {
  margin-top: 8px;
}

@media (max-width: 768px) {
  .detail-main { flex-direction: column; }
  .detail-image { flex: none; }
}
</style>
