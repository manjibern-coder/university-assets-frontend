<template><div>
<el-row :gutter="16">
<el-col :span="6" v-for="card in cards" :key="card.label"><el-card><div style="color:#909399">{{card.label}}</div><div style="font-size:32px;font-weight:600;margin-top:8px">{{card.value}}</div></el-card></el-col>
</el-row>
<el-row :gutter="16" style="margin-top:16px">
<el-col :span="12"><el-card><template #header>待办事项</template>
<el-button link type="primary" @click="$router.push('/inbound')">待验收入库单：{{todos.inbound}}</el-button><br/>
<el-button link type="primary" @click="$router.push('/borrow')">待确认借用单：{{todos.borrow}}</el-button><br/>
<el-button link type="primary" @click="$router.push('/return')">待确认归还单：{{todos.return}}</el-button>
</el-card></el-col>
<el-col :span="12"><el-card><template #header>资产状态分布</template><div ref="chartRef" style="height:320px"></div></el-card></el-col>
</el-row>
</div></template>
<script setup>
import {reactive,ref,onMounted} from 'vue'
import * as echarts from 'echarts'
import request from '../api/request'
const cards=reactive([{label:'资产总数',value:0},{label:'在用',value:0},{label:'闲置',value:0},{label:'维修中',value:0}])
const todos=reactive({inbound:0,borrow:0,return:0})
const chartRef=ref(null)
async function total(url,params={}){const data=await request.get(url,{params:{page:1,size:1,...params}});return data.total||0}
onMounted(async()=>{
cards[0].value=await total('/assets')
cards[1].value=await total('/assets',{status:2})
cards[2].value=await total('/assets',{status:1})
cards[3].value=await total('/assets',{status:4})
todos.inbound=await total('/inbound',{status:0})
todos.borrow=await total('/borrow',{status:0})
todos.return=await total('/return',{status:0})
const labels=['待入库','闲置','在用','调拨中','维修中','待处置','已处置']
const values=[]
for(let s=0;s<7;s++){values.push({name:labels[s],value:await total('/assets',{status:s})})}
const chart=echarts.init(chartRef.value)
chart.setOption({tooltip:{trigger:'item'},legend:{bottom:0},series:[{type:'pie',radius:'65%',data:values}]})
})
</script>
