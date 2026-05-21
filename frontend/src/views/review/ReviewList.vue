<template>
  <div class="review-page">
    <div class="review-header">
      <h2>评价列表</h2>
      <el-button type="primary" @click="reviewFormRef?.open()">提交评价</el-button>
    </div>

    <div class="review-filter">
      <el-input v-model="reviewedIdFilter" placeholder="按被评价用户ID筛选" clearable style="width:240px" @change="fetchReviews" />
    </div>

    <div v-if="loading" class="loading-area">
      <el-skeleton :rows="3" animated v-for="i in 2" :key="i" style="margin-bottom:12px" />
    </div>

    <div v-else-if="reviews.length === 0" class="empty-area">
      <el-empty description="暂无评价" />
    </div>

    <div v-else>
      <ReviewCard v-for="r in reviews" :key="r.id" :review="r" />
    </div>

    <AppPagination :total="total" :page="page" :page-size="pageSize" @change="handlePageChange" />

    <ReviewForm ref="reviewFormRef" @submitted="fetchReviews" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { reviewApi } from '@/api/modules/review'
import { ElMessage } from 'element-plus'
import type { ReviewInfo } from '@/api/types/review'
import ReviewCard from '@/components/review/ReviewCard.vue'
import ReviewForm from '@/components/review/ReviewForm.vue'
import AppPagination from '@/components/common/AppPagination.vue'

const reviews = ref<ReviewInfo[]>([])
const total = ref(0)
const loading = ref(false)
const page = ref(1)
const pageSize = ref(10)
const reviewedIdFilter = ref('')
const reviewFormRef = ref<InstanceType<typeof ReviewForm>>()

async function fetchReviews() {
  loading.value = true
  try {
    const res = await reviewApi.list({
      reviewedId: reviewedIdFilter.value ? Number(reviewedIdFilter.value) : undefined,
      page: page.value,
      pageSize: pageSize.value,
    })
    reviews.value = res.list
    total.value = res.total
  } catch {
    ElMessage.error('加载评价失败')
  } finally {
    loading.value = false
  }
}

function handlePageChange(p: { page: number; pageSize: number }) {
  page.value = p.page
  pageSize.value = p.pageSize
  fetchReviews()
}

onMounted(() => fetchReviews())
</script>

<style scoped>
.review-page { max-width: 800px; margin: 0 auto; }
.review-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.review-header h2 { font-size: 22px; font-weight: 600; }
.review-filter { margin-bottom: 20px; }
.loading-area, .empty-area { padding: 40px 0; }
</style>
