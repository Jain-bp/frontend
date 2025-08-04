<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <h1 class="blackpink-title">BlackPink 24H铁馆</h1>
        <p class="login-subtitle">后台管理系统</p>
      </div>
      
      <el-form
        ref="loginFormRef"
        :model="loginForm"
        :rules="rules"
        class="login-form"
        @keyup.enter="handleLogin"
      >
        <el-form-item prop="username">
          <el-input
            v-model="loginForm.username"
            placeholder="请输入用户名"
            size="large"
            prefix-icon="User"
          />
        </el-form-item>
        
        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="请输入密码"
            size="large"
            prefix-icon="Lock"
            show-password
          />
        </el-form-item>
        
        <el-form-item>
          <el-button
            type="primary"
            size="large"
            class="login-button"
            :loading="loading"
            @click="handleLogin"
          >
            {{ loading ? '登录中...' : '登录' }}
          </el-button>
        </el-form-item>
      </el-form>
      
      <div class="theme-toggle">
        <el-button
          :icon="themeStore.isDark ? 'Sunny' : 'Moon'"
          circle
          @click="themeStore.toggleTheme"
        />
      </div>
    </div>
    
    <div class="login-footer">
      <p>&copy; 2024 BlackPink 24H铁馆. All rights reserved.</p>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/auth'
import { useThemeStore } from '@/stores/theme'

const router = useRouter()
const authStore = useAuthStore()
const themeStore = useThemeStore()

const loginFormRef = ref(null)
const loading = ref(false)

const loginForm = reactive({
  username: 'admin',
  password: 'admin123'
})

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不少于6位', trigger: 'blur' }
  ]
}

const handleLogin = async () => {
  try {
    await loginFormRef.value.validate()
    loading.value = true
    
    await authStore.login(loginForm)
    ElMessage.success('登录成功')
    router.push('/dashboard')
  } catch (error) {
    console.error('登录失败:', error)
    ElMessage.error(error.message || '登录失败')
  } finally {
    loading.value = false
  }
}
</script>

<style lang="scss" scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, var(--bp-black) 0%, var(--bp-dark-2) 100%);
  padding: 20px;
  position: relative;
}

.login-card {
  width: 100%;
  max-width: 400px;
  background: var(--bp-bg-secondary);
  border-radius: 16px;
  padding: 40px;
  box-shadow: 0 20px 40px rgba(255, 20, 147, 0.1);
  border: 1px solid var(--bp-border);
  position: relative;
}

.login-header {
  text-align: center;
  margin-bottom: 40px;
  
  h1 {
    font-size: 2rem;
    margin-bottom: 8px;
  }
  
  .login-subtitle {
    color: var(--bp-text-secondary);
    font-size: 1rem;
  }
}

.login-form {
  .el-form-item {
    margin-bottom: 24px;
  }
  
  .login-button {
    width: 100%;
    height: 48px;
    font-size: 16px;
    font-weight: 600;
    border-radius: 8px;
    background: linear-gradient(45deg, var(--bp-primary), var(--bp-primary-light));
    border: none;
    
    &:hover {
      background: linear-gradient(45deg, var(--bp-primary-light), var(--bp-primary));
      transform: translateY(-1px);
      box-shadow: 0 8px 20px rgba(255, 20, 147, 0.3);
    }
  }
}

.theme-toggle {
  position: absolute;
  top: 20px;
  right: 20px;
}

.login-footer {
  position: absolute;
  bottom: 20px;
  text-align: center;
  width: 100%;
  
  p {
    color: var(--bp-text-secondary);
    font-size: 14px;
  }
}

// 动画效果
.login-card {
  animation: slideInUp 0.6s ease-out;
}

@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

// 响应式设计
@media (max-width: 480px) {
  .login-card {
    padding: 30px 20px;
    margin: 0 10px;
  }
  
  .login-header h1 {
    font-size: 1.5rem;
  }
}
</style> 