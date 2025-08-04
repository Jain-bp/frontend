<template>
  <div class="upload-test-debug">
    <h1>人脸上传控件修复效果测试</h1>
    
    <!-- 测试状态 -->
    <el-card class="test-status">
      <h3>测试状态</h3>
      <div class="status-item">
        <span>文件选择状态：</span>
        <el-tag :type="currentFaceFile ? 'success' : 'info'">
          {{ currentFaceFile ? '已选择文件' : '未选择文件' }}
        </el-tag>
      </div>
      <div class="status-item">
        <span>预览状态：</span>
        <el-tag :type="faceImageUrl ? 'success' : 'info'">
          {{ faceImageUrl ? '已生成预览' : '无预览' }}
        </el-tag>
      </div>
      <div class="status-item" v-if="currentFaceFile">
        <span>文件信息：</span>
        <span>{{ currentFaceFile.name }} ({{ formatFileSize(currentFaceFile.size) }})</span>
      </div>
    </el-card>
    
    <!-- 上传控件测试 -->
    <el-card class="upload-test">
      <h3>上传控件测试</h3>
      <div class="upload-container">
        
        <!-- 测试1：最简单的 el-upload -->
        <div class="upload-section">
          <h4>测试1：最简单的 el-upload</h4>
          <div class="test-area">
            <el-upload
              :show-file-list="false"
              :before-upload="beforeFaceUpload"
              accept="image/*"
              :auto-upload="false"
            >
              <el-button type="primary">选择图片</el-button>
            </el-upload>
          </div>
        </div>
        
        <!-- 测试2：带 drag 的 el-upload -->
        <div class="upload-section">
          <h4>测试2：带 drag 的 el-upload</h4>
          <div class="test-area">
            <el-upload
              :show-file-list="false"
              :before-upload="beforeFaceUpload"
              accept="image/*"
              :auto-upload="false"
              drag
            >
              <el-icon class="el-icon--upload"><upload-filled /></el-icon>
              <div class="el-upload__text">拖拽文件到这里或<em>点击上传</em></div>
            </el-upload>
          </div>
        </div>
        
        <!-- 测试3：带样式但无内容阻挡 -->
        <div class="upload-section">
          <h4>测试3：带样式但无内容阻挡</h4>
          <div class="test-area">
            <el-upload
              :show-file-list="false"
              :before-upload="beforeFaceUpload"
              accept="image/*"
              :auto-upload="false"
              drag
              class="custom-upload"
            >
              <div class="simple-content">
                <el-icon><Camera /></el-icon>
                <p>点击上传</p>
              </div>
            </el-upload>
          </div>
        </div>
        
        <!-- 测试4：原问题样式（修复版） -->
        <div class="upload-section">
          <h4>测试4：原问题样式（修复版）</h4>
          <div class="test-area">
            <el-upload
              :show-file-list="false"
              :before-upload="beforeFaceUpload"
              accept="image/*"
              :auto-upload="false"
              drag
              class="face-upload-fixed"
            >
              <template v-if="faceImageUrl">
                <img :src="faceImageUrl" class="face-image-fixed" />
                <div class="face-overlay-fixed">
                  <el-icon class="upload-icon"><Camera /></el-icon>
                  <p>点击重新上传</p>
                </div>
              </template>
              <template v-else>
                <div class="face-placeholder-fixed">
                  <el-icon class="upload-icon"><Camera /></el-icon>
                  <p>点击或拖拽上传</p>
                </div>
              </template>
            </el-upload>
          </div>
        </div>
        
        <!-- 测试5：手动触发 -->
        <div class="upload-section">
          <h4>测试5：手动触发</h4>
          <div class="test-area">
            <el-upload
              :show-file-list="false"
              :before-upload="beforeFaceUpload"
              accept="image/*"
              :auto-upload="false"
              ref="manualUpload"
              style="display: none;"
            >
            </el-upload>
            <div class="manual-trigger" @click="triggerUpload">
              <el-icon><Camera /></el-icon>
              <p>手动触发上传</p>
            </div>
          </div>
        </div>
        
        <!-- 测试6：简单文件选择器 -->
        <div class="upload-section">
          <h4>测试6：简单文件选择器（对照组）</h4>
          <div class="test-area">
            <input 
              type="file" 
              @change="handleFileChange" 
              accept="image/*"
              ref="fileInput"
              style="display: none;"
            />
            <div class="file-trigger" @click="$refs.fileInput.click()">
              <el-icon><Camera /></el-icon>
              <p>原生文件选择</p>
            </div>
          </div>
        </div>
        
        <!-- 测试7：示例图片 -->
        <div class="upload-section">
          <h4>测试7：示例图片</h4>
          <div class="test-area">
            <el-button @click="useDemoFace">使用示例图片</el-button>
          </div>
        </div>
        
      </div>
    </el-card>
    
    <!-- 调试信息 -->
    <el-card class="debug-info">
      <h3>调试信息</h3>
      <div class="debug-logs">
        <div v-for="(log, index) in debugLogs" :key="index" class="log-item">
          <span class="log-time">{{ log.time }}</span>
          <span class="log-message">{{ log.message }}</span>
        </div>
      </div>
      <el-button @click="clearLogs">清空日志</el-button>
    </el-card>
    
    <!-- 测试结果 -->
    <el-card class="test-result">
      <h3>测试结果</h3>
      <div class="result-item">
        <span>上传控件触发：</span>
        <el-tag :type="uploadTriggered ? 'success' : 'danger'">
          {{ uploadTriggered ? '正常' : '异常' }}
        </el-tag>
      </div>
      <div class="result-item">
        <span>文件读取：</span>
        <el-tag :type="fileReadSuccessful ? 'success' : 'danger'">
          {{ fileReadSuccessful ? '成功' : '失败' }}
        </el-tag>
      </div>
      <div class="result-item">
        <span>预览显示：</span>
        <el-tag :type="previewDisplayed ? 'success' : 'danger'">
          {{ previewDisplayed ? '正常' : '异常' }}
        </el-tag>
      </div>
    </el-card>
    
    <!-- 重置按钮 -->
    <div class="actions">
      <el-button @click="resetTest">重置测试</el-button>
      <el-button type="primary" @click="runAutoTest">自动测试</el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Camera, UploadFilled } from '@element-plus/icons-vue'

// 响应式数据
const faceImageUrl = ref('')
const currentFaceFile = ref(null)
const debugLogs = ref([])
const uploadTriggered = ref(false)
const fileReadSuccessful = ref(false)
const previewDisplayed = ref(false)
const manualUpload = ref(null)

// 添加调试日志
const addDebugLog = (message) => {
  debugLogs.value.push({
    time: new Date().toLocaleTimeString(),
    message: message
  })
  console.log(`[UploadTest] ${message}`)
}

// 计算属性
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// 人脸上传前验证
const beforeFaceUpload = (file) => {
  addDebugLog('beforeFaceUpload 被调用')
  uploadTriggered.value = true
  
  addDebugLog(`文件信息: ${file.name}, 大小: ${formatFileSize(file.size)}, 类型: ${file.type}`)
  
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isImage) {
    addDebugLog('错误：文件类型不是图片')
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isLt2M) {
    addDebugLog('错误：文件大小超过2MB')
    ElMessage.error('图片大小不能超过 2MB!')
    return false
  }
  
  // 存储文件用于提交
  currentFaceFile.value = file
  addDebugLog('文件已存储到 currentFaceFile')
  
  // 直接读取文件并显示预览
  const reader = new FileReader()
  reader.onload = (e) => {
    addDebugLog('FileReader onload 被调用')
    faceImageUrl.value = e.target.result
    fileReadSuccessful.value = true
    previewDisplayed.value = true
    addDebugLog('文件读取成功，预览已生成')
    ElMessage.success('图片加载成功')
  }
  
  reader.onerror = (error) => {
    addDebugLog('FileReader onerror 被调用')
    addDebugLog(`文件读取错误: ${error}`)
    ElMessage.error('图片读取失败!')
  }
  
  addDebugLog('开始读取文件...')
  reader.readAsDataURL(file)
  
  return false // 阻止自动上传
}

// 简单文件选择器处理
const handleFileChange = (event) => {
  const file = event.target.files[0]
  if (file) {
    addDebugLog('简单文件选择器被触发')
    beforeFaceUpload(file)
  }
}

// 手动触发上传
const triggerUpload = () => {
  addDebugLog('手动触发上传')
  if (manualUpload.value) {
    manualUpload.value.$el.click()
  }
}

// 使用示例图片
const useDemoFace = () => {
  addDebugLog('使用示例图片')
  
  // 创建一个示例图片的 blob
  const canvas = document.createElement('canvas')
  canvas.width = 200
  canvas.height = 200
  const ctx = canvas.getContext('2d')
  
  // 绘制示例图片
  ctx.fillStyle = '#f0f0f0'
  ctx.fillRect(0, 0, 200, 200)
  ctx.fillStyle = '#333'
  ctx.font = '16px Arial'
  ctx.textAlign = 'center'
  ctx.fillText('示例人脸图片', 100, 100)
  
  canvas.toBlob((blob) => {
    // 创建 File 对象
    const file = new File([blob], 'demo-face.jpg', { type: 'image/jpeg' })
    beforeFaceUpload(file)
  }, 'image/jpeg')
}

// 重置测试
const resetTest = () => {
  addDebugLog('重置测试状态')
  faceImageUrl.value = ''
  currentFaceFile.value = null
  uploadTriggered.value = false
  fileReadSuccessful.value = false
  previewDisplayed.value = false
}

// 清空日志
const clearLogs = () => {
  debugLogs.value = []
}

// 自动测试
const runAutoTest = () => {
  addDebugLog('开始自动测试')
  resetTest()
  
  setTimeout(() => {
    addDebugLog('自动测试：使用示例图片')
    useDemoFace()
  }, 1000)
}

// 页面加载时添加初始日志
addDebugLog('页面加载完成，开始测试')
</script>

<style lang="scss" scoped>
.upload-test-debug {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  
  h1 {
    text-align: center;
    color: var(--bp-primary);
    margin-bottom: 30px;
  }
  
  .el-card {
    margin-bottom: 20px;
    
    h3 {
      margin-top: 0;
      color: var(--bp-primary);
      border-bottom: 2px solid var(--bp-primary);
      padding-bottom: 10px;
    }
  }
  
  .test-status {
    .status-item {
      display: flex;
      align-items: center;
      margin-bottom: 10px;
      
      span:first-child {
        min-width: 120px;
        font-weight: bold;
      }
    }
  }
  
  .upload-test {
    .upload-container {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 20px;
      
      .upload-section {
        border: 1px solid #eee;
        border-radius: 8px;
        padding: 15px;
        
        h4 {
          margin-top: 0;
          margin-bottom: 15px;
          color: var(--bp-text-primary);
          border-bottom: 1px solid #eee;
          padding-bottom: 8px;
        }
        
        .test-area {
          min-height: 120px;
          display: flex;
          align-items: center;
          justify-content: center;
          
          .custom-upload {
            :deep(.el-upload) {
              width: 200px;
              height: 120px;
              border: 2px dashed #ddd;
              border-radius: 6px;
              
              &:hover {
                border-color: var(--bp-primary);
              }
            }
            
            .simple-content {
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              height: 100%;
              
              .el-icon {
                font-size: 32px;
                color: #666;
                margin-bottom: 8px;
              }
              
              p {
                margin: 0;
                color: #666;
                font-size: 14px;
              }
            }
          }
          
          .face-upload-fixed {
            :deep(.el-upload) {
              width: 200px;
              height: 120px;
              border: 2px dashed #ddd;
              border-radius: 6px;
              position: relative;
              
              &:hover {
                border-color: var(--bp-primary);
              }
            }
            
            .face-image-fixed {
              width: 100%;
              height: 100%;
              object-fit: cover;
              border-radius: 6px;
              pointer-events: none;
            }
            
            .face-overlay-fixed {
              position: absolute;
              top: 0;
              left: 0;
              width: 100%;
              height: 100%;
              background: rgba(0, 0, 0, 0.5);
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              opacity: 0;
              transition: opacity 0.3s;
              border-radius: 6px;
              pointer-events: none;
              
              .upload-icon {
                font-size: 24px;
                color: white;
                margin-bottom: 8px;
                pointer-events: none;
              }
              
              p {
                color: white;
                font-size: 12px;
                margin: 0;
                pointer-events: none;
              }
            }
            
            .face-placeholder-fixed {
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              height: 100%;
              pointer-events: none;
              
              .upload-icon {
                font-size: 32px;
                color: #666;
                margin-bottom: 8px;
                pointer-events: none;
              }
              
              p {
                color: #666;
                font-size: 14px;
                margin: 0;
                pointer-events: none;
              }
            }
            
            &:hover .face-overlay-fixed {
              opacity: 1;
            }
          }
          
          .manual-trigger {
            width: 200px;
            height: 120px;
            border: 2px dashed #ddd;
            border-radius: 6px;
            cursor: pointer;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            
            &:hover {
              border-color: var(--bp-primary);
            }
            
            .el-icon {
              font-size: 32px;
              color: #666;
              margin-bottom: 8px;
            }
            
            p {
              color: #666;
              font-size: 14px;
              margin: 0;
            }
          }
          
          .file-trigger {
            width: 200px;
            height: 120px;
            border: 2px dashed #ddd;
            border-radius: 6px;
            cursor: pointer;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            
            &:hover {
              border-color: var(--bp-primary);
            }
            
            .el-icon {
              font-size: 32px;
              color: #666;
              margin-bottom: 8px;
            }
            
            p {
              color: #666;
              font-size: 14px;
              margin: 0;
            }
          }
        }
      }
    }
  }
  
  .debug-info {
    .debug-logs {
      max-height: 300px;
      overflow-y: auto;
      background: #f8f9fa;
      padding: 10px;
      border-radius: 4px;
      margin-bottom: 10px;
      
      .log-item {
        margin-bottom: 5px;
        font-family: monospace;
        font-size: 12px;
        
        .log-time {
          color: #666;
          margin-right: 10px;
        }
        
        .log-message {
          color: #333;
        }
      }
    }
  }
  
  .test-result {
    .result-item {
      display: flex;
      align-items: center;
      margin-bottom: 10px;
      
      span:first-child {
        min-width: 120px;
        font-weight: bold;
      }
    }
  }
  
  .actions {
    text-align: center;
    
    .el-button {
      margin: 0 10px;
    }
  }
}
</style> 