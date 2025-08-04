<template>
  <div class="statistics">
    <el-card class="page-card">
      <template #header>
        <div class="card-header">
          <h2>📊 数据统计</h2>
        </div>
      </template>
      
      <!-- 时间选择器 -->
      <div class="time-selector">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          @change="handleDateChange"
        />
        <el-button type="primary" @click="refreshData">刷新数据</el-button>
      </div>
      
      <!-- 统计概览 -->
      <el-row :gutter="20" class="overview-row">
        <el-col :xs="24" :sm="12" :lg="6" v-for="item in overviewData" :key="item.key">
          <el-card class="overview-card" shadow="hover">
            <div class="overview-content">
              <div class="overview-icon" :style="{ backgroundColor: item.color }">
                <IconComponent :name="item.icon" :size="24" color="white" />
              </div>
              <div class="overview-info">
                <h3 class="overview-value">{{ item.value }}</h3>
                <p class="overview-title">{{ item.title }}</p>
                <div class="overview-trend" :class="item.trend > 0 ? 'trend-up' : 'trend-down'">
                  <span>比昨日{{ item.trend > 0 ? '增长' : '下降' }} {{ Math.abs(item.trend) }}%</span>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
      
      <!-- 图表区域 -->
      <el-row :gutter="20" class="charts-section">
        <!-- 会员增长趋势 -->
        <el-col :xs="24" :lg="12">
          <el-card class="chart-card">
            <template #header>
              <h3>会员增长趋势</h3>
            </template>
            <v-chart :option="memberGrowthOption" class="chart" />
          </el-card>
        </el-col>

        <!-- 收入趋势 -->
        <el-col :xs="24" :lg="12">
          <el-card class="chart-card">
            <template #header>
              <h3>收入趋势分析</h3>
            </template>
            <v-chart :option="revenueChartOption" class="chart" />
          </el-card>
        </el-col>
      </el-row>

      <!-- 第二行图表 -->
      <el-row :gutter="20" class="charts-section">
        <!-- 充值类型分布 -->
        <el-col :xs="24" :lg="12">
          <el-card class="chart-card">
            <template #header>
              <h3>充值类型分布</h3>
            </template>
            <v-chart :option="rechargeDistributionOption" class="chart" />
          </el-card>
        </el-col>

        <!-- 时段统计 -->
        <el-col :xs="24" :lg="12">
          <el-card class="chart-card">
            <template #header>
              <h3>使用时段统计</h3>
            </template>
            <v-chart :option="timeSlotOption" class="chart" />
          </el-card>
        </el-col>
      </el-row>
      
      <!-- 详细统计表格 -->
      <el-card class="table-card">
        <template #header>
          <h3>详细统计数据</h3>
        </template>
        <el-table :data="detailData" stripe>
          <el-table-column prop="date" label="日期" />
          <el-table-column prop="newMembers" label="新增会员" />
          <el-table-column prop="activeMembers" label="活跃会员" />
          <el-table-column prop="revenue" label="收入 (¥)" />
          <el-table-column prop="rechargeCount" label="充值次数" />
          <el-table-column prop="avgDuration" label="平均时长 (分钟)" />
        </el-table>
      </el-card>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart, BarChart, PieChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent
} from 'echarts/components'
import VChart from 'vue-echarts'
import IconComponent from '@/components/IconComponent.vue'

// 注册ECharts组件
use([
  CanvasRenderer,
  LineChart,
  BarChart,
  PieChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent
])

const dateRange = ref([])

// 概览数据
const overviewData = ref([
  {
    key: 'totalMembers',
    title: '总会员数',
    value: '1,234',
    icon: 'User',
    color: '#ff1493',
    trend: 12
  },
  {
    key: 'todayRevenue',
    title: '今日收入',
    value: '¥5,280',
    icon: 'Money',
    color: '#ff69b4',
    trend: 8
  },
  {
    key: 'activeRate',
    title: '活跃率',
    value: '68.5%',
    icon: 'TrendCharts',
    color: '#dc143c',
    trend: 5
  },
  {
    key: 'satisfaction',
    title: '满意度',
    value: '4.8/5',
    icon: 'Star',
    color: '#b22222',
    trend: -2
  }
])

// 会员增长趋势图
const memberGrowthOption = ref({
  tooltip: {
    trigger: 'axis',
    backgroundColor: 'rgba(0,0,0,0.8)',
    borderColor: '#ff1493',
    textStyle: { color: '#fff' }
  },
  xAxis: {
    type: 'category',
    data: ['1月', '2月', '3月', '4月', '5月', '6月'],
    axisLine: { lineStyle: { color: '#404040' } },
    axisLabel: { color: '#cccccc' }
  },
  yAxis: {
    type: 'value',
    axisLine: { lineStyle: { color: '#404040' } },
    axisLabel: { color: '#cccccc' },
    splitLine: { lineStyle: { color: '#404040' } }
  },
  series: [{
    name: '新增会员',
    type: 'line',
    data: [150, 180, 220, 280, 320, 380],
    itemStyle: { color: '#ff1493' },
    lineStyle: { width: 3 },
    areaStyle: {
      color: {
        type: 'linear',
        x: 0, y: 0, x2: 0, y2: 1,
        colorStops: [
          { offset: 0, color: 'rgba(255, 20, 147, 0.3)' },
          { offset: 1, color: 'rgba(255, 20, 147, 0.05)' }
        ]
      }
    }
  }]
})

// 收入趋势图
const revenueChartOption = ref({
  tooltip: {
    trigger: 'axis',
    backgroundColor: 'rgba(0,0,0,0.8)',
    borderColor: '#ff1493',
    textStyle: { color: '#fff' }
  },
  xAxis: {
    type: 'category',
    data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    axisLine: { lineStyle: { color: '#404040' } },
    axisLabel: { color: '#cccccc' }
  },
  yAxis: {
    type: 'value',
    axisLine: { lineStyle: { color: '#404040' } },
    axisLabel: { color: '#cccccc' },
    splitLine: { lineStyle: { color: '#404040' } }
  },
  series: [{
    name: '收入',
    type: 'bar',
    data: [2800, 3200, 2900, 3500, 4200, 4800, 3900],
    itemStyle: {
      color: {
        type: 'linear',
        x: 0, y: 0, x2: 0, y2: 1,
        colorStops: [
          { offset: 0, color: '#ff1493' },
          { offset: 1, color: '#ff69b4' }
        ]
      }
    }
  }]
})

// 充值类型分布
const rechargeDistributionOption = ref({
  tooltip: {
    trigger: 'item',
    backgroundColor: 'rgba(0,0,0,0.8)',
    borderColor: '#ff1493',
    textStyle: { color: '#fff' }
  },
  legend: {
    orient: 'vertical',
    left: 'left',
    textStyle: { color: '#cccccc' }
  },
  series: [{
    name: '充值类型',
    type: 'pie',
    radius: '50%',
    data: [
      { value: 1048, name: '按分钟计时' },
      { value: 735, name: '周卡' },
      { value: 580, name: '月卡' },
      { value: 484, name: '年卡' }
    ],
    itemStyle: {
      color: (params) => {
        const colors = ['#ff1493', '#ff69b4', '#dc143c', '#b22222']
        return colors[params.dataIndex]
      }
    }
  }]
})

// 时段统计数据
const timeSlotOption = ref({
  tooltip: {
    trigger: 'axis',
    backgroundColor: 'rgba(0,0,0,0.8)',
    borderColor: '#ff1493',
    textStyle: { color: '#fff' }
  },
  xAxis: {
    type: 'category',
    data: ['6:00', '8:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'],
    axisLine: { lineStyle: { color: '#404040' } },
    axisLabel: { color: '#cccccc' }
  },
  yAxis: {
    type: 'value',
    axisLine: { lineStyle: { color: '#404040' } },
    axisLabel: { color: '#cccccc' },
    splitLine: { lineStyle: { color: '#404040' } }
  },
  series: [{
    name: '使用人数',
    type: 'bar',
    data: [20, 35, 45, 60, 55, 70, 85, 90, 65],
    itemStyle: {
      color: {
        type: 'linear',
        x: 0, y: 0, x2: 0, y2: 1,
        colorStops: [
          { offset: 0, color: '#ff1493' },
          { offset: 1, color: '#ff69b4' }
        ]
      }
    }
  }]
})

// 详细数据表格
const detailData = ref([
  {
    date: '2024-01-01',
    newMembers: 15,
    activeMembers: 128,
    revenue: 3420,
    rechargeCount: 25,
    avgDuration: 85
  },
  {
    date: '2024-01-02',
    newMembers: 12,
    activeMembers: 135,
    revenue: 3890,
    rechargeCount: 28,
    avgDuration: 92
  },
  {
    date: '2024-01-03',
    newMembers: 18,
    activeMembers: 142,
    revenue: 4250,
    rechargeCount: 32,
    avgDuration: 88
  }
])

const handleDateChange = (dates) => {
  console.log('选择的日期范围:', dates)
  ElMessage.info('日期范围已更新')
}

const refreshData = () => {
  ElMessage.success('数据已刷新')
}

onMounted(() => {
  // 设置默认日期范围（最近30天）
  const end = new Date()
  const start = new Date()
  start.setTime(start.getTime() - 3600 * 1000 * 24 * 30)
  dateRange.value = [start, end]
})
</script>

<style lang="scss" scoped>
.statistics {
  .page-card {
    margin-bottom: 20px;
  }
  
  .card-header {
    h2 {
      margin: 0;
      color: var(--bp-text-primary);
    }
  }
  
  .time-selector {
    margin-bottom: 20px;
    display: flex;
    gap: 10px;
    align-items: center;
  }
  
  .overview-row {
    margin-bottom: 20px;
  }
  
  .overview-card {
    margin-bottom: 20px;
    
    .overview-content {
      display: flex;
      align-items: center;
      
      .overview-icon {
        width: 60px;
        height: 60px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 16px;
        
        .el-icon {
          color: white;
        }
      }
      
      .overview-info {
        flex: 1;
        
        .overview-value {
          font-size: 24px;
          font-weight: bold;
          margin: 0 0 4px 0;
          color: var(--bp-text-primary);
        }
        
        .overview-title {
          font-size: 14px;
          color: var(--bp-text-secondary);
          margin: 0 0 8px 0;
        }
        
        .overview-trend {
          display: flex;
          align-items: center;
          font-size: 12px;
          
          &.trend-up {
            color: #67c23a;
          }
          
          &.trend-down {
            color: #f56c6c;
          }
        }
      }
    }
  }
  
  .charts-section {
    margin-bottom: 20px;
  }
  
  .chart-card {
    margin-bottom: 20px;
    
    .chart {
      height: 350px;
    }
  }
  
  .table-card {
    .el-table {
      background-color: transparent;
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .statistics {
    .overview-content {
      flex-direction: column;
      text-align: center;
      
      .overview-icon {
        margin-right: 0;
        margin-bottom: 12px;
      }
    }
    
    .chart {
      height: 250px !important;
    }
    
    .time-selector {
      flex-direction: column;
      align-items: stretch;
    }
  }
}
</style> 