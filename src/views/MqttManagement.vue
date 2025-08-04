<template>
  <div class="mqtt-management">
    <div class="page-header">
      <h1>MQTT消息队列管理</h1>
      <p>实时监控和管理MQTT消息队列状态</p>
    </div>

    <!-- 连接状态卡片 -->
    <el-row :gutter="20" class="status-cards">
      <el-col :span="6">
        <el-card class="status-card">
          <div class="status-item">
            <div class="status-icon" :class="connectionStatus.connected ? 'connected' : 'disconnected'">
              <el-icon><Connection /></el-icon>
            </div>
            <div class="status-info">
              <h3>连接状态</h3>
              <p>{{ connectionStatus.connected ? '已连接' : '未连接' }}</p>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="status-card">
          <div class="status-item">
            <div class="status-icon online">
              <el-icon><Monitor /></el-icon>
            </div>
            <div class="status-info">
              <h3>在线设备</h3>
              <p>{{ messageStats.在线设备数 || 0 }}</p>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="status-card">
          <div class="status-item">
            <div class="status-icon processing">
              <el-icon><ChatDotSquare /></el-icon>
            </div>
            <div class="status-info">
              <h3>处理消息</h3>
              <p>{{ messageStats.总处理消息数 || 0 }}</p>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="status-card">
          <div class="status-item">
            <div class="status-icon warning">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="status-info">
              <h3>重复消息</h3>
              <p>{{ messageStats.重复消息数 || 0 }}</p>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 操作按钮区域 -->
    <el-card class="operation-card">
      <div class="operation-header">
        <h3>操作控制</h3>
        <div class="operation-buttons">
          <el-button type="primary" @click="refreshStats" :loading="loading.stats">
            <el-icon><Refresh /></el-icon>
            刷新状态
          </el-button>
          <el-button type="warning" @click="clearCache" :loading="loading.clearCache">
            <el-icon><Delete /></el-icon>
            清理缓存
          </el-button>
          <el-button type="success" @click="manualCleanup" :loading="loading.cleanup">
            <el-icon><Tools /></el-icon>
            手动清理
          </el-button>
          <el-button type="info" @click="resetConnection" :loading="loading.reset">
            <el-icon><RefreshRight /></el-icon>
            重置连接
          </el-button>
          <el-button type="primary" @click="showMessageHistory" :loading="loading.messageHistory">
            <el-icon><ChatLineSquare /></el-icon>
            查看堆积消息
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- 消息监控区域 -->
    <el-row :gutter="20">
      <el-col :span="12">
        <el-card class="monitor-card">
          <template #header>
            <div class="card-header">
              <span>实时消息监控</span>
              <el-switch
                v-model="monitoring.enabled"
                @change="toggleMonitoring"
                active-text="启用监控"
                inactive-text="停止监控"
              />
            </div>
          </template>
          
          <div class="message-monitor">
            <div class="monitor-controls">
              <el-select v-model="monitoring.selectedTopic" placeholder="选择监控主题" style="width: 200px;">
                <el-option
                  v-for="topic in availableTopics"
                  :key="topic.value"
                  :label="topic.label"
                  :value="topic.value"
                />
              </el-select>
              <el-button @click="clearMessages" size="small">清空消息</el-button>
            </div>
            
            <div class="message-list" ref="messageList">
              <div
                v-for="(message, index) in realtimeMessages"
                :key="index"
                class="message-item"
                :class="message.type"
              >
                <div class="message-header">
                  <span class="message-time">{{ formatTime(message.timestamp) }}</span>
                  <span class="message-topic">{{ message.topic }}</span>
                  <el-tag :type="getMessageTypeTag(message.type)" size="small">
                    {{ message.type }}
                  </el-tag>
                </div>
                <div class="message-content">
                  <pre>{{ message.payload }}</pre>
                </div>
              </div>
              
              <div v-if="realtimeMessages.length === 0" class="empty-messages">
                <el-empty description="暂无消息" />
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="12">
        <el-card class="statistics-card">
          <template #header>
            <span>统计信息</span>
          </template>
          
          <div class="statistics-content">
            <div class="stat-item" v-for="(value, key) in messageStats" :key="key">
              <span class="stat-label">{{ key }}:</span>
              <span class="stat-value">{{ value }}</span>
            </div>
            
            <div class="cache-info">
              <h4>缓存信息</h4>
              <el-progress
                :percentage="getCacheUsagePercentage('ID缓存大小')"
                :color="getCacheColor(getCacheUsagePercentage('ID缓存大小'))"
              >
                <span>ID缓存: {{ messageStats.ID缓存大小 || 0 }}</span>
              </el-progress>
              
              <el-progress
                :percentage="getCacheUsagePercentage('内容缓存大小')"
                :color="getCacheColor(getCacheUsagePercentage('内容缓存大小'))"
                style="margin-top: 10px;"
              >
                <span>内容缓存: {{ messageStats.内容缓存大小 || 0 }}</span>
              </el-progress>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 消息发布区域 -->
    <el-card class="publish-card">
      <template #header>
        <span>消息发布</span>
      </template>
      
      <el-form :model="publishForm" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="主题">
              <el-input v-model="publishForm.topic" placeholder="输入MQTT主题" />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="QoS">
              <el-select v-model="publishForm.qos" style="width: 100%;">
                <el-option label="0 - 最多一次" :value="0" />
                <el-option label="1 - 至少一次" :value="1" />
                <el-option label="2 - 恰好一次" :value="2" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="保留">
              <el-switch v-model="publishForm.retain" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="">
              <el-button type="primary" @click="publishMessage" :loading="loading.publish">
                发布消息
              </el-button>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="消息内容">
          <el-input
            v-model="publishForm.payload"
            type="textarea"
            :rows="4"
            placeholder="输入消息内容（JSON格式）"
          />
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 主题订阅管理 -->
    <el-card class="subscription-card">
      <template #header>
        <div class="card-header">
          <span>主题订阅管理</span>
          <el-button @click="showAddSubscription = true" type="primary" size="small">
            <el-icon><Plus /></el-icon>
            添加订阅
          </el-button>
        </div>
      </template>
      
      <el-table :data="subscriptions" style="width: 100%">
        <el-table-column prop="topic" label="主题" />
        <el-table-column prop="qos" label="QoS" width="80" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'active' ? 'success' : 'danger'" size="small">
              {{ scope.row.status === 'active' ? '活跃' : '断开' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="messageCount" label="消息数量" width="100" />
        <el-table-column prop="lastMessageTime" label="最后消息时间" width="180">
          <template #default="scope">
            {{ scope.row.lastMessageTime ? formatTime(scope.row.lastMessageTime) : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="scope">
            <el-button @click="unsubscribeTopic(scope.row)" type="danger" size="small">
              取消订阅
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 添加订阅对话框 -->
    <el-dialog v-model="showAddSubscription" title="添加订阅" width="500px">
      <el-form :model="subscriptionForm" label-width="80px">
        <el-form-item label="主题" required>
          <el-input v-model="subscriptionForm.topic" placeholder="输入MQTT主题，支持通配符" />
        </el-form-item>
        <el-form-item label="QoS">
          <el-select v-model="subscriptionForm.qos" style="width: 100%;">
            <el-option label="0 - 最多一次" :value="0" />
            <el-option label="1 - 至少一次" :value="1" />
            <el-option label="2 - 恰好一次" :value="2" />
          </el-select>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="showAddSubscription = false">取消</el-button>
        <el-button type="primary" @click="addSubscription">确认订阅</el-button>
      </template>
    </el-dialog>

    <!-- 消息历史对话框 -->
    <el-dialog
      v-model="showMessageHistoryDialog"
      title="MQTT堆积消息历史"
      width="80%"
      :before-close="handleCloseMessageHistory"
    >
      <div class="message-history-content">
        <!-- 搜索和筛选区域 -->
        <div class="history-filters">
          <el-row :gutter="20">
            <el-col :span="8">
              <el-input
                v-model="messageHistoryFilters.topic"
                placeholder="按主题筛选"
                clearable
                @change="fetchMessageHistory"
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
            </el-col>
            <el-col :span="6">
              <el-select
                v-model="messageHistoryFilters.pageSize"
                placeholder="每页条数"
                @change="fetchMessageHistory"
              >
                <el-option label="10条/页" :value="10" />
                <el-option label="20条/页" :value="20" />
                <el-option label="50条/页" :value="50" />
                <el-option label="100条/页" :value="100" />
              </el-select>
            </el-col>
            <el-col :span="10">
              <div class="history-actions">
                <el-button @click="fetchMessageHistory" :loading="loading.messageHistory">
                  <el-icon><Refresh /></el-icon>
                  刷新
                </el-button>
                <el-button type="danger" @click="clearMessageHistory">
                  <el-icon><Delete /></el-icon>
                  清空历史
                </el-button>
              </div>
            </el-col>
          </el-row>
        </div>

        <!-- 统计信息 -->
        <div class="history-stats" v-if="messageHistoryData.summary">
          <el-row :gutter="20">
            <el-col :span="6">
              <div class="stat-card">
                <div class="stat-number">{{ messageHistoryData.summary.totalProcessed || 0 }}</div>
                <div class="stat-label">总处理消息</div>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="stat-card">
                <div class="stat-number">{{ messageHistoryData.summary.duplicateMessages || 0 }}</div>
                <div class="stat-label">重复消息</div>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="stat-card">
                <div class="stat-number">{{ messageHistoryData.summary.onlineDevices || 0 }}</div>
                <div class="stat-label">在线设备</div>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="stat-card">
                <div class="stat-label">数据源</div>
                <div class="stat-value">{{ messageHistoryData.summary.dataSource || 'unknown' }}</div>
              </div>
            </el-col>
          </el-row>
        </div>

        <!-- 消息列表 -->
        <div class="history-messages">
          <el-table
            :data="messageHistoryData.messages || []"
            style="width: 100%"
            v-loading="loading.messageHistory"
            height="400"
          >
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="topic" label="主题" width="200" show-overflow-tooltip />
            <el-table-column prop="direction" label="方向" width="80">
              <template #default="scope">
                <el-tag :type="scope.row.direction === 'received' ? 'success' : 'primary'" size="small">
                  {{ scope.row.direction === 'received' ? '接收' : '发送' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="qos" label="QoS" width="60" />
            <el-table-column prop="timestamp" label="时间" width="160">
              <template #default="scope">
                {{ formatHistoryTime(scope.row.timestamp) }}
              </template>
            </el-table-column>
            <el-table-column prop="payload" label="消息内容" min-width="300">
              <template #default="scope">
                <div class="payload-content">
                  <pre>{{ formatPayload(scope.row.payload) }}</pre>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100">
              <template #default="scope">
                <el-button
                  type="text"
                  size="small"
                  @click="viewMessageDetail(scope.row)"
                >
                  详情
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 分页 -->
        <div class="history-pagination" v-if="messageHistoryData.totalPages > 1">
          <el-pagination
            v-model:current-page="messageHistoryFilters.currentPage"
            v-model:page-size="messageHistoryFilters.pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="messageHistoryData.totalCount || 0"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>

        <!-- 空状态 -->
        <div v-if="!loading.messageHistory && (!messageHistoryData.messages || messageHistoryData.messages.length === 0)" class="empty-history">
          <el-empty description="暂无堆积消息记录">
            <template #image>
              <el-icon size="60"><ChatDotSquare /></el-icon>
            </template>
            <template #description>
              <p>{{ messageHistoryData.summary?.note || '当前没有MQTT消息记录' }}</p>
            </template>
          </el-empty>
        </div>
      </div>

      <template #footer>
        <el-button @click="showMessageHistoryDialog = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Connection,
  Monitor,
  ChatDotSquare,
  Warning,
  Refresh,
  Delete,
  Tools,
  Plus,
  RefreshRight,
  ChatLineSquare,
  Search
} from '@element-plus/icons-vue'
import {
  getMqttConnectionStatus,
  getMqttStats,
  clearMqttCache,
  manualMqttCleanup,
  publishMqttMessage,
  subscribeMqttTopic,
  unsubscribeMqttTopic,
  getMqttSubscriptions,
  resetMqttConnection,
  getMqttMessageHistory,
  clearMqttMessageHistory
} from '@/api/mqtt'
import mqttWebSocketService from '@/utils/mqttWebSocket'
import messageHistoryService from '@/utils/messageHistory'

// 响应式数据
const connectionStatus = ref({
  connected: false,
  checkTime: null
})

const messageStats = ref({})

const loading = reactive({
  stats: false,
  clearCache: false,
  cleanup: false,
  publish: false,
  reset: false,
  messageHistory: false
})

const monitoring = reactive({
  enabled: false,
  selectedTopic: 'all'
})

const realtimeMessages = ref([])
const messageList = ref()

const publishForm = reactive({
  topic: 'test/message',
  payload: '{"message": "Hello MQTT", "timestamp": "' + new Date().toISOString() + '"}',
  qos: 1,
  retain: false
})

const subscriptionForm = reactive({
  topic: '',
  qos: 1
})

const subscriptions = ref([])
const showAddSubscription = ref(false)

const availableTopics = [
  { label: '全部主题', value: 'all' },
  { label: '设备上线', value: 'device/+/online' },
  { label: '识别回调', value: 'device/+/identify' },
  { label: '人员管理', value: 'person/+' },
  { label: '测试消息', value: 'test/+' }
]

const showMessageHistoryDialog = ref(false)
const messageHistoryData = ref({})
const messageHistoryFilters = reactive({
  topic: '',
  pageSize: 10,
  currentPage: 1
})

// 统计信息刷新定时器
let statsInterval = null

// 方法定义
const refreshStats = async () => {
  loading.stats = true
  try {
    // 获取连接状态
    const connectionRes = await getMqttConnectionStatus()
    if (connectionRes.code === 200) {
      connectionStatus.value = connectionRes.data
    }
    
    // 获取统计信息
    const statsRes = await getMqttStats()
    if (statsRes.code === 200) {
      messageStats.value = statsRes.data
    }
    
    ElMessage.success('状态刷新成功')
  } catch (error) {
    console.error('刷新状态失败:', error)
    ElMessage.error('刷新状态失败: ' + (error.message || '网络错误'))
  } finally {
    loading.stats = false
  }
}

const clearCache = async () => {
  try {
    await ElMessageBox.confirm('确定要清理MQTT缓存吗？这将清空所有消息处理缓存。', '确认清理', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    loading.clearCache = true
    
    const res = await clearMqttCache()
    if (res.code === 200) {
      ElMessage.success('缓存清理成功')
      await refreshStats()
    } else {
      ElMessage.error('清理缓存失败: ' + res.message)
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('清理缓存失败:', error)
      ElMessage.error('清理缓存失败: ' + (error.message || '网络错误'))
    }
  } finally {
    loading.clearCache = false
  }
}

const manualCleanup = async () => {
  loading.cleanup = true
  try {
    const res = await manualMqttCleanup()
    if (res.code === 200) {
      ElMessage.success('手动清理完成')
      await refreshStats()
    } else {
      ElMessage.error('手动清理失败: ' + res.message)
    }
  } catch (error) {
    console.error('手动清理失败:', error)
    ElMessage.error('手动清理失败: ' + (error.message || '网络错误'))
  } finally {
    loading.cleanup = false
  }
}

const resetConnection = async () => {
  loading.reset = true
  try {
    const res = await resetMqttConnection()
    if (res.code === 200) {
      ElMessage.success('MQTT连接已重置')
      await refreshStats()
    } else {
      ElMessage.error('重置连接失败: ' + res.message)
    }
  } catch (error) {
    console.error('重置连接失败:', error)
    ElMessage.error('重置连接失败: ' + (error.message || '网络错误'))
  } finally {
    loading.reset = false
  }
}

const showMessageHistory = async () => {
  showMessageHistoryDialog.value = true
  await fetchMessageHistory()
}

const toggleMonitoring = (enabled) => {
  if (enabled) {
    startMonitoring()
    ElMessage.success('消息监控已启用')
  } else {
    stopMonitoring()
    ElMessage.info('消息监控已停止')
  }
}

const startMonitoring = () => {
  // 启用真正的MQTT WebSocket连接
  mqttWebSocketService.setCallbacks({
    onConnect: () => {
      ElMessage.success('MQTT WebSocket连接成功')
      // 自动订阅常用主题
      const defaultTopics = [
        'device/+/event',
        'device/+/reply', 
        'device/uface/online',
        'test/+'
      ]
      defaultTopics.forEach(topic => {
        mqttWebSocketService.subscribe(topic, 1, handleMqttMessage)
      })
    },
    onDisconnect: (event) => {
      ElMessage.warning('MQTT WebSocket连接断开')
      console.log('连接断开:', event)
    },
    onError: (error) => {
      ElMessage.error('MQTT WebSocket连接错误: ' + error.message)
    },
    onMessage: (message) => {
      handleMqttMessage(message)
    }
  })

  // 连接MQTT WebSocket
  mqttWebSocketService.connect().then(() => {
    ElMessage.success('实时消息监控已启用')
  }).catch(error => {
    ElMessage.error('MQTT连接失败: ' + error.message)
    monitoring.enabled = false
  })
}

const stopMonitoring = () => {
  // 断开MQTT WebSocket连接
  mqttWebSocketService.disconnect()
  ElMessage.info('实时消息监控已停止')
}

// 处理MQTT消息
const handleMqttMessage = (message) => {
  // 添加到实时消息列表
  const displayMessage = {
    topic: message.topic,
    payload: typeof message.payload === 'string' ? message.payload : JSON.stringify(message.payload, null, 2),
    timestamp: message.timestamp || Date.now(),
    type: message.type || 'received'
  }
  
  realtimeMessages.value.unshift(displayMessage)
  
  // 限制消息数量
  if (realtimeMessages.value.length > 100) {
    realtimeMessages.value = realtimeMessages.value.slice(0, 100)
  }
  
  // 添加到消息历史
  messageHistoryService.addMessage({
    ...message,
    direction: 'in'
  })
  
  // 自动滚动到顶部
  nextTick(() => {
    if (messageList.value) {
      messageList.value.scrollTop = 0
    }
  })
}

const clearMessages = () => {
  realtimeMessages.value = []
  ElMessage.success('消息列表已清空')
}

const publishMessage = async () => {
  if (!publishForm.topic || !publishForm.payload) {
    ElMessage.error('请填写主题和消息内容')
    return
  }
  
  try {
    JSON.parse(publishForm.payload) // 验证JSON格式
  } catch (error) {
    ElMessage.error('消息内容必须是有效的JSON格式')
    return
  }
  
  loading.publish = true
  try {
    // 优先使用WebSocket连接发布
    if (mqttWebSocketService.isConnected) {
      await mqttWebSocketService.publish(
        publishForm.topic,
        publishForm.payload,
        publishForm.qos,
        publishForm.retain
      )
      
      ElMessage.success('消息发布成功 (WebSocket)')
      
      // 添加到消息历史
      messageHistoryService.addMessage({
        topic: publishForm.topic,
        payload: publishForm.payload,
        timestamp: Date.now(),
        type: 'published',
        direction: 'out',
        qos: publishForm.qos,
        retain: publishForm.retain
      })
      
      // 添加到实时消息列表
      const message = {
        topic: publishForm.topic,
        payload: publishForm.payload,
        timestamp: Date.now(),
        type: 'published'
      }
      realtimeMessages.value.unshift(message)
      
    } else {
      // 回退到HTTP API
      const res = await publishMqttMessage({
        topic: publishForm.topic,
        payload: publishForm.payload,
        qos: publishForm.qos,
        retain: publishForm.retain
      })
      
      if (res.code === 200) {
        ElMessage.success('消息发布成功 (HTTP API)')
        
        // 添加到消息历史
        messageHistoryService.addMessage({
          topic: publishForm.topic,
          payload: publishForm.payload,
          timestamp: Date.now(),
          type: 'published',
          direction: 'out',
          qos: publishForm.qos,
          retain: publishForm.retain
        })
        
        // 如果正在监控，添加到消息列表
        if (monitoring.enabled) {
          const message = {
            topic: publishForm.topic,
            payload: publishForm.payload,
            timestamp: Date.now(),
            type: 'published'
          }
          realtimeMessages.value.unshift(message)
        }
      } else {
        ElMessage.error('消息发布失败: ' + res.message)
      }
    }
  } catch (error) {
    console.error('消息发布失败:', error)
    ElMessage.error('消息发布失败: ' + (error.message || '网络错误'))
  } finally {
    loading.publish = false
  }
}

const addSubscription = async () => {
  if (!subscriptionForm.topic) {
    ElMessage.error('请输入订阅主题')
    return
  }
  
  // 检查是否已存在
  if (subscriptions.value.some(sub => sub.topic === subscriptionForm.topic)) {
    ElMessage.error('该主题已存在订阅')
    return
  }
  
  try {
    // 优先使用WebSocket连接订阅
    if (mqttWebSocketService.isConnected) {
      await mqttWebSocketService.subscribe(
        subscriptionForm.topic,
        subscriptionForm.qos,
        handleMqttMessage
      )
      
      ElMessage.success('订阅添加成功 (WebSocket)')
      showAddSubscription.value = false
      subscriptionForm.topic = ''
      subscriptionForm.qos = 1
      await loadSubscriptions()
      
    } else {
      // 回退到HTTP API
      const res = await subscribeMqttTopic({
        topic: subscriptionForm.topic,
        qos: subscriptionForm.qos
      })
      
      if (res.code === 200) {
        ElMessage.success('订阅添加成功 (HTTP API)')
        showAddSubscription.value = false
        subscriptionForm.topic = ''
        subscriptionForm.qos = 1
        await loadSubscriptions()
      } else {
        ElMessage.error('订阅添加失败: ' + res.message)
      }
    }
  } catch (error) {
    console.error('订阅添加失败:', error)
    ElMessage.error('订阅添加失败: ' + (error.message || '网络错误'))
  }
}

const unsubscribeTopic = async (subscription) => {
  try {
    await ElMessageBox.confirm(`确定要取消订阅主题 "${subscription.topic}" 吗？`, '确认取消订阅', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    // 优先使用WebSocket连接取消订阅
    if (mqttWebSocketService.isConnected) {
      await mqttWebSocketService.unsubscribe(subscription.topic)
      ElMessage.success('取消订阅成功 (WebSocket)')
      await loadSubscriptions()
      
    } else {
      // 回退到HTTP API
      const res = await unsubscribeMqttTopic({
        topic: subscription.topic
      })
      
      if (res.code === 200) {
        ElMessage.success('取消订阅成功 (HTTP API)')
        await loadSubscriptions()
      } else {
        ElMessage.error('取消订阅失败: ' + res.message)
      }
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('取消订阅失败:', error)
      ElMessage.error('取消订阅失败: ' + (error.message || '网络错误'))
    }
  }
}

const loadSubscriptions = async () => {
  try {
    // 优先从WebSocket服务获取订阅列表
    if (mqttWebSocketService.isConnected) {
      subscriptions.value = mqttWebSocketService.getSubscriptions()
    } else {
      // 回退到HTTP API
      const res = await getMqttSubscriptions()
      if (res.code === 200) {
        subscriptions.value = res.data.subscriptions || []
      }
    }
  } catch (error) {
    console.error('加载订阅列表失败:', error)
  }
}

const formatTime = (timestamp) => {
  return new Date(timestamp).toLocaleString('zh-CN', {
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

const formatHistoryTime = (timestamp) => {
  return new Date(timestamp).toLocaleString('zh-CN', {
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

const formatPayload = (payload) => {
  try {
    return JSON.stringify(JSON.parse(payload), null, 2)
  } catch (e) {
    return payload
  }
}

const viewMessageDetail = (message) => {
  ElMessageBox.alert(`消息详情\n\n主题: ${message.topic}\n方向: ${message.direction}\nQoS: ${message.qos}\n时间: ${formatHistoryTime(message.timestamp)}\n\n消息内容:\n${formatPayload(message.payload)}`, '消息详情', {
    confirmButtonText: '关闭',
    customClass: 'message-detail-dialog'
  })
}

const fetchMessageHistory = async () => {
  loading.messageHistory = true
  try {
    // 从本地消息历史服务获取数据
    const historyData = messageHistoryService.getMessages(
      {
        topic: messageHistoryFilters.topic,
        type: messageHistoryFilters.type,
        startTime: messageHistoryFilters.startTime,
        endTime: messageHistoryFilters.endTime
      },
      messageHistoryFilters.currentPage,
      messageHistoryFilters.pageSize
    )
    
    messageHistoryData.value = historyData
    
  } catch (error) {
    console.error('获取消息历史失败:', error)
    ElMessage.error('获取消息历史失败: ' + (error.message || '网络错误'))
  } finally {
    loading.messageHistory = false
  }
}

const clearMessageHistory = async () => {
  try {
    await ElMessageBox.confirm('确定要清空所有MQTT消息历史吗？这将删除所有已存储的消息。', '确认清空', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    loading.messageHistory = true
    
    // 使用本地消息历史服务清空
    messageHistoryService.clearHistory()
    ElMessage.success('消息历史已清空')
    messageHistoryData.value = {} // 清空数据
    messageHistoryFilters.currentPage = 1 // 重置页码
    
  } catch (error) {
    if (error !== 'cancel') {
      console.error('清空消息历史失败:', error)
      ElMessage.error('清空消息历史失败: ' + (error.message || '网络错误'))
    }
  } finally {
    loading.messageHistory = false
  }
}

const handleCloseMessageHistory = (done) => {
  ElMessageBox.confirm('确定要关闭消息历史对话框吗？')
    .then(() => {
      done()
    })
    .catch(() => {
      // 用户取消关闭
    })
}

const handleSizeChange = (val) => {
  messageHistoryFilters.pageSize = val
  fetchMessageHistory()
}

const handleCurrentChange = (val) => {
  messageHistoryFilters.currentPage = val
  fetchMessageHistory()
}

const getMessageTypeTag = (type) => {
  const typeMap = {
    online: 'success',
    identify: 'primary',
    person: 'info',
    heartbeat: 'warning',
    published: 'success'
  }
  return typeMap[type] || 'default'
}

const getCacheUsagePercentage = (cacheType) => {
  const value = messageStats.value[cacheType] || 0
  const maxValue = 1000 // 假设最大值
  return Math.min((value / maxValue) * 100, 100)
}

const getCacheColor = (percentage) => {
  if (percentage < 50) return '#67C23A'
  if (percentage < 80) return '#E6A23C'
  return '#F56C6C'
}

// 生命周期
onMounted(async () => {
  await refreshStats()
  await loadSubscriptions()
  
  // 定期刷新统计信息
  statsInterval = setInterval(() => {
    if (!loading.stats) {
      refreshStats()
    }
  }, 30000) // 每30秒刷新一次
})

onUnmounted(() => {
  if (statsInterval) {
    clearInterval(statsInterval)
  }
  monitoring.enabled = false
  
  // 断开MQTT WebSocket连接
  mqttWebSocketService.disconnect()
})
</script>

<style scoped>
.mqtt-management {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0;
  color: #303133;
  font-size: 24px;
}

.page-header p {
  margin: 5px 0 0 0;
  color: #909399;
  font-size: 14px;
}

.status-cards {
  margin-bottom: 20px;
}

.status-card {
  height: 100px;
}

.status-item {
  display: flex;
  align-items: center;
  height: 100%;
}

.status-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
  font-size: 24px;
  color: white;
}

.status-icon.connected {
  background-color: #67C23A;
}

.status-icon.disconnected {
  background-color: #F56C6C;
}

.status-icon.online {
  background-color: #409EFF;
}

.status-icon.processing {
  background-color: #E6A23C;
}

.status-icon.warning {
  background-color: #F56C6C;
}

.status-info h3 {
  margin: 0;
  font-size: 16px;
  color: #303133;
}

.status-info p {
  margin: 5px 0 0 0;
  font-size: 20px;
  font-weight: bold;
  color: #606266;
}

.operation-card {
  margin-bottom: 20px;
}

.operation-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.operation-header h3 {
  margin: 0;
  color: #303133;
}

.operation-buttons {
  display: flex;
  gap: 10px;
}

.monitor-card,
.statistics-card,
.publish-card,
.subscription-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.message-monitor {
  height: 400px;
  display: flex;
  flex-direction: column;
}

.monitor-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.message-list {
  flex: 1;
  overflow-y: auto;
  border: 1px solid #EBEEF5;
  border-radius: 4px;
  padding: 10px;
}

.message-item {
  margin-bottom: 10px;
  padding: 10px;
  border: 1px solid #E4E7ED;
  border-radius: 4px;
  background-color: #FAFAFA;
}

.message-item.identify {
  border-left: 4px solid #409EFF;
}

.message-item.online {
  border-left: 4px solid #67C23A;
}

.message-item.person {
  border-left: 4px solid #E6A23C;
}

.message-item.published {
  border-left: 4px solid #F56C6C;
}

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.message-time {
  font-size: 12px;
  color: #909399;
}

.message-topic {
  font-size: 13px;
  color: #606266;
  font-weight: bold;
}

.message-content {
  font-size: 12px;
  color: #303133;
}

.message-content pre {
  margin: 0;
  font-family: 'Courier New', monospace;
  white-space: pre-wrap;
  word-break: break-all;
}

.empty-messages {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
}

.statistics-content {
  max-height: 400px;
  overflow-y: auto;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #F0F0F0;
}

.stat-label {
  color: #606266;
  font-size: 14px;
}

.stat-value {
  color: #303133;
  font-weight: bold;
  font-size: 14px;
}

.cache-info {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #E4E7ED;
}

.cache-info h4 {
  margin: 0 0 15px 0;
  color: #303133;
  font-size: 16px;
}

.message-history-content {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.history-filters {
  margin-bottom: 20px;
  padding: 10px;
  background-color: #F5F7FA;
  border-radius: 4px;
}

.history-actions {
  display: flex;
  gap: 10px;
}

.history-stats {
  margin-bottom: 20px;
  padding: 10px;
  background-color: #F5F7FA;
  border-radius: 4px;
}

.stat-card {
  text-align: center;
}

.stat-number {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 5px;
}

.history-messages {
  flex: 1;
  overflow-y: auto;
  border: 1px solid #EBEEF5;
  border-radius: 4px;
  padding: 10px;
}

.payload-content pre {
  margin: 0;
  font-family: 'Courier New', monospace;
  white-space: pre-wrap;
  word-break: break-all;
}

.empty-history {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
}

.message-detail-dialog .el-message-box__content {
  padding: 20px;
}
</style> 