<template>
  <div class="review-card">
    <div class="review-header">
      <div class="reviewer-info">
        <span class="reviewer-id">用户 #{{ review.reviewerId }}</span>
        <span class="review-to">→ 用户 #{{ review.reviewedId }}</span>
      </div>
      <div class="review-rating">
        <el-rate v-model="review.rating" disabled show-score text-color="#f7ba2a" />
      </div>
    </div>
    <div class="review-content" v-if="review.content">{{ review.content }}</div>
    <div class="review-footer">
      <span>订单 #{{ review.orderId }}</span>
      <span>{{ formatDateTime(review.createdAt) }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { formatDateTime } from '@/utils/format'

defineProps<{
  review: {
    id: number
    orderId: number
    reviewerId: number
    reviewedId: number
    rating: number
    content: string | null
    createdAt: string
  }
}>()
</script>

<style scoped>
.review-card {
  background: var(--bg-white);
  border-radius: var(--radius-base);
  padding: 16px 20px;
  margin-bottom: 12px;
}
.review-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.reviewer-info { font-size: 14px; color: var(--text-secondary); }
.review-to { margin-left: 4px; }
.review-rating { display: flex; align-items: center; }
.review-content { font-size: 14px; color: var(--text-regular); line-height: 1.6; margin-bottom: 8px; }
.review-footer {
  font-size: 12px;
  color: var(--text-placeholder);
  display: flex;
  justify-content: space-between;
}
</style>
