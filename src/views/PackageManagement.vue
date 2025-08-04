<template>
  <div class="package-management">
    <div class="page-header">
      <h1>套餐管理</h1>
      <el-button type="primary" @click="showCreateDialog">
        <el-icon><Plus /></el-icon>
        新增套餐
      </el-button>
    </div>

    <!-- 筛选条件 -->
    <div class="filter-section">
      <el-form :model="filterForm" inline>
        <el-form-item label="套餐名称">
          <el-input 
            v-model="filterForm.packageName" 
            placeholder="请输入套餐名称"
            clearable
            @clear="handleSearch"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="套餐类型">
          <el-select v-model="filterForm.packageType" placeholder="请选择套餐类型" clearable @change="handleFilterTypeChange" style="width: 160px">
            <el-option label="余额充值" value="BALANCE" />
            <el-option label="会员卡" value="MEMBER_CARD" />
            <el-option label="私教课程" value="TRAINER_COURSE" />
            <el-option label="团包套餐" value="GROUP_PACKAGE" />
          </el-select>
        </el-form-item>
        <el-form-item label="套餐分类" v-if="filterForm.packageType === 'MEMBER_CARD'">
          <el-select v-model="filterForm.packageCategory" placeholder="请选择套餐分类" clearable style="width: 160px">
            <el-option label="次卡" value="TIMES" />
            <el-option label="周卡" value="WEEKLY" />
            <el-option label="月卡" value="MONTHLY" />
            <el-option label="年卡" value="YEARLY" />
          </el-select>
        </el-form-item>
        <el-form-item label="团包分类" v-if="filterForm.packageType === 'GROUP_PACKAGE'">
          <el-select v-model="filterForm.packageCategory" placeholder="请选择团包分类" clearable style="width: 160px">
            <el-option label="团包" value="TEAM_PACKAGE" />
            <el-option label="总计时包" value="TOTAL_TIME_PACKAGE" />
            <el-option label="时间段次卡" value="TIME_PERIOD_CARD" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="filterForm.status" placeholder="请选择状态" clearable @change="handleFilterStatusChange" style="width: 120px">
            <el-option label="有效" :value="1" />
            <el-option label="无效" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 套餐列表 -->
    <div class="table-section">
      <el-table
        :data="packageList"
        v-loading="loading"
        stripe
        @sort-change="handleSortChange"
      >
        <el-table-column prop="id" label="ID" width="80" sortable />
        <el-table-column prop="packageName" label="套餐名称" min-width="150" />
        <el-table-column prop="packageType" label="套餐类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getPackageTypeTag(row.packageType)">
              {{ getPackageTypeName(row.packageType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="packageCategory" label="套餐分类" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.packageCategory" size="small">
              {{ getCategoryName(row.packageCategory) }}
            </el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="price" label="价格" width="100">
          <template #default="{ row }">
            <span class="price">¥{{ row.price }}</span>
          </template>
        </el-table-column>
        <el-table-column label="套餐详情" min-width="200">
          <template #default="{ row }">
            <div class="package-details">
              <div v-if="row.packageType === 'BALANCE'">
                充值: ¥{{ row.amount }}
                <span v-if="row.bonus > 0" class="bonus">送¥{{ row.bonus }}</span>
              </div>
              <div v-else-if="row.packageType === 'MEMBER_CARD'">
                <span v-if="row.cardCount">{{ row.cardCount }}次</span>
                <span v-if="row.validityDays">{{ row.validityDays }}天有效</span>
              </div>
              <div v-else-if="row.packageType === 'TRAINER_COURSE'">
                {{ row.courseCount }}节课 · ¥{{ row.unitPrice }}/节 · {{ row.courseValidityDays }}天有效
              </div>
              <div v-else-if="row.packageType === 'GROUP_PACKAGE'">
                <div v-if="row.totalCount">{{ row.totalCount }}次</div>
                <div v-if="row.totalMinutes">{{ Math.floor(row.totalMinutes / 60) }}小时</div>
                <div v-if="row.maxMembers">最多{{ row.maxMembers }}人</div>
                <div v-if="row.validDays">{{ row.validDays }}天有效</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="sortOrder" label="排序" width="80" sortable />
        <el-table-column prop="isRecommended" label="推荐" width="80">
          <template #default="{ row }">
            <el-switch
              v-model="row.isRecommended"
              :active-value="1"
              :inactive-value="0"
              @change="handleRecommendChange(row)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-switch
              v-model="row.status"
              :active-value="1"
              :inactive-value="0"
              @change="handleRowStatusChange(row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button type="danger" size="small" @click="handleDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="pagination.current"
        v-model:page-size="pagination.size"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 创建/编辑套餐对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      @close="handleDialogClose"
    >
      <el-form
        ref="packageFormRef"
        :model="packageForm"
        :rules="packageRules"
        label-width="120px"
      >
        <el-form-item label="套餐名称" prop="packageName">
          <el-input v-model="packageForm.packageName" placeholder="请输入套餐名称" />
        </el-form-item>
        
        <el-form-item label="套餐类型" prop="packageType">
          <el-select 
            v-model="packageForm.packageType" 
            placeholder="请选择套餐类型"
            @change="handleFormTypeChange"
          >
            <el-option label="余额充值" value="BALANCE" />
            <el-option label="会员卡" value="MEMBER_CARD" />
            <el-option label="私教课程" value="TRAINER_COURSE" />
            <el-option label="团包套餐" value="GROUP_PACKAGE" />
          </el-select>
        </el-form-item>

        <el-form-item 
          label="套餐分类" 
          prop="packageCategory"
          v-if="packageForm.packageType === 'MEMBER_CARD'"
        >
          <el-select v-model="packageForm.packageCategory" placeholder="请选择套餐分类">
            <el-option label="次卡" value="TIMES" />
            <el-option label="月卡" value="MONTHLY" />
            <el-option label="季卡" value="QUARTERLY" />
            <el-option label="年卡" value="YEARLY" />
          </el-select>
        </el-form-item>

        <el-form-item label="套餐价格" prop="price">
          <el-input-number
            v-model="packageForm.price"
            :min="0"
            :precision="2"
            placeholder="请输入套餐价格"
          />
        </el-form-item>

        <!-- 余额充值相关字段 -->
        <template v-if="packageForm.packageType === 'BALANCE'">
          <el-form-item label="充值金额" prop="amount">
            <el-input-number
              v-model="packageForm.amount"
              :min="0"
              :precision="2"
              placeholder="请输入充值金额"
            />
          </el-form-item>
          <el-form-item label="赠送金额" prop="bonus">
            <el-input-number
              v-model="packageForm.bonus"
              :min="0"
              :precision="2"
              placeholder="请输入赠送金额"
            />
          </el-form-item>
        </template>

        <!-- 会员卡相关字段 -->
        <template v-if="packageForm.packageType === 'MEMBER_CARD'">
          <el-form-item 
            label="使用次数" 
            prop="cardCount"
            v-if="packageForm.packageCategory === 'TIMES'"
          >
            <el-input-number
              v-model="packageForm.cardCount"
              :min="1"
              placeholder="请输入使用次数"
            />
          </el-form-item>
          <el-form-item label="有效期天数" prop="validityDays">
            <el-input-number
              v-model="packageForm.validityDays"
              :min="1"
              placeholder="请输入有效期天数"
            />
          </el-form-item>
        </template>

        <!-- 私教课程相关字段 -->
        <template v-if="packageForm.packageType === 'TRAINER_COURSE'">
          <el-form-item label="课程节数" prop="courseCount">
            <el-input-number
              v-model="packageForm.courseCount"
              :min="1"
              placeholder="请输入课程节数"
            />
          </el-form-item>
          <el-form-item label="单节课价格" prop="unitPrice">
            <el-input-number
              v-model="packageForm.unitPrice"
              :min="0"
              :precision="2"
              placeholder="请输入单节课价格"
            />
          </el-form-item>
          <el-form-item label="课程有效期" prop="courseValidityDays">
            <el-input-number
              v-model="packageForm.courseValidityDays"
              :min="1"
              placeholder="请输入课程有效期天数"
            />
          </el-form-item>
        </template>

        <!-- 团包套餐相关字段 -->
        <template v-if="packageForm.packageType === 'GROUP_PACKAGE'">
          <el-form-item label="团包分类" prop="packageCategory">
            <el-select v-model="packageForm.packageCategory" placeholder="请选择团包分类">
              <el-option label="团包" value="TEAM_PACKAGE" />
              <el-option label="总计时包" value="TOTAL_TIME_PACKAGE" />
              <el-option label="时间段次卡" value="TIME_PERIOD_CARD" />
            </el-select>
          </el-form-item>
          <el-form-item 
            label="总使用次数" 
            prop="totalCount"
            v-if="packageForm.packageCategory === 'TEAM_PACKAGE' || packageForm.packageCategory === 'TIME_PERIOD_CARD'"
          >
            <el-input-number
              v-model="packageForm.totalCount"
              :min="1"
              placeholder="请输入总使用次数"
            />
          </el-form-item>
          <el-form-item 
            label="总时长(分钟)" 
            prop="totalMinutes"
            v-if="packageForm.packageCategory === 'TOTAL_TIME_PACKAGE'"
          >
            <el-input-number
              v-model="packageForm.totalMinutes"
              :min="1"
              placeholder="请输入总时长(分钟)"
            />
          </el-form-item>
          <el-form-item label="最大成员数" prop="maxMembers">
            <el-input-number
              v-model="packageForm.maxMembers"
              :min="1"
              placeholder="请输入最大成员数"
            />
          </el-form-item>
          <el-form-item label="有效期天数" prop="validDays">
            <el-input-number
              v-model="packageForm.validDays"
              :min="1"
              placeholder="请输入有效期天数"
            />
          </el-form-item>
        </template>

        <el-form-item label="套餐描述" prop="description">
          <el-input
            v-model="packageForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入套餐描述"
          />
        </el-form-item>

        <el-form-item label="套餐特权" prop="features">
          <el-input
            v-model="featuresText"
            type="textarea"
            :rows="3"
            placeholder="请输入套餐特权，每行一个"
          />
          <div class="form-tips">每行输入一个特权，如：免费体测</div>
        </el-form-item>

        <el-form-item label="排序序号" prop="sortOrder">
          <el-input-number
            v-model="packageForm.sortOrder"
            :min="0"
            placeholder="请输入排序序号"
          />
        </el-form-item>

        <el-form-item label="是否推荐">
          <el-switch
            v-model="packageForm.isRecommended"
            :active-value="1"
            :inactive-value="0"
          />
        </el-form-item>

        <el-form-item label="状态">
          <el-switch
            v-model="packageForm.status"
            :active-value="1"
            :inactive-value="0"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Edit, Delete, Check, Close } from '@element-plus/icons-vue'
import request from '@/utils/request'

// 响应式数据
const loading = ref(false)
const submitting = ref(false)
const packageList = ref([])
const dialogVisible = ref(false)
const packageFormRef = ref()

// 筛选表单
const filterForm = reactive({
  packageName: '',
  packageType: '',
  packageCategory: '',
  status: null
})

// 添加watch监听器来调试
watch(filterForm, (newVal, oldVal) => {
  console.log('filterForm变化:', { 
    old: oldVal, 
    new: newVal,
    packageType: newVal.packageType,
    status: newVal.status
  })
}, { deep: true })

// 分页数据
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 套餐表单
const packageForm = reactive({
  id: null,
  packageName: '',
  packageType: '',
  packageCategory: '',
  price: null,
  amount: null,
  bonus: null,
  cardCount: null,
  validityDays: null,
  courseCount: null,
  unitPrice: null,
  courseValidityDays: null,
  // 团包相关字段
  totalCount: null,
  totalMinutes: null,
  maxMembers: null,
  validDays: null,
  description: '',
  features: '',
  sortOrder: 0,
  isRecommended: 0,
  status: 1
})

// 特权文本
const featuresText = ref('')

// 表单验证规则
const packageRules = {
  packageName: [
    { required: true, message: '请输入套餐名称', trigger: 'blur' }
  ],
  packageType: [
    { required: true, message: '请选择套餐类型', trigger: 'change' }
  ],
  price: [
    { required: true, message: '请输入套餐价格', trigger: 'blur' }
  ]
}

// 计算属性
const dialogTitle = computed(() => {
  return packageForm.id ? '编辑套餐' : '新增套餐'
})

// 生命周期
onMounted(() => {
  loadPackageList()
})

// 方法
const loadPackageList = async () => {
  loading.value = true
  try {
    let response
    
    // 根据筛选条件选择API端点
    if (filterForm.packageType === 'GROUP_PACKAGE') {
      // 只加载团包数据
      response = await request.get('/group-package/page', {
        params: {
          current: pagination.current,
          size: pagination.size,
          packageName: filterForm.packageName,
          packageType: filterForm.packageCategory, // 团包的分类对应后端的packageType
          status: filterForm.status
        }
      })
    } else {
      // 加载普通套餐数据（包括指定类型和默认情况）
      response = await request.get('/package/page', {
        params: {
          current: pagination.current,
          size: pagination.size,
          packageName: filterForm.packageName,
          packageType: filterForm.packageType || undefined, // 如果没有选择类型则不传递
          packageCategory: filterForm.packageCategory || undefined,
          status: filterForm.status
        }
      })
    }
    
    // 修复数据结构适配
    console.log('API响应:', response)
    if (response.code === 200) {
      packageList.value = response.data.records || []
      pagination.total = response.data.total || 0
      console.log('加载成功，数据条数:', packageList.value.length)
    } else {
      ElMessage.error(response.message || '加载失败')
      packageList.value = []
      pagination.total = 0
    }
  } catch (error) {
    console.error('加载套餐列表失败:', error)
    ElMessage.error('加载套餐列表失败: ' + (error.message || '网络错误'))
    packageList.value = []
    pagination.total = 0
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  console.log('执行搜索，当前筛选条件:', filterForm)
  pagination.current = 1
  loadPackageList()
}

const handleReset = () => {
  Object.assign(filterForm, {
    packageName: '',
    packageType: '',
    packageCategory: '',
    status: null
  })
  handleSearch()
}

const handleFilterTypeChange = (value) => {
  // 当套餐类型改变时，清空分类筛选
  console.log('套餐类型变化:', value, '当前filterForm:', filterForm)
  filterForm.packageCategory = ''
  handleSearch()
}

const handleFilterStatusChange = (value) => {
  // 当筛选状态改变时触发搜索
  console.log('筛选状态变化:', value, '当前filterForm:', filterForm)
  handleSearch()
}

const handleSizeChange = (size) => {
  pagination.size = size
  loadPackageList()
}

const handleCurrentChange = (current) => {
  pagination.current = current
  loadPackageList()
}

const handleSortChange = ({ column, prop, order }) => {
  // 处理排序变化
  console.log('排序变化:', { column, prop, order })
  // 这里可以根据需要实现排序逻辑
  // 目前使用后端默认排序
}

const showCreateDialog = () => {
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (row) => {
  Object.assign(packageForm, { ...row })
  
  // 处理特权数据
  if (row.features) {
    try {
      const features = JSON.parse(row.features)
      featuresText.value = features.join('\n')
    } catch (e) {
      featuresText.value = row.features
    }
  }
  
  dialogVisible.value = true
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除套餐"${row.packageName}"吗？`,
      '确认删除',
      { type: 'warning' }
    )
    
    // 根据套餐类型选择不同的删除API
    const url = row.packageType === 'GROUP_PACKAGE' 
      ? `/group-package/${row.id}` 
      : `/package/${row.id}`
    
    const response = await request.delete(url)
    
    // 修复数据结构适配
    if (response.code === 200) {
      ElMessage.success('删除成功')
      loadPackageList()
    } else {
      ElMessage.error(response.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败: ' + (error.message || '网络错误'))
    }
  }
}

const handleSubmit = async () => {
  try {
    await packageFormRef.value.validate()
    
    submitting.value = true
    
    // 处理特权数据
    if (featuresText.value.trim()) {
      const features = featuresText.value.split('\n').filter(f => f.trim())
      packageForm.features = JSON.stringify(features)
    }
    
    let url, method
    
    // 根据套餐类型选择不同的API端点
    if (packageForm.packageType === 'GROUP_PACKAGE') {
      // 团包使用团包API
      url = packageForm.id ? `/group-package/${packageForm.id}` : '/group-package'
      method = packageForm.id ? 'put' : 'post'
    } else {
      // 其他套餐使用通用套餐API
      url = packageForm.id ? `/package/${packageForm.id}` : '/package'
      method = packageForm.id ? 'put' : 'post'
    }
    
    const response = await request[method](url, packageForm)
    
    // 修复数据结构适配
    if (response.code === 200) {
      ElMessage.success(packageForm.id ? '更新成功' : '创建成功')
      dialogVisible.value = false
      loadPackageList()
    } else {
      ElMessage.error(response.message || '操作失败')
    }
  } catch (error) {
    console.error('提交失败:', error)
    ElMessage.error('操作失败: ' + (error.message || '网络错误'))
  } finally {
    submitting.value = false
  }
}

const handleDialogClose = () => {
  packageFormRef.value?.resetFields()
  resetForm()
}

const resetForm = () => {
  Object.assign(packageForm, {
    id: null,
    packageName: '',
    packageType: '',
    packageCategory: '',
    price: null,
    amount: null,
    bonus: null,
    cardCount: null,
    validityDays: null,
    courseCount: null,
    unitPrice: null,
    courseValidityDays: null,
    // 团包相关字段
    totalCount: null,
    totalMinutes: null,
    maxMembers: null,
    validDays: null,
    description: '',
    features: '',
    sortOrder: 0,
    isRecommended: 0,
    status: 1
  })
  featuresText.value = ''
}

const handleFormTypeChange = () => {
  // 清空分类相关字段
  packageForm.packageCategory = ''
  packageForm.amount = null
  packageForm.bonus = null
  packageForm.cardCount = null
  packageForm.validityDays = null
  packageForm.courseCount = null
  packageForm.unitPrice = null
  packageForm.courseValidityDays = null
  // 清空团包相关字段
  packageForm.totalCount = null
  packageForm.totalMinutes = null
  packageForm.maxMembers = null
  packageForm.validDays = null
}

const handleRecommendChange = async (row) => {
  try {
    // 根据套餐类型选择不同的API端点
    const url = row.packageType === 'GROUP_PACKAGE' 
      ? `/group-package/${row.id}` 
      : `/package/${row.id}/recommend`
    
    let response
    if (row.packageType === 'GROUP_PACKAGE') {
      // 团包需要更新整个对象
      response = await request.put(url, {
        ...row,
        isRecommended: row.isRecommended
      })
    } else {
      // 普通套餐使用推荐API
      response = await request.put(url, null, {
        params: { recommended: row.isRecommended === 1 }
      })
    }
    
    // 修复数据结构适配
    if (response.code === 200) {
      ElMessage.success(row.isRecommended === 1 ? '设置推荐成功' : '取消推荐成功')
    } else {
      ElMessage.error(response.message || '操作失败')
      // 恢复原状态
      row.isRecommended = row.isRecommended === 1 ? 0 : 1
    }
  } catch (error) {
    ElMessage.error('操作失败: ' + (error.message || '网络错误'))
    row.isRecommended = row.isRecommended === 1 ? 0 : 1
  }
}

const handleRowStatusChange = async (row) => {
  try {
    // 根据套餐类型选择不同的API端点
    const url = row.packageType === 'GROUP_PACKAGE' 
      ? `/group-package/${row.id}` 
      : `/package/${row.id}`
    
    const response = await request.put(url, {
      ...row,
      status: row.status
    })
    
    // 修复数据结构适配
    if (response.code === 200) {
      ElMessage.success(row.status === 1 ? '启用成功' : '禁用成功')
    } else {
      ElMessage.error(response.message || '操作失败')
      row.status = row.status === 1 ? 0 : 1
    }
  } catch (error) {
    ElMessage.error('操作失败: ' + (error.message || '网络错误'))
    row.status = row.status === 1 ? 0 : 1
  }
}

// 辅助方法
const getPackageTypeTag = (type) => {
  const tags = {
    'BALANCE': 'success',
    'MEMBER_CARD': 'warning',
    'TRAINER_COURSE': 'danger',
    'GROUP_PACKAGE': 'info'
  }
  return tags[type] || ''
}

const getPackageTypeName = (type) => {
  const names = {
    'BALANCE': '余额充值',
    'MEMBER_CARD': '会员卡',
    'TRAINER_COURSE': '私教课程',
    'GROUP_PACKAGE': '团包套餐'
  }
  return names[type] || type
}

const getCategoryName = (category) => {
  const names = {
    'TIMES': '次卡',
    'WEEKLY': '周卡',
    'MONTHLY': '月卡',
    'YEARLY': '年卡',
    'TEAM_PACKAGE': '团包',
    'TOTAL_TIME_PACKAGE': '总计时包',
    'TIME_PERIOD_CARD': '时间段次卡'
  }
  return names[category] || category
}
</script>

<style scoped>
.package-management {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.filter-section {
  background: #f5f5f5;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.filter-section .el-form-item {
  margin-right: 20px;
  margin-bottom: 15px;
}

.filter-section .el-select {
  min-width: 120px;
}

.filter-section .el-select .el-input__inner {
  text-align: left;
}

.table-section {
  background: white;
  padding: 20px;
  border-radius: 8px;
}

.package-details {
  font-size: 12px;
  color: #666;
}

.bonus {
  color: #67c23a;
  font-weight: bold;
}

.price {
  color: #e6a23c;
  font-weight: bold;
}

.form-tips {
  font-size: 12px;
  color: #999;
  margin-top: 5px;
}

.el-pagination {
  margin-top: 20px;
  text-align: right;
}
</style> 