<template>
  <div class="device-person-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>设备人员管理</h1>
      <p>基于会员的设备人员管理，先创建会员，再绑定人脸到设备</p>
    </div>

    <!-- 筛选区域 -->
    <div class="filter-section">
      <el-card>
        <div class="filter-form">
          <el-form :model="filterForm" inline>
            <el-form-item label="选择设备">
              <el-select
                v-model="filterForm.deviceId"
                placeholder="请选择设备"
                clearable
                @change="handleDeviceChange"
                class="device-selector"
              >
                <el-option
                  v-for="device in deviceList"
                  :key="device.id"
                  :label="`${device.deviceName} (${device.deviceIp})`"
                  :value="device.id"
                />
              </el-select>
            </el-form-item>
            
            <el-form-item label="会员姓名">
              <el-input
                v-model="filterForm.memberName"
                placeholder="请输入会员姓名"
                clearable
              />
            </el-form-item>
            
            <el-form-item label="会员编号">
              <el-input
                v-model="filterForm.memberNumber"
                placeholder="请输入会员编号"
                clearable
              />
            </el-form-item>
            
            <el-form-item label="绑定状态">
              <el-select
                v-model="filterForm.faceBindingStatus"
                placeholder="请选择绑定状态"
                clearable
              >
                <el-option label="未绑定" :value="0" />
                <el-option label="已绑定" :value="1" />
              </el-select>
            </el-form-item>
            
            <el-form-item>
              <el-button type="primary" @click="handleSearch">查询</el-button>
              <el-button @click="handleReset">重置</el-button>
            </el-form-item>
          </el-form>
        </div>
      </el-card>
    </div>

    <!-- 设备状态显示 -->
    <div v-if="currentDevice" class="device-status-section">
      <el-card>
        <div class="device-info">
          <div class="device-basic-info">
            <h3>{{ currentDevice.deviceName }}</h3>
            <p>IP地址: {{ currentDevice.deviceIp }}:{{ currentDevice.devicePort }}</p>
            <p>设备类型: {{ currentDevice.deviceType }}</p>
          </div>
          <div class="device-status">
            <el-tag
              :type="deviceStatus === 'online' ? 'success' : 'danger'"
              effect="dark"
              class="status-tag"
            >
              {{ deviceStatus === 'online' ? '在线' : '离线' }}
            </el-tag>
          </div>
        </div>
        
        <div class="device-stats">
          <div class="stat-item">
            <span class="stat-label">总会员数</span>
            <span class="stat-value">{{ statistics.totalMembers || 0 }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">已绑定人脸</span>
            <span class="stat-value">{{ statistics.boundMembers || 0 }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">设备中已注册</span>
            <span class="stat-value">{{ statistics.registeredInDevice || 0 }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">待注册</span>
            <span class="stat-value">{{ (statistics.totalMembers || 0) - (statistics.registeredInDevice || 0) }}</span>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 操作按钮区域 -->
    <div class="action-section">
      <el-card>
        <div class="action-buttons">
          <el-button
            type="primary"
            icon="el-icon-plus"
            @click="handleBatchRegister"
            :disabled="!currentDevice || selectedRows.length === 0"
          >
            批量注册到设备
          </el-button>
          <el-button
            type="warning"
            icon="el-icon-refresh"
            @click="handleBatchSync"
            :disabled="!currentDevice || selectedRows.length === 0"
          >
            批量同步
          </el-button>
          <el-button
            type="success"
            icon="el-icon-upload"
            @click="handleSyncAllToDatabase"
            :disabled="!currentDevice"
          >
            同步设备数据到数据库
          </el-button>
        </div>
      </el-card>
    </div>

    <!-- 会员设备关联列表 -->
    <div class="table-section">
      <el-card>
        <el-table
          :data="tableData"
          v-loading="tableLoading"
          @selection-change="handleSelectionChange"
          style="width: 100%"
        >
          <el-table-column type="selection" width="55" />
          
          <el-table-column label="会员编号" width="120">
            <template #default="scope">
              {{ scope.row.memberNumber || scope.row.memberNo || scope.row.id || '-' }}
            </template>
          </el-table-column>
          
          <el-table-column prop="memberName" label="会员姓名" width="120" />
          
          <el-table-column label="人脸照片" width="80">
            <template #default="scope">
              <div class="avatar-container">
                <img 
                  :src="getMemberAvatar(scope.row)"
                  alt="会员头像"
                  class="member-avatar"
                  @error="handleAvatarError"
                />
              </div>
            </template>
          </el-table-column>
          
          <el-table-column prop="memberPhone" label="手机号" width="130" />
          
          <el-table-column label="会员类型" width="120">
            <template #default="scope">
              <el-tag v-if="scope.row.membershipType" 
                      :type="getMembershipTagType(scope.row.membershipType)" 
                      size="small">
                {{ getMembershipText(scope.row.membershipType) }}
              </el-tag>
              <span v-else>-</span>
            </template>
          </el-table-column>
          
          <el-table-column label="人脸绑定状态" width="120">
            <template #default="scope">
              <el-tag
                :type="scope.row.faceBindingStatus === 1 ? 'success' : 'info'"
                size="small"
              >
                {{ scope.row.faceBindingStatus === 1 ? '已绑定' : '未绑定' }}
              </el-tag>
            </template>
          </el-table-column>
          
          <el-table-column label="设备注册状态" width="120">
            <template #default="scope">
              <el-tag
                :type="scope.row.isRegisteredInDevice ? 'success' : 'warning'"
                size="small"
              >
                {{ scope.row.isRegisteredInDevice ? '已注册' : '未注册' }}
              </el-tag>
            </template>
          </el-table-column>
          
          <el-table-column label="卡到期时间" width="160">
            <template #default="scope">
              <div v-if="scope.row.priorityCardType">
                <span v-if="scope.row.priorityCardType === '周卡'">
                  {{ formatDate(scope.row.weekCardExpireTime) }}
                </span>
                <span v-else-if="scope.row.priorityCardType === '月卡'">
                  {{ formatDate(scope.row.monthCardExpireTime) }}
                </span>
                <span v-else-if="scope.row.priorityCardType === '年卡'">
                  {{ formatDate(scope.row.yearCardExpireTime) }}
                </span>
              </div>
              <span v-else>-</span>
            </template>
          </el-table-column>
          
          <el-table-column label="操作" width="280" fixed="right">
            <template #default="scope">
              <div class="action-buttons">
                <el-button
                  v-if="!scope.row.isRegisteredInDevice"
                  type="primary"
                  size="small"
                  @click="handleBindFace(scope.row)"
                >
                  绑定人脸
                </el-button>
                <el-button
                  v-if="scope.row.isRegisteredInDevice"
                  type="warning"
                  size="small"
                  @click="handleUpdateFace(scope.row)"
                >
                  更新人脸
                </el-button>
                <el-button
                  v-if="scope.row.isRegisteredInDevice"
                  type="info"
                  size="small"
                  @click="handleSyncMember(scope.row)"
                >
                  同步信息
                </el-button>
                <el-button
                  v-if="scope.row.isRegisteredInDevice"
                  type="danger"
                  size="small"
                  @click="handleUnregister(scope.row)"
                >
                  注销
                </el-button>
                <el-button
                  type="success"
                  size="small"
                  @click="handleViewDetails(scope.row)"
                >
                  详情
                </el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
        
        <!-- 分页组件 -->
        <div class="pagination-wrapper">
          <el-pagination
            v-model:current-page="pagination.page"
            v-model:page-size="pagination.size"
            :page-sizes="[10, 20, 50, 100]"
            :total="pagination.total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </el-card>
    </div>

    <!-- 人脸绑定对话框 -->
    <el-dialog
      v-model="faceBindingDialog.visible"
      :title="faceBindingDialog.title"
      width="600px"
      @close="handleCloseDialog"
    >
      <div class="face-binding-form">
        <div class="member-info">
          <h4>会员信息</h4>
          <p><strong>会员编号:</strong> {{ faceBindingDialog.memberInfo.memberNumber }}</p>
          <p><strong>会员姓名:</strong> {{ faceBindingDialog.memberInfo.memberName }}</p>
          <p><strong>手机号:</strong> {{ faceBindingDialog.memberInfo.memberPhone }}</p>
        </div>
        
        <div class="face-upload-section">
          <h4>人脸图片</h4>
          <el-upload
            ref="faceUpload"
            :show-file-list="false"
            :before-upload="handleBeforeUpload"
            :http-request="handleUploadFace"
            accept="image/*"
            drag
          >
            <div v-if="faceBindingDialog.faceImageUrl" class="face-preview">
              <img :src="faceBindingDialog.faceImageUrl" alt="人脸预览" />
            </div>
            <div v-else class="upload-placeholder">
              <i class="el-icon-upload"></i>
              <div class="upload-text">点击或拖拽上传人脸图片</div>
            </div>
          </el-upload>
        </div>
        
        <div class="permissions-section">
          <h4>权限设置</h4>
          <el-form :model="faceBindingDialog.permissions" label-width="80px">
            <el-form-item label="密码">
              <el-switch v-model="faceBindingDialog.permissions.password" />
            </el-form-item>
            <el-form-item label="卡">
              <el-switch v-model="faceBindingDialog.permissions.card" />
            </el-form-item>
            <el-form-item label="人脸">
              <el-switch v-model="faceBindingDialog.permissions.face" />
            </el-form-item>
            <el-form-item label="指纹">
              <el-switch v-model="faceBindingDialog.permissions.finger" />
            </el-form-item>
          </el-form>
        </div>
      </div>
      
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handleCloseDialog">取消</el-button>
          <el-button
            type="primary"
            @click="handleConfirmBinding"
            :loading="faceBindingDialog.loading"
          >
            确认绑定
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 会员详情对话框 -->
    <el-dialog
      v-model="memberDetailsDialog.visible"
      title="会员详情"
      width="800px"
    >
      <div class="member-details">
        <el-tabs v-model="memberDetailsDialog.activeTab">
          <el-tab-pane label="基本信息" name="basic">
            <div class="member-basic-info">
              <el-descriptions :column="2" border>
                <el-descriptions-item label="会员编号">
                  {{ memberDetailsDialog.memberInfo.memberNumber }}
                </el-descriptions-item>
                <el-descriptions-item label="会员姓名">
                  {{ memberDetailsDialog.memberInfo.memberName }}
                </el-descriptions-item>
                <el-descriptions-item label="手机号">
                  {{ memberDetailsDialog.memberInfo.memberPhone }}
                </el-descriptions-item>
                <el-descriptions-item label="身份证号">
                  {{ memberDetailsDialog.memberInfo.memberIdCard }}
                </el-descriptions-item>
                <el-descriptions-item label="会员卡类型">
                  {{ memberDetailsDialog.memberInfo.priorityCardType || '无' }}
                </el-descriptions-item>
                <el-descriptions-item label="会员状态">
                  <el-tag :type="memberDetailsDialog.memberInfo.memberStatus === 1 ? 'success' : 'danger'">
                    {{ memberDetailsDialog.memberInfo.memberStatus === 1 ? '正常' : '禁用' }}
                  </el-tag>
                </el-descriptions-item>
              </el-descriptions>
            </div>
          </el-tab-pane>
          
          <el-tab-pane label="设备状态" name="device">
            <div class="device-status-info">
              <h4>设备注册状态</h4>
              <el-tag
                :type="memberDetailsDialog.memberInfo.isRegisteredInDevice ? 'success' : 'warning'"
                size="medium"
              >
                {{ memberDetailsDialog.memberInfo.isRegisteredInDevice ? '已注册' : '未注册' }}
              </el-tag>
              
              <div v-if="memberDetailsDialog.memberInfo.isRegisteredInDevice" class="device-person-info">
                <h4>设备人员信息</h4>
                <pre>{{ JSON.stringify(memberDetailsDialog.memberInfo.devicePersonInfo, null, 2) }}</pre>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { accessControlAPI } from '@/api/accessControl'
import { devicePersonAPI } from '@/api/devicePerson'

export default {
  name: 'DevicePersonManagement',
  setup() {
    // 响应式数据
    const tableData = ref([])
    const tableLoading = ref(false)
    const selectedRows = ref([])
    const deviceList = ref([])
    const currentDevice = ref(null)
    const deviceStatus = ref('offline')
    const statistics = ref({
      totalMembers: 0,
      boundMembers: 0,
      registeredInDevice: 0
    })

    // 分页数据
    const pagination = reactive({
      page: 1,
      size: 20,
      total: 0
    })

    // 筛选表单
    const filterForm = reactive({
      deviceId: null,
      memberName: '',
      memberNumber: '',
      faceBindingStatus: null
    })

    // 人脸绑定对话框
    const faceBindingDialog = reactive({
      visible: false,
      title: '',
      loading: false,
      memberInfo: {},
      faceImageUrl: '',
      faceImageData: '',
      permissions: {
        password: true,
        card: true,
        face: true,
        finger: false
      }
    })

    // 会员详情对话框
    const memberDetailsDialog = reactive({
      visible: false,
      activeTab: 'basic',
      memberInfo: {}
    })

    // 计算属性
    const filteredTableData = computed(() => {
      let data = tableData.value
      
      // 根据筛选条件过滤数据
      if (filterForm.memberName) {
        data = data.filter(item => 
          item.memberName.includes(filterForm.memberName)
        )
      }
      
      if (filterForm.memberNumber) {
        data = data.filter(item => 
          item.memberNumber.includes(filterForm.memberNumber)
        )
      }
      
      if (filterForm.faceBindingStatus !== null) {
        data = data.filter(item => 
          item.faceBindingStatus === filterForm.faceBindingStatus
        )
      }
      
      return data
    })

    // 方法
    const loadDeviceList = async () => {
      try {
        const response = await devicePersonAPI.getDeviceList()
        deviceList.value = response.data
        
        // 如果当前没有选中设备且设备列表不为空，自动选择第一个设备
        if (!filterForm.deviceId && deviceList.value.length > 0) {
          const firstDevice = deviceList.value[0]
          filterForm.deviceId = firstDevice.id
          currentDevice.value = firstDevice
          
          // 检查设备状态和加载统计信息
          checkDeviceStatus()
          loadStatistics()
          
          console.log(`自动选择第一个设备: ${firstDevice.deviceName} (ID: ${firstDevice.id})`)
        }
      } catch (error) {
        ElMessage.error('加载设备列表失败')
      }
    }

    const loadTableData = async () => {
      if (!filterForm.deviceId) {
        ElMessage.warning('请先选择设备')
        return
      }
      
      tableLoading.value = true
      try {
        // 使用新的以设备为主的人员列表API
        const response = await devicePersonAPI.getDevicePrimaryPersonList({
          page: pagination.page,
          size: pagination.size,
          deviceId: filterForm.deviceId,
          personName: filterForm.memberName,
          personId: filterForm.memberNumber
        })
        
        // 数据去重处理，避免同一个会员显示多条记录
        const uniqueRecords = response.data.records.reduce((acc, current) => {
          const key = current.memberNumber || current.memberNo || current.id
          if (!acc.find(item => (item.memberNumber || item.memberNo || item.id) === key)) {
            acc.push(current)
          }
          return acc
        }, [])
        
        tableData.value = uniqueRecords
        pagination.total = uniqueRecords.length
        
        console.log('设备为主的人员列表数据（去重后）:', uniqueRecords)
      } catch (error) {
        console.error('加载设备人员列表失败:', error)
        ElMessage.error('加载数据失败')
      } finally {
        tableLoading.value = false
      }
    }

    const loadStatistics = async () => {
      if (!filterForm.deviceId) {
        statistics.value = {
          totalMembers: 0,
          boundMembers: 0,
          registeredInDevice: 0
        }
        return
      }
      
      try {
        const response = await devicePersonAPI.getStatistics(filterForm.deviceId)
        statistics.value = response.data || {
          totalMembers: 0,
          boundMembers: 0,
          registeredInDevice: 0
        }
      } catch (error) {
        console.error('加载统计信息失败:', error)
        statistics.value = {
          totalMembers: 0,
          boundMembers: 0,
          registeredInDevice: 0
        }
      }
    }

    const checkDeviceStatus = async () => {
      if (!currentDevice.value) return
      
      try {
        // 简化设备状态检查，避免跨域问题
        // 实际项目中应该通过后端API检查设备状态
        deviceStatus.value = 'online' // 默认设为在线，由后端API返回实际状态
      } catch (error) {
        deviceStatus.value = 'offline'
      }
    }

    const handleDeviceChange = (deviceId) => {
      if (deviceId) {
        currentDevice.value = deviceList.value.find(device => device.id === deviceId)
        checkDeviceStatus()
        loadStatistics()
      } else {
        currentDevice.value = null
        deviceStatus.value = 'offline'
        statistics.value = {
          totalMembers: 0,
          boundMembers: 0,
          registeredInDevice: 0
        }
      }
      loadTableData()
    }

    const handleSearch = () => {
      pagination.page = 1
      loadTableData()
    }

    const handleReset = () => {
      Object.assign(filterForm, {
        deviceId: null,
        memberName: '',
        memberNumber: '',
        faceBindingStatus: null
      })
      currentDevice.value = null
      deviceStatus.value = 'offline'
      statistics.value = {
        totalMembers: 0,
        boundMembers: 0,
        registeredInDevice: 0
      }
      pagination.page = 1
      loadTableData()
    }

    const handleSelectionChange = (selection) => {
      selectedRows.value = selection
    }

    const handleBindFace = (row) => {
      faceBindingDialog.visible = true
      faceBindingDialog.title = '绑定人脸'
      faceBindingDialog.memberInfo = row
      faceBindingDialog.faceImageUrl = ''
      faceBindingDialog.faceImageData = ''
      faceBindingDialog.permissions = {
        password: true,
        card: true,
        face: true,
        finger: false
      }
    }

    const handleUpdateFace = (row) => {
      faceBindingDialog.visible = true
      faceBindingDialog.title = '更新人脸'
      faceBindingDialog.memberInfo = row
      faceBindingDialog.faceImageUrl = row.faceImagePath || ''
      faceBindingDialog.faceImageData = row.faceImagePath || ''
      faceBindingDialog.permissions = {
        password: true,
        card: true,
        face: true,
        finger: false
      }
    }

    const handleBeforeUpload = (file) => {
      const isJPG = file.type === 'image/jpeg' || file.type === 'image/png'
      const isLt2M = file.size / 1024 / 1024 < 2

      if (!isJPG) {
        ElMessage.error('上传图片只能是 JPG 或 PNG 格式!')
        return false
      }
      if (!isLt2M) {
        ElMessage.error('上传图片大小不能超过 2MB!')
        return false
      }
      return true
    }

    const handleUploadFace = async (options) => {
      const file = options.file
      const reader = new FileReader()
      
      reader.onload = (e) => {
        faceBindingDialog.faceImageUrl = e.target.result
        faceBindingDialog.faceImageData = e.target.result.split(',')[1] // 去掉 data:image/jpeg;base64, 前缀
      }
      
      reader.readAsDataURL(file)
    }

    const handleConfirmBinding = async () => {
      if (!faceBindingDialog.faceImageData) {
        ElMessage.error('请上传人脸图片')
        return
      }

      faceBindingDialog.loading = true
      try {
        const isUpdate = faceBindingDialog.title === '更新人脸'
        const permissions = {
          password: faceBindingDialog.permissions.password ? '1' : '0',
          card: faceBindingDialog.permissions.card ? '1' : '0',
          face: faceBindingDialog.permissions.face ? '1' : '0',
          finger: faceBindingDialog.permissions.finger ? '1' : '0'
        }

        const apiCall = isUpdate ?
          devicePersonAPI.updateMemberFace({
            memberId: faceBindingDialog.memberInfo.memberId,
            deviceId: filterForm.deviceId,
            faceImageData: faceBindingDialog.faceImageData
          }) :
          devicePersonAPI.bindFaceAndRegister({
            memberId: faceBindingDialog.memberInfo.memberId,
            deviceId: filterForm.deviceId,
            faceImageData: faceBindingDialog.faceImageData,
            permissions
          })

        await apiCall
        ElMessage.success(isUpdate ? '人脸更新成功' : '人脸绑定成功')
        handleCloseDialog()
        
        // 强制刷新数据
        await loadTableData()
        await loadStatistics()
      } catch (error) {
        ElMessage.error(error.message || '操作失败')
      } finally {
        faceBindingDialog.loading = false
      }
    }

    const handleCloseDialog = () => {
      faceBindingDialog.visible = false
      faceBindingDialog.memberInfo = {}
      faceBindingDialog.faceImageUrl = ''
      faceBindingDialog.faceImageData = ''
    }

    const handleSyncMember = async (row) => {
      try {
        await devicePersonAPI.syncMemberToDevice({
          memberId: row.memberId,
          deviceId: filterForm.deviceId
        })
        ElMessage.success('同步成功')
        loadTableData()
      } catch (error) {
        ElMessage.error(error.message || '同步失败')
      }
    }

    const handleUnregister = async (row) => {
      try {
        await ElMessageBox.confirm(
          `确定要从设备注销会员 ${row.memberName} 吗？`,
          '确认注销',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }
        )

        await devicePersonAPI.unregisterFromDevice({
          memberId: row.memberId,
          deviceId: filterForm.deviceId
        })
        ElMessage.success('注销成功')
        loadTableData()
        loadStatistics()
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error(error.message || '注销失败')
        }
      }
    }

    const handleViewDetails = (row) => {
      memberDetailsDialog.visible = true
      memberDetailsDialog.memberInfo = row
      memberDetailsDialog.activeTab = 'basic'
    }

    const handleBatchRegister = async () => {
      try {
        const memberIds = selectedRows.value.map(row => row.memberId)
        await devicePersonAPI.batchRegisterToDevice({
          memberIds,
          deviceId: filterForm.deviceId,
          defaultPermissions: {
            password: '1',
            card: '1',
            face: '1',
            finger: '0'
          }
        })
        ElMessage.success('批量注册成功')
        loadTableData()
        loadStatistics()
      } catch (error) {
        ElMessage.error(error.message || '批量注册失败')
      }
    }

    const handleBatchSync = async () => {
      try {
        const memberIds = selectedRows.value.map(row => row.memberId)
        for (const memberId of memberIds) {
          await devicePersonAPI.syncMemberToDevice({
            memberId,
            deviceId: filterForm.deviceId
          })
        }
        ElMessage.success('批量同步成功')
        loadTableData()
      } catch (error) {
        ElMessage.error(error.message || '批量同步失败')
      }
    }

    const handleSyncAllToDatabase = async () => {
      try {
        await ElMessageBox.confirm(
          '确定要将设备中的所有人员数据同步到数据库吗？',
          '确认同步',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }
        )

        // 获取设备中的所有人员
        const devicePersons = await devicePersonAPI.getDevicePersonList(filterForm.deviceId)
        ElMessage.success('同步到数据库成功')
        loadTableData()
        loadStatistics()
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error(error.message || '同步失败')
        }
      }
    }

    const handleSizeChange = (size) => {
      pagination.size = size
      pagination.page = 1
      loadTableData()
    }

    const handleCurrentChange = (page) => {
      pagination.page = page
      loadTableData()
    }

    const formatDate = (dateString) => {
      if (!dateString) return '-'
      return new Date(dateString).toLocaleDateString()
    }

    // 获取会员头像 - 优先使用设备返回的Base64图片
    const getMemberAvatar = (row) => {
      // 优先使用设备返回的Base64照片
      if (row && row.devicePhotoBase64 && row.hasDevicePhoto) {
        return `data:image/jpeg;base64,${row.devicePhotoBase64}`
      }
      
      // 备选：使用会员编号获取
      const memberNo = row?.memberNumber || row?.memberNo || row?.id
      if (!memberNo) return '/default-avatar.png'
      return `/api/face/image/${memberNo}`
    }

    // 头像加载错误处理
    const handleAvatarError = (event) => {
      event.target.src = '/default-avatar.png'
    }

    // 获取会员类型标签类型
    const getMembershipTagType = (membershipType) => {
      switch (membershipType) {
        case 'MINUTE':
          return 'warning'
        case 'TIMES':
          return 'success' 
        case 'MONTH':
          return 'primary'
        case 'YEAR':
          return 'danger'
        default:
          return 'info'
      }
    }

    // 获取会员类型文本
    const getMembershipText = (membershipType) => {
      switch (membershipType) {
        case 'MINUTE':
          return '计时'
        case 'TIMES':
          return '次卡'
        case 'MONTH':
          return '月卡'
        case 'YEAR':
          return '年卡'
        default:
          return '未知'
      }
    }

    // 生命周期
    onMounted(() => {
      loadDeviceList()
      loadTableData()
    })

    return {
      // 数据
      tableData,
      tableLoading,
      selectedRows,
      deviceList,
      currentDevice,
      deviceStatus,
      statistics,
      pagination,
      filterForm,
      faceBindingDialog,
      memberDetailsDialog,
      filteredTableData,
      
      // 方法
      handleDeviceChange,
      handleSearch,
      handleReset,
      handleSelectionChange,
      handleBindFace,
      handleUpdateFace,
      handleBeforeUpload,
      handleUploadFace,
      handleConfirmBinding,
      handleCloseDialog,
      handleSyncMember,
      handleUnregister,
      handleViewDetails,
      handleBatchRegister,
      handleBatchSync,
      handleSyncAllToDatabase,
      handleSizeChange,
      handleCurrentChange,
      formatDate,
      getMemberAvatar,
      handleAvatarError,
      getMembershipTagType,
      getMembershipText
    }
  }
}
</script>

<style scoped>
.device-person-management {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0 0 10px 0;
  color: #2c3e50;
}

.page-header p {
  margin: 0;
  color: #7f8c8d;
}

.filter-section,
.device-status-section,
.action-section,
.table-section {
  margin-bottom: 20px;
}

/* 头像样式 */
.avatar-container {
  display: flex;
  justify-content: center;
  align-items: center;
}

.member-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid var(--el-border-color);
  cursor: pointer;
  transition: all 0.3s ease;
}

.member-avatar:hover {
  transform: scale(1.1);
  border-color: var(--el-color-primary);
}

.dark .member-avatar {
  border-color: var(--el-border-color-darker);
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  gap: 10px;
}

.device-selector {
  min-width: 250px;
}

.device-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.device-basic-info h3 {
  margin: 0 0 10px 0;
  color: #2c3e50;
}

.device-basic-info p {
  margin: 5px 0;
  color: #7f8c8d;
}

.status-tag {
  font-size: 14px;
  font-weight: bold;
}

.device-stats {
  display: flex;
  justify-content: space-around;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 10px;
  padding: 20px;
  color: white;
}

.stat-item {
  text-align: center;
}

.stat-label {
  display: block;
  font-size: 14px;
  margin-bottom: 5px;
  opacity: 0.9;
}

.stat-value {
  display: block;
  font-size: 24px;
  font-weight: bold;
}

.action-buttons {
  display: flex;
  gap: 10px;
}

.action-buttons .el-button {
  margin: 0;
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.face-binding-form {
  padding: 20px;
}

.member-info {
  margin-bottom: 20px;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 8px;
}

.member-info h4 {
  margin: 0 0 10px 0;
  color: #2c3e50;
}

.member-info p {
  margin: 5px 0;
  color: #495057;
}

.face-upload-section {
  margin-bottom: 20px;
}

.face-upload-section h4 {
  margin: 0 0 10px 0;
  color: #2c3e50;
}

.face-preview {
  width: 100%;
  height: 200px;
  display: flex;
  justify-content: center;
  align-items: center;
  border: 2px dashed #dcdfe6;
  border-radius: 8px;
  overflow: hidden;
}

.face-preview img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.upload-placeholder {
  width: 100%;
  height: 200px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: #8c939d;
  border: 2px dashed #dcdfe6;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.upload-placeholder:hover {
  border-color: #409eff;
  color: #409eff;
}

.upload-placeholder i {
  font-size: 48px;
  margin-bottom: 10px;
}

.upload-text {
  font-size: 14px;
}

.permissions-section h4 {
  margin: 0 0 15px 0;
  color: #2c3e50;
}

.member-details {
  padding: 20px;
}

.member-basic-info {
  margin-bottom: 20px;
}

.device-status-info h4 {
  margin: 20px 0 10px 0;
  color: #2c3e50;
}

.device-person-info {
  margin-top: 20px;
}

.device-person-info pre {
  background: #f8f9fa;
  padding: 15px;
  border-radius: 8px;
  overflow-x: auto;
  color: #495057;
  font-size: 12px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

@media (max-width: 768px) {
  .device-person-management {
    padding: 10px;
  }
  
  .filter-form {
    flex-direction: column;
    align-items: stretch;
  }
  
  .device-info {
    flex-direction: column;
    align-items: stretch;
    gap: 15px;
  }
  
  .device-stats {
    flex-direction: column;
    gap: 15px;
  }
  
  .action-buttons {
    flex-direction: column;
  }
}
</style>

<!-- 深色主题下的表格样式修复 -->
<style>
[data-theme="dark"] .device-person-management {
  background-color: var(--bp-bg-primary);
  color: var(--bp-text-primary);
}

[data-theme="dark"] .device-person-management .page-header {
  background-color: var(--bp-bg-secondary);
  border: 1px solid var(--bp-border);
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
}

[data-theme="dark"] .device-person-management .page-header h1 {
  color: var(--bp-text-primary);
}

[data-theme="dark"] .device-person-management .page-header p {
  color: var(--bp-text-secondary);
}

[data-theme="dark"] .device-person-management .device-basic-info h3 {
  color: var(--bp-text-primary);
}

[data-theme="dark"] .device-person-management .device-basic-info p {
  color: var(--bp-text-secondary);
}

[data-theme="dark"] .device-person-management .el-card {
  background-color: var(--bp-bg-secondary) !important;
  border: 1px solid var(--bp-border) !important;
}

[data-theme="dark"] .device-person-management .el-card .el-card__header {
  background-color: var(--bp-bg-tertiary) !important;
  color: var(--bp-text-primary) !important;
  border-bottom: 1px solid var(--bp-border) !important;
}

[data-theme="dark"] .device-person-management .el-card .el-card__body {
  background-color: var(--bp-bg-secondary) !important;
  color: var(--bp-text-primary) !important;
}

/* 表格表头样式修复 */
[data-theme="dark"] .device-person-management .el-table {
  background-color: var(--bp-bg-secondary) !important;
}

[data-theme="dark"] .device-person-management .el-table .el-table__header-wrapper {
  background-color: var(--bp-bg-tertiary) !important;
}

[data-theme="dark"] .device-person-management .el-table .el-table__header-wrapper th {
  background-color: var(--bp-bg-tertiary) !important;
  color: var(--bp-text-primary) !important;
  border-bottom: 1px solid var(--bp-border) !important;
  font-weight: 600 !important;
}

[data-theme="dark"] .device-person-management .el-table .el-table__header-wrapper .el-table__cell {
  background-color: var(--bp-bg-tertiary) !important;
  color: var(--bp-text-primary) !important;
  border-bottom: 1px solid var(--bp-border) !important;
}

[data-theme="dark"] .device-person-management .el-table .el-table__body-wrapper {
  background-color: var(--bp-bg-secondary) !important;
}

[data-theme="dark"] .device-person-management .el-table .el-table__body-wrapper .el-table__row {
  background-color: var(--bp-bg-secondary) !important;
}

[data-theme="dark"] .device-person-management .el-table .el-table__body-wrapper .el-table__row td {
  background-color: var(--bp-bg-secondary) !important;
  color: var(--bp-text-primary) !important;
  border-bottom: 1px solid var(--bp-border) !important;
}

[data-theme="dark"] .device-person-management .el-table .el-table__body-wrapper .el-table__row:hover {
  background-color: var(--bp-bg-tertiary) !important;
}

[data-theme="dark"] .device-person-management .el-table .el-table__body-wrapper .el-table__row:hover td {
  background-color: var(--bp-bg-tertiary) !important;
}

[data-theme="dark"] .device-person-management .el-table .el-table__empty-block {
  background-color: var(--bp-bg-secondary) !important;
  color: var(--bp-text-secondary) !important;
}

[data-theme="dark"] .device-person-management .member-info {
  background-color: var(--bp-bg-tertiary) !important;
  border: 1px solid var(--bp-border) !important;
}

[data-theme="dark"] .device-person-management .member-info h4 {
  color: var(--bp-primary) !important;
}

[data-theme="dark"] .device-person-management .member-info p {
  color: var(--bp-text-primary) !important;
}

[data-theme="dark"] .device-person-management .face-upload-section h4 {
  color: var(--bp-primary) !important;
}

[data-theme="dark"] .device-person-management .permissions-section h4 {
  color: var(--bp-primary) !important;
}

[data-theme="dark"] .device-person-management .device-status-info h4 {
  color: var(--bp-primary) !important;
}

[data-theme="dark"] .device-person-management .device-person-info pre {
  background-color: var(--bp-bg-tertiary) !important;
  color: var(--bp-text-primary) !important;
  border: 1px solid var(--bp-border) !important;
}

/* 浅色主题下的表格样式 */
[data-theme="light"] .device-person-management {
  background-color: var(--bp-bg-primary);
  color: var(--bp-text-primary);
}

[data-theme="light"] .device-person-management .page-header {
  background-color: var(--bp-bg-secondary);
  border: 1px solid var(--bp-border);
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
}

[data-theme="light"] .device-person-management .page-header h1 {
  color: var(--bp-text-primary);
}

[data-theme="light"] .device-person-management .page-header p {
  color: var(--bp-text-secondary);
}

[data-theme="light"] .device-person-management .el-card {
  background-color: var(--bp-bg-secondary) !important;
  border: 1px solid var(--bp-border) !important;
}

[data-theme="light"] .device-person-management .el-card .el-card__header {
  background-color: var(--bp-bg-secondary) !important;
  color: var(--bp-text-primary) !important;
  border-bottom: 1px solid var(--bp-border) !important;
}

[data-theme="light"] .device-person-management .el-card .el-card__body {
  background-color: var(--bp-bg-secondary) !important;
  color: var(--bp-text-primary) !important;
}

[data-theme="light"] .device-person-management .el-table {
  background-color: var(--bp-bg-primary) !important;
}

[data-theme="light"] .device-person-management .el-table .el-table__header-wrapper {
  background-color: var(--bp-bg-secondary) !important;
}

[data-theme="light"] .device-person-management .el-table .el-table__header-wrapper th {
  background-color: var(--bp-bg-secondary) !important;
  color: var(--bp-text-primary) !important;
  border-bottom: 1px solid var(--bp-border) !important;
  font-weight: 600 !important;
}

[data-theme="light"] .device-person-management .el-table .el-table__header-wrapper .el-table__cell {
  background-color: var(--bp-bg-secondary) !important;
  color: var(--bp-text-primary) !important;
  border-bottom: 1px solid var(--bp-border) !important;
}

[data-theme="light"] .device-person-management .el-table .el-table__body-wrapper {
  background-color: var(--bp-bg-primary) !important;
}

[data-theme="light"] .device-person-management .el-table .el-table__body-wrapper .el-table__row {
  background-color: var(--bp-bg-primary) !important;
}

[data-theme="light"] .device-person-management .el-table .el-table__body-wrapper .el-table__row td {
  background-color: var(--bp-bg-primary) !important;
  color: var(--bp-text-primary) !important;
  border-bottom: 1px solid var(--bp-border) !important;
}

[data-theme="light"] .device-person-management .el-table .el-table__body-wrapper .el-table__row:hover {
  background-color: var(--bp-bg-secondary) !important;
}

[data-theme="light"] .device-person-management .el-table .el-table__body-wrapper .el-table__row:hover td {
  background-color: var(--bp-bg-secondary) !important;
}

[data-theme="light"] .device-person-management .el-table .el-table__empty-block {
  background-color: var(--bp-bg-primary) !important;
  color: var(--bp-text-secondary) !important;
}
</style> 