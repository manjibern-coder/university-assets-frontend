<template>
  <div style="max-width:640px;margin:24px auto;padding:0 16px">
    <el-card v-if="asset">
      <h2>{{ asset.assetName }}</h2>
      <el-descriptions :column="1" border>
        <el-descriptions-item label="资产编号">{{ asset.assetCode }}</el-descriptions-item>
        <el-descriptions-item label="规格">{{ asset.specModel }}</el-descriptions-item>
        <el-descriptions-item label="品牌">{{ asset.brand }}</el-descriptions-item>
        <el-descriptions-item label="存放地点">{{ asset.storageLocation }}</el-descriptions-item>
        <el-descriptions-item label="状态"><StatusTag :status="asset.status" /></el-descriptions-item>
      </el-descriptions>
      <h4>流转记录</h4>
      <el-timeline><el-timeline-item v-for="(log,i) in asset.flowLogs" :key="i" :timestamp="log.operate_time">{{ log.biz_type }} {{ log.before_status }} → {{ log.after_status }} {{ log.remark }}</el-timeline-item></el-timeline>
      <p v-if="!asset.flowLogs?.length">暂无流水</p>
    </el-card>
    <el-empty v-else description="资产不存在" />
  </div>
</template>
<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import axios from 'axios'
import StatusTag from '../components/StatusTag.vue'
const route = useRoute()
const asset = ref(null)
onMounted(async () => {
  const res = await axios.get(`/public/assets/${route.params.code}`)
  asset.value = res.data.data
})
</script>
