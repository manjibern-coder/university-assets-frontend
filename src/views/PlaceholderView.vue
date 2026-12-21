<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const pageTitle = computed(() => route.meta?.title || '页面')
</script>

<template>
  <div class="app-card">
    <h2 class="placeholder-title">{{ pageTitle }}</h2>
    <p class="placeholder-desc">{{ pageTitle }}模块占位页</p>
  </div>
</template>

<style scoped>
.placeholder-title {
  margin: 0 0 8px;
  font-size: 18px;
  font-weight: 600;
  color: #1f2a44;
}

.placeholder-desc {
  margin: 0;
  color: #6b7280;
}
</style>
