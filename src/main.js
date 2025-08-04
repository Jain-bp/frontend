import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import 'nprogress/nprogress.css'

import App from './App.vue'
import router from './router'
import './styles/index.scss'
import { useAuthStore } from '@/stores/auth'

const app = createApp(App)
const pinia = createPinia()

// 注册所有Element Plus图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.use(pinia)
app.use(router)
app.use(ElementPlus)

// 初始化认证状态
const initApp = async () => {
  try {
    const authStore = useAuthStore()
    await authStore.initAuth()
  } catch (error) {
    console.error('认证初始化失败:', error)
  } finally {
    // 无论成功与否都挂载应用
    app.mount('#app')
  }
}

// 启动应用
initApp() 