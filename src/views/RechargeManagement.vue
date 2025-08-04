<template>
  <div class="recharge-management">
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card class="stats-card">
          <div class="stats-content">
            <div class="stats-icon total">
              <el-icon><Money /></el-icon>
            </div>
            <div class="stats-info">
              <div class="stats-value">¥{{ stats.totalRevenue || '0.00' }}</div>
              <div class="stats-label">总收入</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stats-card">
          <div class="stats-content">
            <div class="stats-icon today">
              <el-icon><Coin /></el-icon>
            </div>
            <div class="stats-info">
              <div class="stats-value">¥{{ stats.todayRevenue || '0.00' }}</div>
              <div class="stats-label">今日收入</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stats-card">
          <div class="stats-content">
            <div class="stats-icon month">
              <el-icon><TrendCharts /></el-icon>
            </div>
            <div class="stats-info">
              <div class="stats-value">¥{{ stats.monthRevenue || '0.00' }}</div>
              <div class="stats-label">本月收入</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stats-card">
          <div class="stats-content">
            <div class="stats-icon count">
              <el-icon><DocumentCopy /></el-icon>
            </div>
            <div class="stats-info">
              <div class="stats-value">{{ pagination.total }}</div>
              <div class="stats-label">充值记录</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 充值记录表格 -->
    <el-card class="page-card">
      <template #header>
        <div class="card-header">
          <h2>充值记录管理</h2>
        </div>
      </template>

      <!-- 搜索区域 -->
      <div class="search-area">
        <el-form :model="searchForm" inline>
          <el-form-item label="会员编号">
            <el-input 
              v-model="searchForm.memberNumber" 
              placeholder="请输入会员编号" 
              clearable 
              style="width: 200px" 
            />
          </el-form-item>
          <el-form-item label="充值类型">
            <el-select 
              v-model="searchForm.rechargeType" 
              placeholder="请选择充值类型" 
              clearable 
              style="width: 150px"
            >
              <el-option label="计时（余额）" value="TIMING" />
              <el-option label="次卡" value="TIMES" />
              <el-option label="月卡" value="MONTHLY" />
              <el-option label="季卡" value="QUARTERLY" />
              <el-option label="年卡" value="YEARLY" />
              <el-option label="大客户" value="GROUP_PACKAGE" />
              <el-option label="私教" value="TRAINER" />
            </el-select>
          </el-form-item>
          <el-form-item label="支付状态">
            <el-select 
              v-model="searchForm.paymentStatus" 
              placeholder="请选择支付状态" 
              clearable 
              style="width: 150px"
            >
              <el-option label="待支付" :value="0" />
              <el-option label="已支付" :value="1" />
              <el-option label="已退款" :value="2" />
            </el-select>
          </el-form-item>
          <el-form-item label="创建时间">
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              style="width: 300px"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch" :icon="Search">搜索</el-button>
            <el-button @click="handleReset" :icon="Refresh">重置</el-button>
            <el-button type="success" @click="fetchStats" :icon="TrendCharts">刷新统计</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 数据表格 -->
      <el-table 
        :data="rechargeList" 
        v-loading="loading" 
        stripe 
        height="500"
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="会员信息" width="180">
          <template #default="{ row }">
            <div>
              <div style="font-weight: 600;">{{ row.memberName || '-' }}</div>
              <div style="color: #666; font-size: 12px;">{{ row.memberPhone || '-' }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="orderNo" label="订单号" width="180" />
        <el-table-column label="充值类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getRechargeTypeTag(row.rechargeType)">
              {{ getRechargeTypeText(row.rechargeType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="充值金额" width="100">
          <template #default="{ row }">
            <div style="font-weight: 600; color: #e91e63;">¥{{ row.amount }}</div>
          </template>
        </el-table-column>
        <el-table-column label="支付方式" width="100">
          <template #default="{ row }">
            <el-tag :type="getPaymentMethodTag(row.paymentMethod)" size="small">
              {{ getPaymentMethodText(row.paymentMethod) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="支付状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getPaymentStatusTag(row.paymentStatus)">
              {{ getPaymentStatusText(row.paymentStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="adminName" label="操作员" width="120" />
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button 
              type="primary" 
              size="small" 
              @click="handleViewDetail(row)"
              :icon="View"
            >
              详情
            </el-button>
            <el-button 
              v-if="row.paymentStatus === 1" 
              type="warning" 
              size="small" 
              @click="handleRefund(row)"
              :icon="RefreshRight"
            >
              退款
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="fetchRechargeList"
          @current-change="fetchRechargeList"
        />
      </div>
    </el-card>

    <!-- 详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="充值记录详情" width="600px">
      <div v-if="currentRecord" class="detail-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="订单号">{{ currentRecord.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="会员信息">
            {{ currentRecord.memberName || '-' }} ({{ currentRecord.memberPhone || '-' }})
          </el-descriptions-item>
          <el-descriptions-item label="充值类型">
            <el-tag :type="getRechargeTypeTag(currentRecord.rechargeType)">
              {{ getRechargeTypeText(currentRecord.rechargeType) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="充值金额">
            <span style="font-weight: 600; color: #e91e63;">¥{{ currentRecord.amount }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="支付方式">
            <el-tag :type="getPaymentMethodTag(currentRecord.paymentMethod)" size="small">
              {{ getPaymentMethodText(currentRecord.paymentMethod) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="支付状态">
            <el-tag :type="getPaymentStatusTag(currentRecord.paymentStatus)">
              {{ getPaymentStatusText(currentRecord.paymentStatus) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="操作员">{{ currentRecord.adminName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ currentRecord.createTime }}</el-descriptions-item>
          <el-descriptions-item label="更新时间">{{ currentRecord.updateTime }}</el-descriptions-item>
          <el-descriptions-item label="备注说明" :span="2">
            {{ currentRecord.description || '-' }}
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Money, Coin, TrendCharts, DocumentCopy, Search, Refresh, 
  View, RefreshRight 
} from '@element-plus/icons-vue'
import { rechargeApi } from '@/api/recharge'

const loading = ref(false)
const rechargeList = ref([])
const stats = ref({})
const dateRange = ref([])

const searchForm = reactive({
  memberNumber: '',
  rechargeType: '',
  paymentStatus: null
})

const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 对话框控制
const detailDialogVisible = ref(false)
const currentRecord = ref(null)

// 获取充值记录列表
const fetchRechargeList = async () => {
  loading.value = true
  try {
    const params = {
      current: pagination.current,
      size: pagination.size,
      ...searchForm
    }
    
    // 处理日期范围
    if (dateRange.value && dateRange.value.length === 2) {
      params.startTime = dateRange.value[0]
      params.endTime = dateRange.value[1]
    }
    
    // 清空为空字符串的参数
    Object.keys(params).forEach(key => {
      if (params[key] === '') {
        delete params[key]
      }
    })

    const response = await rechargeApi.getPage(params)
    if (response.code === 200) {
      rechargeList.value = response.data.records || []
      pagination.total = response.data.total || 0
    } else {
      ElMessage.error(response.message || '获取充值记录列表失败')
    }
  } catch (error) {
    console.error('获取充值记录列表失败:', error)
    ElMessage.error('获取充值记录列表失败')
  } finally {
    loading.value = false
  }
}

// 获取统计数据
const fetchStats = async () => {
  try {
    const response = await rechargeApi.getRevenueStats()
    if (response.code === 200) {
      stats.value = response.data
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

// 搜索
const handleSearch = () => {
  pagination.current = 1
  fetchRechargeList()
}

// 重置
const handleReset = () => {
  Object.keys(searchForm).forEach(key => {
    if (key === 'paymentStatus') {
      searchForm[key] = null
    } else {
      searchForm[key] = ''
    }
  })
  dateRange.value = []
  handleSearch()
}

// 查看详情
const handleViewDetail = (row) => {
  currentRecord.value = row
  detailDialogVisible.value = true
}

// 退款
const handleRefund = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要对订单 ${row.orderNo} 进行退款吗？退款后会回退会员相应的充值时间。`,
      '确认退款',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    
    const response = await rechargeApi.refund(row.id)
    if (response.code === 200) {
      ElMessage.success('退款成功')
      fetchRechargeList()
      fetchStats()
    } else {
      ElMessage.error(response.message || '退款失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('退款失败:', error)
      ElMessage.error('退款失败')
    }
  }
}

// 工具函数
const getRechargeTypeText = (type) => {
  const typeMap = {
    'TIMING': '计时（余额）',
    'TIMES': '次卡',
    'MONTHLY': '月卡',
    'QUARTERLY': '季卡',
    'YEARLY': '年卡',
    'GROUP_PACKAGE': '大客户',
    'TRAINER': '私教'
  }
  return typeMap[type] || type
}

const getRechargeTypeTag = (type) => {
  const typeMap = {
    'TIMING': 'info',
    'TIMES': 'primary',
    'MONTHLY': 'success',
    'QUARTERLY': 'warning',
    'YEARLY': 'danger',
    'GROUP_PACKAGE': 'primary',
    'TRAINER': 'danger'
  }
  return typeMap[type] || 'info'
}



const getPaymentMethodText = (method) => {
  const methodMap = {
    'CASH': '现金',
    'ALIPAY': '支付宝',
    'WECHAT': '微信',
    'CARD': '银行卡'
  }
  return methodMap[method] || method
}

const getPaymentMethodTag = (method) => {
  const tagMap = {
    'CASH': 'success',
    'ALIPAY': 'primary',
    'WECHAT': 'success',
    'CARD': 'warning'
  }
  return tagMap[method] || 'info'
}

const getPaymentStatusText = (status) => {
  const statusMap = {
    0: '待支付',
    1: '已支付',
    2: '已退款'
  }
  return statusMap[status] || '未知'
}

const getPaymentStatusTag = (status) => {
  const tagMap = {
    0: 'warning',
    1: 'success',
    2: 'danger'
  }
  return tagMap[status] || 'info'
}

// 生命周期
onMounted(() => {
  fetchRechargeList()
  fetchStats()
})
</script>

<style lang="scss" scoped>
.recharge-management {
  .stats-cards {
    margin-bottom: 20px;
  }
  
  .stats-card {
    .stats-content {
      display: flex;
      align-items: center;
      
      .stats-icon {
        width: 60px;
        height: 60px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 16px;
        font-size: 24px;
        color: white;
        
        &.total {
          background: linear-gradient(45deg, #e91e63, #f06292);
        }
        
        &.today {
          background: linear-gradient(45deg, #4caf50, #81c784);
        }
        
        &.month {
          background: linear-gradient(45deg, #ff9800, #ffb74d);
        }
        
        &.count {
          background: linear-gradient(45deg, #2196f3, #64b5f6);
        }
      }
      
      .stats-info {
        .stats-value {
          font-size: 24px;
          font-weight: 600;
          color: #333;
          margin-bottom: 4px;
        }
        
        .stats-label {
          font-size: 14px;
          color: #666;
        }
      }
    }
  }
  
  .page-card {
    margin: 20px;
  }
  
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    
    h2 {
      margin: 0;
      color: #e91e63;
    }
  }
  
  .search-area {
    margin-bottom: 20px;
    padding: 20px;
    background: #f8f9fa;
    border-radius: 8px;
  }
  
  .pagination {
    margin-top: 20px;
    display: flex;
    justify-content: center;
  }
  
  .detail-content {
    padding: 20px;
  }
}

:deep(.el-table) {
  .el-table__row {
    transition: all 0.3s ease;
  }
  
  .el-table__row:hover {
    background-color: #fafafa;
  }
}

:deep(.el-card__header) {
  border-bottom: 2px solid #e91e63;
}
</style> 