import { createRouter, createWebHistory } from 'vue-router'
import MainLayout from '../layout/MainLayout.vue'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: { title: '登录', public: true },
  },
  { path: '/asset/:code', name: 'AssetPublic', component: () => import('../views/AssetPublic.vue'), meta: { title: '资产详情', public: true } },
  {
    path: '/',
    component: MainLayout,
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('../views/Dashboard.vue'),
        meta: { title: '工作台' },
      },
      {
        path: 'assets',
        name: 'Assets',
        component: () => import('../views/AssetList.vue'),
        meta: { title: '资产台账' },
      },
      {
        path: 'inbound',
        name: 'Inbound',
        component: () => import('../views/InboundList.vue'),
        meta: { title: '入库' },
      },
      {
        path: 'borrow',
        name: 'Borrow',
        component: () => import('../views/BorrowList.vue'),
        meta: { title: '借用' },
      },
      {
        path: 'return',
        name: 'Return',
        component: () => import('../views/ReturnList.vue'),
        meta: { title: '归还' },
      },
      {
        path: 'transfer',
        name: 'Transfer',
        component: () => import('../views/TransferList.vue'),
        meta: { title: '调拨' },
      },
      {
        path: 'repair',
        name: 'Repair',
        component: () => import('../views/MaintenanceList.vue'),
        meta: { title: '维修' },
      },
      {
        path: 'inventory',
        name: 'Inventory',
        component: () => import('../views/InventoryList.vue'),
        meta: { title: '盘点' },
      },
      {
        path: 'disposal',
        name: 'Disposal',
        component: () => import('../views/DisposalList.vue'),
        meta: { title: '处置' },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/dashboard',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to, _from, next) => {
  const token = localStorage.getItem('token')
  if (!token && !to.meta.public) {
    next('/login')
    return
  }
  if (token && to.path === '/login') {
    next('/dashboard')
    return
  }
  next()
})

export default router
