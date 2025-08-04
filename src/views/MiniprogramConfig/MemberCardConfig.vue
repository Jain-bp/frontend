<template>
  <div class="member-card-config">
    <div class="page-header">
      <h2>小程序会员卡配置</h2>
      <p>管理小程序中显示的会员卡类型、价格、权益等配置</p>
    </div>

    <div class="config-container">
      <div class="section-header">
        <h3>会员卡管理</h3>
        <el-button type="primary" @click="handleAddCard">
          <el-icon><Plus /></el-icon>
          新增会员卡
        </el-button>
      </div>
      
      <el-table :data="memberCards" stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="cardName" label="卡片名称" min-width="200" />
        <el-table-column label="卡片类型" width="120">
          <template #default="scope">
            <el-tag :type="getCardTypeColor(scope.row.cardType)">
              {{ getCardTypeName(scope.row.cardType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="价格" width="120">
          <template #default="scope">
            <div>
              <div class="price-current">¥{{ scope.row.price }}</div>
              <div v-if="scope.row.originalPrice && scope.row.originalPrice > scope.row.price" class="price-original">
                原价：¥{{ scope.row.originalPrice }}
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="validityPeriod" label="有效期" width="100" />
        <el-table-column label="特色功能" min-width="200">
          <template #default="scope">
            <el-tag 
              v-for="feature in scope.row.features" 
              :key="feature"
              size="small"
              class="feature-tag"
            >
              {{ feature }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="推荐" width="80">
          <template #default="scope">
            <el-switch 
              v-model="scope.row.isRecommended" 
              @change="handleRecommendChange(scope.row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="状态" width="80">
          <template #default="scope">
            <el-switch 
              v-model="scope.row.enabled" 
              @change="handleStatusChange(scope.row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180">
          <template #default="scope">
            <el-button size="small" @click="handleEditCard(scope.row)">编辑</el-button>
            <el-button size="small" @click="handlePreviewCard(scope.row)">预览</el-button>
            <el-button size="small" type="danger" @click="handleDeleteCard(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 会员卡编辑对话框 -->
    <el-dialog v-model="cardDialogVisible" :title="cardDialogTitle" width="700px">
      <el-form :model="currentCard" :rules="cardRules" ref="cardFormRef" label-width="120px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="卡片名称" prop="cardName">
              <el-input v-model="currentCard.cardName" placeholder="请输入卡片名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="卡片类型" prop="cardType">
              <el-select v-model="currentCard.cardType" placeholder="请选择卡片类型">
                <el-option label="学生卡" value="student" />
                <el-option label="企业卡" value="company" />
                <el-option label="自由卡" value="freedom" />
                <el-option label="VIP卡" value="vip" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="价格" prop="price">
              <el-input-number v-model="currentCard.price" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="原价">
              <el-input-number v-model="currentCard.originalPrice" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="有效期" prop="validityPeriod">
              <el-input v-model="currentCard.validityPeriod" placeholder="如：30天、3个月" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="有效天数" prop="validityDays">
              <el-input-number v-model="currentCard.validityDays" :min="1" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="特色功能">
          <el-tag
            v-for="(feature, index) in currentCard.features"
            :key="index"
            closable
            @close="removeFeature(index)"
            class="feature-input-tag"
          >
            {{ feature }}
          </el-tag>
          <el-input
            v-if="featureInputVisible"
            ref="featureInputRef"
            v-model="featureInputValue"
            size="small"
            @keyup.enter="handleFeatureInputConfirm"
            @blur="handleFeatureInputConfirm"
            class="feature-input"
          />
          <el-button v-else size="small" @click="showFeatureInput">+ 添加特色</el-button>
        </el-form-item>

        <el-form-item label="卡片描述">
          <el-input
            v-model="currentCard.description"
            type="textarea"
            :rows="3"
            placeholder="请输入卡片描述"
          />
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="背景颜色">
              <el-input v-model="currentCard.backgroundColor" placeholder="CSS渐变色或颜色值" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="文字颜色">
              <el-input v-model="currentCard.textColor" placeholder="如：#ffffff" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="推荐卡片">
              <el-switch v-model="currentCard.isRecommended" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="启用状态">
              <el-switch v-model="currentCard.enabled" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      
      <template #footer>
        <el-button @click="cardDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveCard">保存</el-button>
      </template>
    </el-dialog>

    <!-- 卡片预览对话框 -->
    <el-dialog v-model="previewDialogVisible" title="卡片预览" width="400px">
      <div class="card-preview" :style="getCardStyle(previewCard)">
        <div class="card-header">
          <h3 class="card-name">{{ previewCard.cardName }}</h3>
          <div class="card-type">
            <el-tag :type="getCardTypeColor(previewCard.cardType)" size="small">
              {{ getCardTypeName(previewCard.cardType) }}
            </el-tag>
          </div>
        </div>
        
        <div class="card-price">
          <span class="price-current">¥{{ previewCard.price }}</span>
          <span v-if="previewCard.originalPrice && previewCard.originalPrice > previewCard.price" class="price-original">
            ¥{{ previewCard.originalPrice }}
          </span>
        </div>
        
        <div class="card-validity">
          有效期：{{ previewCard.validityPeriod }}
        </div>
        
        <div class="card-features">
          <el-tag 
            v-for="feature in previewCard.features" 
            :key="feature"
            size="small"
            class="preview-feature-tag"
          >
            {{ feature }}
          </el-tag>
        </div>
        
        <div v-if="previewCard.description" class="card-description">
          {{ previewCard.description }}
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { getMembershipCards } from '@/api/miniprogramConfig'

// 响应式数据
const memberCards = ref([])
const cardDialogVisible = ref(false)
const cardDialogTitle = ref('')
const previewDialogVisible = ref(false)
const previewCard = ref({})

// 表单相关
const cardFormRef = ref()
const currentCard = reactive({
  id: null,
  cardName: '',
  cardType: '',
  price: 0,
  originalPrice: 0,
  validityPeriod: '',
  validityDays: 30,
  features: [],
  description: '',
  backgroundColor: 'linear-gradient(135deg, #667eea, #764ba2)',
  textColor: '#ffffff',
  isRecommended: false,
  enabled: true
})

// 特色功能输入
const featureInputVisible = ref(false)
const featureInputValue = ref('')
const featureInputRef = ref()

// 表单验证规则
const cardRules = {
  cardName: [
    { required: true, message: '请输入卡片名称', trigger: 'blur' }
  ],
  cardType: [
    { required: true, message: '请选择卡片类型', trigger: 'change' }
  ],
  price: [
    { required: true, message: '请输入价格', trigger: 'blur' }
  ],
  validityPeriod: [
    { required: true, message: '请输入有效期', trigger: 'blur' }
  ],
  validityDays: [
    { required: true, message: '请输入有效天数', trigger: 'blur' }
  ]
}

// 初始化数据
onMounted(() => {
  loadMemberCards()
})

// 加载会员卡数据
const loadMemberCards = async () => {
  try {
    const response = await getMembershipCards()
    memberCards.value = response.data || []
  } catch (error) {
    ElMessage.error('加载会员卡数据失败：' + error.message)
  }
}

// 新增会员卡
const handleAddCard = () => {
  cardDialogTitle.value = '新增会员卡'
  resetCurrentCard()
  cardDialogVisible.value = true
}

// 编辑会员卡
const handleEditCard = (row) => {
  cardDialogTitle.value = '编辑会员卡'
  Object.assign(currentCard, {
    ...row,
    features: [...(row.features || [])]
  })
  cardDialogVisible.value = true
}

// 预览会员卡
const handlePreviewCard = (row) => {
  previewCard.value = { ...row }
  previewDialogVisible.value = true
}

// 删除会员卡
const handleDeleteCard = (row) => {
  ElMessageBox.confirm('确定要删除这张会员卡吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    // 调用删除API
    ElMessage.success('删除成功')
    loadMemberCards()
  })
}

// 状态变更
const handleStatusChange = (row) => {
  // 调用状态更新API
  ElMessage.success(row.enabled ? '已启用' : '已禁用')
}

// 推荐状态变更
const handleRecommendChange = (row) => {
  // 调用推荐状态更新API
  ElMessage.success(row.isRecommended ? '已设为推荐' : '已取消推荐')
}

// 保存会员卡
const handleSaveCard = () => {
  cardFormRef.value.validate((valid) => {
    if (valid) {
      // 调用保存API
      ElMessage.success('保存成功')
      cardDialogVisible.value = false
      loadMemberCards()
    } else {
      ElMessage.warning('请填写必填项')
    }
  })
}

// 重置当前卡片数据
const resetCurrentCard = () => {
  Object.assign(currentCard, {
    id: null,
    cardName: '',
    cardType: '',
    price: 0,
    originalPrice: 0,
    validityPeriod: '',
    validityDays: 30,
    features: [],
    description: '',
    backgroundColor: 'linear-gradient(135deg, #667eea, #764ba2)',
    textColor: '#ffffff',
    isRecommended: false,
    enabled: true
  })
}

// 特色功能管理
const showFeatureInput = () => {
  featureInputVisible.value = true
  nextTick(() => {
    featureInputRef.value?.focus()
  })
}

const handleFeatureInputConfirm = () => {
  if (featureInputValue.value && !currentCard.features.includes(featureInputValue.value)) {
    currentCard.features.push(featureInputValue.value)
  }
  featureInputVisible.value = false
  featureInputValue.value = ''
}

const removeFeature = (index) => {
  currentCard.features.splice(index, 1)
}

// 工具方法
const getCardTypeColor = (type) => {
  const colorMap = {
    student: 'warning',
    company: 'danger',
    freedom: 'success',
    vip: ''
  }
  return colorMap[type] || 'info'
}

const getCardTypeName = (type) => {
  const nameMap = {
    student: '学生卡',
    company: '企业卡',
    freedom: '自由卡',
    vip: 'VIP卡'
  }
  return nameMap[type] || '其他'
}

const getCardStyle = (card) => {
  return {
    background: card.backgroundColor || 'linear-gradient(135deg, #667eea, #764ba2)',
    color: card.textColor || '#ffffff'
  }
}
</script>

<style scoped>
.member-card-config {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0 0 8px 0;
  color: #303133;
}

.page-header p {
  margin: 0;
  color: #909399;
  font-size: 14px;
}

.config-container {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #ebeef5;
}

.section-header h3 {
  margin: 0;
  color: #303133;
}

.price-current {
  font-weight: bold;
  color: #f56c6c;
}

.price-original {
  font-size: 12px;
  color: #909399;
  text-decoration: line-through;
}

.feature-tag {
  margin-right: 4px;
  margin-bottom: 4px;
}

.feature-input-tag {
  margin-right: 8px;
  margin-bottom: 4px;
}

.feature-input {
  width: 90px;
  margin-left: 8px;
  vertical-align: bottom;
}

/* 卡片预览样式 */
.card-preview {
  padding: 20px;
  border-radius: 12px;
  min-height: 200px;
  position: relative;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.card-name {
  margin: 0;
  font-size: 18px;
  font-weight: bold;
}

.card-price {
  margin-bottom: 12px;
}

.card-price .price-current {
  font-size: 24px;
  font-weight: bold;
  margin-right: 8px;
}

.card-price .price-original {
  font-size: 14px;
  text-decoration: line-through;
  opacity: 0.8;
}

.card-validity {
  margin-bottom: 12px;
  font-size: 14px;
  opacity: 0.9;
}

.card-features {
  margin-bottom: 12px;
}

.preview-feature-tag {
  margin-right: 4px;
  margin-bottom: 4px;
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: inherit;
}

.card-description {
  font-size: 14px;
  line-height: 1.5;
  opacity: 0.9;
}
</style> 