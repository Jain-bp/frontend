import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useThemeStore = defineStore('theme', () => {
  const isDark = ref(false) // 默认浅色主题
  
  // 切换主题
  const toggleTheme = () => {
    isDark.value = !isDark.value
    updateTheme()
  }
  
  // 更新主题
  const updateTheme = () => {
    const theme = isDark.value ? 'dark' : 'light'
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('blackpink-theme', theme)
  }
  
  // 初始化主题
  const initTheme = () => {
    const savedTheme = localStorage.getItem('blackpink-theme')
    if (savedTheme) {
      isDark.value = savedTheme === 'dark'
    }
    updateTheme()
  }
  
  return {
    isDark,
    toggleTheme,
    updateTheme,
    initTheme
  }
}) 