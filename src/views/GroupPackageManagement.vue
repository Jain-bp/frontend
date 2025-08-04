<template>
  <div class="group-package-management">
    <div class="page-header">
      <h1>大客户充值套餐管理</h1>
      <el-button type="primary" @click="showAddDialog">
        <el-icon><Plus /></el-icon>
        新增团包套餐
      </el-button>
    </div>

    <!-- 搜索筛选 -->
    <div class="filter-section">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="套餐名称">
          <el-input 
            v-model="searchForm.packageName" 
            placeholder="请输入套餐名称"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="套餐类型">
          <el-select 
            v-model="searchForm.packageType" 
            placeholder="请选择套餐类型"
            clearable
            style="width: 180px"
          >
            <el-option label="全部" value="" />
            <el-option label="团包" value="TEAM_PACKAGE" />
            <el-option label="总计时包" value="TOTAL_TIME_PACKAGE" />
            <el-option label="时间段次卡" value="TIME_PERIOD_CARD" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select 
            v-model="searchForm.status" 
            placeholder="请选择状态"
            clearable
            style="width: 120px"
          >
            <el-option label="全部" value="" />
            <el-option label="启用" value="1" />
            <el-option label="禁用" value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchPackages">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 数据表格 -->
    <div class="table-section">
      <el-table 
        :data="packageList" 
        v-loading="loading"
        style="width: 100%"
        :default-sort="{ prop: 'createTime', order: 'descending' }"
      >
        <el-table-column prop="packageName" label="套餐名称" min-width="150" />
        
        <el-table-column prop="packageType" label="套餐类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getPackageTypeTagType(row.packageType)">
              {{ getPackageTypeName(row.packageType) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column label="套餐内容" min-width="200">
          <template #default="{ row }">
            <div class="package-content">
              <div class="content-item">
                <span class="label">价格：</span>
                <span class="value price">¥{{ row.totalAmount }}</span>
              </div>
              <div v-if="row.totalCount" class="content-item">
                <span class="label">次数：</span>
                <span class="value">{{ row.totalCount }}次</span>
              </div>
              <div v-if="row.totalMinutes" class="content-item">
                <span class="label">时间：</span>
                <span class="value">{{ row.totalMinutes }}分钟</span>
              </div>
              <div class="content-item">
                <span class="label">成员：</span>
                <span class="value">最多{{ row.maxMembers }}人</span>
              </div>
              <div class="content-item">
                <span class="label">有效期：</span>
                <span class="value">{{ row.validDays }}天</span>
              </div>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
        
        <el-table-column label="特色功能" min-width="150">
          <template #default="{ row }">
            <div class="features-tags">
              <el-tag 
                v-for="feature in parseFeatures(row.features)" 
                :key="feature"
                size="small"
                class="feature-tag"
              >
                {{ feature }}
              </el-tag>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-switch
              v-model="row.status"
              :active-value="1"
              :inactive-value="0"
              @change="toggleStatus(row)"
            />
          </template>
        </el-table-column>
        
        <el-table-column label="推荐" width="80">
          <template #default="{ row }">
            <el-switch
              v-model="row.isRecommended"
              :active-value="1"
              :inactive-value="0"
              @change="toggleRecommended(row)"
            />
          </template>
        </el-table-column>
        
        <el-table-column prop="sortOrder" label="排序" width="80" />
        
        <el-table-column prop="createTime" label="创建时间" width="160">
          <template #default="{ row }">
            {{ formatDateTime(row.createTime) }}
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="editPackage(row)">
              编辑
            </el-button>
            <el-button type="danger" size="small" @click="deletePackage(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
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

    <!-- 新增/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      :close-on-click-modal="false"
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
            @change="onPackageTypeChange"
            style="width: 100%"
          >
            <el-option label="团包" value="TEAM_PACKAGE" />
            <el-option label="总计时包" value="TOTAL_TIME_PACKAGE" />
            <el-option label="时间段次卡" value="TIME_PERIOD_CARD" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="套餐价格" prop="totalAmount">
          <el-input-number 
            v-model="packageForm.totalAmount" 
            :min="0" 
            :precision="2" 
            placeholder="请输入套餐价格"
            style="width: 100%" 
          />
        </el-form-item>
        
        <el-form-item 
          v-if="packageForm.packageType === 'TEAM_PACKAGE' || packageForm.packageType === 'TIME_PERIOD_CARD'"
          label="总次数" 
          prop="totalCount"
        >
          <el-input-number 
            v-model="packageForm.totalCount" 
            :min="1" 
            placeholder="请输入总次数"
            style="width: 100%" 
          />
        </el-form-item>
        
        <el-form-item 
          v-if="packageForm.packageType === 'TOTAL_TIME_PACKAGE'"
          label="总分钟数" 
          prop="totalMinutes"
        >
          <el-input-number 
            v-model="packageForm.totalMinutes" 
            :min="1" 
            placeholder="请输入总分钟数"
            style="width: 100%" 
          />
        </el-form-item>
        
        <el-form-item label="有效天数" prop="validDays">
          <el-input-number 
            v-model="packageForm.validDays" 
            :min="1" 
            placeholder="请输入有效天数"
            style="width: 100%" 
          />
        </el-form-item>
        
        <el-form-item label="最大成员数" prop="maxMembers">
          <el-input-number 
            v-model="packageForm.maxMembers" 
            :min="2" 
            :max="100"
            placeholder="请输入最大成员数"
            style="width: 100%" 
          />
        </el-form-item>
        
        <el-form-item label="套餐描述" prop="description">
          <el-input 
            v-model="packageForm.description" 
            type="textarea"
            :rows="3"
            placeholder="请输入套餐描述"
          />
        </el-form-item>
        
        <el-form-item label="特色功能">
          <div class="features-input">
            <el-tag
              v-for="(feature, index) in packageForm.featuresList"
              :key="index"
              closable
              @close="removeFeature(index)"
              class="feature-tag"
            >
              {{ feature }}
            </el-tag>
            <el-input
              v-if="featureInputVisible"
              ref="featureInputRef"
              v-model="featureInputValue"
              size="small"
              style="width: 120px"
              @keyup.enter="addFeature"
              @blur="addFeature"
            />
            <el-button v-else size="small" @click="showFeatureInput">
              + 添加特色
            </el-button>
          </div>
        </el-form-item>
        
        <el-form-item label="排序">
          <el-input-number 
            v-model="packageForm.sortOrder" 
            :min="0" 
            placeholder="数字越小排序越靠前"
            style="width: 100%" 
          />
        </el-form-item>
        
        <el-form-item label="推荐">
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
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="savePackage">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import * as groupPackageApi from '@/api/groupPackage'

// 数据定义
const loading = ref(false)
const packageList = ref([])
const dialogVisible = ref(false)
const dialogTitle = ref('')
const featureInputVisible = ref(false)
const featureInputValue = ref('')
const featureInputRef = ref()
const packageFormRef = ref()

// 搜索表单
const searchForm = reactive({
  packageName: '',
  packageType: '',
  status: ''
})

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
  totalAmount: null,
  totalCount: null,
  totalMinutes: null,
  validDays: null,
  maxMembers: 10,
  description: '',
  features: '',
  featuresList: [],
  sortOrder: 0,
  isRecommended: 0,
  status: 1
})

// 表单验证规则
const packageRules = {
  packageName: [
    { required: true, message: '请输入套餐名称', trigger: 'blur' }
  ],
  packageType: [
    { required: true, message: '请选择套餐类型', trigger: 'change' }
  ],
  totalAmount: [
    { required: true, message: '请输入套餐价格', trigger: 'blur' }
  ],
  validDays: [
    { required: true, message: '请输入有效天数', trigger: 'blur' }
  ],
  maxMembers: [
    { required: true, message: '请输入最大成员数', trigger: 'blur' }
  ]
}

// 生命周期
onMounted(() => {
  getPackageList()
})

// 方法定义
const getPackageList = async () => {
  try {
    loading.value = true
    const params = {
      current: pagination.current,
      size: pagination.size,
      ...searchForm
    }
    
    const response = await groupPackageApi.getPage(params)
    if (response.code === 200) {
      packageList.value = response.data.records || []
      pagination.total = response.data.total || 0
    }
  } catch (error) {
    console.error('获取团包列表失败:', error)
    ElMessage.error('获取团包列表失败')
  } finally {
    loading.value = false
  }
}

const searchPackages = () => {
  pagination.current = 1
  getPackageList()
}

const resetSearch = () => {
  Object.assign(searchForm, {
    packageName: '',
    packageType: '',
    status: ''
  })
  searchPackages()
}

const handleSizeChange = (size) => {
  pagination.size = size
  getPackageList()
}

const handleCurrentChange = (current) => {
  pagination.current = current
  getPackageList()
}

const showAddDialog = () => {
  resetForm()
  dialogTitle.value = '新增团包套餐'
  dialogVisible.value = true
}

const editPackage = (row) => {
  resetForm()
  Object.assign(packageForm, {
    ...row,
    featuresList: parseFeatures(row.features)
  })
  dialogTitle.value = '编辑团包套餐'
  dialogVisible.value = true
}

const resetForm = () => {
  Object.assign(packageForm, {
    id: null,
    packageName: '',
    packageType: '',
    totalAmount: null,
    totalCount: null,
    totalMinutes: null,
    validDays: null,
    maxMembers: 10,
    description: '',
    features: '',
    featuresList: [],
    sortOrder: 0,
    isRecommended: 0,
    status: 1
  })
  
  if (packageFormRef.value) {
    packageFormRef.value.clearValidate()
  }
}

const onPackageTypeChange = () => {
  // 根据套餐类型清理不相关的字段
  if (packageForm.packageType === 'TOTAL_TIME_PACKAGE') {
    packageForm.totalCount = null
  } else {
    packageForm.totalMinutes = null
  }
}

const savePackage = async () => {
  try {
    await packageFormRef.value.validate()
    
    // 处理特色功能
    packageForm.features = JSON.stringify(packageForm.featuresList)
    
    const data = { ...packageForm }
    delete data.featuresList
    
    let response
    if (data.id) {
      response = await groupPackageApi.update(data.id, data)
    } else {
      response = await groupPackageApi.create(data)
    }
    
    if (response.code === 200) {
      ElMessage.success(data.id ? '更新成功' : '创建成功')
      dialogVisible.value = false
      getPackageList()
    } else {
      ElMessage.error(response.message || '操作失败')
    }
  } catch (error) {
    console.error('保存团包失败:', error)
    ElMessage.error('保存失败')
  }
}

const deletePackage = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除团包套餐"${row.packageName}"吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await groupPackageApi.remove(row.id)
    if (response.code === 200) {
      ElMessage.success('删除成功')
      getPackageList()
    } else {
      ElMessage.error(response.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除团包失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

const toggleStatus = async (row) => {
  try {
    const response = await groupPackageApi.update(row.id, { status: row.status })
    if (response.code === 200) {
      ElMessage.success('状态更新成功')
    } else {
      ElMessage.error('状态更新失败')
      row.status = row.status === 1 ? 0 : 1 // 回滚状态
    }
  } catch (error) {
    console.error('更新状态失败:', error)
    ElMessage.error('状态更新失败')
    row.status = row.status === 1 ? 0 : 1 // 回滚状态
  }
}

const toggleRecommended = async (row) => {
  try {
    const response = await groupPackageApi.update(row.id, { isRecommended: row.isRecommended })
    if (response.code === 200) {
      ElMessage.success('推荐状态更新成功')
    } else {
      ElMessage.error('推荐状态更新失败')
      row.isRecommended = row.isRecommended === 1 ? 0 : 1 // 回滚状态
    }
  } catch (error) {
    console.error('更新推荐状态失败:', error)
    ElMessage.error('推荐状态更新失败')
    row.isRecommended = row.isRecommended === 1 ? 0 : 1 // 回滚状态
  }
}

// 特色功能相关方法
const showFeatureInput = () => {
  featureInputVisible.value = true
  nextTick(() => {
    featureInputRef.value?.focus()
  })
}

const addFeature = () => {
  const value = featureInputValue.value.trim()
  if (value && !packageForm.featuresList.includes(value)) {
    packageForm.featuresList.push(value)
  }
  featureInputVisible.value = false
  featureInputValue.value = ''
}

const removeFeature = (index) => {
  packageForm.featuresList.splice(index, 1)
}

// 工具方法
const getPackageTypeName = (type) => {
  const typeMap = {
    'TEAM_PACKAGE': '团包',
    'TOTAL_TIME_PACKAGE': '总计时包',
    'TIME_PERIOD_CARD': '时间段次卡'
  }
  return typeMap[type] || type
}

const getPackageTypeTagType = (type) => {
  const typeMap = {
    'TEAM_PACKAGE': 'primary',
    'TOTAL_TIME_PACKAGE': 'success',
    'TIME_PERIOD_CARD': 'warning'
  }
  return typeMap[type] || 'info'
}

const parseFeatures = (features) => {
  if (!features) return []
  try {
    return JSON.parse(features)
  } catch (e) {
    return []
  }
}

const formatDateTime = (dateTime) => {
  if (!dateTime) return ''
  return new Date(dateTime).toLocaleString('zh-CN')
}
</script>

<style scoped>
.group-package-management {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0;
  font-size: 24px;
  color: #303133;
}

.filter-section {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.table-section {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.package-content {
  font-size: 12px;
}

.content-item {
  margin-bottom: 4px;
}

.content-item .label {
  color: #909399;
}

.content-item .value {
  color: #303133;
  font-weight: 500;
}

.content-item .price {
  color: #f56c6c;
  font-weight: bold;
}

.features-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.feature-tag {
  margin-right: 4px;
  margin-bottom: 4px;
}

.features-input {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.pagination-section {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style> 