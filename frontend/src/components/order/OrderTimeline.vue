<template>
  <div class="timeline">
    <div
      v-for="(step, i) in steps"
      :key="step.status"
      class="timeline-step"
      :class="{ active: i <= currentIndex, last: i === steps.length - 1 }"
    >
      <div class="step-dot">
        <el-icon v-if="i < currentIndex"><Check /></el-icon>
        <span v-else>{{ i + 1 }}</span>
      </div>
      <div class="step-content">
        <div class="step-title">{{ step.label }}</div>
        <div class="step-time" v-if="step.time">{{ step.time }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Check } from '@element-plus/icons-vue'

const ORDER_STATUS_FLOW = [
  { status: 'PENDING', label: '待付款' },
  { status: 'PAID', label: '已付款' },
  { status: 'SHIPPED', label: '已发货' },
  { status: 'COMPLETED', label: '已完成' },
]

const props = defineProps<{ status: string }>()

const steps = ORDER_STATUS_FLOW
const currentIndex = computed(() => steps.findIndex((s) => s.status === props.status))
</script>

<style scoped>
.timeline { display: flex; gap: 0; padding: 24px 0; }
.timeline-step { display: flex; align-items: center; gap: 8px; flex: 1; position: relative; }
.timeline-step::after {
  content: '';
  flex: 1;
  height: 2px;
  background: var(--border-base);
  margin: 0 12px;
}
.timeline-step.last::after { display: none; }
.timeline-step.active .step-dot { background: var(--primary-color); color: white; border-color: var(--primary-color); }
.timeline-step.active::after { background: var(--primary-color); }

.step-dot {
  width: 28px; height: 28px;
  border-radius: 50%;
  border: 2px solid var(--border-base);
  display: flex; align-items: center; justify-content: center;
  font-size: 12px; color: var(--text-secondary);
  flex-shrink: 0;
}
.step-title { font-size: 13px; white-space: nowrap; }
.step-time { font-size: 11px; color: var(--text-placeholder); }
</style>
