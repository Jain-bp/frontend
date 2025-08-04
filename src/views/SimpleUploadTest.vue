<template>
  <div class="simple-test">
    <h1>最简单的上传测试</h1>
    
    <div class="test-section">
      <h3>测试1: 最基础的 el-upload</h3>
      <el-upload
        :before-upload="handleUpload"
        :auto-upload="false"
      >
        <el-button type="primary">点击上传</el-button>
      </el-upload>
      <p>状态: {{ status1 }}</p>
    </div>
    
    <div class="test-section">
      <h3>测试2: 带事件监听的 el-upload</h3>
      <el-upload
        :before-upload="handleUpload"
        :auto-upload="false"
        @click="handleClick"
      >
        <el-button type="success">点击上传2</el-button>
      </el-upload>
      <p>状态: {{ status2 }}</p>
    </div>
    
    <div class="test-section">
      <h3>测试3: 完全手动的 el-upload</h3>
      <el-upload
        ref="uploadRef"
        :before-upload="handleUpload"
        :auto-upload="false"
        style="display: none;"
      >
      </el-upload>
      <el-button @click="triggerManualUpload" type="warning">手动触发上传</el-button>
      <p>状态: {{ status3 }}</p>
    </div>
    
    <div class="test-section">
      <h3>测试4: 检查组件是否正确加载</h3>
      <p>Element Plus 版本检查: {{ elementPlusLoaded ? '✅ 已加载' : '❌ 未加载' }}</p>
      <p>el-upload 组件检查: {{ uploadComponentExists ? '✅ 存在' : '❌ 不存在' }}</p>
      <p>input[type="file"] 元素检查: {{ fileInputExists ? '✅ 存在' : '❌ 不存在' }}</p>
      <p>找到的 input 元素数量: {{ fileInputCount }}</p>
    </div>
    
    <div class="test-section">
      <h3>测试5: 直接操作 input[type="file"]</h3>
      <el-button @click="findAndTriggerFileInput" type="danger">直接触发文件选择</el-button>
      <p>直接触发状态: {{ directTriggerStatus }}</p>
    </div>
    
    <div class="test-section">
      <h3>测试6: 手动创建文件选择</h3>
      <input 
        type="file" 
        ref="manualFileInput"
        @change="handleManualFileChange"
        accept="image/*"
        style="display: none;"
      />
      <el-button @click="$refs.manualFileInput?.click()" type="info">手动文件选择</el-button>
      <p>手动选择状态: {{ manualFileStatus }}</p>
    </div>
    
    <div class="test-section">
      <h3>测试7: 控制台日志</h3>
      <div class="logs">
        <div v-for="(log, index) in logs" :key="index">
          {{ log }}
        </div>
      </div>
      <el-button @click="clearLogs">清空日志</el-button>
      <el-button @click="inspectUploadElements" type="warning">重新检查上传元素</el-button>
    </div>
    
    <div class="test-section">
      <h3>测试8: DOM 事件测试</h3>
      <div 
        class="click-test" 
        @click="testDomClick"
        style="width: 200px; height: 100px; border: 1px solid #ccc; cursor: pointer; display: flex; align-items: center; justify-content: center;"
      >
        点击我测试 DOM 事件
      </div>
      <p>DOM 点击次数: {{ domClickCount }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'

const status1 = ref('等待中...')
const status2 = ref('等待中...')
const status3 = ref('等待中...')
const elementPlusLoaded = ref(false)
const uploadComponentExists = ref(false)
const fileInputExists = ref(false)
const fileInputCount = ref(0)
const directTriggerStatus = ref('等待中...')
const manualFileStatus = ref('等待中...')
const logs = ref([])
const domClickCount = ref(0)
const uploadRef = ref(null)
const manualFileInput = ref(null)

// 添加日志
const addLog = (message) => {
  const timestamp = new Date().toLocaleTimeString()
  logs.value.push(`[${timestamp}] ${message}`)
  console.log(`[SimpleTest] ${message}`)
}

// 清空日志
const clearLogs = () => {
  logs.value = []
}

// 上传处理函数
const handleUpload = (file) => {
  addLog(`🎉 handleUpload 被调用: ${file.name}`)
  status1.value = '✅ 上传函数被调用'
  status2.value = '✅ 上传函数被调用'
  status3.value = '✅ 上传函数被调用'
  ElMessage.success('上传函数正常工作!')
  return false // 阻止实际上传
}

// 点击事件处理
const handleClick = () => {
  addLog('el-upload click 事件被触发')
  status2.value = '✅ 点击事件被触发'
}

// 手动文件选择处理
const handleManualFileChange = (event) => {
  const file = event.target.files[0]
  if (file) {
    addLog(`🎉 手动文件选择成功: ${file.name}`)
    manualFileStatus.value = '✅ 手动文件选择成功'
    // 调用相同的处理函数
    handleUpload(file)
  }
}

// 查找并触发文件输入
const findAndTriggerFileInput = () => {
  addLog('开始查找 input[type="file"] 元素...')
  
  const fileInputs = document.querySelectorAll('input[type="file"]')
  addLog(`找到 ${fileInputs.length} 个 input[type="file"] 元素`)
  
  if (fileInputs.length > 0) {
    fileInputs.forEach((input, index) => {
      addLog(`input ${index}: display=${getComputedStyle(input).display}, visibility=${getComputedStyle(input).visibility}`)
      
      // 尝试触发每个 input
      try {
        addLog(`尝试触发 input ${index}...`)
        input.click()
        directTriggerStatus.value = `✅ 已触发 input ${index}`
      } catch (error) {
        addLog(`触发 input ${index} 失败: ${error.message}`)
        directTriggerStatus.value = `❌ 触发失败: ${error.message}`
      }
    })
  } else {
    addLog('❌ 未找到任何 input[type="file"] 元素')
    directTriggerStatus.value = '❌ 未找到 input 元素'
  }
}

// 检查上传元素
const inspectUploadElements = async () => {
  addLog('=== 重新检查上传元素 ===')
  
  await nextTick()
  
  // 检查 el-upload 元素
  const uploadElements = document.querySelectorAll('.el-upload')
  addLog(`找到 ${uploadElements.length} 个 el-upload 元素`)
  
  uploadElements.forEach((el, index) => {
    addLog(`=== el-upload ${index} 详细信息 ===`)
    addLog(`  tagName: ${el.tagName}`)
    addLog(`  className: ${el.className}`)
    addLog(`  innerHTML 长度: ${el.innerHTML.length}`)
    
    // 查找内部的 input 元素
    const inputs = el.querySelectorAll('input')
    addLog(`  内部 input 元素数量: ${inputs.length}`)
    
    inputs.forEach((input, inputIndex) => {
      addLog(`  input ${inputIndex}: type=${input.type}, accept=${input.accept}`)
      addLog(`  input ${inputIndex}: display=${getComputedStyle(input).display}`)
      addLog(`  input ${inputIndex}: opacity=${getComputedStyle(input).opacity}`)
      addLog(`  input ${inputIndex}: position=${getComputedStyle(input).position}`)
      
      // 尝试添加事件监听
      input.addEventListener('change', (e) => {
        addLog(`🎉 input ${inputIndex} 的 change 事件被触发`)
        if (e.target.files.length > 0) {
          addLog(`选择的文件: ${e.target.files[0].name}`)
        }
      })
    })
    
    // 查找按钮元素
    const buttons = el.querySelectorAll('button, .el-button')
    addLog(`  内部按钮数量: ${buttons.length}`)
    
    buttons.forEach((button, buttonIndex) => {
      addLog(`  button ${buttonIndex}: tagName=${button.tagName}, className=${button.className}`)
    })
  })
  
  // 统计所有 input[type="file"]
  const allFileInputs = document.querySelectorAll('input[type="file"]')
  fileInputCount.value = allFileInputs.length
  fileInputExists.value = allFileInputs.length > 0
  
  addLog(`=== 全页面 input[type="file"] 统计: ${allFileInputs.length} 个 ===`)
}

// 手动触发上传
const triggerManualUpload = () => {
  addLog('尝试手动触发上传')
  if (uploadRef.value) {
    addLog('uploadRef 存在，尝试触发点击')
    // 尝试多种方式触发上传
    try {
      if (uploadRef.value.$el) {
        addLog('找到 $el，尝试点击')
        uploadRef.value.$el.click()
        
        // 查找内部的 input 并直接触发
        const input = uploadRef.value.$el.querySelector('input[type="file"]')
        if (input) {
          addLog('找到内部 input，直接触发')
          input.click()
        } else {
          addLog('未找到内部 input 元素')
        }
      }
      if (uploadRef.value.submit) {
        addLog('找到 submit 方法，尝试调用')
        uploadRef.value.submit()
      }
    } catch (error) {
      addLog(`手动触发出错: ${error.message}`)
    }
  } else {
    addLog('uploadRef 不存在')
  }
}

// DOM 点击测试
const testDomClick = () => {
  domClickCount.value++
  addLog(`DOM 点击事件正常工作，点击次数: ${domClickCount.value}`)
}

// 检查组件加载状态
onMounted(async () => {
  addLog('组件已挂载，开始检查...')
  
  // 检查 Element Plus
  try {
    if (window.ElementPlus || document.querySelector('.el-button')) {
      elementPlusLoaded.value = true
      addLog('Element Plus 已正确加载')
    } else {
      addLog('Element Plus 可能未正确加载')
    }
  } catch (error) {
    addLog(`检查 Element Plus 时出错: ${error.message}`)
  }
  
  // 等待组件完全渲染
  await nextTick()
  setTimeout(() => {
    inspectUploadElements()
  }, 500)
  
  // 检查控制台错误
  const originalConsoleError = console.error
  console.error = function(...args) {
    addLog(`❌ 控制台错误: ${args.join(' ')}`)
    originalConsoleError.apply(console, args)
  }
  
  // 检查控制台警告
  const originalConsoleWarn = console.warn
  console.warn = function(...args) {
    addLog(`⚠️  控制台警告: ${args.join(' ')}`)
    originalConsoleWarn.apply(console, args)
  }
})
</script>

<style scoped>
.simple-test {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
}

.test-section {
  margin: 30px 0;
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
}

.test-section h3 {
  margin-top: 0;
  color: #409eff;
}

.logs {
  max-height: 400px;
  overflow-y: auto;
  background: #f5f5f5;
  padding: 10px;
  border-radius: 4px;
  font-family: monospace;
  font-size: 12px;
  white-space: pre-wrap;
}

.click-test {
  background: #f0f9ff;
  border-radius: 4px;
  margin: 10px 0;
}

.click-test:hover {
  background: #e0f2fe;
}
</style> 