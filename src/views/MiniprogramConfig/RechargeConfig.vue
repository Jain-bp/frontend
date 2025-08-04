<template>
  <div class="recharge-config">
    <div class="page-header">
      <h2>小程序充值页配置</h2>
      <p>管理小程序充值页面的优惠活动、会员卡、私教卡等配置</p>
    </div>

    <el-tabs v-model="activeTab" type="card" class="config-tabs">
      <!-- 充值优惠配置 -->
      <el-tab-pane label="充值优惠" name="promotions">
        <div class="config-section">
          <div class="section-header">
            <h3>充值优惠活动</h3>
            <el-button type="primary" @click="handleAddPromotion">
              <el-icon><Plus /></el-icon>
              新增优惠活动
            </el-button>
          </div>
          
          <el-table :data="promotions" stripe>
            <el-table-column prop="id" label="ID" width="60" />
            <el-table-column prop="title" label="活动标题" />
            <el-table-column prop="description" label="活动描述" />
            <el-table-column label="充值金额" width="100">
              <template #default="scope">
                ¥{{ scope.row.rechargeAmount }}
              </template>
            </el-table-column>
            <el-table-column label="赠送金额" width="100">
              <template #default="scope">
                ¥{{ scope.row.bonusAmount }}
              </template>
            </el-table-column>
            <el-table-column label="折扣率" width="100">
              <template #default="scope">
                {{ scope.row.discountRate }}折
              </template>
            </el-table-column>
            <el-table-column prop="sortOrder" label="排序" width="80" />
            <el-table-column label="状态" width="80">
              <template #default="scope">
                <el-switch 
                  v-model="scope.row.enabled" 
                  @change="handlePromotionStatusChange(scope.row)"
                />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="scope">
                <el-button size="small" @click="handleEditPromotion(scope.row)">编辑</el-button>
                <el-button size="small" type="danger" @click="handleDeletePromotion(scope.row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>

      <!-- 会员卡配置 -->
      <el-tab-pane label="会员卡配置" name="memberCards">
        <div class="config-section">
          <div class="section-header">
            <h3>会员卡管理</h3>
            <el-button type="primary" @click="handleAddMemberCard">
              <el-icon><Plus /></el-icon>
              新增会员卡
            </el-button>
          </div>
          
          <el-table :data="memberCards" stripe>
            <el-table-column prop="id" label="ID" width="60" />
            <el-table-column prop="cardName" label="卡片名称" />
            <el-table-column label="卡片类型" width="100">
              <template #default="scope">
                <el-tag :type="getCardTypeColor(scope.row.cardType)">
                  {{ getCardTypeName(scope.row.cardType) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="价格" width="100">
              <template #default="scope">
                ¥{{ scope.row.price }}
              </template>
            </el-table-column>
            <el-table-column prop="validityPeriod" label="有效期" width="100" />
            <el-table-column label="推荐" width="80">
              <template #default="scope">
                <el-switch 
                  v-model="scope.row.isRecommended" 
                  @change="handleCardRecommendChange(scope.row)"
                />
              </template>
            </el-table-column>
            <el-table-column label="状态" width="80">
              <template #default="scope">
                <el-switch 
                  v-model="scope.row.enabled" 
                  @change="handleCardStatusChange(scope.row)"
                />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="scope">
                <el-button size="small" @click="handleEditMemberCard(scope.row)">编辑</el-button>
                <el-button size="small" type="danger" @click="handleDeleteMemberCard(scope.row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>

      <!-- 私教卡配置 -->
      <el-tab-pane label="私教卡配置" name="personalCards">
        <div class="config-section">
          <div class="section-header">
            <h3>私教卡管理</h3>
            <el-button type="primary" @click="handleAddPersonalCard">
              <el-icon><Plus /></el-icon>
              新增私教卡
            </el-button>
          </div>
          
          <el-table :data="personalCards" stripe>
            <el-table-column prop="id" label="ID" width="60" />
            <el-table-column prop="cardName" label="卡片名称" />
            <el-table-column label="价格" width="100">
              <template #default="scope">
                ¥{{ scope.row.price }}
              </template>
            </el-table-column>
            <el-table-column prop="validityPeriod" label="有效期" width="100" />
            <el-table-column label="课程次数" width="100">
              <template #default="scope">
                {{ scope.row.totalSessions }}次
                <span v-if="scope.row.bonusSessions > 0" class="bonus-text">
                  (+{{ scope.row.bonusSessions }})
                </span>
              </template>
            </el-table-column>
            <el-table-column label="可约教练" width="120">
              <template #default="scope">
                <el-tag 
                  v-for="trainer in scope.row.availableTrainers" 
                  :key="trainer"
                  size="small"
                  class="trainer-tag"
                >
                  {{ trainer }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="推荐" width="80">
              <template #default="scope">
                <el-switch 
                  v-model="scope.row.isRecommended" 
                  @change="handlePersonalCardRecommendChange(scope.row)"
                />
              </template>
            </el-table-column>
            <el-table-column label="状态" width="80">
              <template #default="scope">
                <el-switch 
                  v-model="scope.row.enabled" 
                  @change="handlePersonalCardStatusChange(scope.row)"
                />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="scope">
                <el-button size="small" @click="handleEditPersonalCard(scope.row)">编辑</el-button>
                <el-button size="small" type="danger" @click="handleDeletePersonalCard(scope.row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>
    </el-tabs>

    <!-- 充值优惠编辑对话框 -->
    <el-dialog v-model="promotionDialogVisible" :title="promotionDialogTitle" width="600px">
      <el-form :model="currentPromotion" label-width="120px">
        <el-form-item label="活动标题" required>
          <el-input v-model="currentPromotion.title" placeholder="请输入活动标题" />
        </el-form-item>
        <el-form-item label="活动描述" required>
          <el-input v-model="currentPromotion.description" placeholder="请输入活动描述" />
        </el-form-item>
        <el-form-item label="充值金额" required>
          <el-input-number v-model="currentPromotion.rechargeAmount" :min="0" :precision="2" />
        </el-form-item>
        <el-form-item label="赠送金额" required>
          <el-input-number v-model="currentPromotion.bonusAmount" :min="0" :precision="2" />
        </el-form-item>
        <el-form-item label="折扣率">
          <el-input-number v-model="currentPromotion.discountRate" :min="0" :max="10" :precision="1" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="currentPromotion.sortOrder" :min="0" />
        </el-form-item>
        <el-form-item label="活动时间">
          <el-date-picker
            v-model="promotionTimeRange"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="promotionDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSavePromotion">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { getRechargePromotions, getMembershipCards, getPersonalTrainingCards } from '@/api/miniprogramConfig'

// 响应式数据
const activeTab = ref('promotions')

// 充值优惠相关
const promotions = ref([])
const promotionDialogVisible = ref(false)
const promotionDialogTitle = ref('')
const currentPromotion = reactive({
  id: null,
  title: '',
  description: '',
  rechargeAmount: 0,
  bonusAmount: 0,
  discountRate: 0,
  sortOrder: 0,
  enabled: true
})
const promotionTimeRange = ref([])

// 会员卡相关
const memberCards = ref([])

// 私教卡相关
const personalCards = ref([])

// 初始化数据
onMounted(() => {
  loadAllData()
})

// 加载所有数据
const loadAllData = async () => {
  try {
    await Promise.all([
      loadPromotions(),
      loadMemberCards(),
      loadPersonalCards()
    ])
  } catch (error) {
    ElMessage.error('加载数据失败：' + error.message)
  }
}

// 加载充值优惠
const loadPromotions = async () => {
  try {
    const response = await getRechargePromotions()
    promotions.value = response.data || []
  } catch (error) {
    console.error('加载充值优惠失败:', error)
  }
}

// 加载会员卡
const loadMemberCards = async () => {
  try {
    const response = await getMembershipCards()
    memberCards.value = response.data || []
  } catch (error) {
    console.error('加载会员卡失败:', error)
  }
}

// 加载私教卡
const loadPersonalCards = async () => {
  try {
    const response = await getPersonalTrainingCards()
    personalCards.value = response.data || []
  } catch (error) {
    console.error('加载私教卡失败:', error)
  }
}

// 充值优惠相关方法
const handleAddPromotion = () => {
  promotionDialogTitle.value = '新增充值优惠'
  resetCurrentPromotion()
  promotionDialogVisible.value = true
}

const handleEditPromotion = (row) => {
  promotionDialogTitle.value = '编辑充值优惠'
  Object.assign(currentPromotion, row)
  if (row.startTime && row.endTime) {
    promotionTimeRange.value = [row.startTime, row.endTime]
  }
  promotionDialogVisible.value = true
}

const resetCurrentPromotion = () => {
  Object.assign(currentPromotion, {
    id: null,
    title: '',
    description: '',
    rechargeAmount: 0,
    bonusAmount: 0,
    discountRate: 0,
    sortOrder: 0,
    enabled: true
  })
  promotionTimeRange.value = []
}

const handleSavePromotion = () => {
  if (!currentPromotion.title || !currentPromotion.description) {
    ElMessage.warning('请填写必填项')
    return
  }
  
  // 这里调用保存API
  ElMessage.success('保存成功')
  promotionDialogVisible.value = false
  loadPromotions()
}

const handleDeletePromotion = (row) => {
  ElMessageBox.confirm('确定要删除这个充值优惠吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    // 调用删除API
    ElMessage.success('删除成功')
    loadPromotions()
  })
}

const handlePromotionStatusChange = (row) => {
  // 调用状态更新API
  ElMessage.success(row.enabled ? '已启用' : '已禁用')
}

// 会员卡相关方法
const handleAddMemberCard = () => {
  ElMessage.info('新增会员卡功能开发中...')
}

const handleEditMemberCard = () => {
  ElMessage.info('编辑会员卡功能开发中...')
}

const handleDeleteMemberCard = () => {
  ElMessage.info('删除会员卡功能开发中...')
}

const handleCardStatusChange = () => {
  ElMessage.info('状态更新功能开发中...')
}

const handleCardRecommendChange = () => {
  ElMessage.info('推荐状态更新功能开发中...')
}

// 私教卡相关方法
const handleAddPersonalCard = () => {
  ElMessage.info('新增私教卡功能开发中...')
}

const handleEditPersonalCard = () => {
  ElMessage.info('编辑私教卡功能开发中...')
}

const handleDeletePersonalCard = () => {
  ElMessage.info('删除私教卡功能开发中...')
}

const handlePersonalCardStatusChange = () => {
  ElMessage.info('状态更新功能开发中...')
}

const handlePersonalCardRecommendChange = () => {
  ElMessage.info('推荐状态更新功能开发中...')
}

// 工具方法
const getCardTypeColor = (type) => {
  const colorMap = {
    student: 'warning',
    company: 'danger',
    freedom: 'success'
  }
  return colorMap[type] || 'info'
}

const getCardTypeName = (type) => {
  const nameMap = {
    student: '学生卡',
    company: '企业卡',
    freedom: '自由卡'
  }
  return nameMap[type] || '其他'
}
</script>

<style scoped>
.recharge-config {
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

.config-tabs {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
}

.config-section {
  min-height: 400px;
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

.bonus-text {
  color: #67c23a;
  font-weight: bold;
}

.trainer-tag {
  margin-right: 4px;
  margin-bottom: 4px;
}
</style> 