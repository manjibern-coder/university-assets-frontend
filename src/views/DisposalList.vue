<template><div><el-card>
<el-form :inline="true"><el-form-item label="状态"><el-select v-model="query.status" placeholder="全部" clearable style="width:160px"><el-option label="待部门审批" :value="0"/><el-option label="待资产处审批" :value="1"/><el-option label="待学校审批" :value="2"/><el-option label="已通过" :value="3"/><el-option label="已驳回" :value="4"/></el-select></el-form-item>
<el-form-item><el-button type="primary" @click="load">查询</el-button><el-button type="success" @click="dialogVisible=true">新建处置申请</el-button></el-form-item></el-form>
<el-table :data="rows" v-loading="loading" border>
<el-table-column prop="billNo" label="单号" width="170"/><el-table-column prop="assetId" label="资产ID" width="90"/><el-table-column prop="disposalType" label="处置类型" width="100"/><el-table-column prop="reason" label="原因"/><el-table-column prop="residualValue" label="残值" width="100" align="right"/>
<el-table-column label="审批进度" width="280"><template #default="{row}"><el-steps :active="row.status===4?0:row.status" finish-status="success" simple><el-step title="部门"/><el-step title="资产处"/><el-step title="学校"/></el-steps><span v-if="row.status===4" style="color:#f56c6c">已驳回</span></template></el-table-column>
<el-table-column label="操作" width="160"><template #default="{row}">
<el-button v-if="row.status<3" link type="primary" @click="approve(row)">审批通过</el-button>
<el-button v-if="row.status<3" link type="danger" @click="reject(row)">驳回</el-button>
</template></el-table-column></el-table>
<el-pagination style="margin-top:16px;justify-content:flex-end" layout="total, prev, pager, next" :total="total" :page-size="query.size" :current-page="query.page" @current-change="p=>{query.page=p;load()}"/>
</el-card>
<el-dialog v-model="dialogVisible" title="新建处置申请" width="480px"><el-form :model="form" label-width="100px">
<el-form-item label="资产ID"><el-input-number v-model="form.assetId" :min="1"/></el-form-item>
<el-form-item label="处置类型"><el-input-number v-model="form.disposalType" :min="1"/></el-form-item>
<el-form-item label="原因"><el-input v-model="form.reason"/></el-form-item>
<p style="color:#909399">只有闲置资产可申请，提交后资产变待处置。</p>
</el-form><template #footer><el-button @click="dialogVisible=false">取消</el-button><el-button type="primary" @click="save">保存</el-button></template></el-dialog>
</div></template>
<script setup>
import {reactive,ref,onMounted} from 'vue'
import {ElMessage,ElMessageBox} from 'element-plus'
import request from '../api/request'
const query=reactive({page:1,size:10,status:null});const rows=ref([]);const total=ref(0);const loading=ref(false);const dialogVisible=ref(false)
const form=reactive({assetId:1,disposalType:1,reason:''})
async function load(){loading.value=true;try{const params={page:query.page,size:query.size};if(query.status!==null&&query.status!=='')params.status=query.status;const data=await request.get('/disposal',{params});rows.value=data.records||[];total.value=data.total||0}finally{loading.value=false}}
async function save(){await request.post('/disposal',{...form,applyUserId:Number(localStorage.getItem('userId'))});ElMessage.success('保存成功');dialogVisible.value=false;load()}
async function approve(row){await ElMessageBox.confirm('审批通过？','提示',{type:'warning'});await request.post(`/disposal/${row.id}/approve`,{operatorId:Number(localStorage.getItem('userId'))});ElMessage.success('操作成功');load()}
async function reject(row){await ElMessageBox.confirm('驳回？','提示',{type:'warning'});await request.post(`/disposal/${row.id}/reject`,{operatorId:Number(localStorage.getItem('userId'))});ElMessage.success('操作成功');load()}
onMounted(load)
</script>
