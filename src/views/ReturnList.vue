<template><div><el-card>
<el-form :inline="true"><el-form-item label="状态"><el-select v-model="query.status" placeholder="全部" clearable style="width:140px"><el-option label="待确认" :value="0"/><el-option label="已确认" :value="1"/></el-select></el-form-item>
<el-form-item><el-button type="primary" @click="load">查询</el-button><el-button type="success" @click="dialogVisible=true">新建归还单</el-button></el-form-item></el-form>
<el-table :data="rows" v-loading="loading" border>
<el-table-column prop="billNo" label="单号" width="170"/><el-table-column prop="borrowId" label="借用单ID" width="100"/><el-table-column prop="assetId" label="资产ID" width="90"/><el-table-column prop="returnUserId" label="归还人ID" width="100"/><el-table-column prop="returnTime" label="归还时间" width="180"/>
<el-table-column label="完好情况" width="110"><template #default="{row}">{{['','完好','轻微损坏','严重损坏'][row.conditionType]}}</template></el-table-column>
<el-table-column prop="damageDesc" label="损坏说明"/>
<el-table-column label="状态" width="100"><template #default="{row}"><el-tag :type="row.status===1?'success':'warning'">{{row.status===1?'已确认':'待确认'}}</el-tag></template></el-table-column>
<el-table-column label="操作" width="120"><template #default="{row}"><el-button v-if="row.status===0" link type="primary" @click="confirmReturn(row)">确认归还</el-button></template></el-table-column>
</el-table>
<el-pagination style="margin-top:16px;justify-content:flex-end" layout="total, prev, pager, next" :total="total" :page-size="query.size" :current-page="query.page" @current-change="p=>{query.page=p;load()}"/>
</el-card>
<el-dialog v-model="dialogVisible" title="新建归还单" width="480px"><el-form :model="form" label-width="100px">
<el-form-item label="借用单ID"><el-input-number v-model="form.borrowId" :min="1"/></el-form-item>
<el-form-item label="完好情况"><el-radio-group v-model="form.conditionType"><el-radio :value="1">完好</el-radio><el-radio :value="2">轻微损坏</el-radio><el-radio :value="3">严重损坏</el-radio></el-radio-group></el-form-item>
<el-form-item label="损坏说明"><el-input v-model="form.damageDesc"/></el-form-item>
<p style="color:#909399">归还确认后资产一律回闲置，损坏也先回闲置再单独报修。</p>
</el-form><template #footer><el-button @click="dialogVisible=false">取消</el-button><el-button type="primary" @click="save">保存</el-button></template></el-dialog>
</div></template>
<script setup>
import {reactive,ref,onMounted} from 'vue'
import {ElMessage,ElMessageBox} from 'element-plus'
import request from '../api/request'
const query=reactive({page:1,size:10,status:null});const rows=ref([]);const total=ref(0);const loading=ref(false);const dialogVisible=ref(false)
const form=reactive({borrowId:1,conditionType:1,damageDesc:''})
async function load(){loading.value=true;try{const params={page:query.page,size:query.size};if(query.status!==null&&query.status!=='')params.status=query.status;const data=await request.get('/return',{params});rows.value=data.records||[];total.value=data.total||0}finally{loading.value=false}}
async function save(){await request.post('/return',{...form,returnUserId:Number(localStorage.getItem('userId'))});ElMessage.success('保存成功');dialogVisible.value=false;load()}
async function confirmReturn(row){await ElMessageBox.confirm('确认归还？资产将回闲置。','提示',{type:'warning'});await request.post(`/return/${row.id}/confirm`,{operatorId:Number(localStorage.getItem('userId'))});ElMessage.success('归还成功');load()}
onMounted(load)
</script>
