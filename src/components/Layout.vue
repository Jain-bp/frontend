<template>
  <el-container class="layout-container">
    <!-- 侧边栏 -->
    <el-aside :width="isCollapse ? '64px' : '200px'" class="sidebar">
      <div class="logo">
        <h2 v-if="!isCollapse" class="blackpink-title">BlackPink</h2>
        <h2 v-else class="blackpink-title">BP</h2>
      </div>
      
      <el-menu
        :default-active="activeMenu"
        :collapse="isCollapse"
        :unique-opened="true"
        router
        class="sidebar-menu"
      >
        <!-- 仪表盘 -->
        <el-menu-item index="/dashboard">
          <el-icon><Odometer /></el-icon>
          <span>仪表盘</span>
        </el-menu-item>
        
        <!-- 会员管理 -->
        <el-sub-menu index="member">
          <template #title>
            <el-icon><UserFilled /></el-icon>
            <span>会员管理</span>
          </template>
          <el-menu-item index="/member">
            <el-icon><User /></el-icon>
            <span>会员信息</span>
          </el-menu-item>
          <el-menu-item index="/member-access-record">
            <el-icon><Clock /></el-icon>
            <span>进出记录</span>
          </el-menu-item>
          <el-menu-item index="/face-recognition">
            <el-icon><Avatar /></el-icon>
            <span>人脸识别</span>
          </el-menu-item>
        </el-sub-menu>
        
        <!-- 充值管理 -->
        <el-sub-menu index="recharge">
          <template #title>
            <el-icon><CreditCard /></el-icon>
            <span>充值管理</span>
          </template>
          <el-menu-item index="/recharge">
            <el-icon><Money /></el-icon>
            <span>充值记录</span>
          </el-menu-item>
          <el-menu-item index="/package-management">
            <el-icon><Coin /></el-icon>
            <span>套餐管理</span>
          </el-menu-item>
        </el-sub-menu>
        
        <!-- 小程序管理 -->
        <el-sub-menu index="miniprogram">
          <template #title>
            <el-icon><Iphone /></el-icon>
            <span>小程序管理</span>
          </template>
          <el-menu-item index="/miniprogram/homepage-config">
            <el-icon><House /></el-icon>
            <span>首页配置</span>
          </el-menu-item>
          <el-menu-item index="/miniprogram/recharge-config">
            <el-icon><Wallet /></el-icon>
            <span>充值页配置</span>
          </el-menu-item>
          <el-menu-item index="/miniprogram/member-card-config">
            <el-icon><CreditCard /></el-icon>
            <span>会员卡配置</span>
          </el-menu-item>
          <el-menu-item index="/miniprogram/trainer-config">
            <el-icon><UserFilled /></el-icon>
            <span>教练管理</span>
          </el-menu-item>
        </el-sub-menu>
        
        <!-- 设备管理 -->
        <el-sub-menu index="device">
          <template #title>
            <el-icon><Monitor /></el-icon>
            <span>设备管理</span>
          </template>
          <el-menu-item index="/access-control-device">
            <el-icon><Lock /></el-icon>
            <span>闸机设备</span>
          </el-menu-item>
          <el-menu-item index="/device-person">
            <el-icon><Avatar /></el-icon>
            <span>设备人员</span>
          </el-menu-item>
          <el-menu-item index="/device-network-config">
            <el-icon><Setting /></el-icon>
            <span>网络配置</span>
          </el-menu-item>
          <el-menu-item index="/entry-exit-management">
            <el-icon><Position /></el-icon>
            <span>进出管理</span>
          </el-menu-item>
          <el-menu-item index="/mqtt-management">
            <el-icon><Connection /></el-icon>
            <span>MQTT管理</span>
          </el-menu-item>
        </el-sub-menu>
        
        <!-- 健身服务 -->
        <el-sub-menu index="fitness">
          <template #title>
            <el-icon><Apple /></el-icon>
            <span>健身服务</span>
          </template>
          <el-menu-item index="/fitness-nutrition">
            <el-icon><Food /></el-icon>
            <span>营养计划</span>
          </el-menu-item>
          <el-menu-item index="/trainer-management">
            <el-icon><UserFilled /></el-icon>
            <span>教练管理</span>
          </el-menu-item>
        </el-sub-menu>
        
        <!-- 数据统计 -->
        <el-menu-item index="/statistics">
          <el-icon><TrendCharts /></el-icon>
          <span>数据统计</span>
        </el-menu-item>
        
        <!-- 系统管理 -->
        <el-sub-menu index="system">
          <template #title>
            <el-icon><Setting /></el-icon>
            <span>系统管理</span>
          </template>
          <el-menu-item index="/admin">
            <el-icon><User /></el-icon>
            <span>账户管理</span>
          </el-menu-item>
          <el-menu-item index="/system-config">
            <el-icon><Tools /></el-icon>
            <span>系统配置</span>
          </el-menu-item>
        </el-sub-menu>
      </el-menu>
    </el-aside>

    <!-- 主要内容区域 -->
    <el-container>
      <!-- 顶部导航栏 -->
      <el-header class="header">
        <div class="header-left">
          <el-button
            :icon="isCollapse ? 'Expand' : 'Fold'"
            @click="toggleCollapse"
            text
          />
          <el-breadcrumb separator="/">
            <el-breadcrumb-item v-for="item in breadcrumbItems" :key="item.path">
              {{ item.title }}
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        
        <div class="header-right">
          <!-- 主题切换 -->
          <el-button
            :icon="themeStore.isDark ? 'Sunny' : 'Moon'"
            @click="themeStore.toggleTheme"
            text
          />
          
          <!-- 用户信息 -->
          <el-dropdown @command="handleCommand">
            <div class="user-info">
              <el-avatar :size="32" :src="userInfo.avatar">
                {{ userInfo.realName?.[0] }}
              </el-avatar>
              <span class="username">{{ userInfo.realName }}</span>
              <el-icon><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">
                  <el-icon><User /></el-icon>个人信息
                </el-dropdown-item>
                <el-dropdown-item command="logout" divided>
                  <el-icon><SwitchButton /></el-icon>退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- 主体内容 -->
      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/auth'
import { useThemeStore } from '@/stores/theme'
import { 
  Odometer, 
  User, 
  UserFilled,
  Setting, 
  Avatar, 
  Monitor,
  ArrowDown,
  SwitchButton,
  CreditCard,
  Clock,
  Tickets,
  TrendCharts,
  Apple,
  Iphone,
  House,
  Wallet,
  Lock,
  Position,
  Food,
  Tools,
  Money,
  Coin,
  Connection
} from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const themeStore = useThemeStore()

const isCollapse = ref(false)

const activeMenu = computed(() => route.path)
const userInfo = computed(() => authStore.userInfo)

// 面包屑导航
const breadcrumbItems = computed(() => {
  const matched = route.matched.filter(item => item.meta && item.meta.title)
  const breadcrumbs = []
  
  // 根据路由路径生成面包屑
  if (route.path.startsWith('/miniprogram/')) {
    breadcrumbs.push({ title: '小程序管理', path: '/miniprogram' })
    
    if (route.path.includes('homepage-config')) {
      breadcrumbs.push({ title: '首页配置', path: route.path })
    } else if (route.path.includes('recharge-config')) {
      breadcrumbs.push({ title: '充值页配置', path: route.path })
    } else if (route.path.includes('member-card-config')) {
      breadcrumbs.push({ title: '会员卡配置', path: route.path })
    } else if (route.path.includes('trainer-config')) {
      breadcrumbs.push({ title: '教练管理', path: route.path })
    }
  } else if (route.path.startsWith('/device')) {
    breadcrumbs.push({ title: '设备管理', path: '/device' })
    breadcrumbs.push({ title: route.meta?.title || '设备管理', path: route.path })
  } else if (route.path.startsWith('/member')) {
    breadcrumbs.push({ title: '会员管理', path: '/member' })
    if (route.path !== '/member') {
      breadcrumbs.push({ title: route.meta?.title || '会员管理', path: route.path })
    }
  } else if (route.path.startsWith('/recharge')) {
    breadcrumbs.push({ title: '充值管理', path: '/recharge' })
    if (route.path !== '/recharge') {
      breadcrumbs.push({ title: route.meta?.title || '充值管理', path: route.path })
    }
  } else if (route.path.startsWith('/fitness')) {
    breadcrumbs.push({ title: '健身服务', path: '/fitness' })
    breadcrumbs.push({ title: route.meta?.title || '健身服务', path: route.path })
  } else if (route.path.startsWith('/system') || route.path === '/admin') {
    breadcrumbs.push({ title: '系统管理', path: '/system' })
    breadcrumbs.push({ title: route.meta?.title || '系统管理', path: route.path })
  } else {
    breadcrumbs.push({ title: route.meta?.title || '首页', path: route.path })
  }
  
  return breadcrumbs
})

const toggleCollapse = () => {
  isCollapse.value = !isCollapse.value
}

const handleCommand = async (command) => {
  switch (command) {
    case 'profile':
      ElMessage.info('个人信息功能开发中...')
      break
    case 'logout':
      try {
        await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        await authStore.logout()
        ElMessage.success('已退出登录')
        router.push('/login')
      } catch (error) {
        // 用户取消操作
      }
      break
  }
}
</script>

<style lang="scss" scoped>
.layout-container {
  height: 100vh;
}

.sidebar {
  background-color: var(--bp-bg-secondary);
  border-right: 1px solid var(--bp-border-color);
  transition: width 0.3s;
}

.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid var(--bp-border-color);
  
  .blackpink-title {
    margin: 0;
    font-size: 20px;
    font-weight: bold;
    background: linear-gradient(135deg, #ff1493, #ff69b4);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
}

.sidebar-menu {
  border-right: none;
  background-color: transparent;
  
  :deep(.el-menu-item),
  :deep(.el-sub-menu__title) {
    color: var(--bp-text-color);
    
    &:hover {
      background-color: var(--bp-bg-hover) !important;
      color: var(--bp-primary-color) !important;
    }
    
    &.is-active {
      background-color: var(--bp-primary-color-light) !important;
      color: var(--bp-primary-color) !important;
      border-right: 3px solid var(--bp-primary-color);
    }
  }
  
  :deep(.el-sub-menu) {
    .el-menu-item {
      padding-left: 40px !important;
      
      &.is-active {
        background-color: var(--bp-primary-color-light) !important;
        color: var(--bp-primary-color) !important;
      }
    }
  }
}

.header {
  background-color: var(--bp-bg-primary);
  border-bottom: 1px solid var(--bp-border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 8px;
  border-radius: 6px;
  transition: background-color 0.3s;
  
  &:hover {
    background-color: var(--bp-bg-hover);
  }
  
  .username {
    color: var(--bp-text-color);
    font-size: 14px;
  }
}

.main-content {
  background-color: var(--bp-bg-page);
  padding: 20px;
  overflow-y: auto;
}

/* 面包屑样式 */
:deep(.el-breadcrumb) {
  .el-breadcrumb__item {
    .el-breadcrumb__inner {
      color: var(--bp-text-color-secondary);
      font-weight: normal;
      
      &:hover {
        color: var(--bp-primary-color);
      }
    }
    
    &:last-child {
      .el-breadcrumb__inner {
        color: var(--bp-text-color);
        font-weight: 500;
      }
    }
  }
  
  .el-breadcrumb__separator {
    color: var(--bp-text-color-placeholder);
  }
}
</style> 