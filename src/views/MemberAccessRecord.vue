<template>
  <div class="member-access-record-container">
    <div class="page-header">
      <h2>会员进出消费记录</h2>
    </div>

    <!-- 查询条件 -->
    <div class="query-section">
      <el-form :inline="true" :model="queryForm" class="query-form">
        <el-form-item label="会员编号">
          <el-input v-model="queryForm.memberNo" placeholder="请输入会员编号" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item label="会员姓名">
          <el-input v-model="queryForm.memberName" placeholder="请输入会员姓名" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item label="设备">
          <el-input v-model="queryForm.deviceKey" placeholder="请输入设备编号" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item label="进出类型">
          <el-select v-model="queryForm.accessType" placeholder="请选择进出类型" clearable style="width: 150px">
            <el-option label="进场" value="IN" />
            <el-option label="出场" value="OUT" />
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="queryForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 数据表格 -->
    <div class="table-section">
      <el-table 
        :data="recordList" 
        v-loading="loading"
        stripe
        style="width: 100%"
        @sort-change="handleSortChange"
      >
        <el-table-column prop="memberNo" label="会员编号" width="120" />
        <el-table-column prop="memberName" label="会员姓名" width="120" />
        <el-table-column prop="deviceKey" label="设备编号" width="120" />
        <el-table-column prop="deviceName" label="设备名称" width="150" />
        <el-table-column prop="accessType" label="进出类型" width="100" align="center">
          <template #default="scope">
            <el-tag :type="scope.row.accessType === 'IN' ? 'success' : 'warning'">
              {{ scope.row.accessType === 'IN' ? '进场' : '出场' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="accessTime" label="进出时间" width="180" sortable="custom" />
        <el-table-column prop="durationMinutes" label="使用时长(分钟)" width="140" align="center" />
        <el-table-column prop="billingAmount" label="扣费金额" width="120" align="center">
          <template #default="scope">
            <span class="billing-amount">{{ scope.row.billingAmount || 0 }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="billingStatus" label="计费状态" width="120" align="center">
          <template #default="scope">
            <el-tag 
              :type="scope.row.billingStatus === 'PAID' ? 'success' : 
                     scope.row.billingStatus === 'BILLED' ? 'warning' : 'info'"
            >
              {{ getBillingStatusText(scope.row.billingStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="120" align="center">
          <template #default="scope">
            <el-button 
              type="primary" 
              size="small" 
              @click="handleViewDetail(scope.row)"
            >
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页组件 -->
      <div class="pagination-section">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <!-- 详情弹窗 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="记录详情"
      width="50%"
      @close="handleCloseDetail"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="会员编号">{{ detailRecord.memberNo }}</el-descriptions-item>
        <el-descriptions-item label="会员姓名">{{ detailRecord.memberName }}</el-descriptions-item>
        <el-descriptions-item label="设备编号">{{ detailRecord.deviceKey }}</el-descriptions-item>
        <el-descriptions-item label="设备名称">{{ detailRecord.deviceName }}</el-descriptions-item>
        <el-descriptions-item label="进出类型">
          <el-tag :type="detailRecord.accessType === 'IN' ? 'success' : 'warning'">
            {{ detailRecord.accessType === 'IN' ? '进场' : '出场' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="进出时间">{{ detailRecord.accessTime }}</el-descriptions-item>
        <el-descriptions-item label="使用时长">{{ detailRecord.durationMinutes }}分钟</el-descriptions-item>
        <el-descriptions-item label="扣费金额">{{ detailRecord.billingAmount || 0 }}</el-descriptions-item>
        <el-descriptions-item label="计费状态">
          <el-tag 
            :type="detailRecord.billingStatus === 'PAID' ? 'success' : 
                   detailRecord.billingStatus === 'BILLED' ? 'warning' : 'info'"
          >
            {{ getBillingStatusText(detailRecord.billingStatus) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ detailRecord.createTime }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { request } from '@/utils/request'
import { accessControlAPI } from '@/api/accessControl'

export default {
  name: 'MemberAccessRecord',
  setup() {
    // 查询表单
    const queryForm = reactive({
      memberNo: '',
      memberName: '',
      deviceKey: '',
      accessType: '',
      dateRange: []
    })

    // 分页信息
    const pagination = reactive({
      current: 1,
      size: 10,
      total: 0,
      pages: 0
    })

    // 表格数据
    const recordList = ref([])
    const loading = ref(false)
    
    // 详情弹窗
    const detailDialogVisible = ref(false)
    const detailRecord = ref({})

    // 排序信息
    const sortInfo = reactive({
      prop: 'accessTime',
      order: 'descending'
    })

    // 获取记录列表
    const getRecordList = async () => {
      try {
        loading.value = true
        const params = {
          page: pagination.current,
          size: pagination.size,
          memberNo: queryForm.memberNo,
          memberName: queryForm.memberName,
          deviceKey: queryForm.deviceKey,
          accessType: queryForm.accessType,
          startTime: queryForm.dateRange && queryForm.dateRange[0] ? queryForm.dateRange[0] + ' 00:00:00' : null,
          endTime: queryForm.dateRange && queryForm.dateRange[1] ? queryForm.dateRange[1] + ' 23:59:59' : null
        }
        
        const response = await accessControlAPI.getMemberAccessRecords(params)
        
        if (response.code === 200) {
          recordList.value = response.data.records || []
          pagination.total = response.data.total || 0
          pagination.pages = response.data.pages || 0
          
          // 更新统计信息
          updateStatistics()
        } else {
          ElMessage.error(response.message || '获取记录失败')
        }
      } catch (error) {
        ElMessage.error('获取记录失败: ' + error.message)
        console.error('获取记录失败:', error)
      } finally {
        loading.value = false
      }
    }

    // 查询
    const handleQuery = () => {
      pagination.current = 1
      getRecordList()
    }

    // 重置查询
    const resetQuery = () => {
      Object.assign(queryForm, {
        memberNo: '',
        memberName: '',
        deviceKey: '',
        accessType: '',
        dateRange: []
      })
      handleQuery()
    }

    // 分页大小改变
    const handleSizeChange = (size) => {
      pagination.size = size
      getRecordList()
    }

    // 分页改变
    const handleCurrentChange = (current) => {
      pagination.current = current
      getRecordList()
    }

    // 排序改变
    const handleSortChange = ({ prop, order }) => {
      sortInfo.prop = prop
      sortInfo.order = order
      getRecordList()
    }

    // 查看详情
    const handleViewDetail = (record) => {
      detailRecord.value = { ...record }
      detailDialogVisible.value = true
    }

    // 关闭详情
    const handleCloseDetail = () => {
      detailDialogVisible.value = false
      detailRecord.value = {}
    }

    // 获取计费状态文本
    const getBillingStatusText = (status) => {
      switch (status) {
        case 'PENDING':
          return '待计费'
        case 'BILLED':
          return '已计费'
        case 'PAID':
          return '已付费'
        default:
          return '未知'
      }
    }

    // 页面加载
    onMounted(() => {
      getRecordList()
    })

    return {
      queryForm,
      pagination,
      recordList,
      loading,
      detailDialogVisible,
      detailRecord,
      sortInfo,
      getRecordList,
      handleQuery,
      resetQuery,
      handleSizeChange,
      handleCurrentChange,
      handleSortChange,
      handleViewDetail,
      handleCloseDetail,
      getBillingStatusText
    }
  }
}
</script>

<style scoped>
.member-access-record-container {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  color: #333;
}

.query-section {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 4px;
  margin-bottom: 20px;
}

.query-form {
  margin-bottom: 0;
}

.table-section {
  background: white;
  padding: 20px;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.pagination-section {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.billing-amount {
  color: #e6a23c;
  font-weight: bold;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .query-form {
    flex-direction: column;
  }
  
  .query-form .el-form-item {
    margin-bottom: 10px;
  }
}
</style> 