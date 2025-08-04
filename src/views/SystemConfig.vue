<template>
  <div class="system-config">
    <div class="page-header">
      <h1>系统配置</h1>
    </div>

    <!-- 配置分类标签 -->
    <div class="config-tabs">
      <el-tabs v-model="activeTab" @tab-click="handleTabClick">
        <el-tab-pane label="计费配置" name="BILLING">
          <div class="billing-config">
            <el-card>
              <template #header>
                <span>计费规则设置</span>
              </template>
              
              <el-form 
                ref="billingFormRef"
                :model="billingConfig" 
                label-width="150px"
                :rules="billingRules"
              >
                <el-form-item label="每分钟费率" prop="perMinuteRate">
                  <el-input-number
                    v-model="billingConfig.perMinuteRate"
                    :min="0"
                    :step="0.1"
                    :precision="2"
                    placeholder="请输入每分钟费率"
                  />
                  <span class="unit">元/分钟</span>
                </el-form-item>

                <el-form-item label="最低消费" prop="minimumCharge">
                  <el-input-number
                    v-model="billingConfig.minimumCharge"
                    :min="0"
                    :step="0.5"
                    :precision="2"
                    placeholder="请输入最低消费金额"
                  />
                  <span class="unit">元</span>
                </el-form-item>

                <el-form-item label="免费时长" prop="freeMinutes">
                  <el-input-number
                    v-model="billingConfig.freeMinutes"
                    :min="0"
                    :step="1"
                    placeholder="请输入免费时长"
                  />
                  <span class="unit">分钟</span>
                </el-form-item>

                <el-form-item>
                  <el-button type="primary" @click="saveBillingConfig" :loading="saving">
                    保存配置
                  </el-button>
                  <el-button @click="resetBillingConfig">重置</el-button>
                </el-form-item>
              </el-form>
            </el-card>

            <!-- 计费预览 -->
            <el-card class="preview-card">
              <template #header>
                <span>计费预览</span>
              </template>
              
              <div class="preview-section">
                <el-form inline>
                  <el-form-item label="使用时长">
                    <el-input-number
                      v-model="previewMinutes"
                      :min="0"
                      :step="1"
                      placeholder="请输入使用时长"
                      @change="updatePreview"
                    />
                    <span class="unit">分钟</span>
                  </el-form-item>
                </el-form>

                <div class="preview-result" v-if="previewResult">
                  <div class="result-item">
                    <span class="label">总时长：</span>
                    <span class="value">{{ previewResult.totalMinutes }} 分钟</span>
                  </div>
                  <div class="result-item">
                    <span class="label">免费时长：</span>
                    <span class="value">{{ previewResult.freeMinutes }} 分钟</span>
                  </div>
                  <div class="result-item">
                    <span class="label">计费时长：</span>
                    <span class="value">{{ previewResult.billableMinutes }} 分钟</span>
                  </div>
                  <div class="result-item">
                    <span class="label">每分钟费率：</span>
                    <span class="value">{{ previewResult.perMinuteRate }} 元</span>
                  </div>
                  <div class="result-item">
                    <span class="label">最低消费：</span>
                    <span class="value">{{ previewResult.minimumCharge }} 元</span>
                  </div>
                  <div class="result-item total">
                    <span class="label">应付金额：</span>
                    <span class="value">{{ previewResult.totalFee }} 元</span>
                  </div>
                </div>
              </div>
            </el-card>
          </div>
        </el-tab-pane>

        <el-tab-pane label="通用配置" name="GENERAL">
          <div class="general-config">
            <el-card>
              <template #header>
                <span>基本信息设置</span>
              </template>
              
              <el-form 
                ref="generalFormRef"
                :model="generalConfig" 
                label-width="150px"
              >
                <el-form-item label="健身房名称">
                  <el-input
                    v-model="generalConfig.gymName"
                    placeholder="请输入健身房名称"
                  />
                </el-form-item>

                <el-form-item label="联系电话">
                  <el-input
                    v-model="generalConfig.contactPhone"
                    placeholder="请输入联系电话"
                  />
                </el-form-item>

                <el-form-item>
                  <el-button type="primary" @click="saveGeneralConfig" :loading="saving">
                    保存配置
                  </el-button>
                </el-form-item>
              </el-form>
            </el-card>
          </div>
        </el-tab-pane>

        <el-tab-pane label="会员卡配置" name="MEMBER_CARD">
          <div class="member-card-config">
            <el-card>
              <template #header>
                <span>会员卡默认设置</span>
              </template>
              
              <el-form 
                ref="memberCardFormRef"
                :model="memberCardConfig" 
                label-width="150px"
              >
                <el-form-item label="默认有效期">
                  <el-input-number
                    v-model="memberCardConfig.defaultValidityDays"
                    :min="1"
                    :step="1"
                    placeholder="请输入默认有效期"
                  />
                  <span class="unit">天</span>
                </el-form-item>

                <el-form-item>
                  <el-button type="primary" @click="saveMemberCardConfig" :loading="saving">
                    保存配置
                  </el-button>
                </el-form-item>
              </el-form>
            </el-card>
          </div>
        </el-tab-pane>

        <el-tab-pane label="私教配置" name="TRAINER_COURSE">
          <div class="trainer-config">
            <el-card>
              <template #header>
                <span>私教课程默认设置</span>
              </template>
              
              <el-form 
                ref="trainerFormRef"
                :model="trainerConfig" 
                label-width="150px"
              >
                <el-form-item label="默认有效期">
                  <el-input-number
                    v-model="trainerConfig.defaultValidityDays"
                    :min="1"
                    :step="1"
                    placeholder="请输入默认有效期"
                  />
                  <span class="unit">天</span>
                </el-form-item>

                <el-form-item label="预约提醒">
                  <el-input-number
                    v-model="trainerConfig.bookingReminderHours"
                    :min="0"
                    :step="1"
                    placeholder="请输入预约提醒时间"
                  />
                  <span class="unit">小时前</span>
                </el-form-item>

                <el-form-item>
                  <el-button type="primary" @click="saveTrainerConfig" :loading="saving">
                    保存配置
                  </el-button>
                </el-form-item>
              </el-form>
            </el-card>
          </div>
        </el-tab-pane>

        <el-tab-pane label="所有配置" name="ALL">
          <div class="all-config">
            <el-card>
              <template #header>
                <div class="card-header">
                  <span>所有系统配置</span>
                  <el-button type="primary" size="small" @click="loadAllConfigs">
                    刷新
                  </el-button>
                </div>
              </template>
              
              <el-table :data="allConfigs" v-loading="loading" stripe>
                <el-table-column prop="configKey" label="配置键" min-width="200" />
                <el-table-column prop="configValue" label="配置值" min-width="150" />
                <el-table-column prop="configType" label="类型" width="100" />
                <el-table-column prop="category" label="分类" width="120" />
                <el-table-column prop="description" label="描述" min-width="200" />
                <el-table-column prop="isSystem" label="系统配置" width="100">
                  <template #default="{ row }">
                    <el-tag :type="row.isSystem === 1 ? 'danger' : 'success'">
                      {{ row.isSystem === 1 ? '是' : '否' }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="150" fixed="right">
                  <template #default="{ row }">
                    <el-button type="primary" size="small" @click="editConfig(row)">
                      编辑
                    </el-button>
                    <el-button 
                      type="danger" 
                      size="small" 
                      @click="deleteConfig(row)"
                      :disabled="row.isSystem === 1"
                    >
                      删除
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
            </el-card>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 编辑配置对话框 -->
    <el-dialog
      v-model="editDialogVisible"
      title="编辑配置"
      width="500px"
    >
      <el-form
        ref="editFormRef"
        :model="editingConfig"
        label-width="100px"
      >
        <el-form-item label="配置键">
          <el-input v-model="editingConfig.configKey" :disabled="true" />
        </el-form-item>
        <el-form-item label="配置值">
          <el-input v-model="editingConfig.configValue" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="editingConfig.description" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveEditingConfig" :loading="saving">
          保存
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '@/utils/request'

// 响应式数据
const loading = ref(false)
const saving = ref(false)
const activeTab = ref('BILLING')
const editDialogVisible = ref(false)

// 计费配置
const billingConfig = reactive({
  perMinuteRate: 0.5,
  minimumCharge: 1.0,
  freeMinutes: 5
})

// 通用配置
const generalConfig = reactive({
  gymName: 'BlackPink铁馆',
  contactPhone: '18910477653'
})

// 会员卡配置
const memberCardConfig = reactive({
  defaultValidityDays: 365
})

// 私教配置
const trainerConfig = reactive({
  defaultValidityDays: 90,
  bookingReminderHours: 2
})

// 所有配置
const allConfigs = ref([])

// 编辑中的配置
const editingConfig = reactive({
  id: null,
  configKey: '',
  configValue: '',
  description: ''
})

// 计费预览
const previewMinutes = ref(30)
const previewResult = ref(null)

// 表单验证规则
const billingRules = {
  perMinuteRate: [
    { required: true, message: '请输入每分钟费率', trigger: 'blur' }
  ],
  minimumCharge: [
    { required: true, message: '请输入最低消费金额', trigger: 'blur' }
  ],
  freeMinutes: [
    { required: true, message: '请输入免费时长', trigger: 'blur' }
  ]
}

// 生命周期
onMounted(() => {
  loadBillingConfig()
  loadGeneralConfig()
  loadMemberCardConfig()
  loadTrainerConfig()
  updatePreview()
})

// 方法
const handleTabClick = (tab) => {
  if (tab.name === 'ALL') {
    loadAllConfigs()
  }
}

const loadBillingConfig = async () => {
  try {
    const response = await request.get('/system-config/billing')
    if (response.data.success) {
      Object.assign(billingConfig, response.data.data)
      updatePreview()
    }
  } catch (error) {
    console.error('加载计费配置失败:', error)
  }
}

const loadGeneralConfig = async () => {
  try {
    const response = await request.get('/system-config/category/GENERAL')
    if (response.data.success) {
      const configs = response.data.data
      configs.forEach(config => {
        if (config.configKey === 'system.gym_name') {
          generalConfig.gymName = config.configValue
        } else if (config.configKey === 'system.contact_phone') {
          generalConfig.contactPhone = config.configValue
        }
      })
    }
  } catch (error) {
    console.error('加载通用配置失败:', error)
  }
}

const loadMemberCardConfig = async () => {
  try {
    const response = await request.get('/system-config/category/MEMBER_CARD')
    if (response.data.success) {
      const configs = response.data.data
      configs.forEach(config => {
        if (config.configKey === 'member_card.default_validity_days') {
          memberCardConfig.defaultValidityDays = parseInt(config.configValue)
        }
      })
    }
  } catch (error) {
    console.error('加载会员卡配置失败:', error)
  }
}

const loadTrainerConfig = async () => {
  try {
    const response = await request.get('/system-config/category/TRAINER_COURSE')
    if (response.data.success) {
      const configs = response.data.data
      configs.forEach(config => {
        if (config.configKey === 'trainer_course.default_validity_days') {
          trainerConfig.defaultValidityDays = parseInt(config.configValue)
        } else if (config.configKey === 'notification.booking_reminder_hours') {
          trainerConfig.bookingReminderHours = parseInt(config.configValue)
        }
      })
    }
  } catch (error) {
    console.error('加载私教配置失败:', error)
  }
}

const loadAllConfigs = async () => {
  loading.value = true
  try {
    const response = await request.get('/system-config/all')
    if (response.data.success) {
      allConfigs.value = response.data.data
    } else {
      ElMessage.error(response.data.message)
    }
  } catch (error) {
    ElMessage.error('加载配置失败')
  } finally {
    loading.value = false
  }
}

const saveBillingConfig = async () => {
  saving.value = true
  try {
    const response = await request.put('/system-config/billing', billingConfig)
    if (response.data.success) {
      ElMessage.success('计费配置保存成功')
      updatePreview()
    } else {
      ElMessage.error(response.data.message)
    }
  } catch (error) {
    ElMessage.error('保存失败')
  } finally {
    saving.value = false
  }
}

const saveGeneralConfig = async () => {
  saving.value = true
  try {
    const configs = [
      { configKey: 'system.gym_name', configValue: generalConfig.gymName },
      { configKey: 'system.contact_phone', configValue: generalConfig.contactPhone }
    ]
    
    const response = await request.put('/system-config/batch', configs)
    if (response.data.success) {
      ElMessage.success('通用配置保存成功')
    } else {
      ElMessage.error(response.data.message)
    }
  } catch (error) {
    ElMessage.error('保存失败')
  } finally {
    saving.value = false
  }
}

const saveMemberCardConfig = async () => {
  saving.value = true
  try {
    const configs = [
      { configKey: 'member_card.default_validity_days', configValue: memberCardConfig.defaultValidityDays.toString() }
    ]
    
    const response = await request.put('/system-config/batch', configs)
    if (response.data.success) {
      ElMessage.success('会员卡配置保存成功')
    } else {
      ElMessage.error(response.data.message)
    }
  } catch (error) {
    ElMessage.error('保存失败')
  } finally {
    saving.value = false
  }
}

const saveTrainerConfig = async () => {
  saving.value = true
  try {
    const configs = [
      { configKey: 'trainer_course.default_validity_days', configValue: trainerConfig.defaultValidityDays.toString() },
      { configKey: 'notification.booking_reminder_hours', configValue: trainerConfig.bookingReminderHours.toString() }
    ]
    
    const response = await request.put('/system-config/batch', configs)
    if (response.data.success) {
      ElMessage.success('私教配置保存成功')
    } else {
      ElMessage.error(response.data.message)
    }
  } catch (error) {
    ElMessage.error('保存失败')
  } finally {
    saving.value = false
  }
}

const resetBillingConfig = () => {
  Object.assign(billingConfig, {
    perMinuteRate: 0.5,
    minimumCharge: 1.0,
    freeMinutes: 5
  })
  updatePreview()
}

const updatePreview = async () => {
  if (previewMinutes.value >= 0) {
    try {
      const response = await request.post('/system-config/calculate-fee', {
        minutes: previewMinutes.value
      })
      if (response.data.success) {
        previewResult.value = response.data.data
      }
    } catch (error) {
      console.error('计算费用失败:', error)
    }
  }
}

const editConfig = (config) => {
  Object.assign(editingConfig, {
    id: config.id,
    configKey: config.configKey,
    configValue: config.configValue,
    description: config.description
  })
  editDialogVisible.value = true
}

const saveEditingConfig = async () => {
  saving.value = true
  try {
    const response = await request.put(`/system-config/${editingConfig.id}`, editingConfig)
    if (response.data.success) {
      ElMessage.success('配置更新成功')
      editDialogVisible.value = false
      loadAllConfigs()
    } else {
      ElMessage.error(response.data.message)
    }
  } catch (error) {
    ElMessage.error('更新失败')
  } finally {
    saving.value = false
  }
}

const deleteConfig = async (config) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除配置"${config.configKey}"吗？`,
      '确认删除',
      { type: 'warning' }
    )
    
    const response = await request.delete(`/system-config/${config.id}`)
    if (response.data.success) {
      ElMessage.success('删除成功')
      loadAllConfigs()
    } else {
      ElMessage.error(response.data.message)
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}
</script>

<style scoped>
.system-config {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.config-tabs {
  background: white;
  padding: 20px;
  border-radius: 8px;
}

.billing-config,
.general-config,
.member-card-config,
.trainer-config,
.all-config {
  margin-top: 20px;
}

.preview-card {
  margin-top: 20px;
}

.preview-section {
  margin-top: 20px;
}

.preview-result {
  margin-top: 20px;
  padding: 20px;
  background: #f5f5f5;
  border-radius: 8px;
}

.result-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  padding: 5px 0;
}

.result-item.total {
  border-top: 1px solid #ddd;
  padding-top: 15px;
  margin-top: 15px;
  font-weight: bold;
  font-size: 16px;
}

.result-item .label {
  color: #666;
}

.result-item .value {
  color: #333;
  font-weight: 500;
}

.result-item.total .value {
  color: #e6a23c;
}

.unit {
  margin-left: 8px;
  color: #999;
  font-size: 12px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style> 