<template>
  <div class="recharge-package-management">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1>充值套餐管理</h1>
      <p>管理小程序端和后台的充值套餐配置</p>
    </div>

    <!-- 操作栏 -->
    <div class="toolbar">
      <el-row :gutter="20" align="middle">
        <el-col :span="12">
          <el-button type="primary" @click="showCreateDialog">
            新增套餐
          </el-button>
          <el-button @click="refreshData">
            刷新
          </el-button>
        </el-col>
        <el-col :span="12">
          <div class="search-box">
            <el-input
              v-model="searchForm.name"
              placeholder="搜索套餐名称"
              clearable
              @input="handleSearch"
            />
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 套餐列表 -->
    <div class="package-list">
      <el-table 
        :data="packageList" 
        v-loading="loading"
        row-key="id"
      >
        <el-table-column prop="packageName" label="套餐名称" min-width="120">
          <template #default="{ row }">
            <div class="package-name">
              <span>{{ row.packageName }}</span>
              <el-tag 
                v-if="row.isRecommended === 1" 
                type="success"
                size="small"
                class="ml-2"
              >
                推荐
              </el-tag>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="packageType" label="类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getTypeColor(row.packageType)">
              {{ getTypeText(row.packageType) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="packageCategory" label="分类" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.packageCategory" :type="getCategoryColor(row.packageCategory)">
              {{ getCategoryText(row.packageCategory) }}
            </el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>

        <el-table-column label="价格信息" min-width="180">
          <template #default="{ row }">
            <div class="price-info">
              <div class="current-price">
                ¥{{ row.price }}
                <!-- 余额充值类型：显示充值金额和赠送金额 -->
                <span v-if="row.packageType === 'BALANCE' && row.amount && row.bonus" class="bonus-amount">
                  (充{{ row.amount }}送{{ row.bonus }})
                </span>
                <!-- 其他类型：显示原价 -->
                <span v-else-if="row.originalPrice && row.originalPrice > row.price" class="original-price">
                  原价 ¥{{ row.originalPrice }}
                </span>
              </div>
              <!-- 余额充值折扣计算：基于赠送金额 -->
              <div v-if="row.packageType === 'BALANCE' && row.amount && row.bonus && row.bonus > 0" class="discount-info">
                <el-tag type="success" size="small">
                  {{ Math.round((row.bonus / (row.amount + row.bonus)) * 100) }}% 赠送
                </el-tag>
              </div>
              <!-- 其他类型折扣计算：基于原价 -->
              <div v-else-if="row.originalPrice && row.originalPrice > row.price" class="discount-info">
                <el-tag type="danger" size="small">
                  {{ Math.round((1 - row.price / row.originalPrice) * 100) }}% OFF
                </el-tag>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="套餐内容" min-width="120">
          <template #default="{ row }">
            <div class="package-content">
              <div v-if="row.packageType === 'BALANCE'">
                充值{{ row.amount }}元
                <span v-if="row.bonus > 0">+ 赠送{{ row.bonus }}元</span>
              </div>
              <div v-else-if="row.packageType === 'MEMBER_CARD' && row.packageCategory === 'TIMES'">
                {{ row.cardCount }}次卡
                <span v-if="row.validityDays">({{ row.validityDays }}天有效)</span>
              </div>
              <div v-else-if="row.packageType === 'MEMBER_CARD'">
                {{ getCategoryText(row.packageCategory) }}
                <span v-if="row.validityDays">({{ row.validityDays }}天)</span>
              </div>
              <div v-else-if="row.packageType === 'TRAINER_COURSE'">
                {{ row.courseCount }}节私教课
                <span v-if="row.unitPrice">({{ row.unitPrice }}元/节)</span>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="sortOrder" label="排序" width="80" sortable>
          <template #default="{ row }">
            <span class="sort-order">{{ row.sortOrder || 0 }}</span>
          </template>
        </el-table-column>

        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-switch
              v-model="row.status"
              :active-value="1"
              :inactive-value="0"
              @change="toggleStatus(row)"
            />
          </template>
        </el-table-column>

        <el-table-column label="操作" width="180" fixed="right">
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
    </div>

    <!-- 新增/编辑套餐对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="700px"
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
          <el-select v-model="packageForm.packageType" placeholder="请选择套餐类型" @change="onPackageTypeChange">
            <el-option label="余额充值" value="BALANCE" />
            <el-option label="会员卡" value="MEMBER_CARD" />
            <el-option label="私教课程" value="TRAINER_COURSE" />
          </el-select>
        </el-form-item>

        <el-form-item v-if="packageForm.packageType === 'MEMBER_CARD'" label="卡类型" prop="packageCategory">
          <el-select v-model="packageForm.packageCategory" placeholder="请选择卡类型">
            <el-option label="次卡" value="TIMES" />
            <el-option label="月卡" value="MONTHLY" />
            <el-option label="季卡" value="QUARTERLY" />
            <el-option label="年卡" value="YEARLY" />
          </el-select>
        </el-form-item>

        <el-form-item label="套餐价格" prop="price">
          <el-input-number v-model="packageForm.price" :min="0" :precision="2" style="width: 100%" />
        </el-form-item>

        <!-- 非余额充值类型显示原价格和折扣字段 -->
        <template v-if="packageForm.packageType !== 'BALANCE'">
          <el-form-item label="原价格">
            <el-input-number 
              v-model="packageForm.originalPrice" 
              :min="0" 
              :precision="2" 
              placeholder="可选，用于显示折扣效果"
              style="width: 100%" 
            />
          </el-form-item>

          <el-form-item label="折扣百分比">
            <el-input-number 
              v-model="packageForm.discountPercent" 
              :min="0" 
              :max="100" 
              placeholder="可选，0-100的整数"
              style="width: 100%" 
            />
            <div class="form-tip">
              <span v-if="packageForm.originalPrice && packageForm.price">
                计算折扣：{{ Math.round((1 - packageForm.price / packageForm.originalPrice) * 100) }}%
              </span>
            </div>
          </el-form-item>
        </template>

        <!-- 余额充值相关字段 -->
        <template v-if="packageForm.packageType === 'BALANCE'">
          <el-form-item label="充值金额" prop="amount">
            <el-input-number v-model="packageForm.amount" :min="0" :precision="2" style="width: 100%" />
          </el-form-item>

          <el-form-item label="赠送金额">
            <el-input-number v-model="packageForm.bonus" :min="0" :precision="2" style="width: 100%" />
            <div class="form-tip">
              <span v-if="packageForm.amount && packageForm.bonus && packageForm.bonus > 0">
                赠送比例：{{ Math.round((packageForm.bonus / (packageForm.amount + packageForm.bonus)) * 100) }}%
              </span>
            </div>
          </el-form-item>
        </template>

        <!-- 会员卡相关字段 -->
        <template v-if="packageForm.packageType === 'MEMBER_CARD'">
          <el-form-item v-if="packageForm.packageCategory === 'TIMES'" label="次数" prop="cardCount">
            <el-input-number v-model="packageForm.cardCount" :min="1" style="width: 100%" />
          </el-form-item>
          <el-form-item label="有效期(天)" prop="validityDays">
            <el-input-number v-model="packageForm.validityDays" :min="1" style="width: 100%" />
          </el-form-item>
        </template>

        <!-- 私教课程相关字段 -->
        <template v-if="packageForm.packageType === 'TRAINER_COURSE'">
          <el-form-item label="课程节数" prop="courseCount">
            <el-input-number v-model="packageForm.courseCount" :min="1" style="width: 100%" />
          </el-form-item>
          <el-form-item label="单节价格">
            <el-input-number v-model="packageForm.unitPrice" :min="0" :precision="2" style="width: 100%" />
          </el-form-item>
          <el-form-item label="课程有效期(天)">
            <el-input-number v-model="packageForm.courseValidityDays" :min="1" style="width: 100%" />
          </el-form-item>
        </template>

        <el-form-item label="套餐描述">
          <el-input 
            v-model="packageForm.description" 
            type="textarea" 
            :rows="3"
            placeholder="请输入套餐描述"
          />
        </el-form-item>

        <el-form-item label="套餐特权">
          <el-input 
            v-model="packageForm.features" 
            type="textarea" 
            :rows="2"
            placeholder="请输入套餐特权，用逗号分隔"
          />
        </el-form-item>

        <el-form-item label="排序序号">
          <el-input-number v-model="packageForm.sortOrder" :min="0" style="width: 100%" />
        </el-form-item>

        <el-form-item label="是否推荐">
          <el-switch
            v-model="packageForm.isRecommended"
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
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { rechargePackageApi } from '@/api/rechargePackage'

// 响应式数据
const loading = ref(false)
const packageList = ref([])
const dialogVisible = ref(false)
const dialogTitle = ref('')
const packageFormRef = ref()

// 搜索表单
const searchForm = reactive({
  name: ''
})

// 套餐表单
const packageForm = reactive({
  id: null,
  packageName: '',
  packageType: '',
  packageCategory: '',
  price: 0,
  originalPrice: null,
  discountPercent: null,
  description: '',
  features: '',
  amount: 0,
  bonus: 0,
  cardCount: null,
  validityDays: null,
  courseCount: null,
  unitPrice: null,
  courseValidityDays: null,
  status: 1,
  sortOrder: 0,
  isRecommended: 0
})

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

// 获取套餐列表
const getPackageList = async () => {
  try {
    loading.value = true
    const params = {
      current: 1,
      size: 100,
      name: searchForm.name || undefined
    }
    const response = await rechargePackageApi.getPage(params)
    if (response.code === 200) {
      packageList.value = response.data.records || []
    }
  } catch (error) {
    console.error('获取套餐列表失败:', error)
    ElMessage.error('获取套餐列表失败')
  } finally {
    loading.value = false
  }
}

// 搜索处理
const handleSearch = () => {
  getPackageList()
}

// 刷新数据
const refreshData = () => {
  getPackageList()
}

// 显示创建对话框
const showCreateDialog = () => {
  dialogTitle.value = '新增套餐'
  resetForm()
  dialogVisible.value = true
}

// 编辑套餐
const editPackage = (row) => {
  dialogTitle.value = '编辑套餐'
  Object.assign(packageForm, row)
  dialogVisible.value = true
}

// 重置表单
const resetForm = () => {
  Object.assign(packageForm, {
    id: null,
    packageName: '',
    packageType: '',
    packageCategory: '',
    price: 0,
    originalPrice: null,
    discountPercent: null,
    description: '',
    features: '',
    amount: 0,
    bonus: 0,
    cardCount: null,
    validityDays: null,
    courseCount: null,
    unitPrice: null,
    courseValidityDays: null,
    status: 1,
    sortOrder: 0,
    isRecommended: 0
  })
  packageFormRef.value?.clearValidate()
}

// 套餐类型改变处理
const onPackageTypeChange = () => {
  // 清空相关字段
  packageForm.packageCategory = ''
  packageForm.amount = 0
  packageForm.bonus = 0
  packageForm.cardCount = null
  packageForm.validityDays = null
  packageForm.courseCount = null
  packageForm.unitPrice = null
  packageForm.courseValidityDays = null
  
  // 清空原价格和折扣字段
  packageForm.originalPrice = null
  packageForm.discountPercent = null
}

// 保存套餐
const savePackage = async () => {
  try {
    await packageFormRef.value?.validate()
    
    const formData = { ...packageForm }
    
    if (formData.id) {
      // 编辑
      await rechargePackageApi.update(formData.id, formData)
      ElMessage.success('更新成功')
    } else {
      // 新增
      await rechargePackageApi.create(formData)
      ElMessage.success('创建成功')
    }
    
    dialogVisible.value = false
    getPackageList()
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('保存失败')
  }
}

// 切换状态
const toggleStatus = async (row) => {
  try {
    await rechargePackageApi.toggleStatus(row.id, row.status)
    ElMessage.success('状态更新成功')
  } catch (error) {
    console.error('状态更新失败:', error)
    ElMessage.error('状态更新失败')
    // 恢复原状态
    row.status = row.status === 1 ? 0 : 1
  }
}

// 删除套餐
const deletePackage = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除套餐 "${row.packageName}" 吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await rechargePackageApi.delete(row.id)
    ElMessage.success('删除成功')
    getPackageList()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

// 获取类型颜色
const getTypeColor = (type) => {
  const colors = {
    'BALANCE': 'success',
    'MEMBER_CARD': 'primary', 
    'TRAINER_COURSE': 'warning'
  }
  return colors[type] || ''
}

// 获取类型文本
const getTypeText = (type) => {
  const texts = {
    'BALANCE': '余额充值',
    'MEMBER_CARD': '会员卡',
    'TRAINER_COURSE': '私教课程'
  }
  return texts[type] || type
}

// 获取分类颜色
const getCategoryColor = (category) => {
  const colors = {
    'TIMES': 'success',
    'WEEKLY': 'primary',
    'MONTHLY': 'warning',
    'YEARLY': 'danger'
  }
  return colors[category] || ''
}

// 获取分类文本
const getCategoryText = (category) => {
  const texts = {
    'TIMES': '次卡',
    'WEEKLY': '周卡', 
    'MONTHLY': '月卡',
    'YEARLY': '年卡'
  }
  return texts[category] || category
}

// 页面加载时获取数据
onMounted(() => {
  getPackageList()
})
</script>

<style scoped>
.recharge-package-management {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h1 {
  font-size: 24px;
  font-weight: 600;
  margin: 0 0 8px 0;
  color: #303133;
}

.page-header p {
  margin: 0;
  color: #909399;
  font-size: 14px;
}

.toolbar {
  margin-bottom: 20px;
  padding: 16px;
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.search-box {
  text-align: right;
}

.package-list {
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.package-name {
  display: flex;
  align-items: center;
}

.ml-2 {
  margin-left: 8px;
}

.price-info .current-price {
  font-weight: 600;
  color: #f56c6c;
  font-size: 16px;
}

.price-info .original-price {
  font-size: 12px;
  color: #909399;
  text-decoration: line-through;
  margin-left: 8px;
}

.price-info .bonus-amount {
  font-size: 12px;
  color: #67c23a;
  margin-left: 8px;
}

.discount-info {
  margin-top: 4px;
}

.bonus-info {
  margin-top: 4px;
}

.form-tip {
  margin-top: 4px;
  font-size: 12px;
  color: #909399;
}

.package-content {
  font-size: 14px;
  color: #606266;
}

.sort-order {
  font-weight: 600;
}

.dialog-footer {
  text-align: right;
}
</style> 