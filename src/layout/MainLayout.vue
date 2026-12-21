<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ArrowUpRight,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  PackagePlus,
  Repeat,
  ScanBarcode,
  Trash2,
  Undo2,
  Wrench,
} from '@lucide/vue'

const route = useRoute()
const router = useRouter()

const menuItems = [
  { path: '/dashboard', title: '工作台', icon: LayoutDashboard },
  { path: '/assets', title: '资产台账', icon: ClipboardList },
  { path: '/inbound', title: '入库', icon: PackagePlus },
  { path: '/borrow', title: '借用', icon: ArrowUpRight },
  { path: '/return', title: '归还', icon: Undo2 },
  { path: '/transfer', title: '调拨', icon: Repeat },
  { path: '/repair', title: '维修', icon: Wrench },
  { path: '/inventory', title: '盘点', icon: ScanBarcode },
  { path: '/disposal', title: '处置', icon: Trash2 },
]

const realName = computed(
  () => localStorage.getItem('realName') || localStorage.getItem('username') || '未命名用户',
)

const roleLabel = computed(() => {
  const raw = localStorage.getItem('roles')
  if (!raw) return '无角色'
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      return parsed.length ? parsed.join(' / ') : '无角色'
    }
    return String(parsed)
  } catch {
    return raw
  }
})

function handleLogout() {
  localStorage.removeItem('token')
  localStorage.removeItem('userId')
  localStorage.removeItem('username')
  localStorage.removeItem('realName')
  localStorage.removeItem('roles')
  router.push('/login')
}
</script>

<template>
  <div class="layout-shell">
    <aside class="layout-sidebar">
      <div class="sidebar-brand">资产管理后台</div>
      <nav class="sidebar-nav">
        <router-link
          v-for="item in menuItems"
          :key="item.path"
          :to="item.path"
          class="sidebar-item"
          :class="{ 'is-active': route.path === item.path }"
        >
          <component :is="item.icon" :size="18" :stroke-width="1.75" />
          <span>{{ item.title }}</span>
        </router-link>
      </nav>
    </aside>

    <div class="layout-body">
      <header class="layout-header">
        <div class="header-title">高校固定资产信息管理系统</div>
        <div class="header-user">
          <span class="user-name">{{ realName }}</span>
          <el-tag size="small" type="info" effect="plain">{{ roleLabel }}</el-tag>
          <el-button size="small" @click="handleLogout">
            <LogOut :size="16" :stroke-width="1.75" class="logout-icon" />
            <span>退出</span>
          </el-button>
        </div>
      </header>

      <main class="layout-main">
        <router-view />
      </main>
    </div>
  </div>
</template>

<style scoped>
.layout-shell {
  display: flex;
  min-height: 100vh;
  width: 100%;
  background-color: #f5f7fa;
}

.layout-sidebar {
  width: 224px;
  flex-shrink: 0;
  background-color: #1f2a44;
  color: #cbd5e1;
  display: flex;
  flex-direction: column;
}

.sidebar-brand {
  height: 56px;
  padding: 0 24px;
  display: flex;
  align-items: center;
  font-size: 15px;
  font-weight: 600;
  color: #ffffff;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.sidebar-nav {
  padding: 16px 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sidebar-item {
  height: 40px;
  padding: 0 24px 0 21px;
  display: flex;
  align-items: center;
  gap: 16px;
  color: #cbd5e1;
  text-decoration: none;
  border-left: 3px solid transparent;
  font-size: 14px;
}

.sidebar-item:hover {
  color: #ffffff;
  background-color: rgba(255, 255, 255, 0.06);
}

.sidebar-item.is-active {
  color: #ffffff;
  background-color: rgba(59, 130, 246, 0.18);
  border-left-color: #3b82f6;
}

.layout-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.layout-header {
  height: 56px;
  padding: 0 24px;
  background-color: #ffffff;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-title {
  font-size: 16px;
  font-weight: 600;
  color: #1f2a44;
}

.header-user {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-name {
  font-size: 14px;
  color: #374151;
}

.logout-icon {
  margin-right: 8px;
}

.layout-main {
  flex: 1;
  padding: 24px;
  background-color: #f5f7fa;
}
</style>
