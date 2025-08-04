<template>
  <div class="statistics-fixed">
    <h2>📊 数据统计</h2>
    
    <!-- 概览卡片 -->
    <el-row :gutter="20" class="overview-row">
      <el-col :xs="24" :sm="12" :md="6" v-for="item in overviewData" :key="item.key">
        <el-card class="overview-card" shadow="hover">
          <div class="overview-content">
            <div class="overview-icon" :style="{ backgroundColor: item.color }">
              <span class="icon">{{ item.iconText }}</span>
            </div>
            <div class="overview-info">
              <h3 class="overview-value">{{ item.value }}</h3>
              <p class="overview-title">{{ item.title }}</p>
              <div class="overview-trend" :class="item.trend > 0 ? 'trend-up' : 'trend-down'">
                <span>比昨日{{ item.trend > 0 ? '↑' : '↓' }} {{ Math.abs(item.trend) }}%</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 简单表格 -->
    <el-card class="table-card">
      <template #header>
        <h3>统计数据</h3>
      </template>
      <el-table :data="tableData" stripe>
        <el-table-column prop="date" label="日期" />
        <el-table-column prop="members" label="会员数" />
        <el-table-column prop="revenue" label="收入" />
        <el-table-column prop="active" label="活跃度" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'

// 概览数据
const overviewData = ref([
  {
    key: 'totalMembers',
    title: '总会员数',
    value: '1,234',
    iconText: '👥',
    color: '#ff1493',
    trend: 12
  },
  {
    key: 'todayRevenue',
    title: '今日收入',
    value: '¥5,280',
    iconText: '💰',
    color: '#ff69b4',
    trend: 8
  },
  {
    key: 'activeRate',
    title: '活跃率',
    value: '68.5%',
    iconText: '📈',
    color: '#dc143c',
    trend: 5
  },
  {
    key: 'satisfaction',
    title: '满意度',
    value: '4.8/5',
    iconText: '⭐',
    color: '#b22222',
    trend: -2
  }
])

// 表格数据
const tableData = ref([
  {
    date: '2024-01-01',
    members: 1234,
    revenue: '¥3,420',
    active: '85%'
  },
  {
    date: '2024-01-02',
    members: 1250,
    revenue: '¥3,890',
    active: '88%'
  },
  {
    date: '2024-01-03',
    members: 1268,
    revenue: '¥4,250',
    active: '90%'
  }
])
</script>

<style lang="scss" scoped>
.statistics-fixed {
  padding: 20px;
  
  h2 {
    margin-bottom: 20px;
    color: var(--bp-text-primary);
  }
  
  .overview-row {
    margin-bottom: 30px;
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
        
        .icon {
          font-size: 24px;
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
  
  .table-card {
    h3 {
      margin: 0;
      color: var(--bp-text-primary);
    }
  }
}

// 深色主题优化
[data-theme="dark"] {
  .statistics-fixed {
    background-color: var(--bp-bg-primary);
    color: var(--bp-text-primary);
    
    h2 {
      color: var(--bp-text-primary);
    }
    
    .overview-card {
      background-color: var(--bp-bg-secondary) !important;
      border: 1px solid var(--bp-border) !important;
      
      .overview-info {
        .overview-value {
          color: var(--bp-text-primary) !important;
        }
        
        .overview-title {
          color: var(--bp-text-secondary) !important;
        }
      }
    }
    
    .table-card {
      background-color: var(--bp-bg-secondary) !important;
      border: 1px solid var(--bp-border) !important;
      
      .el-card__header {
        background-color: var(--bp-bg-tertiary) !important;
        border-bottom: 1px solid var(--bp-border) !important;
        
        h3 {
          color: var(--bp-text-primary) !important;
        }
      }
      
      .el-card__body {
        background-color: var(--bp-bg-secondary) !important;
        color: var(--bp-text-primary) !important;
      }
    }
  }
}

// 使用 :deep() 来穿透组件样式 - 深色主题
[data-theme="dark"] .statistics-fixed {
  :deep(.el-table) {
    background-color: transparent !important;
    
    .el-table__header {
      background-color: var(--bp-bg-tertiary) !important;
    }
    
    .el-table__body {
      background-color: transparent !important;
    }
    
    // 表头样式 - 使用更具体的选择器
    .el-table__header-wrapper {
      background-color: var(--bp-bg-tertiary) !important;
      
      th.el-table__cell {
        background-color: var(--bp-bg-tertiary) !important;
        color: var(--bp-text-primary) !important;
        border-bottom-color: var(--bp-border) !important;
      }
      
      th {
        background-color: var(--bp-bg-tertiary) !important;
        color: var(--bp-text-primary) !important;
        border-bottom-color: var(--bp-border) !important;
      }
    }
    
    // 表格行样式
    .el-table__row {
      background-color: var(--bp-bg-secondary) !important;
      
      td {
        background-color: var(--bp-bg-secondary) !important;
        color: var(--bp-text-primary) !important;
        border-bottom-color: var(--bp-border) !important;
      }
      
      &:hover {
        background-color: var(--bp-bg-tertiary) !important;
        
        td {
          background-color: var(--bp-bg-tertiary) !important;
        }
      }
    }
    
    // 条纹表格样式
    &.el-table--striped {
      .el-table__body {
        tr.el-table__row--striped {
          background-color: var(--bp-dark-1) !important;
          
          td {
            background-color: var(--bp-dark-1) !important;
          }
        }
      }
    }
  }
}

// 额外的强制样式覆盖 - 深色主题
[data-theme="dark"] .statistics-fixed .el-table th.el-table__cell {
  background-color: var(--bp-bg-tertiary) !important;
  color: var(--bp-text-primary) !important;
  border-bottom-color: var(--bp-border) !important;
}

[data-theme="dark"] .statistics-fixed .el-table .el-table__header-wrapper th {
  background-color: var(--bp-bg-tertiary) !important;
  color: var(--bp-text-primary) !important;
  border-bottom-color: var(--bp-border) !important;
}

// 浅色主题优化
[data-theme="light"] {
  .statistics-fixed {
    background-color: var(--bp-bg-primary);
    color: var(--bp-text-primary);
    
    h2 {
      color: var(--bp-text-primary);
    }
    
    .overview-card {
      background-color: var(--bp-bg-secondary) !important;
      border: 1px solid var(--bp-border) !important;
      
      .overview-info {
        .overview-value {
          color: var(--bp-text-primary) !important;
        }
        
        .overview-title {
          color: var(--bp-text-secondary) !important;
        }
      }
    }
    
    .table-card {
      background-color: var(--bp-bg-primary) !important;
      border: 1px solid var(--bp-border) !important;
      
      .el-card__header {
        background-color: var(--bp-bg-secondary) !important;
        border-bottom: 1px solid var(--bp-border) !important;
        
        h3 {
          color: var(--bp-text-primary) !important;
        }
      }
      
      .el-card__body {
        background-color: var(--bp-bg-primary) !important;
        color: var(--bp-text-primary) !important;
      }
    }
  }
}

// 浅色主题的表格样式
[data-theme="light"] .statistics-fixed {
  :deep(.el-table) {
    background-color: transparent !important;
    
    .el-table__header {
      background-color: var(--bp-bg-secondary) !important;
    }
    
    .el-table__body {
      background-color: transparent !important;
    }
    
    // 表头样式 - 使用更具体的选择器
    .el-table__header-wrapper {
      background-color: var(--bp-bg-secondary) !important;
      
      th.el-table__cell {
        background-color: var(--bp-bg-secondary) !important;
        color: var(--bp-text-primary) !important;
        border-bottom-color: var(--bp-border) !important;
      }
      
      th {
        background-color: var(--bp-bg-secondary) !important;
        color: var(--bp-text-primary) !important;
        border-bottom-color: var(--bp-border) !important;
      }
    }
    
    // 表格行样式
    .el-table__row {
      background-color: var(--bp-bg-primary) !important;
      
      td {
        background-color: var(--bp-bg-primary) !important;
        color: var(--bp-text-primary) !important;
        border-bottom-color: var(--bp-border) !important;
      }
      
      &:hover {
        background-color: var(--bp-bg-secondary) !important;
        
        td {
          background-color: var(--bp-bg-secondary) !important;
        }
      }
    }
  }
}

// 额外的强制样式覆盖 - 浅色主题
[data-theme="light"] .statistics-fixed .el-table th.el-table__cell {
  background-color: var(--bp-bg-secondary) !important;
  color: var(--bp-text-primary) !important;
  border-bottom-color: var(--bp-border) !important;
}

[data-theme="light"] .statistics-fixed .el-table .el-table__header-wrapper th {
  background-color: var(--bp-bg-secondary) !important;
  color: var(--bp-text-primary) !important;
  border-bottom-color: var(--bp-border) !important;
}
</style> 