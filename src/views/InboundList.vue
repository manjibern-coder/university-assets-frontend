<template>
  <div>
    <el-card>
      <el-form :inline="true">
        <el-form-item label="状态">
          <el-select v-model="query.status" placeholder="全部" clearable style="width:140px">
            <el-option label="待验收" :value="0" />
            <el-option label="已验收" :value="1" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="load">查询</el-button>
          <el-button type="success" @click="dialogVisible = true">新建入库单</el-button>
        </el-form-item>
      </el-form>
      <el-table :data="rows" v-loading="loading" border>
        <el-table-column prop="billNo" label="单号" width="170" />
        <el-table-column prop="assetId" label="资产ID" width="90" />
        <el-table-column prop="sourceType" label="来源" />
        <el-table-column prop="invoiceNo" label="发票号" />
        <el-table-column prop="operatorId" label="验收人ID" width="100" />
        <el-table-column prop="acceptTime" label="验收时间" width="180" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'warning'">{{ row.status === 1 ? '已验收' : '待验收' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button v-if="row.status === 0" link type="primary" @click="accept(row)">验收通过</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination style="margin-top:16px;justify-content:flex-end" layout="total, prev, pager, next" :total="total" :page-size="query.size" :current-page="query.page" @current-change="p => { query.page = p; load() }" />
    </el-card>

    <el-dialog v-model="dialogVisible" title="新建入库单" width="480px">
      <el-form :model="form" label-width="90px">
        <el-form-item label="资产ID"><el-input-number v-model="form.assetId" :min="1" /></el-form-item>
        <el-form-item label="来源"><el-input v-model="form.sourceType" /></el-form-item>
        <el-form-item label="发票号"><el-input v-model="form.invoiceNo" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '../api/request'

const query = reactive({ page: 1, size: 10, status: null })
const rows = ref([])
const total = ref(0)
const loading = ref(false)
const dialogVisible = ref(false)
const form = reactive({ assetId: 1, sourceType: '', invoiceNo: '' })

async function load() {
  loading.value = true
  try {
    const params = { page: query.page, size: query.size }
    if (query.status !== null && query.status !== '') params.status = query.status
    const data = await request.get('/inbound', { params })
    rows.value = data.records || []
    total.value = data.total || 0
  } finally { loading.value = false }
}

async function save() {
  await request.post('/inbound', { ...form, operatorId: Number(localStorage.getItem('userId')) })
  ElMessage.success('保存成功')
  dialogVisible.value = false
  load()
}

async function accept(row) {
  await ElMessageBox.confirm('确认验收通过？', '提示', { type: 'warning' })
  await request.post(`/inbound/${row.id}/accept`, { operatorId: Number(localStorage.getItem('userId')) })
  ElMessage.success('验收成功')
  load()
}

onMounted(load)
</script>
