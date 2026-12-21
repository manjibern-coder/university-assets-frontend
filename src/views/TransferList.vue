<template><div><el-card>
<el-form :inline="true"><el-form-item label="状态"><el-select v-model="query.status" placeholder="全部" clearable style="width:140px"><el-option label="待发出" :value="0"/><el-option label="调拨中" :value="1"/><el-option label="已接收" :value="2"/><el-option label="已退回" :value="3"/></el-select></el-form-item>
<el-form-item><el-button type="primary" @click="load">查询</el-button><el-button type="success" @click="dialogVisible=true">新建调拨单</el-button></el-form-item></el-form>
<el-table :data="rows" v-loading="loading" border>
<el-table-column prop="billNo" label="单号" width="170"/><el-table-column prop="assetId" label="资产ID" width="90"/><el-table-column prop="fromDeptId" label="调出部门ID" width="110"/><el-table-column prop="toDeptId" label="调入部门ID" width="110"/><el-table-column prop="applyTime" label="申请时间" width="180"/><el-table-column prop="reason" label="原因"/>
<el-table-column label="状态" width="100"><template #default="{row}"><el-tag>{{['待发出','调拨中','已接收','已退回'][row.status]}}</el-tag></template></el-table-column>
<el-table-column label="操作" width="200"><template #default="{row}">
<el-button v-if="row.status===0" link type="primary" @click="act(row,'send','确认发出？')">确认发出</el-button>
<el-button v-if="row.status===1" link type="primary" @click="act(row,'receive','确认接收？')">确认接收</el-button>
<el-button v-if="row.status===1" link type="danger" @click="act(row,'reject','拒收退回？')">拒收退回</el-button>
</template></el-table-column></el-table>
<el-pagination style="margin-top:16px;justify-content:flex-end" layout="total, prev, pager, next" :total="total" :page-size="query.size" :current-page="query.page" @current-change="p=>{query.page=p;load()}"/>
</el-card>
<el-dialog v-model="dialogVisible" title="新建调拨单" width="480px"><el-form :model="form" label-width="100px">
<el-form-item label="资产ID"><el-input-number v-model="form.assetId" :min="1"/></el-form-item>
<el-form-item label="调入部门"><el-select v-model="form.toDeptId" style="width:100%"><el-option v-for="d in departments" :key="d.id" :label="d.deptName" :value="d.id"/></el-select></el-form-item>
<el-form-item label="原因"><el-input v-model="form.reason"/></el-form-item>
</el-form><template #footer><el-button @click="dialogVisible=false">取消</el-button><el-button type="primary" @click="save">保存</el-button></template></el-dialog>
</div></template>
<script setup>
import {reactive,ref,onMounted} from 'vue'
import {ElMessage,ElMessageBox} from 'element-plus'
import request from '../api/request'
const query=reactive({page:1,size:10,status:null});const rows=ref([]);const total=ref(0);const loading=ref(false);const dialogVisible=ref(false)
const form=reactive({assetId:1,toDeptId:1,reason:''})
async function load(){loading.value=true;try{const params={page:query.page,size:query.size};if(query.status!==null&&query.status!=='')params.status=query.status;const data=await request.get('/transfer',{params});rows.value=data.records||[];total.value=data.total||0}finally{loading.value=false}}
async function save(){await request.post('/transfer',{...form,applyUserId:Number(localStorage.getItem('userId'))});ElMessage.success('保存成功');dialogVisible.value=false;load()}
async function act(row,action,text){await ElMessageBox.confirm(text,'提示',{type:'warning'});await request.post(`/transfer/${row.id}/${action}`,{operatorId:Number(localStorage.getItem('userId'))});ElMessage.success('操作成功');load()}
const departments=ref([])
onMounted(async()=>{departments.value=await request.get('/departments');load()})
</script>
