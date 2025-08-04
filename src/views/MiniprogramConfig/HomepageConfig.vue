<template>
  <div class="homepage-config">
    <div class="page-header">
      <h2>小程序首页配置</h2>
      <p>管理小程序首页的轮播图、场馆信息、会员卡、教练信息等配置</p>
    </div>

    <el-tabs v-model="activeTab" type="card" class="config-tabs">
      <!-- 轮播图配置 -->
      <el-tab-pane label="轮播图配置" name="banners">
        <div class="config-section">
          <div class="section-header">
            <h3>轮播图管理</h3>
            <el-button type="primary" @click="handleAddBanner">
              <el-icon><Plus /></el-icon>
              新增轮播图
            </el-button>
          </div>
          
          <el-table :data="banners" stripe>
            <el-table-column prop="id" label="ID" width="60" />
            <el-table-column label="图片预览" width="120">
              <template #default="scope">
                <el-image 
                  :src="scope.row.imageUrl" 
                  style="width: 80px; height: 40px"
                  fit="cover"
                  :preview-src-list="[scope.row.imageUrl]"
                />
              </template>
            </el-table-column>
            <el-table-column prop="title" label="标题" />
            <el-table-column prop="description" label="描述" />
            <el-table-column label="链接类型" width="100">
              <template #default="scope">
                <el-tag :type="scope.row.linkType === 'page' ? 'primary' : 'success'">
                  {{ scope.row.linkType === 'page' ? '页面' : '外链' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="sortOrder" label="排序" width="80" />
            <el-table-column label="状态" width="80">
              <template #default="scope">
                <el-switch 
                  v-model="scope.row.enabled" 
                  @change="handleBannerStatusChange(scope.row)"
                />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="scope">
                <el-button size="small" @click="handleEditBanner(scope.row)">编辑</el-button>
                <el-button size="small" type="danger" @click="handleDeleteBanner(scope.row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>

      <!-- 场馆信息配置 -->
      <el-tab-pane label="场馆信息" name="gymInfo">
        <div class="config-section">
          <div class="section-header">
            <h3>场馆基本信息</h3>
            <el-button type="primary" @click="handleSaveGymInfo">保存设置</el-button>
          </div>
          
          <el-form :model="gymInfo" label-width="120px" class="gym-info-form">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="场馆名称">
                  <el-input v-model="gymInfo.gymName" placeholder="请输入场馆名称" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="场馆标语">
                  <el-input v-model="gymInfo.gymSlogan" placeholder="请输入场馆标语" />
                </el-form-item>
              </el-col>
            </el-row>
            
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="联系电话">
                  <el-input v-model="gymInfo.phone" placeholder="请输入联系电话" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="营业时间">
                  <el-input v-model="gymInfo.businessHours" placeholder="如：00:00 - 23:59" />
                </el-form-item>
              </el-col>
            </el-row>
            
            <el-form-item label="场馆地址">
              <el-input v-model="gymInfo.address" placeholder="请输入详细地址" />
            </el-form-item>
            
            <el-form-item label="场馆Logo">
              <el-upload
                class="logo-uploader"
                :action="uploadUrl"
                :show-file-list="false"
                :on-success="handleLogoSuccess"
                :before-upload="beforeLogoUpload"
              >
                <img v-if="gymInfo.gymLogo" :src="gymInfo.gymLogo" class="logo-preview" />
                <el-icon v-else class="logo-uploader-icon"><Plus /></el-icon>
              </el-upload>
            </el-form-item>
            
            <el-form-item label="特色服务">
              <div class="features-container">
                <el-tag
                  v-for="(feature, index) in gymInfo.featureList"
                  :key="index"
                  closable
                  @close="removeFeature(index)"
                  class="feature-tag"
                >
                  {{ feature }}
                </el-tag>
                <el-input
                  v-if="inputVisible"
                  ref="InputRef"
                  v-model="inputValue"
                  class="feature-input"
                  size="small"
                  @keyup.enter="handleInputConfirm"
                  @blur="handleInputConfirm"
                />
                <el-button v-else class="button-new-tag" size="small" @click="showInput">
                  + 新增特色
                </el-button>
              </div>
            </el-form-item>
            
            <el-form-item label="状态文本">
              <el-input v-model="gymInfo.statusText" placeholder="如：当前空闲" />
            </el-form-item>
          </el-form>
        </div>
      </el-tab-pane>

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

      <!-- 教练信息配置 -->
      <el-tab-pane label="教练信息" name="trainers">
        <div class="config-section">
          <div class="section-header">
            <h3>教练信息管理</h3>
            <el-button type="primary" @click="handleAddTrainer">
              <el-icon><Plus /></el-icon>
              新增教练
            </el-button>
          </div>
          
          <el-table :data="trainers" stripe>
            <el-table-column prop="id" label="ID" width="60" />
            <el-table-column label="头像" width="80">
              <template #default="scope">
                <el-avatar :src="scope.row.avatarUrl" :size="40" />
              </template>
            </el-table-column>
            <el-table-column prop="trainerName" label="姓名" />
            <el-table-column prop="specialty" label="专业特长" />
            <el-table-column prop="experience" label="经验描述" />
            <el-table-column label="推荐" width="80">
              <template #default="scope">
                <el-switch 
                  v-model="scope.row.isFeatured" 
                  @change="handleTrainerFeaturedChange(scope.row)"
                />
              </template>
            </el-table-column>
            <el-table-column label="状态" width="80">
              <template #default="scope">
                <el-switch 
                  v-model="scope.row.enabled" 
                  @change="handleTrainerStatusChange(scope.row)"
                />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="scope">
                <el-button size="small" @click="handleEditTrainer(scope.row)">编辑</el-button>
                <el-button size="small" type="danger" @click="handleDeleteTrainer(scope.row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>
    </el-tabs>

    <!-- 轮播图编辑对话框 -->
    <el-dialog v-model="bannerDialogVisible" :title="bannerDialogTitle" width="600px">
      <el-form :model="currentBanner" label-width="100px">
        <el-form-item label="标题" required>
          <el-input v-model="currentBanner.title" placeholder="请输入轮播图标题" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="currentBanner.description" placeholder="请输入描述信息" />
        </el-form-item>
        <el-form-item label="图片" required>
          <el-upload
            class="banner-uploader"
            :action="uploadUrl"
            :show-file-list="false"
            :on-success="handleBannerImageSuccess"
            :before-upload="beforeImageUpload"
          >
            <img v-if="currentBanner.imageUrl" :src="currentBanner.imageUrl" class="banner-preview" />
            <el-icon v-else class="banner-uploader-icon"><Plus /></el-icon>
          </el-upload>
        </el-form-item>
        <el-form-item label="链接类型">
          <el-radio-group v-model="currentBanner.linkType">
            <el-radio label="page">页面跳转</el-radio>
            <el-radio label="url">外部链接</el-radio>
            <el-radio label="none">无链接</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="跳转链接" v-if="currentBanner.linkType !== 'none'">
          <el-input v-model="currentBanner.linkUrl" placeholder="请输入跳转链接" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="currentBanner.sortOrder" :min="0" />
        </el-form-item>
        <el-form-item label="生效时间">
          <el-date-picker
            v-model="bannerTimeRange"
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
        <el-button @click="bannerDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveBanner">确定</el-button>
      </template>
    </el-dialog>

    <!-- 其他对话框类似实现... -->
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { getBanners, getGymInfo, getRechargePromotions, getMembershipCards, getTrainers } from '@/api/miniprogramConfig'

// 响应式数据
const activeTab = ref('banners')
const uploadUrl = ref('/api/upload/image')

// 轮播图相关
const banners = ref([])
const bannerDialogVisible = ref(false)
const bannerDialogTitle = ref('')
const currentBanner = reactive({
  id: null,
  title: '',
  description: '',
  imageUrl: '',
  linkType: 'page',
  linkUrl: '',
  sortOrder: 0,
  enabled: true
})
const bannerTimeRange = ref([])

// 场馆信息相关
const gymInfo = reactive({
  gymName: '',
  gymLogo: '',
  gymSlogan: '',
  phone: '',
  businessHours: '',
  address: '',
  featureList: [],
  statusText: ''
})

const inputVisible = ref(false)
const inputValue = ref('')
const InputRef = ref()

// 充值优惠相关
const promotions = ref([])

// 会员卡相关
const memberCards = ref([])

// 教练信息相关
const trainers = ref([])

// 初始化数据
onMounted(() => {
  loadAllData()
})

// 加载所有数据
const loadAllData = async () => {
  try {
    await Promise.all([
      loadBanners(),
      loadGymInfo(),
      loadPromotions(),
      loadMemberCards(),
      loadTrainers()
    ])
  } catch (error) {
    ElMessage.error('加载数据失败：' + error.message)
  }
}

// 加载轮播图数据
const loadBanners = async () => {
  try {
    const response = await getBanners()
    banners.value = response.data || []
  } catch (error) {
    console.error('加载轮播图失败:', error)
  }
}

// 加载场馆信息
const loadGymInfo = async () => {
  try {
    const response = await getGymInfo()
    if (response.data) {
      Object.assign(gymInfo, response.data)
      gymInfo.featureList = response.data.features || []
    }
  } catch (error) {
    console.error('加载场馆信息失败:', error)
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

// 加载教练信息
const loadTrainers = async () => {
  try {
    const response = await getTrainers()
    trainers.value = response.data || []
  } catch (error) {
    console.error('加载教练信息失败:', error)
  }
}

// 轮播图相关方法
const handleAddBanner = () => {
  bannerDialogTitle.value = '新增轮播图'
  resetCurrentBanner()
  bannerDialogVisible.value = true
}

const handleEditBanner = (row) => {
  bannerDialogTitle.value = '编辑轮播图'
  Object.assign(currentBanner, row)
  if (row.startTime && row.endTime) {
    bannerTimeRange.value = [row.startTime, row.endTime]
  }
  bannerDialogVisible.value = true
}

const resetCurrentBanner = () => {
  Object.assign(currentBanner, {
    id: null,
    title: '',
    description: '',
    imageUrl: '',
    linkType: 'page',
    linkUrl: '',
    sortOrder: 0,
    enabled: true
  })
  bannerTimeRange.value = []
}

const handleSaveBanner = () => {
  if (!currentBanner.title || !currentBanner.imageUrl) {
    ElMessage.warning('请填写必填项')
    return
  }
  
  // 这里调用保存API
  ElMessage.success('保存成功')
  bannerDialogVisible.value = false
  loadBanners()
}

const handleDeleteBanner = (row) => {
  ElMessageBox.confirm('确定要删除这个轮播图吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    // 调用删除API
    ElMessage.success('删除成功')
    loadBanners()
  })
}

const handleBannerStatusChange = (row) => {
  // 调用状态更新API
  ElMessage.success(row.enabled ? '已启用' : '已禁用')
}

// 场馆信息相关方法
const handleSaveGymInfo = () => {
  // 调用保存API
  ElMessage.success('场馆信息保存成功')
}

const handleLogoSuccess = (response) => {
  gymInfo.gymLogo = response.data.url
}

const beforeLogoUpload = (file) => {
  const isJPG = file.type === 'image/jpeg' || file.type === 'image/png'
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isJPG) {
    ElMessage.error('上传头像图片只能是 JPG/PNG 格式!')
  }
  if (!isLt2M) {
    ElMessage.error('上传头像图片大小不能超过 2MB!')
  }
  return isJPG && isLt2M
}

// 特色服务标签相关方法
const removeFeature = (index) => {
  gymInfo.featureList.splice(index, 1)
}

const showInput = () => {
  inputVisible.value = true
  nextTick(() => {
    InputRef.value.input.focus()
  })
}

const handleInputConfirm = () => {
  if (inputValue.value) {
    gymInfo.featureList.push(inputValue.value)
  }
  inputVisible.value = false
  inputValue.value = ''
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

// 其他处理方法...
const handleAddPromotion = () => {
  ElMessage.info('新增充值优惠功能开发中...')
}

const handleEditPromotion = () => {
  ElMessage.info('编辑充值优惠功能开发中...')
}

const handleDeletePromotion = () => {
  ElMessage.info('删除充值优惠功能开发中...')
}

const handlePromotionStatusChange = () => {
  ElMessage.info('状态更新功能开发中...')
}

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

const handleAddTrainer = () => {
  ElMessage.info('新增教练功能开发中...')
}

const handleEditTrainer = () => {
  ElMessage.info('编辑教练功能开发中...')
}

const handleDeleteTrainer = () => {
  ElMessage.info('删除教练功能开发中...')
}

const handleTrainerStatusChange = () => {
  ElMessage.info('状态更新功能开发中...')
}

const handleTrainerFeaturedChange = () => {
  ElMessage.info('推荐状态更新功能开发中...')
}

const handleBannerImageSuccess = (response) => {
  currentBanner.imageUrl = response.data.url
}

const beforeImageUpload = (file) => {
  const isJPG = file.type === 'image/jpeg' || file.type === 'image/png'
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isJPG) {
    ElMessage.error('上传图片只能是 JPG/PNG 格式!')
  }
  if (!isLt2M) {
    ElMessage.error('上传图片大小不能超过 2MB!')
  }
  return isJPG && isLt2M
}
</script>

<style scoped>
.homepage-config {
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

.gym-info-form {
  max-width: 800px;
}

.logo-uploader .logo-preview {
  width: 80px;
  height: 80px;
  display: block;
  border-radius: 6px;
}

.logo-uploader .logo-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 80px;
  height: 80px;
  line-height: 80px;
  text-align: center;
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: .3s;
}

.logo-uploader .logo-uploader-icon:hover {
  border-color: #409eff;
}

.features-container {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.feature-tag {
  margin-right: 8px;
  margin-bottom: 8px;
}

.feature-input {
  width: 120px;
}

.button-new-tag {
  height: 24px;
  line-height: 22px;
  padding: 0 8px;
  font-size: 12px;
}

.banner-uploader .banner-preview {
  width: 200px;
  height: 100px;
  display: block;
  border-radius: 6px;
  object-fit: cover;
}

.banner-uploader .banner-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 200px;
  height: 100px;
  line-height: 100px;
  text-align: center;
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: .3s;
}

.banner-uploader .banner-uploader-icon:hover {
  border-color: #409eff;
}
</style> 