<template><div><el-card>
<el-form :inline="true"><el-form-item label="状态"><el-select v-model="query.status" placeholder="全部" clearable style="width:140px"><el-option label="待受理" :value="0"/><el-option label="维修中" :value="1"/><el-option label="已修复" :value="2"/><el-option label="无法修复" :value="3"/></el-select></el-form-item>
<el-form-item><el-button type="primary" @click="load">查询</el-button><el-button type="success" @click="dialogVisible=true">新建报修单</el-button></el-form-item></el-form>
<el-table :data="rows" v-loading="loading" border>
<el-table-column prop="billNo" label="单号" width="170"/><el-table-column prop="assetId" label="资产ID" width="90"/><el-table-column prop="faultDesc" label="故障描述"/><el-table-column prop="repairType" label="维修类型" width="100"/><el-table-column prop="repairCompany" label="维修公司"/><el-table-column prop="repairCost" label="费用" width="100" align="right"/>
<el-table-column label="状态" width="100"><template #default="{row}"><el-tag>{{['待受理','维修中','已修复','无法修复'][row.status]}}</el-tag></template></el-table-column>
<el-table-column label="操作" width="160"><template #default="{row}">
<el-button v-if="row.status===0" link type="primary" @click="accept(row)">受理送修</el-button>
<el-button v-if="row.status===1" link type="primary" @click="openFinish(row)">修复验收</el-button>
</template></el-table-column></el-table>
<el-pagination style="margin-top:16px;justify-content:flex-end" layout="total, prev, pager, next" :total="total" :page-size="query.size" :current-page="query.page" @current-change="p=>{query.page=p;load()}"/>
</el-card>
<el-dialog v-model="dialogVisible" title="新建报修单" width="480px"><el-form :model="form" label-width="100px">
<el-form-item label="资产ID"><el-input-number v-model="form.assetId" :min="1"/></el-form-item>
<el-form-item label="故障描述"><el-input v-model="form.faultDesc"/></el-form-item>
<el-form-item label="维修类型"><el-input-number v-model="form.repairType" :min="1"/></el-form-item>
<el-form-item label="维修公司"><el-input v-model="form.repairCompany"/></el-form-item>
<p style="color:#909399">只有闲置资产可报修，在用先归还。</p>
</el-form><template #footer><el-button @click="dialogVisible=false">取消</el-button><el-button type="primary" @click="save">保存</el-button></template></el-dialog>
<el-dialog v-model="finishVisible" title="修复验收" width="480px"><el-form :model="finishForm" label-width="100px">
<el-form-item label="验收结果"><el-radio-group v-model="finishForm.acceptResult"><el-radio :value="1">合格</el-radio><el-radio :value="2">不合格继续修</el-radio><el-radio :value="3">无法修复</el-radio></el-radio-group></el-form-item>
<el-form-item label="维修费用"><el-input-number v-model="finishForm.repairCost" :min="0" :precision="2"/></el-form-item>
</el-form><template #footer><el-button @click="finishVisible=false">取消</el-button><el-button type="primary" @click="finish">保存</el-button></template></el-dialog>
</div></template>
<script setup>
import {reactive,ref,onMounted} from 'vue'
import {ElMessage,ElMessageBox} from 'element-plus'
import request from '../api/request'
const query=reactive({page:1,size:10,status:null});const rows=ref([]);const total=ref(0);const loading=ref(false);const dialogVisible=ref(false);const finishVisible=ref(false);const currentId=ref(null)
const form=reactive({assetId:1,faultDesc:'',repairType:1,repairCompany:''})
const finishForm=reactive({acceptResult:1,repairCost:0})
async function load(){loading.value=true;try{const params={page:query.page,size:query.size};if(query.status!==null&&query.status!=='')params.status=query.status;const data=await request.get('/maintenance',{params});rows.value=data.records||[];total.value=data.total||0}finally{loading.value=false}}
async function save(){await request.post('/maintenance',{...form,reportUserId:Number(localStorage.getItem('userId'))});ElMessage.success('保存成功');dialogVisible.value=false;load()}
async function accept(row){await ElMessageBox.confirm('受理送修？','提示',{type:'warning'});await request.post(`/maintenance/${row.id}/accept`,{operatorId:Number(localStorage.getItem('userId'))});ElMessage.success('操作成功');load()}
function openFinish(row){currentId.value=row.id;finishVisible.value=true}
async function finish(){await request.post(`/maintenance/${currentId.value}/finish`,{...finishForm,operatorId:Number(localStorage.getItem('userId'))});ElMessage.success('验收成功');finishVisible.value=false;load()}
onMounted(load)
</script>
