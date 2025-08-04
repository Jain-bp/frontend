import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import NProgress from 'nprogress'

// 路由懒加载
const Login = () => import('@/views/Login.vue')
const Layout = () => import('@/components/Layout.vue')
const Dashboard = () => import('@/views/Dashboard.vue')
const AdminManagement = () => import('@/views/AdminManagement.vue')
const MemberManagement = () => import('@/views/MemberManagement.vue')
const RechargeManagement = () => import('@/views/RechargeManagement.vue')
const Statistics = () => import('@/views/Statistics.vue')
const FitnessNutrition = () => import('@/views/FitnessNutrition.vue')
const RechargePackageManagement = () => import('@/views/RechargePackageManagement.vue')
const PackageManagement = () => import('@/views/PackageManagement.vue')
const AccessControlDevice = () => import('@/views/AccessControlDevice.vue')
const FaceRecognition = () => import('@/views/FaceRecognition.vue')
const DevicePersonManagement = () => import('@/views/DevicePersonManagement.vue')
const DeviceNetworkConfig = () => import('@/views/DeviceNetworkConfig.vue')
const MemberAccessRecord = () => import('@/views/MemberAccessRecord.vue')

// 小程序管理相关组件
const MiniprogramHomepageConfig = () => import('@/views/MiniprogramConfig/HomepageConfig.vue')
const MiniprogramRechargeConfig = () => import('@/views/MiniprogramConfig/RechargeConfig.vue')
const MiniprogramMemberCardConfig = () => import('@/views/MiniprogramConfig/MemberCardConfig.vue')
const MiniprogramTrainerConfig = () => import('@/views/MiniprogramConfig/TrainerConfig.vue')



const routes = [
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { title: '登录' }
  },
  {
    path: '/',
    component: Layout,
    redirect: '/dashboard',
    children: [
      {
        path: '/dashboard',
        name: 'Dashboard',
        component: Dashboard,
        meta: { title: '仪表盘', requiresAuth: true }
      },
      {
        path: '/admin',
        name: 'AdminManagement',
        component: AdminManagement,
        meta: { title: '账户管理', requiresAuth: true }
      },
      {
        path: '/member',
        name: 'MemberManagement',
        component: MemberManagement,
        meta: { title: '会员管理', requiresAuth: true }
      },
      {
        path: '/recharge',
        name: 'RechargeManagement',
        component: RechargeManagement,
        meta: { title: '充值管理', requiresAuth: true }
      },
      {
        path: '/statistics',
        name: 'Statistics',
        component: Statistics,
        meta: { title: '数据统计', requiresAuth: true }
      },
      {
        path: '/fitness-nutrition',
        name: 'FitnessNutrition',
        component: FitnessNutrition,
        meta: { title: '营养健身计划', requiresAuth: true }
      },
      {
        path: '/recharge-package',
        name: 'RechargePackageManagement',
        component: RechargePackageManagement,
        meta: { title: '充值套餐管理', requiresAuth: true }
      },
      {
        path: '/package-management',
        name: 'PackageManagement',
        component: PackageManagement,
        meta: { title: '套餐管理', requiresAuth: true }
      },
      {
        path: '/access-control-device',
        name: 'AccessControlDevice',
        component: AccessControlDevice,
        meta: { title: '闸机设备管理', requiresAuth: true }
      },
      {
        path: '/face-recognition',
        name: 'FaceRecognition',
        component: FaceRecognition,
        meta: { title: '人脸识别管理', requiresAuth: true }
      },
      {
        path: '/device-person',
        name: 'DevicePersonManagement',
        component: DevicePersonManagement,
        meta: { title: '设备人员管理', requiresAuth: true }
      },
      {
        path: '/device-network-config',
        name: 'DeviceNetworkConfig',
        component: DeviceNetworkConfig,
        meta: { title: '设备网络配置', requiresAuth: true }
      },

              {
          path: '/member-access-record',
          name: 'MemberAccessRecord',
          component: MemberAccessRecord,
          meta: { title: '会员进出记录', requiresAuth: true }
        },
        {
          path: '/entry-exit-management',
          name: 'EntryExitManagement',
          component: () => import('@/views/EntryExitManagement.vue'),
          meta: { title: '进出状态管理', requiresAuth: true }
        },
        // 小程序管理路由
        {
          path: '/miniprogram/homepage-config',
          name: 'MiniprogramHomepageConfig',
          component: MiniprogramHomepageConfig,
          meta: { title: '小程序首页配置', requiresAuth: true }
        },
        {
          path: '/miniprogram/recharge-config',
          name: 'MiniprogramRechargeConfig',
          component: MiniprogramRechargeConfig,
          meta: { title: '小程序充值页配置', requiresAuth: true }
        },
        {
          path: '/miniprogram/member-card-config',
          name: 'MiniprogramMemberCardConfig',
          component: MiniprogramMemberCardConfig,
          meta: { title: '小程序会员卡配置', requiresAuth: true }
        },
        {
          path: '/miniprogram/trainer-config',
          name: 'MiniprogramTrainerConfig',
          component: MiniprogramTrainerConfig,
          meta: { title: '小程序教练配置', requiresAuth: true }
        },
      {
        path: '/upload-test',
        name: 'UploadTestDebug',
        component: () => import('@/views/UploadTestDebug.vue'),
        meta: { title: '上传测试', requiresAuth: false }
      },
      {
        path: '/simple-upload-test',
        name: 'SimpleUploadTest',
        component: () => import('@/views/SimpleUploadTest.vue'),
        meta: { title: '简单上传测试', requiresAuth: false }
      },
      {
        path: '/device-person-test',
        name: 'DevicePersonTest',
        component: () => import('@/views/DevicePersonTest.vue'),
        meta: { title: '设备人员测试', requiresAuth: false }
      },
      {
        path: '/mqtt-management',
        name: 'MqttManagement',
        component: () => import('@/views/MqttManagement.vue'),
        meta: { title: 'MQTT管理', requiresAuth: true }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach(async (to, from, next) => {
  NProgress.start()
  
  // 设置页面标题
  document.title = to.meta.title ? `${to.meta.title} - BlackPink 24H铁馆` : 'BlackPink 24H铁馆'
  
  const authStore = useAuthStore()
  
  console.log('路由守卫:', {
    to: to.path,
    from: from.path,
    isAuthenticated: authStore.isAuthenticated,
    hasUserId: !!authStore.userInfo.id
  })
  
  // 如果访问登录页且已登录，重定向到首页
  if (to.path === '/login' && authStore.isAuthenticated) {
    console.log('已登录，重定向到首页')
    next('/dashboard')
    return
  }
  
  // 检查是否需要认证
  if (to.meta.requiresAuth) {
    if (!authStore.isAuthenticated) {
      console.log('未认证，重定向到登录页')
      next('/login')
      return
    }
    
    // 如果刚从登录页跳转过来，先放行，让页面加载
    if (from.path === '/login') {
      console.log('从登录页跳转，直接放行')
      next()
      return
    }
    
    // 其他情况下，如果没有用户信息，尝试获取
    if (!authStore.userInfo.id) {
      console.log('没有用户信息，尝试获取')
      try {
        await authStore.fetchUserInfo()
        console.log('获取用户信息成功')
      } catch (error) {
        console.error('获取用户信息失败:', error)
        // 如果获取用户信息失败，重定向到登录页
        next('/login')
        return
      }
    }
  }
  
  console.log('路由守卫通过，继续导航')
  next()
})

router.afterEach(() => {
  NProgress.done()
})

export default router 