<template>
  <div class="item-card" @click="$router.push(`/items/${item.id}`)">
    <div class="item-image">
      <el-image :src="item.images?.[0] || 'https://picsum.photos/seed/default/400/300'" fit="cover" lazy />
      <span class="item-condition" :class="conditionClass">{{ conditionLabel }}</span>
      <button class="fav-btn" :class="{ favorited: isFav }" @click.stop="toggleFav">
        <el-icon><StarFilled v-if="isFav" /><Star v-else /></el-icon>
        {{ displayFavCount }}
      </button>
    </div>
    <div class="item-info">
      <h3 class="item-title">{{ item.title }}</h3>
      <div class="item-meta">
        <span class="item-price">¥{{ item.price.toFixed(2) }}</span>
        <span class="item-stats">
          <el-icon><View /></el-icon> {{ item.viewCount }}
        </span>
      </div>
      <div class="item-time">{{ timeAgo(item.createdAt) }} · 卖家 #{{ item.sellerId }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Star, StarFilled, View } from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'
import { ElMessage } from 'element-plus'
import { timeAgo } from '@/utils/format'
import { ITEM_CONDITION_MAP } from '@/utils/constants'

const props = defineProps<{
  item: {
    id: number
    sellerId: number
    title: string
    price: number
    condition: string
    viewCount: number
    favoriteCount: number
    images?: string[]
    createdAt: string
  }
}>()

const router = useRouter()
const auth = useAuthStore()
const isFav = ref(false)

const displayFavCount = computed(() => {
  return props.item.favoriteCount + (isFav.value ? 1 : 0)
})

function toggleFav() {
  if (!auth.isLoggedIn) {
    ElMessage.warning('请先登录')
    router.push({ name: 'Login', query: { redirect: router.currentRoute.value.fullPath } })
    return
  }
  isFav.value = !isFav.value
}

const conditionLabel = computed(() => ITEM_CONDITION_MAP[props.item.condition] || props.item.condition)
const conditionClass = computed(() => `condition-${props.item.condition.toLowerCase()}`)
</script>
