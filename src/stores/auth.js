import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login as apiLogin, logout as apiLogout, getUserInfo } from '@/api/auth'
import Cookies from 'js-cookie'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(Cookies.get('blackpink-token') || '')
  const userInfo = ref({
    id: null,
    username: '',
    realName: '',
    email: '',
    role: '',
    avatar: ''
  })
  
  const isAuthenticated = computed(() => !!token.value)
  
  // 登录
  const login = async (loginForm) => {
    try {
      const response = await apiLogin(loginForm)
      const data = response.data
      
      // 后端返回的数据格式: { id, username, realName, role, token }
      const newToken = data.token
      const newUserInfo = {
        id: data.id,
        username: data.username,
        realName: data.realName,
        email: data.email || '',
        role: data.role,
        avatar: data.avatar || ''
      }
      
      token.value = newToken
      userInfo.value = newUserInfo
      
      // 保存token到cookie
      Cookies.set('blackpink-token', newToken, { expires: 1 }) // 1天过期
      
      console.log('登录成功，设置状态:', { token: newToken, userInfo: newUserInfo })
      
      return response
    } catch (error) {
      console.error('登录失败:', error)
      throw error
    }
  }
  
  // 退出登录
  const logout = async () => {
    try {
      await apiLogout()
    } catch (error) {
      console.error('登出API调用失败:', error)
    } finally {
      // 清除本地数据
      token.value = ''
      userInfo.value = {
        id: null,
        username: '',
        realName: '',
        email: '',
        role: '',
        avatar: ''
      }
      Cookies.remove('blackpink-token')
    }
  }
  
  // 获取用户信息
  const fetchUserInfo = async () => {
    try {
      const response = await getUserInfo()
      // 后端返回格式: { code, message, data: { 用户信息 } }
      const userData = response.data.data || response.data
      userInfo.value = {
        id: userData.id,
        username: userData.username,
        realName: userData.realName,
        email: userData.email || '',
        role: userData.role,
        avatar: userData.avatar || ''
      }
      console.log('获取用户信息成功:', userInfo.value)
      return response
    } catch (error) {
      console.error('获取用户信息失败:', error)
      // token可能已过期，清除认证信息
      await logout()
      throw error
    }
  }
  
  // 初始化认证状态
  const initAuth = async () => {
    console.log('开始初始化认证状态，token:', token.value ? '存在' : '不存在')
    
    if (token.value) {
      try {
        console.log('尝试获取用户信息...')
        await fetchUserInfo()
        console.log('认证状态初始化成功')
      } catch (error) {
        console.error('初始化认证失败:', error)
        // 如果token无效，清除认证状态
        token.value = ''
        Cookies.remove('blackpink-token')
        userInfo.value = {
          id: null,
          username: '',
          realName: '',
          email: '',
          role: '',
          avatar: ''
        }
        console.log('已清除无效的认证状态')
      }
    } else {
      console.log('没有token，跳过用户信息获取')
    }
  }
  
  return {
    token,
    userInfo,
    isAuthenticated,
    login,
    logout,
    fetchUserInfo,
    initAuth
  }
}) 