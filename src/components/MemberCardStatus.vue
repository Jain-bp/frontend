<template>
  <div class="member-card-status">
    <el-card class="card-info" shadow="hover">
      <template #header>
        <div class="card-header">
          <h3>{{ member.name }} 的卡状态</h3>
          <el-tag :type="priorityTagType" size="large">
            {{ priorityCardText }}
          </el-tag>
        </div>
      </template>

      <div class="card-content">
        <!-- 次卡状态 -->
        <div class="card-item" v-if="cardStatus.timesCardRemaining > 0">
          <div class="card-icon times-card">
            <el-icon><Medal /></el-icon>
          </div>
          <div class="card-details">
            <div class="card-name">次卡</div>
            <div class="card-value">剩余 {{ cardStatus.timesCardRemaining }} 次</div>
            <el-tag type="primary" size="small">优先级最高</el-tag>
          </div>
        </div>

        <!-- 周卡状态 -->
        <div class="card-item" v-if="cardStatus.hasValidWeekCard">
          <div class="card-icon week-card">
            <el-icon><Calendar /></el-icon>
          </div>
          <div class="card-details">
            <div class="card-name">周卡</div>
            <div class="card-value">
              到期时间：{{ formatDate(cardStatus.weekCardExpireTime) }}
            </div>
            <el-tag type="warning" size="small">有效</el-tag>
          </div>
        </div>

        <!-- 月卡状态 -->
        <div class="card-item" v-if="cardStatus.hasValidMonthCard">
          <div class="card-icon month-card">
            <el-icon><Calendar /></el-icon>
          </div>
          <div class="card-details">
            <div class="card-name">月卡</div>
            <div class="card-value">
              到期时间：{{ formatDate(cardStatus.monthCardExpireTime) }}
            </div>
            <el-tag type="success" size="small">有效</el-tag>
          </div>
        </div>

        <!-- 年卡状态 -->
        <div class="card-item" v-if="cardStatus.hasValidYearCard">
          <div class="card-icon year-card">
            <el-icon><Trophy /></el-icon>
          </div>
          <div class="card-details">
            <div class="card-name">年卡</div>
            <div class="card-value">
              到期时间：{{ formatDate(cardStatus.yearCardExpireTime) }}
            </div>
            <el-tag type="danger" size="small">有效</el-tag>
          </div>
        </div>

        <!-- 分钟卡状态 -->
        <div class="card-item" v-if="cardStatus.remainingMinutes > 0">
          <div class="card-icon minute-card">
            <el-icon><Timer /></el-icon>
          </div>
          <div class="card-details">
            <div class="card-name">分钟卡</div>
            <div class="card-value">剩余 {{ cardStatus.remainingMinutes }} 分钟</div>
            <el-tag type="info" size="small">按分钟计费</el-tag>
          </div>
        </div>

        <!-- 无可用卡 -->
        <div class="no-card" v-if="!cardStatus.hasValidCard">
          <el-empty description="暂无可用卡" />
        </div>
      </div>

      <!-- 到期提醒 -->
      <div class="warnings" v-if="warnings.length > 0">
        <h4>⚠️ 到期提醒</h4>
        <el-alert
          v-for="(warning, index) in warnings"
          :key="index"
          :title="warning"
          type="warning"
          :closable="false"
          show-icon
          class="warning-item"
        />
      </div>

      <!-- 操作按钮 -->
      <div class="actions">
        <el-button type="primary" @click="handleUseCard" :disabled="!cardStatus.hasValidCard">
          <el-icon><PlayOne /></el-icon>
          使用卡片
        </el-button>
        <el-button type="success" @click="handleRecharge">
          <el-icon><Plus /></el-icon>
          充值
        </el-button>
        <el-button @click="refreshStatus">
          <el-icon><Refresh /></el-icon>
          刷新状态
        </el-button>
      </div>
    </el-card>

    <!-- 使用卡对话框 -->
    <el-dialog v-model="useCardDialogVisible" title="使用卡片" width="400px">
      <el-form :model="useCardForm" label-width="80px">
        <el-form-item label="使用时长">
          <el-input-number 
            v-model="useCardForm.usageMinutes" 
            :min="1" 
            :max="300"
            placeholder="请输入使用分钟数"
          />
          <span class="ml-2">分钟</span>
        </el-form-item>
        <el-form-item label="使用说明">
          <el-input 
            v-model="useCardForm.description" 
            placeholder="请输入使用说明"
          />
        </el-form-item>
        <el-form-item label="当前优先">
          <el-tag :type="priorityTagType">{{ priorityCardText }}</el-tag>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="useCardDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmUseCard" :loading="using">确认使用</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Medal, Calendar, Trophy, Timer, PlayOne, Plus, Refresh } from '@element-plus/icons-vue'
import { memberCardApi } from '@/api/memberCard'

const props = defineProps({
  member: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['refresh', 'recharge'])

const loading = ref(false)
const using = ref(false)
const useCardDialogVisible = ref(false)
const cardStatus = ref({})
const warnings = ref([])

const useCardForm = reactive({
  usageMinutes: 60,
  description: '健身房训练'
})

// 计算属性
const priorityCardText = computed(() => {
  const typeMap = {
    'TIMES': '次卡优先',
    'WEEK': '周卡优先',
    'MONTH': '月卡优先',
    'YEAR': '年卡优先',
    'MINUTE': '按分钟计费'
  }
  return typeMap[cardStatus.value.priorityCardType] || '无可用卡'
})

const priorityTagType = computed(() => {
  const typeMap = {
    'TIMES': 'primary',
    'WEEK': 'warning',
    'MONTH': 'success',
    'YEAR': 'danger',
    'MINUTE': 'info'
  }
  return typeMap[cardStatus.value.priorityCardType] || 'info'
})

// 获取卡状态
const fetchCardStatus = async () => {
  loading.value = true
  try {
    const [statusResponse, warningsResponse] = await Promise.all([
      memberCardApi.getCardStatus(props.member.id),
      memberCardApi.getExpiryWarnings(props.member.id)
    ])
    
    if (statusResponse.code === 200) {
      cardStatus.value = statusResponse.data
    }
    
    if (warningsResponse.code === 200) {
      warnings.value = warningsResponse.data
    }
  } catch (error) {
    console.error('获取卡状态失败:', error)
    ElMessage.error('获取卡状态失败')
  } finally {
    loading.value = false
  }
}

// 刷新状态
const refreshStatus = () => {
  fetchCardStatus()
}

// 使用卡片
const handleUseCard = () => {
  useCardDialogVisible.value = true
}

const confirmUseCard = async () => {
  using.value = true
  try {
    const response = await memberCardApi.useCard(props.member.id, useCardForm)
    if (response.code === 200) {
      ElMessage.success(response.data.description || '使用成功')
      useCardDialogVisible.value = false
      fetchCardStatus()
      emit('refresh')
    } else {
      ElMessage.error(response.message || '使用失败')
    }
  } catch (error) {
    console.error('使用卡片失败:', error)
    ElMessage.error('使用卡片失败')
  } finally {
    using.value = false
  }
}

// 充值
const handleRecharge = () => {
  emit('recharge', props.member)
}

// 格式化日期
const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN')
}

// 生命周期
onMounted(() => {
  fetchCardStatus()
})

// 暴露方法
defineExpose({
  refreshStatus
})
</script>

<style lang="scss" scoped>
.member-card-status {
  .card-info {
    margin-bottom: 20px;
  }
  
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    
    h3 {
      margin: 0;
      color: #e91e63;
    }
  }
  
  .card-content {
    min-height: 200px;
  }
  
  .card-item {
    display: flex;
    align-items: center;
    padding: 15px 0;
    border-bottom: 1px solid #f0f0f0;
    
    &:last-child {
      border-bottom: none;
    }
  }
  
  .card-icon {
    width: 50px;
    height: 50px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 15px;
    font-size: 24px;
    color: white;
    
    &.times-card {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }
    
    &.week-card {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
    }
    
    &.month-card {
      background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
    }
    
    &.year-card {
      background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
    }
    
    &.minute-card {
      background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
    }
  }
  
  .card-details {
    flex: 1;
    
    .card-name {
      font-size: 16px;
      font-weight: bold;
      color: #333;
      margin-bottom: 5px;
    }
    
    .card-value {
      font-size: 14px;
      color: #666;
      margin-bottom: 8px;
    }
  }
  
  .no-card {
    text-align: center;
    padding: 40px 0;
  }
  
  .warnings {
    margin: 20px 0;
    
    h4 {
      color: #e6a23c;
      margin-bottom: 10px;
    }
    
    .warning-item {
      margin-bottom: 10px;
    }
  }
  
  .actions {
    margin-top: 20px;
    text-align: center;
    
    .el-button {
      margin: 0 5px;
    }
  }
  
  .ml-2 {
    margin-left: 8px;
  }
}

:deep(.el-card__header) {
  border-bottom: 2px solid #e91e63;
}
</style> 