<template><div><el-card>
<el-form :inline="true"><el-form-item label="状态"><el-select v-model="query.status" placeholder="全部" clearable style="width:140px"><el-option label="盘点中" :value="1"/><el-option label="已完成" :value="2"/></el-select></el-form-item>
<el-form-item><el-button type="primary" @click="load">查询</el-button><el-button type="success" @click="dialogVisible=true">新建盘点单</el-button></el-form-item></el-form>
<el-table :data="rows" v-loading="loading" border @row-click="openDetail">
<el-table-column prop="billNo" label="单号" width="170"/><el-table-column prop="inventoryName" label="盘点名称"/><el-table-column prop="deptId" label="部门ID" width="90"/><el-table-column prop="startDate" label="开始" width="120"/><el-table-column prop="endDate" label="结束" width="120"/><el-table-column prop="totalCount" label="总数" width="80"/><el-table-column prop="checkedCount" label="已盘" width="80"/><el-table-column prop="diffCount" label="差异" width="80"/>
<el-table-column label="状态" width="100"><template #default="{row}"><el-tag :type="row.status===2?'success':'warning'">{{row.status===2?'已完成':'盘点中'}}</el-tag></template></el-table-column>
</el-table>
<el-pagination style="margin-top:16px;justify-content:flex-end" layout="total, prev, pager, next" :total="total" :page-size="query.size" :current-page="query.page" @current-change="p=>{query.page=p;load()}"/>
</el-card>
<el-dialog v-model="dialogVisible" title="新建盘点单" width="480px"><el-form :model="form" label-width="100px">
<el-form-item label="盘点名称"><el-input v-model="form.inventoryName"/></el-form-item>
<el-form-item label="部门"><el-select v-model="form.deptId" clearable style="width:100%"><el-option v-for="d in departments" :key="d.id" :label="d.deptName" :value="d.id"/></el-select></el-form-item>
<el-form-item label="开始日期"><el-date-picker v-model="form.startDate" type="date" value-format="YYYY-MM-DD"/></el-form-item>
<el-form-item label="结束日期"><el-date-picker v-model="form.endDate" type="date" value-format="YYYY-MM-DD"/></el-form-item>
<p style="color:#909399">部门ID填0或空为全校盘点。</p>
</el-form><template #footer><el-button @click="dialogVisible=false">取消</el-button><el-button type="primary" @click="save">保存</el-button></template></el-dialog>

<el-drawer v-model="drawerVisible" title="盘点明细" size="640px">
<div v-if="current && current.status===1" style="margin-bottom:16px">
<el-form :inline="true"><el-form-item label="资产编号"><el-input v-model="checkForm.assetCode"/></el-form-item>
<el-form-item label="结果"><el-radio-group v-model="checkForm.checkResult"><el-radio :value="1">正常</el-radio><el-radio :value="2">盘亏</el-radio></el-radio-group></el-form-item>
<el-form-item label="实际地点"><el-input v-model="checkForm.actualLocation"/></el-form-item>
<el-form-item><el-button type="primary" @click="doCheck">逐件盘点</el-button><el-button type="danger" @click="finish">结束盘点</el-button></el-form-item></el-form>
</div>
<el-table :data="details" border>
<el-table-column prop="assetId" label="资产ID" width="90"/>
<el-table-column label="账面状态" width="110"><template #default="{row}"><StatusTag :status="row.bookStatus"/></template></el-table-column>
<el-table-column prop="bookLocation" label="账面地点"/>
<el-table-column label="盘点结果" width="110"><template #default="{row}"><el-tag :type="row.checkResult===1?'success':row.checkResult===2?'danger':'info'">{{row.checkResult===1?'正常':row.checkResult===2?'盘亏':row.checkResult===0?'未盘':'差异'}}</el-tag></template></el-table-column>
<el-table-column prop="actualLocation" label="实际地点"/>
</el-table>
</el-drawer>
</div></template>
<script setup>
import {reactive,ref,onMounted} from 'vue'
import {ElMessage,ElMessageBox} from 'element-plus'
import request from '../api/request'
import StatusTag from '../components/StatusTag.vue'
const query=reactive({page:1,size:10,status:null});const rows=ref([]);const total=ref(0);const loading=ref(false);const dialogVisible=ref(false);const drawerVisible=ref(false);const current=ref(null);const details=ref([])
const form=reactive({inventoryName:'',deptId:0,startDate:'',endDate:''})
const checkForm=reactive({assetCode:'',checkResult:1,actualLocation:''})
async function load(){loading.value=true;try{const params={page:query.page,size:query.size};if(query.status!==null&&query.status!=='')params.status=query.status;const data=await request.get('/inventory',{params});rows.value=data.records||[];total.value=data.total||0}finally{loading.value=false}}
async function save(){const payload={...form};if(!payload.deptId)delete payload.deptId;await request.post('/inventory',payload);ElMessage.success('保存成功');dialogVisible.value=false;load()}
async function openDetail(row){current.value=row;drawerVisible.value=true;const data=await request.get(`/inventory/${row.id}/details`,{params:{page:1,size:100}});details.value=data.records||[]}
async function doCheck(){await request.post(`/inventory/${current.value.id}/check`,{...checkForm,checkUserId:Number(localStorage.getItem('userId'))});ElMessage.success('盘点成功');openDetail(current.value);load()}
async function finish(){await ElMessageBox.confirm('结束盘点？未盘的会批量记盘亏。','提示',{type:'warning'});await request.post(`/inventory/${current.value.id}/finish`,{operatorId:Number(localStorage.getItem('userId'))});ElMessage.success('已结束');drawerVisible.value=false;load()}
const departments=ref([])
onMounted(async()=>{departments.value=await request.get('/departments');load()})
</script>
