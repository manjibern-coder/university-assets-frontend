<template>
  <div>
    <el-card>
      <el-form :inline="true">
        <el-form-item label="资产名称">
          <el-input v-model="query.assetName" placeholder="模糊搜索" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.status" placeholder="全部" clearable style="width: 140px">
            <el-option v-for="(label, value) in statusMap" :key="value" :label="label" :value="Number(value)" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="load">查询</el-button>
          <el-button @click="reset">重置</el-button>
          <el-button type="success" @click="openCreate">新增资产</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="rows" v-loading="loading" border>
        <el-table-column prop="assetCode" label="资产编号" width="150" />
        <el-table-column prop="assetName" label="名称" />
        <el-table-column label="分类" width="120"><template #default="{ row }">{{ categoryName(row.categoryId) }}</template></el-table-column>
        <el-table-column prop="specModel" label="规格" />
        <el-table-column prop="brand" label="品牌" width="110" />
        <el-table-column prop="storageLocation" label="存放地点" />
        <el-table-column label="部门" width="130"><template #default="{ row }">{{ deptName(row.deptId) }}</template></el-table-column>
        <el-table-column prop="originalValue" label="原值" width="110" align="right" />
        <el-table-column label="状态" width="110">
          <template #default="{ row }"><StatusTag :status="row.status" /></template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button link type="primary" @click="openDetail(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        style="margin-top: 16px; justify-content: flex-end"
        layout="total, prev, pager, next"
        :total="total"
        :page-size="query.size"
        :current-page="query.page"
        @current-change="p => { query.page = p; load() }"
      />
    </el-card>

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑资产' : '新增资产'" width="560px">
      <el-form :model="form" label-width="90px">
        <el-form-item v-if="form.id" label="资产编号"><el-input v-model="form.assetCode" disabled /></el-form-item>
        <el-form-item label="名称"><el-input v-model="form.assetName" /></el-form-item>
        <el-form-item label="分类"><el-select v-model="form.categoryId" style="width:100%"><el-option v-for="c in categories" :key="c.id" :label="c.categoryName" :value="c.id" /></el-select></el-form-item>
        <el-form-item label="规格"><el-input v-model="form.specModel" /></el-form-item>
        <el-form-item label="品牌"><el-input v-model="form.brand" /></el-form-item>
        <el-form-item label="存放地点"><el-input v-model="form.storageLocation" /></el-form-item>
        <el-form-item label="部门"><el-select v-model="form.deptId" style="width:100%"><el-option v-for="d in departments" :key="d.id" :label="d.deptName" :value="d.id" /></el-select></el-form-item>
        <el-form-item label="原值"><el-input-number v-model="form.originalValue" :min="0" :precision="2" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </template>
    </el-dialog>

    <el-drawer v-model="drawerVisible" title="资产详情" size="420px">
      <el-descriptions :column="1" border v-if="detail">
        <el-descriptions-item label="资产编号">{{ detail.assetCode }}</el-descriptions-item>
        <el-descriptions-item label="名称">{{ detail.assetName }}</el-descriptions-item>
        <el-descriptions-item label="分类">{{ categoryName(detail.categoryId) }}</el-descriptions-item>
        <el-descriptions-item label="规格">{{ detail.specModel }}</el-descriptions-item>
        <el-descriptions-item label="品牌">{{ detail.brand }}</el-descriptions-item>
        <el-descriptions-item label="存放地点">{{ detail.storageLocation }}</el-descriptions-item>
        <el-descriptions-item label="部门">{{ deptName(detail.deptId) }}</el-descriptions-item>
        <el-descriptions-item label="原值">{{ detail.originalValue }}</el-descriptions-item>
        <el-descriptions-item label="状态"><StatusTag :status="detail.status" /></el-descriptions-item>
      </el-descriptions>
      <div v-if="qrUrl" style="text-align:center;margin:16px 0"><img :src="qrUrl" width="180" /><p>{{ detail?.assetCode }}</p></div><h4 style="margin:16px 0 8px">流转记录</h4><el-timeline><el-timeline-item v-for="log in flowLogs" :key="log.id" :timestamp="log.operate_time">{{ log.biz_type }} {{ log.before_status }} → {{ log.after_status }} {{ log.remark }}</el-timeline-item></el-timeline><p v-if="!flowLogs.length" style="color:#909399">暂无流水</p>
    </el-drawer>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import request from '../api/request'
import StatusTag from '../components/StatusTag.vue'
import QRCode from 'qrcode'

const statusMap = { 0: '待入库', 1: '闲置', 2: '在用', 3: '调拨中', 4: '维修中', 5: '待处置', 6: '已处置' }
const query = reactive({ page: 1, size: 10, assetName: '', status: null })
const rows = ref([])
const total = ref(0)
const loading = ref(false)
const dialogVisible = ref(false)
const drawerVisible = ref(false)
const detail = ref(null)
const form = reactive({})
const departments = ref([])
const categories = ref([])
const flowLogs = ref([])
const qrUrl = ref('')
const deptName = id => departments.value.find(d => d.id === id)?.deptName || id
const categoryName = id => categories.value.find(c => c.id === id)?.categoryName || id

async function load() {
  loading.value = true
  try {
    const params = { page: query.page, size: query.size }
    if (query.assetName) params.assetName = query.assetName
    if (query.status !== null && query.status !== '') params.status = query.status
    const data = await request.get('/assets', { params })
    rows.value = data.records || []
    total.value = data.total || 0
  } finally {
    loading.value = false
  }
}

function reset() {
  query.assetName = ''
  query.status = null
  query.page = 1
  load()
}

function openCreate() {
  Object.keys(form).forEach(k => delete form[k])
  Object.assign(form, { assetName: '', categoryId: 1, specModel: '', brand: '', storageLocation: '', deptId: 1, originalValue: 0 })
  dialogVisible.value = true
}

function openEdit(row) {
  Object.keys(form).forEach(k => delete form[k])
  Object.assign(form, { ...row })
  dialogVisible.value = true
}

async function save() {
  if (form.id) {
    await request.put(`/assets/${form.id}`, form)
  } else {
    await request.post('/assets', form)
  }
  ElMessage.success('保存成功')
  dialogVisible.value = false
  load()
}

async function openDetail(row) {
  detail.value = await request.get(`/assets/${row.id}`)
  flowLogs.value = await request.get(`/assets/${row.id}/flow-logs`)
  qrUrl.value = await QRCode.toDataURL(`${location.origin}/asset/${detail.value.assetCode}`)
  drawerVisible.value = true
}

onMounted(async () => { departments.value = await request.get('/departments'); categories.value = await request.get('/categories'); load() })
</script>
