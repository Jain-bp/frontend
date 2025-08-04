<template>
  <div class="entry-exit-management">
    <!-- 页面标题和操作按钮 -->
    <div class="page-header">
      <div class="header-left">
        <h2>进出状态管理</h2>
        <p class="header-desc">统一管理用户进出场状态，实时监控在场情况</p>
      </div>
      <div class="header-right">
        <el-button 
          type="primary" 
          :icon="Refresh" 
          @click="refreshData"
          :loading="refreshing"
        >
          刷新数据
        </el-button>
        <el-button 
          type="success" 
          :icon="Download" 
          @click="exportRecords"
        >
          导出记录
        </el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <el-card class="stat-card entry-card">
        <div class="stat-content">
          <div class="stat-icon entry-icon">
            <el-icon><ArrowRight /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ statistics.todayEntry || 0 }}</div>
            <div class="stat-label">今日进场</div>
          </div>
        </div>
      </el-card>

      <el-card class="stat-card exit-card">
        <div class="stat-content">
          <div class="stat-icon exit-icon">
            <el-icon><ArrowLeft /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ statistics.todayExit || 0 }}</div>
            <div class="stat-label">今日出场</div>
          </div>
        </div>
      </el-card>

      <el-card class="stat-card present-card">
        <div class="stat-content">
          <div class="stat-icon present-icon">
            <el-icon><User /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ statistics.currentPresent || 0 }}</div>
            <div class="stat-label">当前在场</div>
          </div>
        </div>
      </el-card>

      <el-card class="stat-card callback-card">
        <div class="stat-content">
          <div class="stat-icon callback-icon">
            <el-icon><Connection /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ statistics.callbackCount || 0 }}</div>
            <div class="stat-label">回调次数</div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 功能选项卡 -->
    <el-card class="main-card">
      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <!-- 实时状态监控 -->
        <el-tab-pane label="实时状态" name="realtime">
          <div class="realtime-content">
            <!-- 搜索筛选 -->
            <div class="search-section">
              <el-form :model="realtimeFilter" inline>
                <el-form-item label="会员搜索">
                  <el-input 
                    v-model="realtimeFilter.keyword" 
                    placeholder="会员编号/姓名/手机号"
                    clearable
                    @keyup.enter="searchRealtimeStatus"
                  />
                </el-form-item>
                <el-form-item label="状态">
                  <el-select v-model="realtimeFilter.status" placeholder="全部状态" clearable>
                    <el-option label="在场" value="present" />
                    <el-option label="离场" value="absent" />
                  </el-select>
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="searchRealtimeStatus" :loading="realtimeLoading">
                    查询
                  </el-button>
                  <el-button @click="resetRealtimeFilter">重置</el-button>
                </el-form-item>
              </el-form>
            </div>

            <!-- 实时状态列表 -->
            <el-table 
              :data="realtimeList" 
              :loading="realtimeLoading"
              stripe
              height="500"
            >
              <el-table-column prop="memberNo" label="会员编号" width="120" />
              <el-table-column prop="memberName" label="会员姓名" width="100" />
              <el-table-column prop="phone" label="手机号" width="120" />
              <el-table-column label="当前状态" width="100">
                <template #default="scope">
                  <el-tag 
                    :type="scope.row.status === 'present' ? 'success' : 'info'"
                    size="small"
                  >
                    {{ scope.row.status === 'present' ? '在场' : '离场' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="lastEntryTime" label="最后进场时间" width="160" />
              <el-table-column prop="lastExitTime" label="最后离场时间" width="160" />
              <el-table-column prop="duration" label="在场时长" width="100" />
              <el-table-column prop="deviceName" label="最后使用设备" width="120" />
              <el-table-column label="操作" width="200" fixed="right">
                <template #default="scope">
                  <el-button 
                    type="primary" 
                    size="small"
                    @click="viewMemberDetails(scope.row)"
                  >
                    查看详情
                  </el-button>
                  <el-button 
                    type="warning" 
                    size="small"
                    @click="manualToggleStatus(scope.row)"
                    v-if="scope.row.status === 'present'"
                  >
                    手动离场
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>

        <!-- 进出记录 -->
        <el-tab-pane label="进出记录" name="records">
          <div class="records-content">
            <!-- 搜索筛选 -->
            <div class="search-section">
              <el-form :model="recordFilter" inline>
                <el-form-item label="会员搜索">
                  <el-input 
                    v-model="recordFilter.keyword" 
                    placeholder="会员编号/姓名"
                    clearable
                  />
                </el-form-item>
                <el-form-item label="记录类型">
                  <el-select v-model="recordFilter.recordType" placeholder="全部类型" clearable>
                    <el-option label="进场" value="ENTRY" />
                    <el-option label="出场" value="EXIT" />
                  </el-select>
                </el-form-item>
                <el-form-item label="识别结果">
                  <el-select v-model="recordFilter.identifyResult" placeholder="全部结果" clearable>
                    <el-option label="成功" value="SUCCESS" />
                    <el-option label="失败" value="FAILED" />
                  </el-select>
                </el-form-item>
                <el-form-item label="时间范围">
                  <el-date-picker
                    v-model="recordFilter.timeRange"
                    type="datetimerange"
                    range-separator="至"
                    start-placeholder="开始时间"
                    end-placeholder="结束时间"
                    format="YYYY-MM-DD HH:mm:ss"
                    value-format="YYYY-MM-DD HH:mm:ss"
                  />
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="searchRecords" :loading="recordsLoading">
                    查询
                  </el-button>
                  <el-button @click="resetRecordFilter">重置</el-button>
                </el-form-item>
              </el-form>
            </div>

            <!-- 记录列表 -->
            <el-table 
              :data="recordsList" 
              :loading="recordsLoading"
              stripe
            >
              <el-table-column prop="memberNo" label="会员编号" width="120" />
              <el-table-column prop="memberName" label="会员姓名" width="100" />
              <el-table-column label="记录类型" width="100">
                <template #default="scope">
                  <el-tag 
                    :type="scope.row.recordType === 'ENTRY' ? 'success' : 'warning'"
                    size="small"
                  >
                    {{ scope.row.recordType === 'ENTRY' ? '进场' : '出场' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="deviceName" label="设备名称" width="120" />
              <el-table-column prop="identifyType" label="识别方式" width="100" />
              <el-table-column label="识别结果" width="100">
                <template #default="scope">
                  <el-tag 
                    :type="scope.row.identifyResult === 'SUCCESS' ? 'success' : 'danger'"
                    size="small"
                  >
                    {{ scope.row.identifyResult === 'SUCCESS' ? '成功' : '失败' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="recordTime" label="记录时间" width="160" />
              <el-table-column prop="duration" label="在场时长" width="100" />
              <el-table-column prop="billingAmount" label="计费金额" width="100">
                <template #default="scope">
                  ¥{{ scope.row.billingAmount || 0 }}
                </template>
              </el-table-column>
              <el-table-column label="操作" width="150" fixed="right">
                <template #default="scope">
                  <el-button 
                    type="primary" 
                    size="small"
                    @click="viewRecordDetails(scope.row)"
                  >
                    详情
                  </el-button>
                  <el-button 
                    type="warning" 
                    size="small"
                    @click="processBilling(scope.row)"
                    v-if="scope.row.recordType === 'EXIT' && !scope.row.billingProcessed"
                  >
                    计费
                  </el-button>
                </template>
              </el-table-column>
            </el-table>

            <!-- 分页 -->
            <div class="pagination-container">
              <el-pagination
                v-model:current-page="recordsPagination.current"
                v-model:page-size="recordsPagination.size"
                :page-sizes="[10, 20, 50, 100]"
                :total="recordsPagination.total"
                layout="total, sizes, prev, pager, next, jumper"
                @size-change="handleRecordsPageSizeChange"
                @current-change="handleRecordsPageChange"
              />
            </div>
          </div>
        </el-tab-pane>

        <!-- 设备方向配置 -->
        <el-tab-pane label="设备配置" name="device-config">
          <div class="device-config-content">
            <!-- 设备配置操作栏 -->
            <div class="config-actions">
              <el-button 
                type="primary" 
                :icon="Plus" 
                @click="showDeviceConfigDialog"
              >
                配置设备方向
              </el-button>
              <el-button 
                type="success" 
                :icon="Connection" 
                @click="showBatchCallbackDialog"
              >
                批量设置回调
              </el-button>
              <el-button 
                type="info" 
                :icon="Refresh" 
                @click="loadDeviceConfigs"
                :loading="deviceConfigLoading"
              >
                刷新配置
              </el-button>
            </div>

            <!-- 设备配置列表 -->
            <el-table 
              :data="deviceConfigList" 
              :loading="deviceConfigLoading"
              stripe
            >
              <el-table-column prop="deviceName" label="设备名称" width="150" />
              <el-table-column prop="deviceIp" label="设备IP" width="120" />
              <el-table-column label="设备方向" width="120">
                <template #default="scope">
                  <el-tag 
                    :type="getDirectionTagType(scope.row.direction)"
                    size="small"
                  >
                    {{ getDirectionText(scope.row.direction) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="location" label="位置" width="150" />
              <el-table-column prop="priority" label="优先级" width="100" />
              <el-table-column label="状态" width="100">
                <template #default="scope">
                  <el-tag 
                    :type="scope.row.enabled ? 'success' : 'danger'"
                    size="small"
                  >
                    {{ scope.row.enabled ? '启用' : '禁用' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="回调配置" width="150">
                <template #default="scope">
                  <el-button 
                    type="primary" 
                    size="small"
                    @click="showCallbackConfigDialog(scope.row)"
                  >
                    查看配置
                  </el-button>
                  <el-button 
                    type="warning" 
                    size="small"
                    @click="setDeviceCallback(scope.row)"
                  >
                    设置回调
                  </el-button>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="200" fixed="right">
                <template #default="scope">
                  <el-button 
                    type="primary" 
                    size="small"
                    @click="editDeviceConfig(scope.row)"
                  >
                    编辑
                  </el-button>
                  <el-button 
                    type="success" 
                    size="small"
                    @click="testDeviceCallback(scope.row)"
                  >
                    测试
                  </el-button>
                  <el-button 
                    type="danger" 
                    size="small"
                    @click="deleteDeviceConfig(scope.row)"
                  >
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>

        <!-- 回调管理 -->
        <el-tab-pane label="回调管理" name="callback">
          <div class="callback-content">
            <!-- 回调统计 -->
            <div class="callback-stats">
              <el-row :gutter="20">
                <el-col :span="6">
                  <el-card class="callback-stat-card">
                    <div class="callback-stat-item">
                      <div class="callback-stat-value">{{ callbackStats.totalCount || 0 }}</div>
                      <div class="callback-stat-label">总回调次数</div>
                    </div>
                  </el-card>
                </el-col>
                <el-col :span="6">
                  <el-card class="callback-stat-card">
                    <div class="callback-stat-item">
                      <div class="callback-stat-value">{{ callbackStats.faceRecognitionCount || 0 }}</div>
                      <div class="callback-stat-label">人脸识别</div>
                    </div>
                  </el-card>
                </el-col>
                <el-col :span="6">
                  <el-card class="callback-stat-card">
                    <div class="callback-stat-item">
                      <div class="callback-stat-value">{{ callbackStats.accessRecordCount || 0 }}</div>
                      <div class="callback-stat-label">进出记录</div>
                    </div>
                  </el-card>
                </el-col>
                <el-col :span="6">
                  <el-card class="callback-stat-card">
                    <div class="callback-stat-item">
                      <div class="callback-stat-value">{{ callbackStats.deviceStatusCount || 0 }}</div>
                      <div class="callback-stat-label">设备状态</div>
                    </div>
                  </el-card>
                </el-col>
              </el-row>
            </div>

            <!-- 回调配置 -->
            <div class="callback-config">
              <h3>回调接口配置</h3>
              <el-table :data="callbackEndpoints" stripe>
                <el-table-column prop="name" label="接口名称" width="150" />
                <el-table-column prop="path" label="接口路径" />
                <el-table-column prop="description" label="描述" />
                <el-table-column label="状态" width="100">
                  <template #default="scope">
                    <el-tag 
                      :type="scope.row.active ? 'success' : 'info'"
                      size="small"
                    >
                      {{ scope.row.active ? '启用' : '禁用' }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="200">
                  <template #default="scope">
                    <el-button 
                      type="primary" 
                      size="small"
                      @click="testCallbackEndpoint(scope.row)"
                    >
                      测试
                    </el-button>
                    <el-button 
                      :type="scope.row.active ? 'warning' : 'success'"
                      size="small"
                      @click="toggleCallbackEndpoint(scope.row)"
                    >
                      {{ scope.row.active ? '禁用' : '启用' }}
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>

            <!-- 实时回调日志 -->
            <div class="callback-logs">
              <h3>实时回调日志</h3>
              <div class="log-controls">
                <el-button 
                  :type="logAutoRefresh ? 'warning' : 'primary'"
                  size="small"
                  @click="toggleLogAutoRefresh"
                >
                  {{ logAutoRefresh ? '停止自动刷新' : '开启自动刷新' }}
                </el-button>
                <el-button 
                  type="info" 
                  size="small"
                  @click="clearLogs"
                >
                  清空日志
                </el-button>
              </div>
              <div class="log-container">
                <div 
                  v-for="(log, index) in callbackLogs" 
                  :key="index"
                  class="log-item"
                  :class="log.level"
                >
                  <span class="log-time">{{ log.time }}</span>
                  <span class="log-type">{{ log.type }}</span>
                  <span class="log-message">{{ log.message }}</span>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 会员详情对话框 -->
    <el-dialog
      v-model="memberDetailsVisible"
      title="会员进出详情"
      width="800px"
    >
      <div v-if="selectedMember" class="member-details">
        <div class="member-info">
          <h4>基本信息</h4>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="会员编号">{{ selectedMember.memberNo }}</el-descriptions-item>
            <el-descriptions-item label="会员姓名">{{ selectedMember.memberName }}</el-descriptions-item>
            <el-descriptions-item label="手机号">{{ selectedMember.phone }}</el-descriptions-item>
            <el-descriptions-item label="当前状态">
              <el-tag :type="selectedMember.status === 'present' ? 'success' : 'info'">
                {{ selectedMember.status === 'present' ? '在场' : '离场' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="最后进场">{{ selectedMember.lastEntryTime }}</el-descriptions-item>
            <el-descriptions-item label="最后离场">{{ selectedMember.lastExitTime }}</el-descriptions-item>
          </el-descriptions>
        </div>

        <div class="member-records">
          <h4>最近记录</h4>
          <el-table :data="selectedMemberRecords" size="small" max-height="300">
            <el-table-column prop="recordType" label="类型" width="80">
              <template #default="scope">
                <el-tag 
                  :type="scope.row.recordType === 'ENTRY' ? 'success' : 'warning'"
                  size="small"
                >
                  {{ scope.row.recordType === 'ENTRY' ? '进' : '出' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="deviceName" label="设备" width="120" />
            <el-table-column prop="recordTime" label="时间" width="160" />
            <el-table-column prop="duration" label="时长" width="80" />
            <el-table-column prop="billingAmount" label="费用" width="80">
              <template #default="scope">
                ¥{{ scope.row.billingAmount || 0 }}
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </el-dialog>

    <!-- 记录详情对话框 -->
    <el-dialog
      v-model="recordDetailsVisible"
      title="记录详情"
      width="600px"
    >
      <div v-if="selectedRecord" class="record-details">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="会员信息">
            {{ selectedRecord.memberName }}（{{ selectedRecord.memberNo }}）
          </el-descriptions-item>
          <el-descriptions-item label="记录类型">
            <el-tag :type="selectedRecord.recordType === 'ENTRY' ? 'success' : 'warning'">
              {{ selectedRecord.recordType === 'ENTRY' ? '进场' : '出场' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="设备信息">
            {{ selectedRecord.deviceName }}（{{ selectedRecord.deviceIp }}）
          </el-descriptions-item>
          <el-descriptions-item label="识别方式">{{ selectedRecord.identifyType }}</el-descriptions-item>
          <el-descriptions-item label="识别结果">
            <el-tag :type="selectedRecord.identifyResult === 'SUCCESS' ? 'success' : 'danger'">
              {{ selectedRecord.identifyResult === 'SUCCESS' ? '成功' : '失败' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="记录时间">{{ selectedRecord.recordTime }}</el-descriptions-item>
          <el-descriptions-item label="在场时长">{{ selectedRecord.duration || '-' }}</el-descriptions-item>
          <el-descriptions-item label="计费金额">¥{{ selectedRecord.billingAmount || 0 }}</el-descriptions-item>
          <el-descriptions-item label="照片路径" v-if="selectedRecord.photoPath">
            {{ selectedRecord.photoPath }}
          </el-descriptions-item>
        </el-descriptions>

        <!-- 显示照片 -->
        <div v-if="selectedRecord.photoPath" class="record-photo">
          <h4>识别照片</h4>
          <img :src="getPhotoUrl(selectedRecord.photoPath)" alt="识别照片" class="photo-preview" />
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Refresh, Download, ArrowRight, ArrowLeft, User, Connection,
  Plus, Search, Edit, Delete
} from '@element-plus/icons-vue'
import { entryExitAPI } from '@/api/entryExit'

// 响应式数据
const refreshing = ref(false)
const activeTab = ref('realtime')

// 统计数据
const statistics = ref({
  todayEntry: 0,
  todayExit: 0,
  currentPresent: 0,
  callbackCount: 0
})

// 实时状态相关
const realtimeLoading = ref(false)
const realtimeList = ref([])
const realtimeFilter = reactive({
  keyword: '',
  status: ''
})

// 进出记录相关
const recordsLoading = ref(false)
const recordsList = ref([])
const recordFilter = reactive({
  keyword: '',
  recordType: '',
  identifyResult: '',
  timeRange: []
})
const recordsPagination = reactive({
  current: 1,
  size: 20,
  total: 0
})

// 回调管理相关
const callbackStats = ref({})
const callbackEndpoints = ref([
  {
    name: '进出场回调',
    path: '/api/member-entry-exit/device-identify/callback',
    description: '处理设备识别回调，自动记录进出场',
    active: true
  },
  {
    name: '人脸识别回调',
    path: '/api/device-callback/face-recognition',
    description: '处理人脸识别结果回调',
    active: true
  },
  {
    name: '设备状态回调',
    path: '/api/device-callback/device-status',
    description: '处理设备状态信息回调',
    active: true
  },
  {
    name: '通用回调',
    path: '/api/device-callback/common',
    description: '通用设备回调处理接口',
    active: true
  }
])

// 回调日志相关
const logAutoRefresh = ref(false)
const callbackLogs = ref([])
let logRefreshTimer = null

// 设备配置相关
const deviceConfigLoading = ref(false)
const deviceConfigList = ref([])
const deviceConfigVisible = ref(false)
const batchCallbackVisible = ref(false)
const callbackConfigVisible = ref(false)
const currentDeviceConfig = ref({})
const availableDevices = ref([])

// 设备配置表单
const deviceConfigForm = reactive({
  deviceId: null,
  direction: 'ENTRY',
  priority: 1,
  enabled: true
})

// 批量回调设置表单
const batchCallbackForm = reactive({
  direction: 'ENTRY',
  callbackUrl: '',
  callbackType: 'identify',
  base64Enable: false,
  heartbeatInterval: 60
})

// 单个设备回调设置表单
const deviceCallbackForm = reactive({
  deviceId: null,
  callbackUrl: '',
  callbackType: 'identify',
  base64Enable: false,
  heartbeatInterval: 60
})

// 对话框相关
const memberDetailsVisible = ref(false)
const recordDetailsVisible = ref(false)
const selectedMember = ref(null)
const selectedRecord = ref(null)
const selectedMemberRecords = ref([])

// 初始化
onMounted(() => {
  loadInitialData()
})

onUnmounted(() => {
  if (logRefreshTimer) {
    clearInterval(logRefreshTimer)
  }
})

// 加载初始数据
const loadInitialData = async () => {
  await Promise.all([
    loadStatistics(),
    loadRealtimeStatus(),
    loadCallbackStats()
  ])
}

// 刷新所有数据
const refreshData = async () => {
  refreshing.value = true
  try {
    await loadInitialData()
    if (activeTab.value === 'records') {
      await loadRecords()
    }
    ElMessage.success('数据刷新成功')
  } catch (error) {
    ElMessage.error('数据刷新失败: ' + error.message)
  } finally {
    refreshing.value = false
  }
}

// 加载统计数据
const loadStatistics = async () => {
  try {
    const response = await entryExitAPI.getStatistics()
    if (response.code === 200) {
      statistics.value = response.data
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
    ElMessage.error('加载统计数据失败: ' + error.message)
  }
}

// 加载实时状态
const loadRealtimeStatus = async () => {
  realtimeLoading.value = true
  try {
    const response = await entryExitAPI.getRealtimeStatus({
      keyword: realtimeFilter.keyword,
      status: realtimeFilter.status
    })
    if (response.code === 200) {
      realtimeList.value = response.data
    }
  } catch (error) {
    ElMessage.error('加载实时状态失败: ' + error.message)
  } finally {
    realtimeLoading.value = false
  }
}

// 搜索实时状态
const searchRealtimeStatus = async () => {
  await loadRealtimeStatus()
}

// 重置实时状态筛选
const resetRealtimeFilter = () => {
  realtimeFilter.keyword = ''
  realtimeFilter.status = ''
  searchRealtimeStatus()
}

// 加载进出记录
const loadRecords = async () => {
  recordsLoading.value = true
  try {
    const response = await entryExitAPI.getRecords({
      keyword: recordFilter.keyword,
      recordType: recordFilter.recordType,
      identifyResult: recordFilter.identifyResult,
      timeRange: recordFilter.timeRange,
      current: recordsPagination.current,
      size: recordsPagination.size
    })
    if (response.code === 200) {
      recordsList.value = response.data.records
      recordsPagination.total = response.data.total
    }
  } catch (error) {
    ElMessage.error('加载进出记录失败: ' + error.message)
  } finally {
    recordsLoading.value = false
  }
}

// 搜索记录
const searchRecords = async () => {
  recordsPagination.current = 1
  await loadRecords()
}

// 重置记录筛选
const resetRecordFilter = () => {
  recordFilter.keyword = ''
  recordFilter.recordType = ''
  recordFilter.identifyResult = ''
  recordFilter.timeRange = []
  searchRecords()
}

// 处理记录分页
const handleRecordsPageChange = (page) => {
  recordsPagination.current = page
  loadRecords()
}

const handleRecordsPageSizeChange = (size) => {
  recordsPagination.size = size
  recordsPagination.current = 1
  loadRecords()
}

// 加载回调统计
const loadCallbackStats = async () => {
  try {
    const response = await entryExitAPI.getCallbackStats()
    if (response.code === 200) {
      callbackStats.value = response.data
    }
  } catch (error) {
    console.error('加载回调统计失败:', error)
    ElMessage.error('加载回调统计失败: ' + error.message)
  }
}

// 标签页切换
const handleTabChange = (tabName) => {
  if (tabName === 'records' && recordsList.value.length === 0) {
    loadRecords()
  } else if (tabName === 'callback') {
    loadCallbackStats()
  } else if (tabName === 'device-config') {
    loadDeviceConfigs()
    loadAvailableDevices()
  }
}

// 查看会员详情
const viewMemberDetails = async (member) => {
  selectedMember.value = member
  
  try {
    const response = await entryExitAPI.getMemberRecords(member.memberNo)
    if (response.code === 200) {
      selectedMemberRecords.value = response.data
    }
  } catch (error) {
    ElMessage.error('加载会员记录失败: ' + error.message)
    selectedMemberRecords.value = []
  }
  
  memberDetailsVisible.value = true
}

// 手动切换状态
const manualToggleStatus = async (member) => {
  try {
    await ElMessageBox.confirm(
      `确定要手动将会员"${member.memberName}"设置为离场状态吗？`,
      '确认操作',
      { type: 'warning' }
    )
    
    const response = await entryExitAPI.manualExit(member.memberNo)
    if (response.code === 200) {
      ElMessage.success('状态更新成功')
      await loadRealtimeStatus()
    } else {
      ElMessage.error('状态更新失败: ' + response.message)
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('状态更新失败: ' + error.message)
    }
  }
}

// 查看记录详情
const viewRecordDetails = (record) => {
  selectedRecord.value = record
  recordDetailsVisible.value = true
}

// 处理计费
const processBilling = async (record) => {
  try {
    await ElMessageBox.confirm(
      `确定要处理记录"${record.memberName} - ${record.recordTime}"的计费吗？`,
      '确认计费',
      { type: 'warning' }
    )
    
    const response = await entryExitAPI.processBilling(record.id)
    if (response.code === 200) {
      ElMessage.success('计费处理成功')
      await loadRecords()
    } else {
      ElMessage.error('计费处理失败: ' + response.message)
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('计费处理失败: ' + error.message)
    }
  }
}

// 测试回调端点
const testCallbackEndpoint = async (endpoint) => {
  try {
    const response = await entryExitAPI.testCallbackEndpoint(endpoint)
    if (response.code === 200) {
      ElMessage.success(`回调端点"${endpoint.name}"测试成功`)
      addCallbackLog('success', endpoint.name, '测试成功')
    } else {
      ElMessage.error(`回调端点"${endpoint.name}"测试失败: ${response.message}`)
      addCallbackLog('error', endpoint.name, '测试失败: ' + response.message)
    }
  } catch (error) {
    ElMessage.error(`回调端点"${endpoint.name}"测试失败: ${error.message}`)
    addCallbackLog('error', endpoint.name, '测试失败: ' + error.message)
  }
}

// 切换回调端点状态
const toggleCallbackEndpoint = async (endpoint) => {
  try {
    const action = endpoint.active ? '禁用' : '启用'
    await ElMessageBox.confirm(
      `确定要${action}回调端点"${endpoint.name}"吗？`,
      `确认${action}`,
      { type: 'warning' }
    )
    
    endpoint.active = !endpoint.active
    ElMessage.success(`${action}成功`)
    
    // 添加操作日志
    addCallbackLog('info', endpoint.name, `已${action}`)
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败: ' + error.message)
    }
  }
}

// 切换日志自动刷新
const toggleLogAutoRefresh = () => {
  logAutoRefresh.value = !logAutoRefresh.value
  
  if (logAutoRefresh.value) {
    logRefreshTimer = setInterval(() => {
      // 模拟添加日志
      if (Math.random() > 0.7) {
        const types = ['info', 'success', 'warning', 'error']
        const messages = [
          '收到人脸识别回调',
          '处理进出场记录',
          '设备状态更新',
          '回调处理完成'
        ]
        addCallbackLog(
          types[Math.floor(Math.random() * types.length)],
          '系统',
          messages[Math.floor(Math.random() * messages.length)]
        )
      }
    }, 3000)
    ElMessage.success('已开启日志自动刷新')
  } else {
    if (logRefreshTimer) {
      clearInterval(logRefreshTimer)
      logRefreshTimer = null
    }
    ElMessage.info('已停止日志自动刷新')
  }
}

// 清空日志
const clearLogs = () => {
  callbackLogs.value = []
  ElMessage.success('日志已清空')
}

// 添加回调日志
const addCallbackLog = (level, type, message) => {
  const now = new Date()
  const timeStr = now.toLocaleTimeString()
  
  callbackLogs.value.unshift({
    time: timeStr,
    level,
    type,
    message
  })
  
  // 保持日志数量在合理范围内
  if (callbackLogs.value.length > 100) {
    callbackLogs.value = callbackLogs.value.slice(0, 100)
  }
}

// 导出记录
const exportRecords = async () => {
  try {
    const response = await entryExitAPI.exportRecords({
      keyword: recordFilter.keyword,
      recordType: recordFilter.recordType,
      identifyResult: recordFilter.identifyResult,
      timeRange: recordFilter.timeRange
    })
    if (response.code === 200) {
      ElMessage.success('导出成功')
    } else {
      ElMessage.error('导出失败: ' + response.message)
    }
  } catch (error) {
    ElMessage.error('导出失败: ' + error.message)
  }
}

// 获取照片URL
const getPhotoUrl = (photoPath) => {
  if (!photoPath) return ''
  return `http://localhost:8080/api${photoPath}`
}

// ========== 设备配置相关方法 ==========

// 加载设备配置列表
const loadDeviceConfigs = async () => {
  deviceConfigLoading.value = true
  try {
    const response = await entryExitAPI.getDeviceConfigs()
    if (response.code === 200) {
      deviceConfigList.value = response.data
    } else {
      ElMessage.error('加载设备配置失败: ' + response.message)
    }
  } catch (error) {
    ElMessage.error('加载设备配置失败: ' + error.message)
  } finally {
    deviceConfigLoading.value = false
  }
}

// 加载可用设备列表
const loadAvailableDevices = async () => {
  try {
    const response = await entryExitAPI.getAvailableDevices()
    if (response.code === 200) {
      availableDevices.value = response.data
    } else {
      ElMessage.error('加载可用设备失败: ' + response.message)
    }
  } catch (error) {
    ElMessage.error('加载可用设备失败: ' + error.message)
  }
}

// 显示设备配置对话框
const showDeviceConfigDialog = () => {
  deviceConfigForm.deviceId = null
  deviceConfigForm.direction = 'ENTRY'
  deviceConfigForm.priority = 1
  deviceConfigForm.enabled = true
  deviceConfigVisible.value = true
}

// 编辑设备配置
const editDeviceConfig = (config) => {
  deviceConfigForm.deviceId = config.deviceId
  deviceConfigForm.direction = config.direction
  deviceConfigForm.priority = config.priority
  deviceConfigForm.enabled = config.enabled
  deviceConfigVisible.value = true
}

// 保存设备配置
const saveDeviceConfig = async () => {
  try {
    const response = await entryExitAPI.saveDeviceConfig(deviceConfigForm)
    if (response.code === 200) {
      ElMessage.success('设备配置保存成功')
      deviceConfigVisible.value = false
      loadDeviceConfigs()
    } else {
      ElMessage.error('保存设备配置失败: ' + response.message)
    }
  } catch (error) {
    ElMessage.error('保存设备配置失败: ' + error.message)
  }
}

// 删除设备配置
const deleteDeviceConfig = async (config) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除设备"${config.deviceName}"的方向配置吗？`,
      '确认删除',
      { type: 'warning' }
    )
    
    const response = await entryExitAPI.deleteDeviceConfig(config.deviceId)
    if (response.code === 200) {
      ElMessage.success('设备配置删除成功')
      loadDeviceConfigs()
    } else {
      ElMessage.error('删除设备配置失败: ' + response.message)
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除设备配置失败: ' + error.message)
    }
  }
}

// 显示批量回调设置对话框
const showBatchCallbackDialog = () => {
  batchCallbackForm.direction = 'ENTRY'
  batchCallbackForm.callbackUrl = 'http://your-domain/api/member-entry-exit/device-identify/callback'
  batchCallbackForm.callbackType = 'identify'
  batchCallbackForm.base64Enable = false
  batchCallbackForm.heartbeatInterval = 60
  batchCallbackVisible.value = true
}

// 批量设置回调地址
const batchSetCallback = async () => {
  try {
    const response = await entryExitAPI.batchSetCallback(batchCallbackForm)
    if (response.code === 200) {
      ElMessage.success(response.data.message)
      batchCallbackVisible.value = false
    } else {
      ElMessage.error('批量设置回调地址失败: ' + response.message)
    }
  } catch (error) {
    ElMessage.error('批量设置回调地址失败: ' + error.message)
  }
}

// 设置单个设备回调
const setDeviceCallback = (config) => {
  deviceCallbackForm.deviceId = config.deviceId
  deviceCallbackForm.callbackUrl = 'http://your-domain/api/member-entry-exit/device-identify/callback'
  deviceCallbackForm.callbackType = 'identify'
  deviceCallbackForm.base64Enable = false
  deviceCallbackForm.heartbeatInterval = 60
  // 这里可以打开一个对话框来设置单个设备的回调
  ElMessageBox.prompt('请输入回调地址', '设置设备回调', {
    inputValue: deviceCallbackForm.callbackUrl,
    inputPlaceholder: '回调地址'
  }).then(async ({ value }) => {
    try {
      const response = await entryExitAPI.setDeviceCallback({
        deviceId: config.deviceId,
        callbackUrl: value,
        callbackType: deviceCallbackForm.callbackType,
        base64Enable: deviceCallbackForm.base64Enable,
        heartbeatInterval: deviceCallbackForm.heartbeatInterval
      })
      
      if (response.code === 200) {
        ElMessage.success(`设备"${config.deviceName}"回调地址设置成功`)
      } else {
        ElMessage.error('设置回调地址失败: ' + response.message)
      }
    } catch (error) {
      ElMessage.error('设置回调地址失败: ' + error.message)
    }
  }).catch(() => {
    // 用户取消
  })
}

// 查看设备回调配置
const showCallbackConfigDialog = async (config) => {
  try {
    const response = await entryExitAPI.getDeviceCallbackConfig(config.deviceId)
    if (response.code === 200) {
      currentDeviceConfig.value = response.data
      callbackConfigVisible.value = true
    } else {
      ElMessage.error('获取设备回调配置失败: ' + response.message)
    }
  } catch (error) {
    ElMessage.error('获取设备回调配置失败: ' + error.message)
  }
}

// 测试设备回调
const testDeviceCallback = async (config) => {
  try {
    const response = await entryExitAPI.testDeviceCallback(config.deviceId, 'identify')
    if (response.code === 200) {
      if (response.data.success) {
        ElMessage.success(`设备"${config.deviceName}"回调测试成功`)
        addCallbackLog('success', config.deviceName, '回调测试成功')
      } else {
        ElMessage.warning(`设备"${config.deviceName}"回调测试失败: ${response.data.message}`)
        addCallbackLog('error', config.deviceName, '回调测试失败: ' + response.data.message)
      }
    } else {
      ElMessage.error(`设备"${config.deviceName}"回调测试失败: ${response.message}`)
      addCallbackLog('error', config.deviceName, '回调测试失败: ' + response.message)
    }
  } catch (error) {
    ElMessage.error(`设备"${config.deviceName}"回调测试失败: ${error.message}`)
    addCallbackLog('error', config.deviceName, '回调测试失败: ' + error.message)
  }
}

// 获取方向标签类型
const getDirectionTagType = (direction) => {
  switch (direction) {
    case 'ENTRY':
      return 'success'
    case 'EXIT':
      return 'warning'
    case 'BOTH':
      return 'primary'
    default:
      return 'info'
  }
}

// 获取方向文本
const getDirectionText = (direction) => {
  switch (direction) {
    case 'ENTRY':
      return '仅进场'
    case 'EXIT':
      return '仅出场'
    case 'BOTH':
      return '进出场'
    default:
      return '未配置'
  }
}
</script>

<style scoped lang="scss">
.entry-exit-management {
  padding: 20px;
  
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    
    .header-left {
      h2 {
        margin: 0 0 5px 0;
        color: #303133;
        font-size: 24px;
        font-weight: 600;
      }
      
      .header-desc {
        margin: 0;
        color: #909399;
        font-size: 14px;
      }
    }
  }
  
  .stats-cards {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20px;
    margin-bottom: 20px;
    
    .stat-card {
      .stat-content {
        display: flex;
        align-items: center;
        
        .stat-icon {
          width: 50px;
          height: 50px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 15px;
          font-size: 24px;
          color: white;
          
          &.entry-icon {
            background: linear-gradient(135deg, #67C23A, #85CE61);
          }
          
          &.exit-icon {
            background: linear-gradient(135deg, #E6A23C, #F0C78A);
          }
          
          &.present-icon {
            background: linear-gradient(135deg, #409EFF, #79BBFF);
          }
          
          &.callback-icon {
            background: linear-gradient(135deg, #909399, #B4BCCC);
          }
        }
        
        .stat-info {
          .stat-value {
            font-size: 28px;
            font-weight: 600;
            color: #303133;
            line-height: 1;
            margin-bottom: 5px;
          }
          
          .stat-label {
            font-size: 14px;
            color: #909399;
          }
        }
      }
    }
  }
  
  .main-card {
    .search-section {
      background: #F5F7FA;
      padding: 15px;
      border-radius: 6px;
      margin-bottom: 15px;
    }
    
    .pagination-container {
      display: flex;
      justify-content: center;
      margin-top: 20px;
    }
  }
  
  .callback-stats {
    margin-bottom: 20px;
    
    .callback-stat-card {
      text-align: center;
      
      .callback-stat-item {
        .callback-stat-value {
          font-size: 24px;
          font-weight: 600;
          color: #303133;
          margin-bottom: 5px;
        }
        
        .callback-stat-label {
          font-size: 14px;
          color: #909399;
        }
      }
    }
  }
  
  .callback-config {
    margin-bottom: 30px;
    
    h3 {
      margin-bottom: 15px;
      color: #303133;
      font-size: 18px;
    }
  }
  
  .callback-logs {
    h3 {
      margin-bottom: 15px;
      color: #303133;
      font-size: 18px;
    }
    
    .log-controls {
      margin-bottom: 15px;
    }
    
    .log-container {
      height: 300px;
      overflow-y: auto;
      border: 1px solid #DCDFE6;
      border-radius: 4px;
      padding: 10px;
      background: #000;
      font-family: 'Courier New', monospace;
      
      .log-item {
        display: flex;
        align-items: center;
        margin-bottom: 5px;
        font-size: 12px;
        
        .log-time {
          color: #909399;
          margin-right: 10px;
          min-width: 80px;
        }
        
        .log-type {
          margin-right: 10px;
          min-width: 60px;
          font-weight: 600;
        }
        
        .log-message {
          flex: 1;
        }
        
        &.info {
          .log-type, .log-message {
            color: #409EFF;
          }
        }
        
        &.success {
          .log-type, .log-message {
            color: #67C23A;
          }
        }
        
        &.warning {
          .log-type, .log-message {
            color: #E6A23C;
          }
        }
        
        &.error {
          .log-type, .log-message {
            color: #F56C6C;
          }
        }
      }
    }
  }
  
  .member-details {
    .member-info {
      margin-bottom: 20px;
      
      h4 {
        margin-bottom: 10px;
        color: #303133;
      }
    }
    
    .member-records {
      h4 {
        margin-bottom: 10px;
        color: #303133;
      }
    }
  }
  
  .record-details {
    .record-photo {
      margin-top: 20px;
      
      h4 {
        margin-bottom: 10px;
        color: #303133;
      }
      
      .photo-preview {
        max-width: 200px;
        max-height: 200px;
        border-radius: 4px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      }
    }
  }
}

@media (max-width: 768px) {
  .entry-exit-management {
    .stats-cards {
      grid-template-columns: repeat(2, 1fr);
    }
    
    .page-header {
      flex-direction: column;
      align-items: flex-start;
      gap: 10px;
    }
  }
}
</style> 