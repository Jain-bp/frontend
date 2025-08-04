<template>
  <div id="app">
    <ErrorBoundary>
      <div v-if="isLoading" class="app-loading">
        <div class="loading-content">
          <div class="loading-spinner"></div>
          <h2>BlackPink 24H铁馆</h2>
          <p>正在加载应用...</p>
        </div>
      </div>
      <router-view v-else />
    </ErrorBoundary>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useThemeStore } from '@/stores/theme'
import { useAuthStore } from '@/stores/auth'
import ErrorBoundary from '@/components/ErrorBoundary.vue'

const themeStore = useThemeStore()
const authStore = useAuthStore()
const isLoading = ref(true)

onMounted(async () => {
  try {
    // 初始化主题
    themeStore.initTheme()
    
    // 等待认证状态初始化完成
    await new Promise(resolve => setTimeout(resolve, 100))
    
  } catch (error) {
    console.error('应用初始化失败:', error)
  } finally {
    // 隐藏加载界面
    isLoading.value = false
  }
})
</script>

<style lang="scss">
#app {
  height: 100vh;
  width: 100vw;
  overflow: hidden;
}

.app-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  
  .loading-content {
    text-align: center;
    color: white;
    
    .loading-spinner {
      width: 60px;
      height: 60px;
      border: 4px solid rgba(255, 255, 255, 0.3);
      border-top: 4px solid #ffffff;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 20px;
    }
    
    h2 {
      font-size: 28px;
      margin: 0 0 10px 0;
      font-weight: 600;
      color: #e91e63;
      text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
    }
    
    p {
      font-size: 16px;
      margin: 0;
      opacity: 0.8;
      animation: pulse 2s infinite;
    }
  }
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@keyframes pulse {
  0%, 100% { opacity: 0.6; }
  50% { opacity: 1; }
}

// 深色主题支持
.dark {
  .app-loading {
    background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
    
    .loading-content {
      h2 {
        color: #e91e63;
      }
    }
  }
}
</style> 