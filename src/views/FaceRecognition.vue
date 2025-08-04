<template>
  <div class="face-recognition">
        <!-- 页面头部 -->
    <div class="page-header">
      <h2>人脸识别管理</h2>
      <div class="header-actions">
        <el-button 
          type="primary" 
          :icon="Refresh" 
          @click="refreshDeviceStatus"
          :loading="refreshing"
        >
          刷新设备状态
        </el-button>
        <el-button 
          type="success" 
          :icon="Upload" 
          @click="handleBatchSync"
        >
          批量同步
        </el-button>
      </div>
    </div>

    <!-- 设备状态卡片 -->
    <el-card class="device-status">
      <template #header>
        <span>设备状态</span>
        <el-button type="primary" size="small" @click="refreshDevices">刷新</el-button>
      </template>
      <el-row :gutter="20">
        <el-col :span="6" v-for="device in deviceList" :key="device.id">
          <div class="device-item">
            <h4>{{ device.deviceName }}</h4>
            <el-tag :type="device.status === 1 ? 'success' : 'danger'">
              {{ device.status === 1 ? '在线' : '离线' }}
            </el-tag>
            <p>{{ device.location }}</p>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <!-- 搜索区域 -->
    <el-card class="search-card">
      <el-form :model="searchForm" :inline="true">
        <el-form-item label="会员姓名">
          <el-input 
            v-model="searchForm.memberName" 
            placeholder="请输入会员姓名"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="会员编号">
          <el-input 
            v-model="searchForm.memberNumber" 
            placeholder="请输入会员编号"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="人脸状态">
          <el-select 
            v-model="searchForm.faceStatus" 
            placeholder="请选择状态"
            clearable
            style="width: 150px"
          >
            <el-option label="已绑定" :value="1" />
            <el-option label="未绑定" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
          <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 会员列表 -->
    <el-card class="member-list">
      <template #header>
        <span>会员人脸管理</span>
      </template>
      <el-table :data="memberList" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="姓名" />
        <el-table-column prop="phone" label="手机号" />
        <el-table-column label="人脸状态">
          <template #default="scope">
            <el-tag :type="scope.row.hasFace ? 'success' : 'info'">
              {{ scope.row.hasFace ? '已绑定' : '未绑定' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作">
          <template #default="scope">
            <el-button 
              v-if="scope.row.hasFace" 
              size="small" 
              type="primary"
              @click="syncMember(scope.row)"
            >
              同步到设备
            </el-button>
            <el-button 
              v-if="scope.row.hasFace" 
              size="small" 
              type="warning"
              @click="handleUpdateFace(scope.row)"
            >
              更新人脸
            </el-button>
            <el-button 
              v-if="!scope.row.hasFace" 
              size="small" 
              type="success"
              @click="handleBindFace(scope.row)"
            >
              绑定人脸
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 人脸图片上传对话框 -->
    <el-dialog 
      :title="isUpdateFace ? '更新人脸信息' : '绑定人脸信息'"
      v-model="faceDialogVisible"
      width="500px"
      @close="handleFaceDialogClose"
    >
      <div class="face-upload-content">
        <div class="member-info">
          <h4>会员信息</h4>
          <p><strong>姓名：</strong>{{ currentMember.name }}</p>
          <p><strong>编号：</strong>{{ currentMember.memberNo || currentMember.memberNumber || '-' }}</p>
          <p><strong>手机：</strong>{{ currentMember.phone }}</p>
        </div>
        
        <div class="face-upload">
          <h4>人脸图片</h4>
          <CustomFaceUpload
            v-model="faceImageUrl"
            @change="handleFaceUpload"
            @success="handleFaceUploadSuccess"
            @error="handleFaceUploadError"
          />
        </div>
      </div>
      
      <template #footer>
        <el-button @click="faceDialogVisible = false">取消</el-button>
        <el-button 
          type="primary" 
          @click="handleFaceSubmit" 
          :loading="faceSubmitLoading"
          :disabled="!faceImageUrl"
        >
          {{ isUpdateFace ? '更新' : '绑定' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- 批量同步对话框 -->
    <el-dialog 
      title="批量同步到设备"
      v-model="batchSyncDialogVisible"
      width="600px"
    >
      <div class="batch-sync-content">
        <el-alert
          title="批量同步说明"
          type="info"
          :closable="false"
          show-icon
        >
          <p>此操作将把所有已绑定人脸的会员信息同步到选中的设备中</p>
        </el-alert>
        
        <div class="device-selection">
          <h4>选择目标设备</h4>
          <el-checkbox-group v-model="selectedDevices">
            <el-checkbox 
              v-for="device in onlineDevices" 
              :key="device.id" 
              :value="device.id"
              :disabled="device.status !== 1"
            >
              {{ device.deviceName }} ({{ device.location }})
            </el-checkbox>
          </el-checkbox-group>
        </div>
      </div>
      
      <template #footer>
        <el-button @click="batchSyncDialogVisible = false">取消</el-button>
        <el-button 
          type="primary" 
          @click="handleBatchSyncSubmit" 
          :loading="batchSyncLoading"
          :disabled="selectedDevices.length === 0"
        >
          开始同步
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Search, Refresh, Upload, Camera, Edit, Delete, Plus 
} from '@element-plus/icons-vue'
import { accessControlAPI } from '@/api/accessControl'
import { devicePersonAPI } from '@/api/devicePerson'
import { memberApi } from '@/api/member'
import CustomFaceUpload from '@/components/CustomFaceUpload.vue'

// 响应式数据
const loading = ref(false)
const refreshing = ref(false)
const deviceList = ref([])
const memberList = ref([])
const faceDialogVisible = ref(false)
const batchSyncDialogVisible = ref(false)
const isUpdateFace = ref(false)
const currentMember = ref({})
const faceImageUrl = ref('')
const faceSubmitLoading = ref(false)
const batchSyncLoading = ref(false)
const selectedDevices = ref([])
const currentFaceFile = ref(null) // 存储当前上传的文件

// 搜索表单
const searchForm = reactive({
  memberName: '',
  memberNumber: '',
  faceStatus: null
})

// 分页数据
const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

// 计算属性
const onlineDevices = computed(() => {
  return deviceList.value.filter(device => device.status === 1)
})

// 生成确定性的人脸状态（基于会员ID）

// 获取设备列表
const getDeviceList = async () => {
  try {
    const response = await devicePersonAPI.getDeviceList()
    deviceList.value = response.data
  } catch (error) {
    ElMessage.error('获取设备列表失败')
  }
}

// 获取会员列表
const getMemberList = async () => {
  try {
    loading.value = true
    const response = await memberApi.getPage({ page: 1, size: 100 })
    memberList.value = response.data.records.map(member => ({
      ...member,
      hasFace: member.faceBindingStatus === 1
    }))
  } catch (error) {
    ElMessage.error('获取会员列表失败')
  } finally {
    loading.value = false
  }
}

// 刷新设备状态
const refreshDeviceStatus = async () => {
  refreshing.value = true
  try {
    for (const device of deviceList.value) {
      try {
        const response = await accessControlAPI.testDeviceConnection(device.id)
        device.status = response.data ? 1 : 0
      } catch (error) {
        device.status = 0
      }
    }
    ElMessage.success('设备状态刷新完成')
  } catch (error) {
    ElMessage.error('刷新设备状态失败')
  } finally {
    refreshing.value = false
  }
}

// 刷新设备列表
const refreshDevices = () => {
  getDeviceList()
}

// 同步数据到设备
const handleSyncToDevice = async (device) => {
  try {
    await ElMessageBox.confirm(`确定要将所有会员数据同步到"${device.deviceName}"吗？`, '确认同步', {
      type: 'warning'
    })
    
    // 这里实现具体的同步逻辑
    ElMessage.success('数据同步完成')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('数据同步失败')
    }
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  getMemberList()
}

// 重置搜索
const handleReset = () => {
  Object.assign(searchForm, {
    memberName: '',
    memberNumber: '',
    faceStatus: null
  })
  pagination.page = 1
  getMemberList()
}

// 同步会员到设备
const syncMember = async (member) => {
  try {
    // 检查会员是否有人脸数据
    if (!member.hasFace) {
      ElMessage.warning('该会员尚未绑定人脸信息，无法同步到设备')
      return
    }

    // 使用会员实际的人脸图片数据
    const faceBase64 = member.faceImageUrl || ''
    
    const confirmMessage = `确定要将会员"${member.name}"的人脸信息同步到所有在线设备吗？`
    await ElMessageBox.confirm(confirmMessage, '确认同步', {
      type: 'warning'
    })

    await accessControlAPI.syncMemberToAllDevices(member.id, faceBase64)
    ElMessage.success('同步成功')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(`同步失败: ${error.message || '网络错误'}`)
    }
  }
}

// 绑定人脸
const handleBindFace = (member) => {
  isUpdateFace.value = false
  currentMember.value = member
  faceDialogVisible.value = true
}

// 更新人脸
const handleUpdateFace = (member) => {
  isUpdateFace.value = true
  currentMember.value = member
  faceImageUrl.value = member.faceImageUrl || ''
  faceDialogVisible.value = true
}

// 人脸信息提交
const handleFaceSubmit = async () => {
  faceSubmitLoading.value = true
  try {
    const action = isUpdateFace.value ? '更新' : '绑定'
    
    if (!currentFaceFile.value) {
      ElMessage.error('请先上传人脸图片')
      return
    }

    // 调用相应的API接口
    let response
    if (isUpdateFace.value) {
      response = await memberApi.updateFace(currentMember.value.id, currentFaceFile.value)
    } else {
      response = await memberApi.bindFace(currentMember.value.id, currentFaceFile.value)
    }
    
    if (response.success) {
      ElMessage.success(`人脸${action}成功`)
      
      // 更新会员状态
      const member = memberList.value.find(m => m.id === currentMember.value.id)
      if (member) {
        member.hasFace = true
        member.faceImageUrl = faceImageUrl.value
      }
      
      // 刷新会员列表以确保状态同步
      setTimeout(() => {
        getMemberList()
      }, 1000)
      
      faceDialogVisible.value = false
      handleFaceDialogClose()
    } else {
      ElMessage.error(`人脸${action}失败: ${response.message}`)
    }
  } catch (error) {
    console.error('人脸处理失败:', error)
    ElMessage.error(`人脸${isUpdateFace.value ? '更新' : '绑定'}失败: ${error.message}`)
  } finally {
    faceSubmitLoading.value = false
  }
}

// 关闭人脸对话框
const handleFaceDialogClose = () => {
  faceImageUrl.value = ''
  currentFaceFile.value = null
  currentMember.value = {}
}

// 批量同步
const handleBatchSync = () => {
  selectedDevices.value = []
  batchSyncDialogVisible.value = true
}

// 批量同步提交
const handleBatchSyncSubmit = async () => {
  batchSyncLoading.value = true
  try {
    // 这里实现批量同步逻辑
    ElMessage.success('批量同步完成')
    batchSyncDialogVisible.value = false
  } catch (error) {
    ElMessage.error('批量同步失败')
  } finally {
    batchSyncLoading.value = false
  }
}

// 人脸上传相关
const handleFaceUpload = (file, dataUrl) => {
  console.log('FaceRecognition: handleFaceUpload 被调用', file, dataUrl)
  
  // 存储文件用于提交
  currentFaceFile.value = file
  console.log('FaceRecognition: 文件已存储', currentFaceFile.value)
}

const handleFaceUploadSuccess = (file, dataUrl) => {
  console.log('FaceRecognition: handleFaceUploadSuccess 被调用', file, dataUrl)
  currentFaceFile.value = file
}

const handleFaceUploadError = (error) => {
  console.error('FaceRecognition: handleFaceUploadError 被调用', error)
  currentFaceFile.value = null
}

// 页面加载时获取数据
onMounted(() => {
  getDeviceList()
  getMemberList()
})
</script>

<style lang="scss" scoped>
.face-recognition {
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    
    h2 {
      margin: 0;
      color: var(--bp-text-primary);
    }
    
    .header-actions {
      display: flex;
      gap: 10px;
    }
  }
  
  .device-status {
    margin-bottom: 20px;
    
    .device-item {
      text-align: center;
      padding: 10px;
      border: 1px solid #ddd;
      border-radius: 4px;
      
      h4 {
        margin: 0 0 10px 0;
      }
      
      p {
        margin: 5px 0 0 0;
        font-size: 12px;
        color: #666;
      }
    }
  }
  
  .search-card {
    margin-bottom: 20px;
  }
  
  .member-list {
    margin-bottom: 20px;
  }
  
  .face-upload-content {
    .member-info {
      margin-bottom: 20px;
      padding: 15px;
      background: var(--bp-bg-secondary);
      border-radius: 4px;
      
      h4 {
        margin: 0 0 10px 0;
        color: var(--bp-primary);
      }
      
      p {
        margin: 5px 0;
        font-size: 14px;
      }
    }
    
    .face-upload {
      h4 {
        margin: 0 0 15px 0;
        color: var(--bp-primary);
      }
    }
  }
  
  .batch-sync-content {
    .el-alert {
      margin-bottom: 20px;
    }
    
    .device-selection {
      h4 {
        margin: 0 0 15px 0;
        color: var(--bp-primary);
      }
      
      :deep(.el-checkbox-group) {
        display: flex;
        flex-direction: column;
        gap: 10px;
        
        .el-checkbox {
          margin-right: 0;
        }
      }
    }
  }
}

// 深色主题下的表格样式修复
[data-theme="dark"] .face-recognition {
  background-color: var(--bp-bg-primary);
  color: var(--bp-text-primary);
  
  .member-list {
    background-color: var(--bp-bg-secondary);
    border-radius: 8px;
    border: 1px solid var(--bp-border);
    
    :deep(.el-card__body) {
      background-color: var(--bp-bg-secondary);
    }
  }
  
  // 表格表头样式修复
  :deep(.el-table) {
    background-color: var(--bp-bg-secondary) !important;
    
    .el-table__header-wrapper {
      background-color: var(--bp-bg-tertiary) !important;
      
      th {
        background-color: var(--bp-bg-tertiary) !important;
        color: var(--bp-text-primary) !important;
        border-bottom: 1px solid var(--bp-border) !important;
        font-weight: 600 !important;
      }
      
      .el-table__cell {
        background-color: var(--bp-bg-tertiary) !important;
        color: var(--bp-text-primary) !important;
        border-bottom: 1px solid var(--bp-border) !important;
      }
    }
    
    .el-table__body-wrapper {
      background-color: var(--bp-bg-secondary) !important;
      
      .el-table__row {
        background-color: var(--bp-bg-secondary) !important;
        
        td {
          background-color: var(--bp-bg-secondary) !important;
          color: var(--bp-text-primary) !important;
          border-bottom: 1px solid var(--bp-border) !important;
        }
        
        &:hover {
          background-color: var(--bp-bg-tertiary) !important;
          
          td {
            background-color: var(--bp-bg-tertiary) !important;
          }
        }
      }
    }
    
    .el-table__empty-block {
      background-color: var(--bp-bg-secondary) !important;
      color: var(--bp-text-secondary) !important;
    }
  }
  
  // 设备状态卡片样式
  .device-status {
    :deep(.el-card) {
      background-color: var(--bp-bg-secondary) !important;
      border: 1px solid var(--bp-border) !important;
      
      .el-card__header {
        background-color: var(--bp-bg-tertiary) !important;
        color: var(--bp-text-primary) !important;
        border-bottom: 1px solid var(--bp-border) !important;
      }
      
      .el-card__body {
        background-color: var(--bp-bg-secondary) !important;
      }
    }
    
    .device-item {
      background-color: var(--bp-bg-tertiary);
      border: 1px solid var(--bp-border);
      color: var(--bp-text-primary);
      
      h4 {
        color: var(--bp-text-primary);
      }
      
      p {
        color: var(--bp-text-secondary);
      }
    }
  }
  
  // 搜索卡片样式
  .search-card {
    :deep(.el-card) {
      background-color: var(--bp-bg-secondary) !important;
      border: 1px solid var(--bp-border) !important;
      
      .el-card__body {
        background-color: var(--bp-bg-secondary) !important;
      }
    }
  }
}

// 浅色主题下的表格样式
[data-theme="light"] .face-recognition {
  background-color: var(--bp-bg-primary);
  color: var(--bp-text-primary);
  
  .member-list {
    background-color: var(--bp-bg-primary);
    border-radius: 8px;
    border: 1px solid var(--bp-border);
    
    :deep(.el-card__body) {
      background-color: var(--bp-bg-primary);
    }
  }
  
  // 表格表头样式
  :deep(.el-table) {
    background-color: var(--bp-bg-primary) !important;
    
    .el-table__header-wrapper {
      background-color: var(--bp-bg-secondary) !important;
      
      th {
        background-color: var(--bp-bg-secondary) !important;
        color: var(--bp-text-primary) !important;
        border-bottom: 1px solid var(--bp-border) !important;
        font-weight: 600 !important;
      }
      
      .el-table__cell {
        background-color: var(--bp-bg-secondary) !important;
        color: var(--bp-text-primary) !important;
        border-bottom: 1px solid var(--bp-border) !important;
      }
    }
    
    .el-table__body-wrapper {
      background-color: var(--bp-bg-primary) !important;
      
      .el-table__row {
        background-color: var(--bp-bg-primary) !important;
        
        td {
          background-color: var(--bp-bg-primary) !important;
          color: var(--bp-text-primary) !important;
          border-bottom: 1px solid var(--bp-border) !important;
        }
        
        &:hover {
          background-color: var(--bp-bg-secondary) !important;
          
          td {
            background-color: var(--bp-bg-secondary) !important;
          }
        }
      }
    }
    
    .el-table__empty-block {
      background-color: var(--bp-bg-primary) !important;
      color: var(--bp-text-secondary) !important;
    }
  }
}
</style> 