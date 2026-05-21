<template>
  <div class="home">
    <div class="search-bar">
      <el-input
        v-model="keyword"
        placeholder="搜索商品..."
        size="large"
        clearable
        @clear="search"
        @keyup.enter="search"
      >
        <template #append>
          <el-button :icon="Search" @click="search" />
        </template>
      </el-input>
    </div>

    <div class="filters">
      <el-select v-model="filters.condition" placeholder="成色" clearable style="width:140px" @change="applyFilters">
        <el-option v-for="(label, key) in ITEM_CONDITION_MAP" :key="key" :label="label" :value="key" />
      </el-select>
      <el-select v-model="sortBy" placeholder="排序" style="width:140px" @change="applyFilters">
        <el-option label="最新发布" value="createdAt" />
        <el-option label="价格从低到高" value="price_asc" />
        <el-option label="价格从高到低" value="price_desc" />
        <el-option label="最多浏览" value="viewCount" />
      </el-select>
    </div>

    <div v-if="loading" class="loading-area">
      <el-skeleton :rows="3" animated v-for="i in 3" :key="i" style="margin-bottom:16px" />
    </div>

    <div v-else-if="error" class="empty-area">
      <el-empty description="加载失败，请刷新重试">
        <el-button type="primary" @click="fetchItems">重新加载</el-button>
      </el-empty>
    </div>

    <div v-else-if="items.length === 0" class="empty-area">
      <el-empty description="暂无商品" />
    </div>

    <div v-else class="item-grid">
      <ItemCard v-for="item in items" :key="item.id" :item="item" />
    </div>

    <AppPagination :total="total" :page="filters.page" :page-size="filters.pageSize" @change="handlePageChange" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { itemApi } from '@/api/modules/item'
import { ITEM_CONDITION_MAP } from '@/utils/constants'
import { ElMessage } from 'element-plus'
import type { ItemInfo } from '@/api/types/item'
import ItemCard from '@/components/item/ItemCard.vue'
import AppPagination from '@/components/common/AppPagination.vue'

const keyword = ref('')
const sortBy = ref('createdAt')
const items = ref<ItemInfo[]>([])
const total = ref(0)
const loading = ref(false)
const error = ref(false)

const filters = reactive({
  condition: '',
  page: 1,
  pageSize: 10,
})

async function fetchItems() {
  loading.value = true
  error.value = false
  try {
    let sortField = sortBy.value
    let sortOrder = 'DESC'
    if (sortBy.value === 'price_asc') { sortField = 'price'; sortOrder = 'ASC' }
    else if (sortBy.value === 'price_desc') { sortField = 'price'; sortOrder = 'DESC' }
    else if (sortBy.value === 'viewCount') { sortField = 'viewCount'; sortOrder = 'DESC' }
    else { sortField = 'createdAt'; sortOrder = 'DESC' }

    const res = await itemApi.list({
      keyword: keyword.value || undefined,
      condition: filters.condition || undefined,
      page: filters.page,
      pageSize: filters.pageSize,
      sortBy: sortField,
      sortOrder,
    })
    items.value = res.list
    total.value = res.total
  } catch {
    error.value = true
    ElMessage.error('加载商品失败')
  } finally {
    loading.value = false
  }
}

function search() { filters.page = 1; fetchItems() }
function applyFilters() { filters.page = 1; fetchItems() }
function handlePageChange(p: { page: number; pageSize: number }) {
  filters.page = p.page
  filters.pageSize = p.pageSize
  fetchItems()
}

onMounted(() => fetchItems())
</script>

<style scoped>
.search-bar {
  margin-bottom: 16px;
  max-width: 600px;
}

.filters {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}

.item-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

@media (max-width: 1000px) { .item-grid { grid-template-columns: repeat(3, 1fr); } }
@media (max-width: 768px) { .item-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 480px) { .item-grid { grid-template-columns: 1fr; } }

.loading-area, .empty-area {
  padding: 40px 0;
}
</style>
