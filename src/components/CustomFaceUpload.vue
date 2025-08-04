<template>
  <div class="custom-face-upload">
    <div 
      class="upload-area"
      :class="{ 'has-image': imageUrl, 'dragging': dragging }"
      @click="handleClick"
      @dragover.prevent="handleDragOver"
      @dragleave.prevent="handleDragLeave"
      @drop.prevent="handleDrop"
    >
      <!-- 有图片时显示预览 -->
      <div v-if="imageUrl" class="face-preview">
        <img :src="imageUrl" class="face-image" alt="人脸图片" />
        <div class="face-overlay">
          <el-icon class="upload-icon"><Camera /></el-icon>
          <p>点击重新上传</p>
        </div>
      </div>
      
      <!-- 无图片时显示上传区域 -->
      <div v-else class="upload-placeholder">
        <el-icon class="upload-icon"><Camera /></el-icon>
        <p>点击或拖拽图片到此处上传</p>
        <p class="upload-tips">建议上传正面清晰照片，支持 JPG、PNG 格式，大小不超过 2MB</p>
      </div>
      
      <!-- 隐藏的文件输入框 -->
      <input
        ref="fileInput"
        type="file"
        accept="image/*"
        style="display: none"
        @change="handleFileChange"
      />
    </div>
    
    <!-- 错误提示 -->
    <div v-if="errorMessage" class="error-message">
      <el-icon><WarningFilled /></el-icon>
      <span>{{ errorMessage }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Camera, WarningFilled } from '@element-plus/icons-vue'

// Props
const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  accept: {
    type: String,
    default: 'image/*'
  },
  maxSize: {
    type: Number,
    default: 2 * 1024 * 1024 // 2MB
  }
})

// Emits
const emit = defineEmits(['update:modelValue', 'change', 'success', 'error'])

// 响应式数据
const fileInput = ref(null)
const dragging = ref(false)
const imageUrl = ref(props.modelValue)
const errorMessage = ref('')
const currentFile = ref(null)

// 监听外部传入的图片URL变化
watch(() => props.modelValue, (newValue) => {
  imageUrl.value = newValue
})

// 点击上传区域
const handleClick = () => {
  console.log('CustomFaceUpload: 点击上传区域')
  errorMessage.value = ''
  if (fileInput.value) {
    fileInput.value.click()
  }
}

// 文件选择变化
const handleFileChange = (event) => {
  console.log('CustomFaceUpload: 文件输入变化', event)
  const file = event.target.files[0]
  if (file) {
    handleFile(file)
  }
  // 清空input值，允许重复选择同一文件
  event.target.value = ''
}

// 拖拽相关事件
const handleDragOver = (event) => {
  event.preventDefault()
  dragging.value = true
}

const handleDragLeave = (event) => {
  event.preventDefault()
  dragging.value = false
}

const handleDrop = (event) => {
  event.preventDefault()
  dragging.value = false
  
  console.log('CustomFaceUpload: 文件拖拽放置', event)
  
  const files = event.dataTransfer.files
  if (files.length > 0) {
    handleFile(files[0])
  }
}

// 处理文件
const handleFile = (file) => {
  console.log('CustomFaceUpload: 处理文件', file)
  
  // 验证文件类型
  if (!file.type.startsWith('image/')) {
    const message = '只能上传图片文件!'
    errorMessage.value = message
    ElMessage.error(message)
    emit('error', new Error(message))
    return
  }
  
  // 验证文件大小
  if (file.size > props.maxSize) {
    const message = `图片大小不能超过 ${(props.maxSize / 1024 / 1024).toFixed(1)}MB!`
    errorMessage.value = message
    ElMessage.error(message)
    emit('error', new Error(message))
    return
  }
  
  // 清除错误信息
  errorMessage.value = ''
  
  // 存储文件引用
  currentFile.value = file
  
  // 读取文件并显示预览
  const reader = new FileReader()
  reader.onload = (e) => {
    console.log('CustomFaceUpload: 文件读取成功')
    const result = e.target.result
    imageUrl.value = result
    
    // 触发事件
    emit('update:modelValue', result)
    emit('change', file, result)
    emit('success', file, result)
    
    ElMessage.success('图片加载成功')
  }
  
  reader.onerror = (error) => {
    console.error('CustomFaceUpload: 文件读取失败:', error)
    const message = '图片读取失败!'
    errorMessage.value = message
    ElMessage.error(message)
    emit('error', error)
  }
  
  reader.readAsDataURL(file)
}

// 获取当前文件
const getCurrentFile = () => {
  return currentFile.value
}

// 清空上传的图片
const clear = () => {
  imageUrl.value = ''
  currentFile.value = null
  errorMessage.value = ''
  emit('update:modelValue', '')
}

// 暴露方法给父组件
defineExpose({
  getCurrentFile,
  clear
})
</script>

<style lang="scss" scoped>
.custom-face-upload {
  .upload-area {
    position: relative;
    width: 240px;
    height: 200px;
    border: 2px dashed var(--el-border-color);
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.3s;
    overflow: hidden;
    
    &:hover {
      border-color: var(--el-color-primary);
    }
    
    &.dragging {
      border-color: var(--el-color-primary);
      background-color: var(--el-color-primary-light-9);
    }
    
    .face-preview {
      position: relative;
      width: 100%;
      height: 100%;
      
      .face-image {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      
      .face-overlay {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        opacity: 0;
        transition: opacity 0.3s;
        
        .upload-icon {
          font-size: 28px;
          color: white;
          margin-bottom: 8px;
        }
        
        p {
          color: white;
          font-size: 14px;
          margin: 0;
        }
      }
      
      &:hover .face-overlay {
        opacity: 1;
      }
    }
    
    .upload-placeholder {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      width: 100%;
      height: 100%;
      text-align: center;
      
      .upload-icon {
        font-size: 48px;
        color: var(--el-text-color-placeholder);
        margin-bottom: 16px;
      }
      
      p {
        margin: 4px 0;
        color: var(--el-text-color-primary);
        font-size: 14px;
        
        &.upload-tips {
          font-size: 12px;
          color: var(--el-text-color-secondary);
          margin-top: 8px;
        }
      }
    }
  }
  
  .error-message {
    display: flex;
    align-items: center;
    margin-top: 8px;
    color: var(--el-color-danger);
    font-size: 12px;
    
    .el-icon {
      margin-right: 4px;
    }
  }
}
</style> 