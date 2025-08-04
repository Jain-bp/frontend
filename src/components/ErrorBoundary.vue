<template>
  <div class="error-boundary">
    <div v-if="hasError" class="error-content">
      <div class="error-icon">⚠️</div>
      <h2>应用加载失败</h2>
      <p>{{ errorMessage }}</p>
      <div class="error-actions">
        <el-button type="primary" @click="handleReload">重新加载</el-button>
        <el-button @click="handleReset">重置应用</el-button>
      </div>
    </div>
    <slot v-else />
  </div>
</template>

<script setup>
import { ref, onErrorCaptured } from 'vue'
import { ElButton } from 'element-plus'

const hasError = ref(false)
const errorMessage = ref('')

onErrorCaptured((error, instance, info) => {
  console.error('应用错误:', error)
  console.error('错误信息:', info)
  
  hasError.value = true
  errorMessage.value = error.message || '未知错误'
  
  // 阻止错误传播
  return false
})

const handleReload = () => {
  window.location.reload()
}

const handleReset = () => {
  // 清除本地存储
  localStorage.clear()
  sessionStorage.clear()
  
  // 清除cookies
  document.cookie.split(";").forEach(cookie => {
    const eqPos = cookie.indexOf("=")
    const name = eqPos > -1 ? cookie.substr(0, eqPos) : cookie
    document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/"
  })
  
  // 重新加载页面
  window.location.href = '/'
}
</script>

<style lang="scss" scoped>
.error-boundary {
  height: 100vh;
  width: 100vw;
}

.error-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
  background: #f5f5f5;
  color: #333;
  text-align: center;
  padding: 20px;
  
  .error-icon {
    font-size: 64px;
    margin-bottom: 20px;
  }
  
  h2 {
    font-size: 24px;
    margin: 0 0 10px 0;
    color: #e91e63;
  }
  
  p {
    font-size: 16px;
    margin: 0 0 30px 0;
    color: #666;
    max-width: 500px;
  }
  
  .error-actions {
    display: flex;
    gap: 15px;
    flex-wrap: wrap;
    justify-content: center;
  }
}

// 深色主题支持
.dark .error-content {
  background: #1e1e1e;
  color: #fff;
  
  p {
    color: #ccc;
  }
}
</style> 