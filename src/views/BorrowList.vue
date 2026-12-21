<template>
  <div>
    <el-card>
      <el-form :inline="true">
        <el-form-item label="状态">
          <el-select v-model="query.status" placeholder="全部" clearable style="width:140px">
            <el-option label="待确认" :value="0" />
            <el-option label="借用中" :value="1" />
            <el-option label="已归还" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="load">查询</el-button>
          <el-button type="success" @click="dialogVisible = true">新建借用单</el-button>
        </el-form-item>
      </el-form>
      <el-table :data="rows" v-loading="loading" border>
        <el-table-column prop="billNo" label="单号" width="170" />
        <el-table-column prop="assetId" label="资产ID" width="90" />
        <el-table-column prop="borrowUserId" label="借用人ID" width="100" />
        <el-table-column prop="borrowDeptId" label="借用部门ID" width="110" />
        <el-table-column prop="borrowTime" label="借用时间" width="180" />
        <el-table-column prop="expectedReturnDate" label="预计归还" width="140" />
        <el-table-column prop="purpose" label="用途" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="['warning','primary','success'][row.status]">{{ ['待确认','借用中','已归还'][row.status] }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button v-if="row.status === 0" link type="primary" @click="confirmBorrow(row)">确认借出</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination style="margin-top:16px;justify-content:flex-end" layout="total, prev, pager, next" :total="total" :page-size="query.size" :current-page="query.page" @current-change="p => { query.page = p; load() }" />
    </el-card>

    <el-dialog v-model="dialogVisible" title="新建借用单" width="480px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="资产ID"><el-input-number v-model="form.assetId" :min="1" /></el-form-item>
        <el-form-item label="借用人"><el-select v-model="form.borrowUserId" style="width:100%"><el-option v-for="u in users" :key="u.id" :label="u.realName||u.username" :value="u.id"/></el-select></el-form-item>
        <el-form-item label="借用部门"><el-select v-model="form.borrowDeptId" style="width:100%"><el-option v-for="d in departments" :key="d.id" :label="d.deptName" :value="d.id"/></el-select></el-form-item>
        <el-form-item label="预计归还"><el-date-picker v-model="form.expectedReturnDate" type="date" value-format="YYYY-MM-DD" /></el-form-item>
        <el-form-item label="用途"><el-input v-model="form.purpose" /></el-form-item>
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
const form = reactive({ assetId: 1, borrowUserId: 1, borrowDeptId: 1, expectedReturnDate: '', purpose: '' })

async function load() {
  loading.value = true
  try {
    const params = { page: query.page, size: query.size }
    if (query.status !== null && query.status !== '') params.status = query.status
    const data = await request.get('/borrow', { params })
    rows.value = data.records || []
    total.value = data.total || 0
  } finally { loading.value = false }
}

async function save() {
  await request.post('/borrow', form)
  ElMessage.success('保存成功')
  dialogVisible.value = false
  load()
}

async function confirmBorrow(row) {
  await ElMessageBox.confirm('确认借出？', '提示', { type: 'warning' })
  await request.post(`/borrow/${row.id}/confirm`, { operatorId: Number(localStorage.getItem('userId')) })
  ElMessage.success('借出成功')
  load()
}

const users=ref([]);const departments=ref([])
onMounted(async()=>{users.value=await request.get('/users');departments.value=await request.get('/departments');load()})
</script>
