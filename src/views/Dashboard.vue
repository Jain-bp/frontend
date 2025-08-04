<template>
  <div class="dashboard">
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :xs="24" :sm="12" :md="6" v-for="stat in stats" :key="stat.title">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-icon" :style="{ backgroundColor: stat.color }">
              <el-icon :size="24">
                <component :is="stat.icon" />
              </el-icon>
            </div>
            <div class="stat-info">
              <h3 class="stat-value">{{ stat.value }}</h3>
              <p class="stat-title">{{ stat.title }}</p>
              <div class="stat-trend" :class="stat.trend > 0 ? 'trend-up' : 'trend-down'">
                <el-icon>
                  <component :is="stat.trend > 0 ? 'TrendCharts' : 'Minus'" />
                </el-icon>
                <span>{{ Math.abs(stat.trend) }}%</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="charts-row">
      <!-- 会员增长趋势 -->
      <el-col :xs="24" :lg="12">
        <el-card class="chart-card">
          <template #header>
            <h3>会员增长趋势</h3>
          </template>
          <v-chart :option="memberTrendOption" class="chart" />
        </el-card>
      </el-col>

      <!-- 收入统计 -->
      <el-col :xs="24" :lg="12">
        <el-card class="chart-card">
          <template #header>
            <h3>收入统计</h3>
          </template>
          <v-chart :option="revenueOption" class="chart" />
        </el-card>
      </el-col>
    </el-row>

    <!-- 充值类型分布 -->
    <el-row :gutter="20">
      <el-col :xs="24" :lg="12">
        <el-card class="chart-card">
          <template #header>
            <h3>充值类型分布</h3>
          </template>
          <v-chart :option="rechargeTypeOption" class="chart" />
        </el-card>
      </el-col>

      <!-- 最近活动 -->
      <el-col :xs="24" :lg="12">
        <el-card class="activity-card">
          <template #header>
            <h3>最近活动</h3>
          </template>
          <div class="activity-list">
            <div v-for="activity in recentActivities" :key="activity.id" class="activity-item">
              <div class="activity-icon">
                <el-icon :style="{ color: activity.color }">
                  <component :is="activity.icon" />
                </el-icon>
              </div>
              <div class="activity-content">
                <p class="activity-text">{{ activity.text }}</p>
                <span class="activity-time">{{ activity.time }}</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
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

// 统计数据
const stats = ref([
  {
    title: '总会员数',
    value: '1,234',
    icon: 'UserFilled',
    color: '#ff1493',
    trend: 12
  },
  {
    title: '活跃会员',
    value: '856',
    icon: 'User',
    color: '#ff69b4',
    trend: 8
  },
  {
    title: '今日收入',
    value: '¥3,420',
    icon: 'Money',
    color: '#dc143c',
    trend: 15
  },
  {
    title: '本月收入',
    value: '¥89,560',
    icon: 'TrendCharts',
    color: '#b22222',
    trend: -3
  }
])

// 会员增长趋势图配置
const memberTrendOption = ref({
  tooltip: {
    trigger: 'axis',
    backgroundColor: 'rgba(0,0,0,0.8)',
    borderColor: '#ff1493',
    textStyle: {
      color: '#fff'
    }
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '3%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: ['1月', '2月', '3月', '4月', '5月', '6月'],
    axisLine: {
      lineStyle: {
        color: '#404040'
      }
    },
    axisLabel: {
      color: '#cccccc'
    }
  },
  yAxis: {
    type: 'value',
    axisLine: {
      lineStyle: {
        color: '#404040'
      }
    },
    axisLabel: {
      color: '#cccccc'
    },
    splitLine: {
      lineStyle: {
        color: '#404040'
      }
    }
  },
  series: [
    {
      name: '新增会员',
      type: 'line',
      data: [150, 180, 220, 280, 320, 380],
      itemStyle: {
        color: '#ff1493'
      },
      lineStyle: {
        width: 3
      },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(255, 20, 147, 0.3)' },
            { offset: 1, color: 'rgba(255, 20, 147, 0.05)' }
          ]
        }
      }
    }
  ]
})

// 收入统计图配置
const revenueOption = ref({
  tooltip: {
    trigger: 'axis',
    backgroundColor: 'rgba(0,0,0,0.8)',
    borderColor: '#ff1493',
    textStyle: {
      color: '#fff'
    }
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '3%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    axisLine: {
      lineStyle: {
        color: '#404040'
      }
    },
    axisLabel: {
      color: '#cccccc'
    }
  },
  yAxis: {
    type: 'value',
    axisLine: {
      lineStyle: {
        color: '#404040'
      }
    },
    axisLabel: {
      color: '#cccccc'
    },
    splitLine: {
      lineStyle: {
        color: '#404040'
      }
    }
  },
  series: [
    {
      name: '收入',
      type: 'bar',
      data: [2800, 3200, 2900, 3500, 4200, 4800, 3900],
      itemStyle: {
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: '#ff1493' },
            { offset: 1, color: '#ff69b4' }
          ]
        }
      }
    }
  ]
})

// 充值类型分布图配置
const rechargeTypeOption = ref({
  tooltip: {
    trigger: 'item',
    backgroundColor: 'rgba(0,0,0,0.8)',
    borderColor: '#ff1493',
    textStyle: {
      color: '#fff'
    }
  },
  legend: {
    orient: 'vertical',
    left: 'left',
    textStyle: {
      color: '#cccccc'
    }
  },
  series: [
    {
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
      },
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(255, 20, 147, 0.5)'
        }
      }
    }
  ]
})

// 最近活动数据
const recentActivities = ref([
  {
    id: 1,
    icon: 'UserFilled',
    color: '#ff1493',
    text: '新会员 张小美 注册成功',
    time: '5分钟前'
  },
  {
    id: 2,
    icon: 'Money',
    color: '#ff69b4',
    text: '会员 李健身 充值月卡 ¥299',
    time: '15分钟前'
  },
  {
    id: 3,
    icon: 'CreditCard',
    color: '#dc143c',
    text: '会员 王运动 充值按分钟 ¥100',
    time: '30分钟前'
  },
  {
    id: 4,
    icon: 'Timer',
    color: '#b22222',
    text: '会员 刘跑步 开始健身',
    time: '1小时前'
  }
])

onMounted(() => {
  // 可以在这里加载实际数据
})
</script>

<style lang="scss" scoped>
.dashboard {
  .stats-row {
    margin-bottom: 20px;
  }
  
  .stat-card {
    margin-bottom: 20px;
    
    .stat-content {
      display: flex;
      align-items: center;
      
      .stat-icon {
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
      
      .stat-info {
        flex: 1;
        
        .stat-value {
          font-size: 24px;
          font-weight: bold;
          margin: 0 0 4px 0;
          color: var(--bp-text-primary);
        }
        
        .stat-title {
          font-size: 14px;
          color: var(--bp-text-secondary);
          margin: 0 0 8px 0;
        }
        
        .stat-trend {
          display: flex;
          align-items: center;
          font-size: 12px;
          
          &.trend-up {
            color: var(--bp-success);
          }
          
          &.trend-down {
            color: var(--bp-danger);
          }
          
          .el-icon {
            margin-right: 4px;
          }
        }
      }
    }
  }
  
  .charts-row {
    margin-bottom: 20px;
  }
  
  .chart-card {
    margin-bottom: 20px;
    
    .chart {
      height: 350px;
    }
  }
  
  .activity-card {
    .activity-list {
      .activity-item {
        display: flex;
        align-items: center;
        padding: 12px 0;
        border-bottom: 1px solid var(--bp-border);
        
        &:last-child {
          border-bottom: none;
        }
        
        .activity-icon {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background-color: var(--bp-bg-tertiary);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 12px;
        }
        
        .activity-content {
          flex: 1;
          
          .activity-text {
            margin: 0 0 4px 0;
            color: var(--bp-text-primary);
            font-size: 14px;
          }
          
          .activity-time {
            font-size: 12px;
            color: var(--bp-text-secondary);
          }
        }
      }
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .dashboard {
    .stat-content {
      flex-direction: column;
      text-align: center;
      
      .stat-icon {
        margin-right: 0;
        margin-bottom: 12px;
      }
    }
    
    .chart {
      height: 250px !important;
    }
  }
}
</style> 