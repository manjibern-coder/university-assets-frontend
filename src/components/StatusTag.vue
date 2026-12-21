<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: {
    type: [Number, String],
    required: true,
  },
})

const STATUS_MAP = {
  0: { label: '待入库', color: '#64748b', bg: '#f1f5f9', border: '#cbd5e1' },
  1: { label: '闲置', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
  2: { label: '在用', color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
  3: { label: '调拨中', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
  4: { label: '维修中', color: '#ea580c', bg: '#fff7ed', border: '#fed7aa' },
  5: { label: '待处置', color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
  6: { label: '已处置', color: '#374151', bg: '#e5e7eb', border: '#9ca3af' },
}

const config = computed(() => {
  const key = Number(props.status)
  return (
    STATUS_MAP[key] || {
      label: `未知(${props.status})`,
      color: '#64748b',
      bg: '#f1f5f9',
      border: '#cbd5e1',
    }
  )
})
</script>

<template>
  <el-tag
    size="small"
    effect="plain"
    :style="{
      color: config.color,
      backgroundColor: config.bg,
      borderColor: config.border,
    }"
  >
    {{ config.label }}
  </el-tag>
</template>
