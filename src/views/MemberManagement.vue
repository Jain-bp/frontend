<template>
  <div class="member-management">
    <el-card class="page-card">
      <template #header>
        <div class="card-header">
          <h2>👥 会员管理</h2>
          <div class="header-actions">
            <el-button type="primary" @click="handleAdd">
              <el-icon><Plus /></el-icon>
              新增会员
            </el-button>
            <el-button 
              type="danger" 
              :disabled="!selectedMembers.length"
              @click="handleBatchDelete"
            >
              <el-icon><Delete /></el-icon>
              批量删除
            </el-button>
          </div>
        </div>
      </template>
      
      <!-- 搜索区域 -->
      <div class="search-area">
        <el-form :model="searchForm" inline>
          <el-form-item label="会员编号">
            <el-input v-model="searchForm.memberNumber" placeholder="请输入会员编号" clearable />
          </el-form-item>
          <el-form-item label="姓名">
            <el-input v-model="searchForm.name" placeholder="请输入姓名" clearable />
          </el-form-item>
          <el-form-item label="手机号">
            <el-input v-model="searchForm.phone" placeholder="请输入手机号" clearable />
          </el-form-item>
          <el-form-item label="会员类型">
            <el-select v-model="searchForm.membershipType" placeholder="请选择会员类型" clearable>
              <el-option label="计时（余额）" value="TIMING" />
              <el-option label="次卡" value="TIMES" />
              <el-option label="月卡" value="MONTHLY" />
              <el-option label="季卡" value="QUARTERLY" />
              <el-option label="年卡" value="YEARLY" />
              <el-option label="大客户(团包)" value="GROUP_PACKAGE" />
              <el-option label="私教" value="TRAINER" />
            </el-select>
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
              <el-option label="正常" :value="1" />
              <el-option label="冻结" :value="0" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
      
      <!-- 数据表格 -->
      <el-table 
        :data="memberList" 
        v-loading="loading" 
        row-key="id"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column label="会员编号" width="120">
          <template #default="{ row }">
            {{ row.memberNumber || row.memberNo || row.member_no || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="name" label="姓名" width="100" />
        <el-table-column label="人脸照片" width="80">
          <template #default="{ row }">
            <div class="avatar-container">
              <img 
                :src="getMemberAvatar(row.memberNumber || row.memberNo || row.member_no)"
                alt="会员头像"
                class="member-avatar"
                @error="handleAvatarError"
              />
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="phone" label="手机号" width="120" />
        <el-table-column prop="gender" label="性别" width="60">
          <template #default="{ row }">
            <el-tag :type="row.gender === 1 ? 'success' : 'warning'" size="small">
              {{ getGenderText(row.gender) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="membershipType" label="会员类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getMembershipTagType(row.membershipType)" effect="dark" size="small">
              {{ getMembershipText(row.membershipType) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)" effect="dark" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="人脸状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.hasFace ? 'success' : 'info'" size="small">
              {{ row.hasFace ? '已绑定' : '未绑定' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="总充值" width="100">
          <template #default="{ row }">
            <el-text type="success">¥{{ row.totalRecharge || 0 }}</el-text>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="success" size="small" @click="handleRecharge(row)">充值</el-button>
            
            <!-- 设备人员查询按钮 -->
            <el-button 
              type="info" 
              size="small" 
              :icon="Search"
              @click="handleDevicePersonQuery(row)"
            >
              设备人员查询
            </el-button>
            
            <el-button 
              :type="row.status === 1 ? 'warning' : 'success'" 
              size="small" 
              @click="handleToggleStatus(row)"
            >
              {{ row.status === 1 ? '冻结' : '解冻' }}
            </el-button>
            <el-button type="danger" size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="fetchMemberList"
          @current-change="fetchMemberList"
        />
      </div>
    </el-card>

    <!-- 新增/编辑会员对话框 -->
    <el-dialog 
      v-model="memberDialogVisible" 
      :title="isEdit ? '编辑会员' : '新增会员'"
      width="600px"
      @close="resetMemberForm"
    >
      <!-- 新增会员提示信息 -->
      <el-alert 
        v-if="!isEdit"
        title="创建会员后将自动同步到所有启用的闸机设备"
        type="info"
        :closable="false"
        show-icon
        style="margin-bottom: 20px;"
      />
      
      <el-form :model="memberForm" :rules="memberRules" ref="memberFormRef" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="姓名" prop="name">
              <el-input v-model="memberForm.name" placeholder="请输入姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="memberForm.phone" placeholder="请输入手机号" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="性别" prop="gender">
              <el-select v-model="memberForm.gender" placeholder="请选择性别">
                <el-option label="未知" :value="0" />
                <el-option label="男" :value="1" />
                <el-option label="女" :value="2" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="身份证号" prop="idCard">
              <el-input v-model="memberForm.idCard" placeholder="请输入身份证号" />
            </el-form-item>
          </el-col>
        </el-row>



        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="紧急联系人" prop="emergencyContact">
              <el-input v-model="memberForm.emergencyContact" placeholder="请输入紧急联系人" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="紧急联系电话" prop="emergencyPhone">
              <el-input v-model="memberForm.emergencyPhone" placeholder="请输入紧急联系电话" />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 人脸照片上传 -->
        <el-form-item label="人脸照片" prop="faceImage">
          <div class="face-upload-container">
            <el-upload
              ref="faceUploadRef"
              class="face-uploader"
              :auto-upload="false"
              :show-file-list="false"
              :on-change="handleFaceImageChange"
              :before-upload="beforeFaceUpload"
              accept="image/*"
            >
              <div v-if="faceImageUrl" class="face-preview">
                <img :src="faceImageUrl" alt="人脸照片" />
                <div class="face-preview-overlay">
                  <el-icon class="face-preview-icon"><Camera /></el-icon>
                  <span>点击更换照片</span>
                </div>
              </div>
              <div v-else class="face-upload-placeholder">
                <el-icon class="face-upload-icon"><Plus /></el-icon>
                <div class="face-upload-text">上传人脸照片</div>
                <div class="face-upload-hint">支持 JPG、PNG 格式，文件大小不超过 2MB</div>
              </div>
            </el-upload>
            <div class="face-upload-actions" v-if="faceImageUrl">
              <el-button size="small" @click="clearFaceImage">
                <el-icon><Delete /></el-icon>
                清除照片
              </el-button>
            </div>
          </div>
          <div class="face-upload-note">
            <el-icon><InfoFilled /></el-icon>
            <span>上传人脸照片后，会员信息将通过MQTT自动同步到所有在线设备</span>
          </div>
        </el-form-item>

      </el-form>

      <template #footer>
        <el-button @click="memberDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveMember" :loading="saving">
          {{ isEdit ? '更新' : '创建' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- 充值对话框 -->
    <el-dialog v-model="rechargeDialogVisible" title="会员充值" width="500px">
      <el-form :model="rechargeForm" :rules="rechargeRules" ref="rechargeFormRef" label-width="120px">
        <el-form-item label="会员信息">
          <el-text>{{ currentMember?.name }} ({{ currentMember?.memberNumber }})</el-text>
        </el-form-item>
        
        <el-form-item label="充值类型" prop="rechargeType">
          <el-select v-model="rechargeForm.rechargeType" placeholder="请选择充值类型" @change="onRechargeTypeChange">
            <el-option label="余额充值（按分钟计费）" value="TIMING" />
            <el-option label="次卡充值（按次数计费）" value="TIMES" />
            <el-option label="月卡充值（包月服务）" value="MONTHLY" />
            <el-option label="季卡充值（包季服务）" value="QUARTERLY" />
            <el-option label="年卡充值（包年服务）" value="YEARLY" />
            <el-option label="大客户充值（团包服务）" value="GROUP_PACKAGE" />
            <el-option label="私教充值（私域服务）" value="TRAINER" />
          </el-select>
        </el-form-item>



        <el-form-item label="支付方式" prop="paymentMethod">
          <el-select v-model="rechargeForm.paymentMethod" placeholder="请选择支付方式">
            <el-option label="现金" value="CASH" />
            <el-option label="微信" value="WECHAT" />
            <el-option label="支付宝" value="ALIPAY" />
            <el-option label="银行卡" value="BANK_CARD" />
          </el-select>
        </el-form-item>

        <el-form-item label="充值金额">
          <el-text type="primary" size="large">¥{{ getRechargeAmount() }}</el-text>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="rechargeDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveRecharge" :loading="saving">确认充值</el-button>
      </template>
    </el-dialog>

    <!-- 人脸管理对话框 -->
    <el-dialog 
      v-model="faceDialogVisible" 
      :title="isUpdateFace ? '更新人脸信息' : '绑定人脸信息'"
      width="600px"
      @close="handleFaceDialogClose"
    >
      <div class="face-management-content">
        <!-- 会员信息 -->
        <el-card class="member-info-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>会员信息</span>
            </div>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="姓名">{{ currentFaceMember?.name }}</el-descriptions-item>
            <el-descriptions-item label="编号">{{ currentFaceMember?.memberNo || currentFaceMember?.memberNumber || '-' }}</el-descriptions-item>
            <el-descriptions-item label="手机号">{{ currentFaceMember?.phone }}</el-descriptions-item>
            <el-descriptions-item label="会员类型">{{ getMembershipText(currentFaceMember?.membershipType) }}</el-descriptions-item>
          </el-descriptions>
        </el-card>

        <!-- 人脸上传区域 -->
        <el-card class="face-upload-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>人脸图片</span>
              <div class="header-extra">
                <el-button size="small" @click="useDemoFace">使用示例图片</el-button>
                <el-text type="info" size="small">支持 JPG、PNG 格式，大小不超过 2MB</el-text>
              </div>
            </div>
          </template>
          

          
          <div class="face-upload-area">
            <CustomFaceUpload
              v-model="faceImageUrl"
              @change="handleFaceUpload"
              @success="handleFaceUploadSuccess"
              @error="handleFaceUploadError"
            />
          </div>
        </el-card>
      </div>

      <template #footer>
        <el-button @click="faceDialogVisible = false">取消</el-button>
        <el-button 
          type="primary" 
          @click="handleFaceSubmit" 
          :loading="faceSubmitLoading"
          :disabled="!faceImageUrl"
        >
          {{ isUpdateFace ? '更新人脸' : '绑定人脸' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- 设备人员查询对话框 -->
    <el-dialog 
      v-model="devicePersonQueryDialogVisible" 
      title="设备人员查询"
      width="1200px"
      @close="handleDevicePersonQueryDialogClose"
    >
      <div class="device-person-query-content">
        <!-- 会员信息 -->
        <el-card class="member-info-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>会员信息</span>
              <el-button 
                type="primary" 
                size="small" 
                :loading="devicePersonQueryLoading"
                @click="refreshDevicePersonQuery"
              >
                刷新查询
              </el-button>
            </div>
          </template>
          <el-descriptions :column="3" border>
            <el-descriptions-item label="姓名">{{ currentQueryMember?.name }}</el-descriptions-item>
            <el-descriptions-item label="会员编号">{{ currentQueryMember?.memberNumber || currentQueryMember?.memberNo || '-' }}</el-descriptions-item>
            <el-descriptions-item label="手机号">{{ currentQueryMember?.phone }}</el-descriptions-item>
          </el-descriptions>
        </el-card>

        <!-- 设备同步信息列表 -->
        <el-card class="device-sync-info-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>设备同步信息</span>
              <el-text type="info" size="small">显示该会员在各个设备中的同步状态和详细信息</el-text>
            </div>
          </template>
          
          <el-table 
            :data="deviceSyncInfoList" 
            v-loading="devicePersonQueryLoading"
            row-key="deviceId"
            empty-text="暂无设备信息"
          >
            <el-table-column prop="deviceName" label="设备名称" width="150" />
            <el-table-column prop="deviceSerial" label="设备序列号" width="150" />
            <el-table-column prop="deviceIp" label="设备IP" width="120" />
            <el-table-column label="同步状态" width="100">
              <template #default="{ row }">
                <el-tag 
                  :type="getSyncStatusTagType(row.syncStatus)" 
                  size="small"
                >
                  {{ row.syncStatus }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="人脸状态" width="100">
              <template #default="{ row }">
                <el-tag 
                  :type="row.hasFace ? 'success' : 'info'" 
                  size="small"
                >
                  {{ row.hasFace ? '有人脸' : '无人脸' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="指纹状态" width="100">
              <template #default="{ row }">
                <el-tag 
                  :type="row.hasFinger ? 'success' : 'info'" 
                  size="small"
                >
                  {{ row.hasFinger ? '有指纹' : '无指纹' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="devicePersonName" label="设备中姓名" width="120" />
            <el-table-column prop="deviceCardNo" label="设备中卡号" width="120" />
            <el-table-column label="创建时间" width="150">
              <template #default="{ row }">
                <span v-if="row.createdAt">{{ formatTimestamp(row.createdAt) }}</span>
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column label="错误信息" min-width="200">
              <template #default="{ row }">
                <el-text v-if="row.errorMessage" type="danger" size="small">
                  {{ row.errorMessage }}
                </el-text>
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120">
              <template #default="{ row }">
                <el-button 
                  v-if="row.syncSuccess && row.devicePersonInfo"
                  type="primary" 
                  size="small"
                  @click="handleViewDevicePersonDetail(row)"
                >
                  查看详情
                </el-button>
                <span v-else>-</span>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>

      <template #footer>
        <el-button @click="devicePersonQueryDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 设备人员详情对话框 -->
    <el-dialog 
      v-model="devicePersonDetailDialogVisible" 
      title="设备人员详细信息"
      width="800px"
    >
      <div v-if="currentDevicePersonDetail" class="device-person-detail-content">
        <!-- 基本信息 -->
        <el-card class="detail-card" shadow="never">
          <template #header>
            <span>基本信息</span>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="设备名称">{{ currentDevicePersonDetail.deviceName }}</el-descriptions-item>
            <el-descriptions-item label="设备序列号">{{ currentDevicePersonDetail.deviceSerial }}</el-descriptions-item>
            <el-descriptions-item label="人员ID">{{ currentDevicePersonDetail.personId }}</el-descriptions-item>
            <el-descriptions-item label="设备中姓名">{{ currentDevicePersonDetail.devicePersonName }}</el-descriptions-item>
            <el-descriptions-item label="设备中卡号">{{ currentDevicePersonDetail.deviceCardNo }}</el-descriptions-item>
            <el-descriptions-item label="创建时间">
              {{ currentDevicePersonDetail.createdAt ? formatTimestamp(currentDevicePersonDetail.createdAt) : '-' }}
            </el-descriptions-item>
          </el-descriptions>
        </el-card>

        <!-- 详细数据 -->
        <el-card class="detail-card" shadow="never">
          <template #header>
            <span>设备返回的完整数据 (JSON)</span>
          </template>
          <el-input
            v-model="formattedDevicePersonInfo"
            type="textarea"
            :rows="15"
            readonly
            placeholder="暂无数据"
          />
        </el-card>
      </div>

      <template #footer>
        <el-button @click="devicePersonDetailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Delete, Camera, Upload, Search, InfoFilled } from '@element-plus/icons-vue'
import { memberApi } from '@/api/member'
import { accessControlAPI } from '@/api/accessControl'
import memberDevicePersonApi from '@/api/memberDevicePerson'
import CustomFaceUpload from '@/components/CustomFaceUpload.vue'

const loading = ref(false)
const saving = ref(false)
const memberList = ref([])
const selectedMembers = ref([])

const searchForm = reactive({
  memberNumber: '',
  name: '',
  phone: '',
  membershipType: '',
  status: null
})

const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 对话框控制
const memberDialogVisible = ref(false)
const rechargeDialogVisible = ref(false)
const faceDialogVisible = ref(false)
const isEdit = ref(false)
const isUpdateFace = ref(false)
const currentMember = ref(null)
const currentFaceMember = ref(null)

// 人脸管理相关
const faceImageUrl = ref('')
const faceSubmitLoading = ref(false)
const currentFaceFile = ref(null) // 存储当前上传的文件
const faceUploadRef = ref() // 上传组件引用
const memberCreateFaceFile = ref(null) // 创建会员时的人脸文件

// 设备人员查询相关
const devicePersonQueryDialogVisible = ref(false)
const devicePersonQueryLoading = ref(false)
const currentQueryMember = ref(null)
const deviceSyncInfoList = ref([])

// 设备同步信息详情对话框
const devicePersonDetailDialogVisible = ref(false)
const currentDevicePersonDetail = ref(null)

// 表单数据
const memberForm = reactive({
  name: '',
  phone: '',
  gender: null,
  idCard: '',
  emergencyContact: '',
  emergencyPhone: ''
})

const rechargeForm = reactive({
  rechargeType: '',
  rechargeTime: 1,
  paymentMethod: ''
})

// 表单验证规则
const memberRules = {
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  gender: [
    { required: true, message: '请选择性别', trigger: 'change' }
  ]
}

const rechargeRules = {
  rechargeType: [
    { required: true, message: '请选择充值类型', trigger: 'change' }
  ],
  rechargeTime: [
    { required: true, message: '请输入充值时长', trigger: 'blur' }
  ],
  paymentMethod: [
    { required: true, message: '请选择支付方式', trigger: 'change' }
  ]
}

// refs
const memberFormRef = ref()
const rechargeFormRef = ref()

// 获取会员列表
const fetchMemberList = async () => {
  loading.value = true
  try {
    const params = {
      current: pagination.current,
      size: pagination.size,
      ...searchForm
    }
    
    // 清空为空字符串的参数
    Object.keys(params).forEach(key => {
      if (params[key] === '') {
        delete params[key]
      }
    })

    const response = await memberApi.getPage(params)
    
    if (response.code === 200) {
      const members = response.data.records || []
      
      // 批量获取每个会员的人脸状态和图片数据
      const memberListWithFaceStatus = await Promise.all(
        members.map(async (member) => {
          try {
            // 使用数据库中的实际状态
            const hasFace = member.faceBindingStatus === 1 
            
            // 如果有人脸数据，处理图片显示格式
            let faceImageUrl = ''
            if (hasFace && member.faceImagePath) {
              faceImageUrl = formatBase64ForDisplay(member.faceImagePath)
            }
            
            return {
              ...member,
              hasFace: hasFace,
              faceImageUrl: faceImageUrl
            }
          } catch (error) {
            console.error(`获取会员${member.id}人脸状态失败:`, error)
            // 如果API调用失败，使用数据库状态作为备选
            return {
              ...member,
              hasFace: member.faceBindingStatus === 1,
              faceImageUrl: member.faceImagePath ? formatBase64ForDisplay(member.faceImagePath) : ''
            }
          }
        })
      )
      
      memberList.value = memberListWithFaceStatus
      pagination.total = response.data.total || response.data.records?.length || 0
    } else {
      ElMessage.error(response.message || '获取会员列表失败')
    }
  } catch (error) {
    console.error('获取会员列表失败:', error)
    ElMessage.error('获取会员列表失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.current = 1
  fetchMemberList()
}

// 重置
const handleReset = () => {
  Object.keys(searchForm).forEach(key => {
    searchForm[key] = key === 'status' ? null : ''
  })
  handleSearch()
}

// 新增会员
const handleAdd = () => {
  isEdit.value = false
  memberDialogVisible.value = true
}

// 编辑会员
const handleEdit = (row) => {
  isEdit.value = true
  currentMember.value = row
  
  // 填充表单数据
  Object.keys(memberForm).forEach(key => {
    memberForm[key] = row[key] || ''
  })
  
  memberDialogVisible.value = true
}

// 保存会员
const handleSaveMember = async () => {
  try {
    const valid = await memberFormRef.value.validate()
    if (!valid) return

    saving.value = true
    
    let response
    if (isEdit.value) {
      response = await memberApi.update(currentMember.value.id, memberForm)
    } else {
      // 创建会员 - 使用支持人脸照片的接口
      response = await memberApi.createWithFace(memberForm, memberCreateFaceFile.value)
    }
    
    if (response.code === 200) {
      if (isEdit.value) {
        ElMessage.success(response.message || '更新成功')
      } else {
        ElMessage.success(response.data?.message || response.message || '创建成功')
      }
      memberDialogVisible.value = false
      fetchMemberList()
    } else {
      ElMessage.error(response.message || '操作失败')
    }
  } catch (error) {
    console.error('保存会员失败:', error)
    ElMessage.error('操作失败')
  } finally {
    saving.value = false
  }
}

// 重置会员表单
const resetMemberForm = () => {
  Object.keys(memberForm).forEach(key => {
    memberForm[key] = key === 'gender' ? null : ''
  })
  memberFormRef.value?.clearValidate()
  
  // 重置人脸相关数据
  faceImageUrl.value = ''
  memberCreateFaceFile.value = null
  if (faceUploadRef.value) {
    faceUploadRef.value.clearFiles()
  }
}

// 处理人脸图片选择
const handleFaceImageChange = (file) => {
  const isValidType = ['image/jpeg', 'image/jpg', 'image/png'].includes(file.raw.type)
  const isValidSize = file.raw.size / 1024 / 1024 < 2

  if (!isValidType) {
    ElMessage.error('只支持 JPG、PNG 格式的图片')
    return false
  }
  if (!isValidSize) {
    ElMessage.error('图片大小不能超过 2MB')
    return false
  }

  memberCreateFaceFile.value = file.raw
  
  // 预览图片
  const reader = new FileReader()
  reader.onload = (e) => {
    faceImageUrl.value = e.target.result
  }
  reader.readAsDataURL(file.raw)
}

// 人脸上传前的验证
const beforeFaceUpload = (file) => {
  const isValidType = ['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)
  const isValidSize = file.size / 1024 / 1024 < 2

  if (!isValidType) {
    ElMessage.error('只支持 JPG、PNG 格式的图片')
    return false
  }
  if (!isValidSize) {
    ElMessage.error('图片大小不能超过 2MB')
    return false
  }
  return true
}

// 清除人脸图片
const clearFaceImage = () => {
  faceImageUrl.value = ''
  memberCreateFaceFile.value = null
  if (faceUploadRef.value) {
    faceUploadRef.value.clearFiles()
  }
}

// 删除会员
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除会员"${row.name}"吗？\n\n此操作将：\n• 删除会员信息\n• 从所有设备注销该会员\n• 删除人脸信息\n\n删除后无法恢复！`, 
      '删除会员确认', 
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning',
        dangerouslyUseHTMLString: true
      }
    )
    
    const response = await memberApi.delete(row.id)
    if (response.code === 200) {
      ElMessage.success('会员删除成功，已从所有设备注销')
      fetchMemberList()
    } else {
      ElMessage.error(response.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除会员失败:', error)
    }
  }
}

// 批量删除
const handleBatchDelete = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要删除选中的 ${selectedMembers.value.length} 个会员吗？\n\n此操作将：\n• 删除所有选中会员的信息\n• 从所有设备注销这些会员\n• 删除对应的人脸信息\n\n删除后无法恢复！`, 
      '批量删除会员确认', 
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning',
        dangerouslyUseHTMLString: true
      }
    )
    
    const ids = selectedMembers.value.map(member => member.id)
    const response = await memberApi.deleteBatch(ids)
    
    if (response.code === 200) {
      ElMessage.success('批量删除成功，已从所有设备注销')
      selectedMembers.value = []
      fetchMemberList()
    } else {
      ElMessage.error(response.message || '批量删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('批量删除会员失败:', error)
    }
  }
}

// 选择变化
const handleSelectionChange = (selection) => {
  selectedMembers.value = selection
}

// 充值
const handleRecharge = (row) => {
  currentMember.value = row
  resetRechargeForm()
  rechargeDialogVisible.value = true
}

// 保存充值
const handleSaveRecharge = async () => {
  try {
    const valid = await rechargeFormRef.value.validate()
    if (!valid) return

    saving.value = true
    
    const rechargeData = {
      memberId: currentMember.value.id,
      rechargeType: rechargeForm.rechargeType,
      rechargeTime: rechargeForm.rechargeTime,
      paymentMethod: rechargeForm.paymentMethod
    }
    
    // 使用新的充值API
    const response = await fetch('/api/recharge', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(rechargeData)
    })
    
    const result = await response.json()
    
    if (result.code === 200) {
      ElMessage.success('充值成功')
      rechargeDialogVisible.value = false
      fetchMemberList()
    } else {
      ElMessage.error(result.message || '充值失败')
    }
  } catch (error) {
    console.error('充值失败:', error)
    ElMessage.error('充值失败')
  } finally {
    saving.value = false
  }
}

// 重置充值表单
const resetRechargeForm = () => {
  Object.keys(rechargeForm).forEach(key => {
    rechargeForm[key] = key === 'rechargeTime' ? 1 : ''
  })
  rechargeFormRef.value?.clearValidate()
}

// 签到
const handleCheckin = async (row) => {
  try {
    const response = await memberApi.checkin(row.id)
    if (response.code === 200) {
      ElMessage.success('签到成功')
      fetchMemberList()
    } else {
      ElMessage.error(response.message || '签到失败')
    }
  } catch (error) {
    console.error('签到失败:', error)
    ElMessage.error('签到失败')
  }
}

// 切换状态
const handleToggleStatus = async (row) => {
  try {
    const newStatus = row.status === 1 ? 0 : 1
    const action = newStatus === 1 ? '解冻' : '冻结'
    
    await ElMessageBox.confirm(`确定要${action}该会员吗？`, '确认操作', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    
    const response = await memberApi.updateStatus(row.id, newStatus)
    if (response.code === 200) {
      ElMessage.success(`${action}成功`)
      fetchMemberList()
    } else {
      ElMessage.error(response.message || `${action}失败`)
    }
  } catch (error) {
    console.log('用户取消操作')
  }
}

// 获取充值金额（从后端配置获取）
const getRechargeAmount = async () => {
  const { rechargeType } = rechargeForm
  
  if (!rechargeType) return 0
  
  try {
    // 调用后端API获取价格配置
    const response = await fetch(`/api/recharge/pricing`)
    if (response.ok) {
      const result = await response.json()
      if (result.code === 200 && result.data[rechargeType]) {
        return parseFloat(result.data[rechargeType].price) || 0
      }
    }
  } catch (error) {
    console.warn('获取价格配置失败，使用默认价格:', error)
  }
  
  // 如果获取失败，使用默认价格
  const defaultAmounts = {
    'TIMING': 100,      // 余额 100元
    'TIMES': 50,        // 次卡 50元
    'MONTHLY': 299,     // 月卡 299元
    'QUARTERLY': 799,   // 季卡 799元
    'YEARLY': 2999,     // 年卡 2999元
    'GROUP_PACKAGE': 9999,  // 大客户 9999元
    'TRAINER': 19999    // 私教 19999元
  }
  
  return defaultAmounts[rechargeType] || 0
}

// 工具函数
const getGenderText = (gender) => {
  const genderMap = { 0: '未知', 1: '男', 2: '女' }
  return genderMap[gender] || '未知'
}

const getMembershipText = (type) => {
  const typeMap = {
    'TIMING': '计时（余额）',
    'TIMES': '次卡',
    'MONTHLY': '月卡',
    'QUARTERLY': '季卡',
    'YEARLY': '年卡',
    'GROUP_PACKAGE': '大客户',
    'TRAINER': '私教'
  }
  return typeMap[type] || type
}

const getMembershipTagType = (type) => {
  const typeMap = {
    'TIMING': 'info',
    'TIMES': 'primary',
    'MONTHLY': 'success',
    'QUARTERLY': 'warning',
    'YEARLY': 'danger',
    'GROUP_PACKAGE': 'primary',
    'TRAINER': 'danger'
  }
  return typeMap[type] || 'info'
}

const getStatusText = (status) => {
  return status === 1 ? '正常' : '冻结'
}

const getStatusTagType = (status) => {
  return status === 1 ? 'success' : 'danger'
}

const formatDateTime = (time) => {
  if (!time) return '-'
  const date = new Date(time)
  return date.toLocaleString('zh-CN')
}



// =============== 人脸管理功能 ===============

// 绑定/更新人脸（统一逻辑）
const handleBindFace = (member) => {
  isUpdateFace.value = member.hasFace // 根据是否已有人脸判断是更新还是绑定
  currentFaceMember.value = member
  
  // 如果是更新，显示现有的人脸图片；如果是绑定，清空
  faceImageUrl.value = member.hasFace ? (member.faceImageUrl || '') : ''
  currentFaceFile.value = null
  
  faceDialogVisible.value = true
}



// 同步人脸到设备
const handleSyncFace = async (member) => {
  try {
    const confirmMessage = `确定要将会员"${member.name}"的人脸信息同步到所有在线设备吗？`
    await ElMessageBox.confirm(confirmMessage, '确认同步', {
      type: 'warning'
    })

    // 直接调用后端API，只传递会员ID，后端负责查询人脸数据
    const response = await accessControlAPI.syncMemberToAllDevices(member.id)

    if (response.success) {
      ElMessage.success('人脸信息已成功同步到所有设备')
      
      // 显示同步结果详情
      const results = response.data || []
      const successCount = results.filter(r => r.success).length
      const totalCount = results.length
      
      if (totalCount > 0) {
        ElMessageBox.alert(
          `总共 ${totalCount} 台设备，成功同步 ${successCount} 台设备。`,
          '同步结果',
          { type: 'info' }
        )
      }
    } else {
      ElMessage.error(response.message || '同步失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(`同步失败: ${error.message || '网络错误'}`)
    }
  }
}

// CustomFaceUpload 组件事件处理
const handleFaceUpload = (file, result) => {
  console.log('MemberManagement: handleFaceUpload 被调用', file, result)
  currentFaceFile.value = file
  faceImageUrl.value = result
}

const handleFaceUploadSuccess = (file, imageUrl) => {
  console.log('MemberManagement: handleFaceUploadSuccess 被调用', file, imageUrl)
  // 这里不需要再设置，因为在handleFaceUpload中已经设置了
  // faceImageUrl.value = imageUrl
  ElMessage.success('图片加载成功')
}

const handleFaceUploadError = (error) => {
  console.error('MemberManagement: handleFaceUploadError 被调用', error)
  ElMessage.error('图片上传失败!')
}

// 提交人脸信息
const handleFaceSubmit = async () => {
  faceSubmitLoading.value = true
  try {
    const action = isUpdateFace.value ? '更新' : '绑定'
    
    if (!currentFaceFile.value) {
      const message = isUpdateFace.value ? '请选择新的人脸图片进行更新' : '请先上传人脸图片'
      ElMessage.error(message)
      return
    }



    // 统一调用绑定接口（后端会自动判断是绑定还是更新）
    const response = await memberApi.bindFace(currentFaceMember.value.id, currentFaceFile.value)
    
    if (response.success) {
      ElMessage.success(`人脸${action}成功`)
      
      // 同步到所有在线设备
      try {
        // 处理图片数据
        let faceBase64 = faceImageUrl.value
        if (faceBase64.startsWith('data:image')) {
          // 如果是data URL，提取base64部分
          faceBase64 = faceBase64.split(',')[1]
        }

        // 准备会员信息
        const memberInfo = {
          name: currentFaceMember.value.name,
          cardNumber: currentFaceMember.value.memberNumber || currentFaceMember.value.memberNo,
          tag: currentFaceMember.value.phone || ''
        }

        const syncResponse = await accessControlAPI.syncMemberToAllDevices(
          currentFaceMember.value.id.toString(),
          faceBase64,
          memberInfo
        )
        
        if (syncResponse.success) {
          const results = syncResponse.data || []
          const successCount = results.filter(r => r.success).length
          const totalCount = results.length
          
          ElMessage.success(`人脸已同步到 ${successCount}/${totalCount} 台设备`)
        } else {
          ElMessage.warning(`人脸${action}成功，但同步到设备时出现问题`)
        }
      } catch (syncError) {
        console.error('设备同步失败:', syncError)
        ElMessage.warning(`人脸${action}成功，但同步到设备失败: ${syncError.message}`)
      }
      
      // 更新本地会员列表状态
      const member = memberList.value.find(m => m.id === currentFaceMember.value.id)
      if (member) {
        member.hasFace = true
        member.faceImageUrl = faceImageUrl.value
      }
      
      // 刷新会员列表以确保状态同步
      setTimeout(() => {
        fetchMemberList()
      }, 1000)
      
      faceDialogVisible.value = false
      handleFaceDialogClose()
    } else {
      ElMessage.error(`人脸${action}失败: ${response.message}`)
    }
  } catch (error) {
    console.error('人脸处理失败:', error)
    ElMessage.error(`人脸${isUpdateFace.value ? '更新' : '绑定'}失败: ${error.message}`)
  } finally {
    faceSubmitLoading.value = false
  }
}

// 关闭人脸对话框
const handleFaceDialogClose = () => {
  faceImageUrl.value = ''
  currentFaceFile.value = null
  currentFaceMember.value = null
  isUpdateFace.value = false
}

// 使用示例人脸图片
const useDemoFace = () => {
  // 使用一个示例人脸图片（base64编码的小图片）
  const base64Data = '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ZFJwe9JkUm4UAO2ikKimF/eozLQBLgCkqMSZp2aAHUuabmjNAD+KKaBTgKADmnUBTTghPekAgxTgRThEPWnCJfegBmRS5FSCJfelESe9AyLcBShmJ4qcW6H1p62o7GgCuHNODH0qx9m/2jS/Zj/epAQhgO9L5pPfNSfZm/vD8qX7NQBFuXuKXKnipPso9KT7Mo9aAKktqjEtG2xj6dKrt5kJ+cY9GHStMw46ZphUdx+lBSZXivSvDfMPWriTJIuVYGqclmp5jO0+naq5V42+YFT2IpFLU2PMI9x705XVuOh9DWUl3In3wGHr0NWorhJeAefQ0irFpk7imGhWI9xTj8wyAaYWIyMg1XeAZDKSrDoc8/nVjpSZoFYgW6eJgJSf97/EVeiuw2MkH0IqsyhhggEVXaF423Qk47rTFY7HRddm0+6SSOQqw4z1BHoR3r1bRtct9XgymEmUAvHnp7j1FfPsF7g7WypHr2rpNK1l7do3DssiHKSKeRTTsZyhc90Bpa53w54ij1mMRspE6j5io+VsY59uvSuhNaGD0FooooAKKKKACiiigAooooAKKKKACkpaSgBaKKKACiikoAWkpaKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooASiiigQUUUUAFFFFAC0UUlAwpaSlpAFFFFABRRRTA8s+Af/JNI/wDr6k/pXqI615d8A/8Akmkf/X1J/SvURQA6ikpaAEpaSloAKSlpKACiiigBaKSloAKSiigAooooEFFFFABRRRQAUUUUDCiiigQUUtJQAUUUUAFFFFABRRRQAUUUtACUUUUAFFFFABSUtJQAUUUUAFFFFABRRRQMKKWkoAKKKKBBRRRQAUUUUDCiiigAopaSgQUUUUAFFFFABRRRQAUUUtAwoopKACkpaSgAzRRRQIWkozRQAtJSZooAXNc9r/ie30lTDEVkusfd7J9f8Kp+K/FSaXG1paODckfM4/g/+vXl0948zs7MSScknvSbKSuat/qUt/O0s0hd2PJJqizj1qoZ8LVaW6I4zSLSLkk4HeqktwD3qlLc+9UpbvHegLGg861Ve4FZsl2T0NV2nY96YjUa6FRm5B71mmU+tN8w+tIC88oNQlhUG/PejdQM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7tQA0daU0g60tAAeBTRSnkUgpgNJ5xR3pDwwp1ADu1OTrTe1SRjJoBExOFFSRdKibk1MgwlSy0MYZqxENuKgQZariAZAqWWi192DNVAck1ZnOIgtUxwalFEiDmnGgA4pGODimAwDnNXbWPIJqsFywFacEfT0pMpE8sywWp9cVyN1OZJ29zW3qN0u0xg1zzcy1UURNiwj97+NSTN84AoiADZpn3pT9aszJODilfgCkOAaUnIpAXLM/u6tDk1Us/umriiky0IetNNObrTTSKGNXQ+C226tde9qR/4+tc81bnhA41mUesBH/jy0LcD27wku3RR7yMavwN5euTp/fjDfkAP8aq+F1xoyf7zfzqeb93rtu3Z02/qf/rVsYy3Zr0UgooJFooooAWiiigAooooAKSiloAKKSloAKKKKAEooooEFFFFABRRRQAUtJRQMKKWigApKKKACiiigQUtJRQAtFFJQMWkpaSgAooopALSUtJQAtFFFMDyz4B/8k0j/AOvqT+leoivLvgH/AMk0j/6+pP6V6iOtADqKSloASlpKWgBKKU0lAC0lFFAC0UUUAJRRRQAUUUUCCiiigAooooAKKKKAClopKBhRRRQIKKKWgYlFFFABRRRSAKKKKAEpKU0UwEooooASkNOppoAQda8f+L0v/E2t09IAf/HjXsIrxb4ukHX4V/6dl/8AQ2qZbDjued/eFL0pqU/GayNxpHFQH71TuflxUPegBsnSoWqaTpUJpiY000040h4pkjelNPWnDk0jDmmIctO7UimlNAB0FA60vahaAFzSDrSmkFIBDTD1p5pnegBvemnrTmOKYxpksQ0lKeRSYpiCilpO9MApe1FFIQlOHSkxzTu1Axvel7UEUYoEIKdSUooGFIetLSGgAozS9qSgBaKSlpDJUPNK645pqfeFWHXKUDKpGRTMYqYjFRkc0CIjTDUhHNMIpgIOtaWjaxNpV6sqNhc8is3FJQ1cadj6L8M+IYtVsEcON2ORmuljfIr5t8NeIp9GvoyGPlsfmz6V73omqxalZpNGwORk1n5M1TNzNFRo2akFK1gFpKKXFACUhpTSUAJimnmn000hDaaaeRTSKBjcU0inUlIYzFIetONIRQMYaQ08im0hjaXNGKQ0AFNNB5pDTCw0008U800jikMZTSeacRTKQxGpuKeaaRQMZk5opSKTBpDFzRQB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oKNG0/1FNl60WZ/dEe9EvWoZaIqKKKRQU4Hmm0oNAE69KdTE6U+kUhO4rQtz8gqgRVy3PyioZaLimrURqotWYjUFovxmrkRqhGauRGgbNOE1djNZ8Jq7GaZDLSGpVNQKamU0yWSg08VGDTwaYh4pwpgpwpiHClpBS0wFopKWkIWiiigAooooAWikooAWikopgLRSUtABRRS0AJRS0lACUlOpKAG0hpxptACUUtJQAUUUlACGmE040w0ANaomqQ1E1JlIiao2NPaomNSURSGqsx+U1PIaqyng0hoz36mq71Yeq0lIsrSGqr1Zkqs9AEDmq0h61O5qtIapEyKc561nyHLVenPBqg3JraBzVBBUiimgVKoqzIetP7U1RSnpSYyKU1XNSynmoTSExppKU0lUiGFJS0UyQoJoppoAKcgyaaKmiXmkNFkcLilAptPUcUjRCgUp6UtNbpQURMaZTmptAhacKQU4UxDhS0lFAhDSGlNJQAhphp5phpiEoFFA60gJoxU46VFGKl7Ui0RyHiqrdasSVXagTG04U2nigQop4pop4oGFLRRQAtFFFAwpaSigY4U4UynCgCZelOpq9BTqBiilFJSigDYsuIVrSjNZlucRIParsb1LNoF5OtdDpGAAc1zSPWnZXZjwAaSHLY7USfuQ2elXYL8PPEit1HNYdpcebbkd8UyzmKX6gnvWsTmmju06VKKhhO6NT6iphVmI4UtIKWgAooooAKKKKAClpKKACilpKACiiigApaSigBaKKSgAopaKAEzS0UUAFJS0lABRRRQIKKKWgYlFFFAgopaSkMKKKKAClpKKAFooooA8s+Af/JNI/wDr6k/pXqI615d8A/8Akmkf/X1J/SvURTAdRSUtIBKWkpaYAaSlpKAFpKWkoAKWiigBKKKKACiiigQUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUDCiiikAUUUUABpKWkpgFJS0UgEooooAB1rw347JjXdHf1t3H5N/8AXr3Mda8W+PCf6VoUnqJl/wDQf8aUtiobnlcParyVRh7VeSsTpRKKcOtNFOXrQMn/AOWJ+lY03Dmtof6s1j3Aw5oQmQUopppRVGY8U1+lOFIw4piID1pKU9abQIUU4U0U4UASLTxTFqQUDFppp1IaAGGm0402mIKSlpKBCUlLRQAlLRRQAUooooAWiiigApDS0lADTTDTzTTQAqdamFQL1qYUwH0UUUgCiiigYU4UlOoGFLiilxQUWLVsMR61NLVWI4cVZbkVLGiOikpRSLEpRSUo60gJ06VJUUdSikUgq1AeKrVPDUMtFxTVmM1VQ1ZjNSy0XYzVuI1SiNW4jUlGjCelXozWdCavRmmQy2hqdTVZDUymmSycGng1EpqQUySQU8VGDTxVCHUtJRQA6ikpaYhaKKKAFooopAFFFFABRRRTAKWkpaAClpKWgAooooASkpaKAG0hpxpDQA00lKaSgApDRSGgBpphp5phpDGGomqQ1E1IZExqFzUrVA5pFEEhqrKeDViQ1VlPFIZTeq0hqw9VpKCitJVZ6svVZ6QytJVWSrUlVJatESKM54NU+9Wbg1WHWto7HLPceoqVRUaip1FMkUCkY8U6o5DSArv1qM09jzTDQSxtFFFUiQpKWimSNNNp5pMUACjmrCDAqJBUy0i0SLUoqNakFItC01ulLTHPFAERpBS0oFACilFApaYgooooEFJS0lACGmmnGmmmIbSjrSU5RzSGWIxxTjQo4oNIoheoG61M9QHrQJgKeKaBTxQIUU4UgpaBi0tJS0DAUtFFAwooopgFKKSgUAWF+6Kd2pqfdFOoGAp60wVInUUhmlGcKPpViOTFVkPAp4PNSzWJdWQmrlvJgisyNua0YACKEDOq0mbKgZqSdvKu1bpzWXp020gVqXmHjDCrRlJHdaVOJ7NGz2q+K5Lwxf8AHksa64citDnasxRRRSigQUUUUAFFFFABRRRQIKWkpaBhRRRQAUUlFAC0lLRQAlLRSUALRRRQAUlLSUAFFFFAgopaSgYUUUUAFFFFABRRRSAKKKKAFooopgeWfAP/AJJpH/19Sf0r1Eda8u+Af/JNI/8Ar6k/pXqI60AOooooASlpKWgApKWkoAKKKKAClpKWgBKKWkoAKKKKBBRRRQAUUUUAFFFFAC0lFFAwooooEFFFFABRRRQAUUUUhhRRRQAUlLSUAFFFJTAKKKKQCjrXjvx5T/RtCk9JJh+YT/CvYhXk/wAd486BpUv926K/mv8A9alLYqG54zAeBV+PoKzbc8CtKLpWTOhEvalXrSHpSp1pFFlfuGsi64kNa6/dNZF5/rDQhMqnrSikPWlFUZjx1pzj5aavWnt92mIqNSUrdaSmIUU4U0U4UgJFqUVEtSigYtIadTTQBGaSnGm0CEopaSmAhpKWkoEFFFFAC0UUUALRSUtABSGlpKAGmmmnGmmgAXrUy1AvWp16UwHilpBS0hhRRS0AApwpBThQMBS0UtIoB1q0DlaqirERyuKQ0IRzRTmHNIRSLQ00opDQKkZPHUoqGOphSKQ6poahqaKpZRaSrEZqslTx1LLRdjNW4zVKKrcZqSi/Eauxms+I1diPSmSy6hqdTVaM1YU0yGTrUgqFTUq0ySQU8UwU4VQh4paaKWmA6gUlLQIWlpKWgBaKSlpAFFFFABRRRTAKKKKAFpaSloAKKKKAEooooAQ0hpaaaAENJSmkpAIaaacaaaAGmmGnmmGgYw1C1StUT0hkL1Xc1M5qBzSKK8lVZTViQ1VlNIZVkqu9WHqs9BRXeq8lWXqs9AFWSqctXJKpTVSJkZ055qEdalm+9Uait1scstyVBUwFRoKlFDJA1BIamaq0hpAQtTTTjTDQSwoooqkSLRRRTEIaAKKcBzQCHKKkFNUU8CkWh4p9MFOpFC5pjGlJphoASlApBTwKAACilopiEooooEFJRSUAIaaacabTAKkjHNMAqZBSY0SjpTWp1MapGQyGoe9SSGohTEPFPFNFOFAhwpaQUtAwpaSloGLRRRQMKKKKYCUtJRQBYj+4KfTIvu0+gYDrUifeFRjrU0Y+YUDRcU8VIDUS9KkFQzREqnmr9rLg4rOFTRvtYGgbN+CTawNbCS+ZDj2rnoJNyg1q2svFUibE9leNaX6nOOa9OsbgXFqkgOcivJrj/W7l6jmu78JX/nW5hY8jkVojGpHqdRS0gpaDEKKWimAlFFFABRRRQAtJS0lABRRS0AJRS0UAJS0UUAFJS0UAFFFFABSUtJQAUUUUCFpKKKACiiigYUUUUAFFFFIApaSigBaKKKYHlnwD/wCSaR/9fUn9K9RFeXfAP/kmkf8A19Sf0r1EUAOopKWgBO9LSUtAAaSlNIKAFpKKKAFopKWgApKWkoAKKKKBBRRRQAUUUUAFFFFABRRRQAUUUUDCiiigQUUtFAxKKKKQBRRRTASiiigApKWkoAKKKKQCivMfjlHu8GWj/wBy+T9VavThXnfxrj3+Ai39y7jb9GH9aHsOO58/254FakPQVl2/atWHoKxZ0xJmpUpppyUiiwvSsm8/1hrVU8Vl3v8ArDQhMpU4U3vTlqjMeOtPb7tMFSH7tMRTbrSUrfepKYgFOFNpRQBKnWpxUEfWrApDQUhpaQ0AMNNp5phoASkpaKYhpooNFAgpKWigQlLSUtAwpaSloAKQ0tIaBjTTDTzTTQAg61OlVx1qxH0oESCigUtAwooooGKKUU2nCgY6lpKUUgFFSx8GoxT160DJ8U1hT15FDCpZoiA0lPYU2kMlSp1qulWFqSkLU8XSoO9Tx1LKLKVYTtUCVOlQy0Wo6sxmqsdWkpFFuI1diNUYjVyI00Sy9GasKaqxmrCmqIZYU1KpqBalWgRMKeKjWniqEPFLTRThTELS0lLQAtLSUtABS0lFIQtFFFABRRRTAKWkpaACiiigBaSiigAoopKAENJS0lIBKQ0tJQA00004000ANNMNPNMNAyNqhepWNQuakaIXqu5qZ6gegoryGqklWpKqyUikV3qu9WHqu9Ayu9V3qy9V3FAypLVCar8tZ8/eqiZyKEvWo160+XrTV61ujmluTJUtRrUnahkkbmqznmrEnSqr9aQmMNNpxptMkKKKKaEFFFFMQopy00U5aBolWnimLUgpFIWiig0ihpptONNoAUdaeBTB1qUUAJSU40lMBtJS0lAgpppTTTQICaQUGlWgB4FSrUYFSCkyh1ManUxqQEEpqMU6Q5NItMQ8U4U0U4UCHUUUUDFpRTaUUDHUUCimAlFFJQAUUUUAWIPumpKit+9SmgpAvWrEf3qrp96rMf3qRSLC1IKYtSCkUOFPU0wU8Uhl20mw2DW1anJHPWubQ7WBrYs5uAc00Bdu1KtuFa/hjURb3iZPBODVCRRNDmqVuzW9yCDjmqTIaue0oQygjoafWN4e1Bb2wUZ+dBg/StftVnM1Z2HUUUUCCiiigBKKWkpgFFFFABRRS0AFFFFABRRSUALRSUUALRRRQAUlFFAgooooAWkoooAKWkooGLSUtJQAUUUUgCiiigBaKKKAPLPgH/yTSP8A6+pP6V6iK8u+Af8AyTSP/r6k/pXqIpgLS0UUgCikpaYBSUppKAFpKKKAClpKWgApKKKACiiigQUUUUAFFFFABRRRQAUUUUDCiiigQUUUUALSUUUDCilpKQBRRRQAlFLSUwCkpaSkAUUUtABXCfGCPf8ADy8P9ySNv/Hsf1ru64v4r4Pw51PP/TP/ANDWh7DjufN0HWtWH7orMhHzfjWnD90VizpRMaVaaaVaRROp4rNvf9ZWgprOvv8AWUITKZ605ab3pwqkZseKefu0wU/+CqEVG+8aSnP940ygQtKKSloESx9asCq8X3qsikNAaaadSUFDDTDTzTDQISkpaSmSFJRRQIKKKKAEooooGLRSU4UgCiilxQMYRTSKkIphFAEfep4ulQmpIjTAsClpopwoGFJS0hoGGacKZThSAeKcKaKcKAFFPWminCgZOlPI4qOOpu1JlogcUypnFQmpKHp1qdelVkPNWFPFSykO71YjquOtTx9ahlltKsJUEdWEqWUidKspVdKsJSKLUdW4jVOOrUdMll2M1ZU1UjNWVNUSywpqZTUCGploJJVNSCo1qQVQh4paQUopiFFOptOFAC0tJS0gCiiigQUtJRQAtFFFABRRRTAWikooAWkoooAKSlpKACm0tJSAQ0lBpKACmmlNIaAGGmGnmo2pDI2qFzUrVC9IaIHqB6meoHoKRXkqs9WZKrPSKRXeoGqd6gagogeq8lWXqvJQBSlrOnPWtCY1nT96uJlIoSdTSJ1pZOtIvWtkc8idKf2pqU6hkkUlVm61Ykqu1ITGGm040lMkSiiimIKKKKYhRT1pgp60hokWpBUa08UFodQaKQ0ihppKcabQAo61KOlRCph0oASkNOppoENpDSmmmmIQ000ppppiCnpUdSJ0pAiUU4U0U8VJQVG3SpDUb9DQBWblqBR3pRTEOFOFNFPFAhaKKKBiUopKUUDJKQ07FIaAG0lOpKYCUUUUATW/3iKmNQQf6wVZYUFISPrVlODVePrU460ikWkqQCoozmp1pFAKcKTFKKBjwKuWrYOKqLU0RwwNA0b9nMCNpPWnTQdStUI2KsCK0I5SVwwzQDRteGNQNpeLk/KTgivR1IYAjoa8pthtfzF59a9C0O9F1ZKpPzoMfhVpnPUXU1qKSlqjEKKKKACiikoAKKKKYBR3ooFAC0UlFABRS0UAJRS0UAJS0UlABRRRQIKKKKACiiigAoopaBhSUtJQAUUUUgCiiigBaKKKAPLPgH/yTSP/AK+pP6V6iOteXfAP/kmkf/X1J/SvURTAdRSUtIBKWkpaYBSUtJQAtJS0lABS0lLQAlFHeigAooooEFFFFABRRRQAUUUUAFFLSUDClpKKACiiigQUUUUDCiiikAUUUUAJRRRTAKSlopAJRS0UAJXD/FyQJ8PbxT/HJGo/76z/AEruO9ec/GuTZ4JhXP372Mfhteh7DjueCxDmtGL7orPh7VoxdKxZ0oeaVaaaVaRRMlZ99/rKvpVC/wD9ZQhMp04UynCqRmx4qQfdqMVKOlUIqyfeNMp8n3jTKCRRRRRQBLD96rVVYfvVaoZSCkNLSGkMY1RmpGqM0CYlIaWkNMkSiikoELRRRQAlFLRSGFLRiloAKWiigYhppFPppoGQtTojzQ1In3qYi0OlOFMWnigYtNNOpDSGNpwpKcKAHCnUgpwoGLThTRThSGSJ1qwvIqstToaRSHOOKruOatkZFV5BSKIh1qdOlV+hqePpSZSJR1qaLrUIqaLrWbLLsfSrCVBH0qdKllIsJVhKgSp0oGWUqzHVVKsx0CLkZqypqpGasqaZLLCGp1quhqZTTJJ1qRahU1KtMRIKcKaKcKYhwpRSClFMQtLRRSAKKWigApKKKAFooooAKKKKACiiigAoopKACiiigBDSGlpppgIabSmkoAKaaWmmkA1qjanmo2oGRtUD1M1QNUlETVA9TNUL0DRXeq71Yeq70ikV2qFhU7VCwoKK71Wl6VaeqsvekBQmrOnrQm71nT1rExmUn60L1ofrQlanOydelKaRaD0pAROahNSuahNBLGmm040lMkbRS0YpiEpaKKYCinCminCkBIKeKjFPFItDqKSigYGmmlpKBiipR0qIVKOlACmmmlNIaAGmmmnU00yWNNMNONNNMQlTJ0qDvU6dBSYIlFOFNFOFQWFRy/dqWoZelNCZBSikpwpkiinCkpRQMWkNOppoASlFJSigZPTTTu1IaYDaSlooGJRS0UALHxIp96usMiqI6g1odVFA0Rr1qeosc1MOlItEkTYNW15qivBq3E3SkMmxQBTwuRSbaBigVIpqPFOBxTA1rVfMi46ite1t2lgIC5ZeRWHpswS4VSeDXaabEqtjsw4oG3oYcc5t7jDjAro9H1FbW5Vlb5D1HtWZq2nHezoOeuPWqFhcCOURuO/GaZm9UeuKwZQR0PNPrM0W8F1Yrk/OnymtOrOZhRRRQIM0lFFMApaSloASgUUCgBaSiigBaKKKBBSUtJQAUUUUAFFFFABRRRQAUtJRQAtFJRQMKKKKACiiikAUUUUwFooopAeWfAP/AJJpH/19Sf0r1Eda8u+Af/JNI/8Ar6k/pXqIpgLS0UUgCiiimAUlLSUAFFLSUAFLRRQAlFLSUAFFFFAgooooAKKKKACiiigAoopaBiUUUUCCiiigBaSlpKBhRRRQAUlLSUAFFFFABRRRSAKSiigAryb473RTSNHtR0luHf8A75Uf/FV60K8U+PUubnQIfQTufxCD+lD2HHc8qh7Vox/drPh7VoJ0rFnShxpVpppyUiiVetZ99/rK0F61n33+spoTKdOFNpwpozY8VIvSohUq9KYivJ96mU+X71MpiClpKWmIkg+/VuqkH3qt0mVESkNLSGkUMaozUpqI0EsbSUppKZIlFFFAgpaKKQwpaKWgAoopaQwpaKKYxKQ06kNAETVGOGqZhURGGpiZZTpUgqFDxUooGOoNLSGkMSlFJSigB4pwpopwpDFFOFNFOFBSHjrUydahWpVpFIsDpUMoqVaa4pFFQ9aljPFMYYNOjpMaJlqeLqKgWp4uoqGWi9H0qwlQR9KsJUjROlWEqBKmWkUWEqxHVZKsR0xFuM1YQ1VjqwhoJZZQ1OtV0NTIaZLJ1qZagU1MppiJBTxTBTxTEOFKKQU6gBaKKKBC0UUUAFJS0UAFFFFABRRRQAUUUUAJRS0lABSUtJQAU00tIaYDT1ptONNoADTDTjTTSGMNRtUhqNqQyJqhepWqFqQyJqgep2qFqBorvUD1YeoHpFortUTCp2qFqQys9VJulXHqpNQDM6bvWbP1rSmrNn6mtYmEyk/WlSkfrSpWxzsnHSkalHSmtUgRNURqRqYaZLG0lONNpiEpMU6koEJRS0lACinCm04UDHinCminikUhaKKKBiUlLSUDAVMOlQjrUo6UALSGg00mgApppaaaZLGmmmnGmGmISrCdBVbvVmPoKTBEopwpopwqCwNQSnmpzVaQ/NTQmMpwpopwqiRaUUlKKQx1NNPAphoGJQKSigRZ7UhpewpDTKEpKWkoAKKKKACtCPmFT7Vn1ftuYPoaGOIuKkFIRSipLFFTRnFQipUoGX4TkVKVzVaBuavxAHrTArYoIyKsSRc8VEVIoKFjyjKw7V2+iXQmhTn5hXEjla1dHuzBMBng0Ad9LEk8OSOlcpq0BimEkakFeuO9dPZ3KyxjB61X1K0HlFwM8U0ZbMh0TV2tnWZfmUjDrnrXd2tyt1bRzKMBxnB7V5VaSC3u2iByhPFdroupFbcwnsePYVRlJHT0tMRw6hlOQadTMxaSlooASlpKWmAlFLSUAFFFFAC0UUUCCkpaSgAooooAKKKKACiiigAooooAKKKWgYlFFFABRRRSAKKKKAFooopgeWfAP/kmkf8A19Sf0r1Eda8u+Af/ACTSP/r6k/pXqIoAWloooAKKKKAEopTSUAFFFFABS0UUAJRRRQAUUUUCCiiigAooooAKKKKBhRRRQIKKKKAClpKWgApKKKBhRRRQAUUUUgEopaSgAooooAKKKKAAda8H+O7/APFR6Sn921Zvzc/4V7wOteBfHZv+Kv01fSxz/wCRGpPYqO557B1FaCdKzoD0rQQ8VmzdDjSrTTTkqSiZetUL/wD1gq+OtUL/AP1gpoGUjSikNKKaM2PWpR0qIVKtMRXm+9TKlmHNRVSEwooooETQfeq3VS3+9Vukyo7CUhp1JUljCKiapjUbdKZLITSUtJTICilooEFFFFAxRS0gpaQwpaKKAFpaSloAKSnUlAxhFRMOanNQvQDHIamU1XQ1OppgiUUU0GlpDClFFFACinCkFKKRSHCnCm04UikPFSLUQqVaCidaUjIpq0/tSGV3WmLwanccVXPBpDJ1NWIeoqqhq1B94VDKRfSrCVAlWEpFE6VMtRIKmWkMmWp0qBanSgCylWEqulTrQIsIamU1ApqZTQSydTUy1XU1Oppkky1IKiU1IKYh4pRSClpgOooooELRRRQAUUUUAFFFFABRRRQAUUUUAFJS0lABSUtJQMSkNKaQ0wGGmmnN1ptIBKaacaaaAGGo2qQ1E1IZG1QtUzVE1IaIWqFqnaompFIruKgcVYcVA9BSIGqFqnYVC1IZXeqcwq69U5h1oEzNmrMn71qT96zJxWsTGZRkoj60sgpI+tbHO9ywOlManjpTGqQIjTDT2phpksSkpaSmISiiigQlFLSUAFOFNpRQA8VIKiFSrQWh1FFFIYlNNONNNAxKlHSoqlH3aBCGkpTTc0ABptBopiGtUZqRulRE0xCd6tJ0FVM81bj+6KTBEop4pop4qShG4FVX61Zc4Wqp60IGApwpop1USFKKKBSGSL0qJjzUy9KgbrQMSlFJSimBZH3RRSr9wfSg0DG0lOpDQA2kp1JQIBV+y5ice9UBV7Tz8zj2oGtycijFPIptSaAKetNFOFMZYjNXom4FZ6GrcbYoAt7qY1IDSHmgYq96sQDAz3FVx0qxb8nFAzqdGuwUCsea6JmEtuV6giuCtZWhfg9K7HRbgXK7SR9KDOSMC8gEN0M9jkGtm1ZkRJFPXg03XbMKA6g1X06cuBG3aqIZ2+j3HmQFSeRWoK5jTZjBKAe1dIjhlBHemmZNElFJS0yQooopgIaKKKACilooAKKKKBBSUtFAxKKWigBKKWigBKKKKBBRRS0DCkoooAKKKKACiiikAUUUUALRRRQB5Z8A/wDkmkf/AF9Sf0r1EV5d8A/+SaR/9fUn9K9RFMBaWiikAlLSUtMANJSmkFAC0lLSUALRRRQAlFFFABRRRQIKKKKACiiigAooooAKKKKACiiigAoopaACkpaSgYUUGigAooopAFJS0lABRS0lABRRRQACvn746n/itrAf9Q5T/wCRXr6BFfPnxz/5Hix/7By/+jZKT2KjucDB1FX1PFZ8ParqHiszdEtOTrUeakSkUTDrVG//ANYKvDrVK/8AvLQgZSoFFFMzHipVqIVKlMRHKKgNWpBxVZutNCY2ig0lUSWLfrVuqlt1q3Us0jsFFFFSUNNRP0qY1E/SmJkBooNFMzCiiigQUUUUDFFLSClpDFpaSloAKUUUtAwpKWkoAQ1E1Smo2oAYvWpVNRCpFNAImBp1Rg0+gYtLSCnCgBRSikFOFIpC04U2nCkUOFSrUYqVaBki1IKjWnigYMKruvNWTUbikykRJxVyD7wqoBg1at/vipZSNNOlWEFQJVhKhlomSpVqJamWpGSLU6VAtTpQBZQ1OpquhqdKYidamU1ApqVTQSydTUymq6mplNMksKalFQqakU0EkopwpgpwqhDqWkpaAClpKWgAoopKAFooooAKKKKACiiigApKWkoGFJS0lACGkNKaQ0AMammnNTTQA000040w0hjTUbU81G1AEbVG1SGo2pDImqNqlao2pFFd6hap3qFqRSK7VCwqdqhagZXeqko61ceqktAmZk461mzitSfvWbMOtaRMplCQUxOtSyCol61ujmZYHSo2p46UxqQEZphp5phoJYlJS0lMQlFFFAgpKWkoAKKSigB4qVagBqVDQUiWikopFCGkNLSGgBBUg6VEKkHSmIDTCacaZQAUtNzThQAx+lRGpX6VCaYhO9XI/uiqXersX3RSYInFOFIBTu1SURSniq9TTHmoaaExRTqQUtMAoFFKKQyRelQN941OvSoW+8aEA2gUUUwLaf6sUUR/6paDQMSkpaQ0CENIaWkoABV3Tz+/I9RVIVasji5X3oBbl5uppKc33jSUjUQU4UlOFAyRKtJVZKnSkBYXpSimp0p460DFPFWLY/MKgPK1Lb8NTAvkYYGren3z2VyrqeM81BwUBxQI880Aegx+RqtkHGDkc1mXMEVnAyhAHByGx1rM0LVGsZPLbmNuorqLqGO+t96nPGRTRlJWZlabceaTntXWW0wCoAc5rhUkFneYPAzg10emXPn3AAYEHpTM5HTCikFLVmYtFFFACGgUtJQAUUUUALRSUUAFFFFABRRRQAtFJRQAtFJRQAtJRRQAtFJS0AJRRRQAUUUUgCiiimAtFFFIDyz4B/8AJNI/+vqT+leoivLvgH/yTSP/AK+pP6V6iOtMBaWiigBKWiigANIKU0lAC0lLRQAUUUUAJRRRQAUUUUCCiiigAooooAKKKWgYlFFFABRRRQAUtJRQIWkoooGFFFFIAooopgFJS0lIBaSiigAooooAB1r58+OY/wCK4sT/ANQ5f/RslfQY614B8cx/xW1gf+ocv/o16T2KhueeRcYq0hqqnQVYQ1mbInBqSPrUINSx9aTKRYFU9Q6rVwVU1DolJDZQpaSlFUQOFSrUQqRKCRzj5aqv1q433apyfeqkJkdJSmm0yS1a9TVyqVr1NXRSZpHYKKWipLGGon6VMaiamSyA0lOPWkpmYUlLRQISiiloGgpaSlpDFpRSUtAxaWkopALSGlpKAENMNPNMNMBmKcKMUCgCRaeKYtPFAxwp1NFOoAdS0gpRSLQopwpopwoGPFSrUQ61MtIY8U8U0U4UDFpjU+mGkUhmKsWv+tFQVYtR++WpZSNVRU6VEoqZRWbLRKtSrUa1KtIY9amSolqVaAJ0qwtV0qdKYidalWoVqVaCWTLUqVCtTJTJZOtSrUK1KtBJKKeKjFPFMQ6lpKWmAtFFFABRRRQAUUUUAFFFFAC0UlFABRRRQMKSiigBDSGlNNNADTTTTjTTSGNNMNPNMNIBhqNqeaYaAIzUbVIaYaQyJqjapGqNqRRC1QPU7VC9BSIGqFqnaoWoKK0lVJauPVSUUCM6es2Yda1JxWdMK0iZTRQcVD3qzIKrkc1sjmkSDpTWpw6U1qCSI0w09qYaYhKSlpKBBRSUUCCiikoAKSlptAC5qWM81DUkZ+agaLFFJRSLA000ppKBAKcOlNFOpgIaaacaaaBDM808VGx5qRaAGydKhNTSVCaYDe9XYegqketXYOgpMEWVFOPShRSv92pKKknWo6e/WmUxMUUopKWgEOFKKQU4CgY4dKiYcmpRUbDk0AMopaKYFiL/AFQpxpsP+r/GnGmA2kNLSGkAlJRRQIBU9qcXCfWq9SwHE8f+8KBo1ZBhzSVeksXkj81Bn1FVvLIHIqbm1iPFOAp2ygLzQA9BUy1GoqUUhkqdam2nFVwcGti2gElvnFNAZ/apbf71LLHsJFEXBFAzTX/V1LH0+lNgTcmKVgUU8UCJAeQa6LSb8xjaxJU1z1uPMXrWrZx4OaaE9i1rFssuZY+tJ4ZmP25UL4OakY7oStYkUkljqCyISBmqRg0erL0p1U9PuRdWqODyRzVyrMhaKSloAKSlpKACilooASilpKAFopKWgApKWkoAKKKKACiiigAooooAKKKWgBKKKKACiiikAUUUUwFooopAeWfAP/kmkf8A19Sf0r1Eda8u+Af/ACTSP/r6k/pXqI60wHUUlLSASlpKWmAUlLSUALSUtJQAtFJS0AJRRRQAUUUUCCiiigAooooAKKWigYlFFFAgooooAKKKKAClpKKBhRRRSAKKSimAtJS0lABRRRQAUlLRSABXgnxyX/isNPb/AKcAP/Ij172OteEfHJf+Km0xvW0I/wDH2oexUNzzValU1EKeprM1JwamjPNVxU0dSykW1qrqA/dqferK9Kgvx+4B9DSRTMylpKUVZmxwqRajFPWgRP1Wqkg5q2Pu1WlHNCEyA0w1IRUZqiSzafeNXao2n3jV6kzSOwtFFFSWNNRtUrVE1MTID1opT1pKZkxKKKKAEpaKKAClpKWkMWlpKWgYtLSUtIApKWigBtNNPNNNMBtFLikoAcKeKYKeKAHinCmCnCgY4U6m04Ui0LThTRThQMevWrCjioUHNWQOKQ0AFLRiikUFNNOppoGJVm1/1y1WFWrP/XrSZSNZRUqimKKkUVkzREq1ItRrUq0gJFqVajWpVoESrU61AtTrTAmWpVqJalWglkq1MlQrUy0EsmWpVqFamWmSSCnioxTxTEOFLSCloAWiiigBaKSigBaKSigBaKSigBaKSimAtJRSUDFpKKKQCGkNBpDQMaaaacaaaAGmmGnmmGkAw0w081GaAGGmGnmmGkxkbVE1StUbUiiF6gep3qB6RSIWqFqmaoWoKIHFVZBVt6rSCgDPnFZs4rVmHWsy4FaRM5ooSVARzU79aixzWyOWQDpTWqQdKY1UQQtTDUjVGaBCUhpTTaBBSUUUCCikooAKSlpKAEpyHDCmUA80AXh0pDSIcoDSmkWIaQ0ppKAClpKWmISkNLSGgCJ+tSJ0qN6kj6UAJJUJqaSoTTAaetXbfoKpHrV23+6KTBFxaST7tKtNlPy1JRUbrTac1NpksKcKbSigESLTwKYtSCgoUCon61NUL/eoAbSUppKYE8P3D9acabB90/WnmmIaaaaU02gApKWkpCEqSE/v0/3hUZqS2G66iHq4oGtz0HTox5I+lPutLinBKja9SWCYiFX9prC51I5OfT54M7lyPUVU24Ndo0e4YIzWbdaKsrFojtPp2qlIVjn1FSAVZl0u6g5MRYeq81AARwQRTENrotLO62xXPmtrTJNsOM00DIrsYlIqGM4YVJeuBKeaqK43imxnRWUZlCgDJNbMugSva5yN2OlQeGIlkJkPOwfrXVNKFTFCRnOTT0ON0ywlmvRbD5WJOSe1ajRtbyGFhhlODWhbqsGoLcY+tXdTsfOK3Ea7iR82KpIhz1MZWAQ8daybnaXPStaeMxoeCPrXOXTESEA96YtzuPDlwEhRdxKkd66cVxfhtRJp4+b5x0rrbWXzIhnqODVIiSLFLSUUyBaSiigApaSigAooooAWkoooAKKKKAClpKWgAooooAKSlooAKSiigAooooAKKKKQBRRRTAWiiigDyz4B/wDJNI/+vqT+leoivLvgH/yTSP8A6+pP6V6iKAHUUUUgEpaSlpgBpBSmkoAWkpaSgBaKKKAE6UUUUAFFFFAgooooAKKKKAFpKKKBhRRS0AJRRRQIKWkpaBiUUUUAFFFFIBKWkopgFFFFABRRRSAKSlooABXh/wAdFxrmkN627D/x6vcBXiXx2H/E10Y/9MZP5ih7FR3PLB0pwpo6U4VmaEimpo6gFTRmkykW0NMvRm1alQ0tyM2r/SpLMegUlLVmbHCnqajFPBoJLCdKhlHzVNH0qKX71AFdqjNStUZpiJrT7xq8KpWv3zV0UMuOwopaBRUljT0qJqlaompiZCaSnGm0zNhRS0UCEpKWkoAKWkpaQxaUUlLQMWlpKWkAUUtFADaQ06kpgNNJTqSmACniminikAopwpopwoKQ4U4U0U8UikKBTwKaBUqikMfGvNWAKYi1KBQUJSU402kMaaQ0pppoKAVbsf8Aj4WqdXtPGbkewNSykay1KopiipFrIsetSrTFFSLQBItSrUS1KtAiZamWoVqZaYEq1KtRLUq0EslWpVqJalWmSyZalWoVqVTQSSiniowaeDQA6lpuaXNAh1FJRQAtFFFABRRSUDFopKKYC0UlJQAtGaSjNAC0UmaTNAwNIaKQmgBppppSaTNIYhphpxphoAaaYacaYTSAaaYacaYaQxjVE1SMaiakMiaoWqVqiakUiFqiapWqFqCiFqgep2qB6YFOYVl3IrWlrMuR1qokTMyQc1Fip5BzUJ610I5JCjpTGp9NaqIIGqM1MwqJhQIaaaaU000CEoopKBBS0lFABSUtIaBiUlKabQItQHK4qWq0DfNirNIqL0ENJS0UDEopaKYCUhpaQ0ARSU+PpTJKfH92gQklRGpZKiNMBp61ctvuiqVXbf7opAi2DTZDkUZpjGkURNTDTzTTQSJQOtFAoAkWphUK1KKBjqhb7xqbNQt1oGNopaSmBNB91vrUhqO36N9alNMREetNpzdabQIKQ0GkNAhDVjTV36pbL6yD+tVjWhoCeZrluP7uW/If/XpPYcdz0iyTEQq6FqC2GEFW1rnOwaIgacIBUqipAKAIBBUcumwTjEkSn3xV5RUqrTRLOdl8KW0hzHLLH7ZyKIvCjR/dvZP++B/jXVxoPSrKRA9qpEtnHN4S3ctduT/uimHweuc/a5P++RXciBT2p32UHtTJ5zL0SwXT7Exht7Z5Yirx5qf7IwHyg09LRj/CapGbZny4BFX7O+ZVWPy2cD0FWo9PXq4FXI4EjGFUCtEjNsqXtol1bMCvzYyD6V55qNu0E7BlI5r1Er7Viaxov2wF0A3UNBF2OL0vU3sLgDcdpPSu80+/WVQ4PB61wN/otzbtnaePatHRr+SLETjHbmkmatXR6MrBhkdKdVSxbdbKc5q1VIxFooopiCiikoAWiiigAooooAKKKKACiiigAozRRQAuaSiigAopaSgAooooAKKKKQBRRRTAWiiigDyz4B/8k0j/AOvqT+leoivLvgH/AMk0j/6+pP6V6iKAFpaSlpAJS0lLTADSUtJQAUUUUALRSUtABSUtJQAUUUUCCiiigAooooAKWkooAKKKKACiiigAooooGFFFFABSUtJQAUUUtACUUUUAFFFFABRRRSABXiXx3P8AxNdFH/TKT+Yr20V4d8dm/wCJ1oy/9MJD/wCPUPYa3PMB0paavSnCsy7jxUsdQCpUNJlotoakkG63ce1QqanHKEe1SWjEPWloYYcj3pKszY6nCmCnCgRZi6VHL96nw96ZL96gCA0w08000xEtr981dFUrX75q6OlDLiOFFApak0Gt0qFqmbpULU0JkRptONJTMmJS0UUCEpKWkoAWiiigYtLSUtIYtLSUtIBaKKKAEpKdSUwG0UtJTAUU4U0U4UhjhThTBTxSGhwpwpop4oKQ9RU6CoVFWYxxSKRIoqTFIop+KQ0MIppqQimGgojNMNONMNIYorQ0wZnJ9BWcK1dKHMjfQVL2KRpgVKtRipFrMskWpFqNalWgB61KtRqKlWgRKtTLUS1KtMCRalWolqVaCWSLUq1EtSrTJZMtSLUS1KtAiQU8VGKeKBDqWm0tADqWm0tAC0UlFAC0lFFABRmkooAWkoooGFFJRQAtJRSUABppNKaaaAENNNKaQ0hiGmGnGmmgBhphp5qM0ANNManGmMaQyNjUbGnsaiY0hoYxqFqkY1ExpFIiaomqRjUTUFETVA9TtUD0AVpRWbcCtOTpWfcDrVxJkZcoquetWZe9VjXRE5Ji0hopaozImFRMKnNRMKBEBppp7Uw0CG0UGkoAWikpaACg0oFIRQA2kNKaSgQ5DtYVbHSqQq3E25BSHEfSUtJQWFFFFMQU006mmgCJ6fH0pr06PpQISTrURqSTrURoASrtv92qVXYPuCkBNTGpxpjGgY0009Kd2ptAhKKKKYD1qUGoV61KKQxxNMNKTTTQMSilpKYE0HRqlqKD+KpqBEDfeNNpW6mkpiEpDS0hoEMNbfg+LzdbZuyRMfzxWGxrq/AMO6e/m9FRAffJNTLSJdP4kdvGMCrS1XUVYWuc6yValWo1qRaZI9RUq0xakWmSyxHVuOqaGrKNiqRLLiVYSqiPU6PVIyZaWpVNVlepVerRDJxThUStUgNWiB2KXFIDS5pgRy28UwxIgYe4rPm8P2MpyEKN6qa1aKmw02Q2tstrCI1LEDuasUlFMBaWm0tMQtFJS0AFFFFACUUUUALRSUUALRSUUALRSUtABRRRQAtJRRQAUUUUAFFFFABRS0lABRRRSA8t+Af/ACTSP/r6k/pXqI615d8A/wDkmkf/AF9Sf0r1EUwFoopaQCUtFFMApKWkoAKKKKAClpKWgApKWkoAKKKKBBRRRQAUUUUAFFFFABRRS0AJRRRQMKKKKACiiigAooooASloooAKSlpKACiikoAWkpaSgBRXhPx1b/io9JX0tWP/AI+a92HWvBfjmc+LNMX0sif/ACI1J7DR5wvSnU0dKWoKHCpI+tRZp6daRSZaU1Yj6VVQ1ZjNSzRGTcDbOw96jzU98MXJqtVIhj6cKYKeKYieGkk+9RCeaJOtICFqjNSNUbUxE1p981eFUbT/AFh+lXhQzSGw4UUClqTQaw4qBqsEVA4xQiWRGkxTjTaozYlFLSUCEpKWkoELS0lLQMUUopBS0hhS0UUDFooooEFJS0lACUUUUAFKKSgUDHinimCnigaHCnrTBUi0ikSxjmraCq8Qq4g4pFIcBTsUAUtIoYajapTUbUhohaozUjVGaRQora0xMW5b1NYq8muhsk22kY9RmplsXEsrUi1GtSrWZQ9akWmCpFFAEi1KopiipVFMkkUVKKYtSCmA9akWoxUi0Eki1KtRLUq0Eki1KtRLUi0xEopwpgp4oAdS02loAWlpKKQC0tJRQAUUUlAC0lFFABRRRQAUlFFABQaKSgBDTTTjTTTAQ000ppKQxDTDTzTDQA01GakNMNAETVG1SNUTUhkbVExqRqiapKRGxqJjUjVE1BRG1RNUrVE1AyJqhapWqFqAIZKoXA4q+9UbjpVRIkZU3U1Varcw5qq1dMTlmJRSUVRmBqJqkNRtQIgbrTDT2phoEIabTqSgBKBRSUgJVGaJBwDSx06UfuzQBXpDRRQIKmgbnFQ09DhgaARbpKKKDQKSiigQUhopDQAxqcnSmt0pydKYhsnWojUj9ajNACVch+4KpirkP3BSAkJphpxppoAXtUfen9qZQIKSlpKYxy1KDUS1IKBi02lpKQxaSiigCeDofrUp6VFB0P1qRj8ppiID1pKDSUyQppp1NNMRE5wDXefD+Hbo91Kf+Wlxx9AoH864GU/LXp/gyHyvCdoccyF5PwZsj9KzqfCa0fiNtRUy1GBUi1znUTLUq1CtTLVEslWpFqNakFMklU1KrVAKkBqhMso9Tq9U1NSq1MhouK9TK9U1apVemmQ0XVepFeqavUivVpkNFwNTwaqq9Sq9O4rE4NLUYanA1Qh9FNzS5pALS0maKYC0UmaM0CFoozRTAKKKKAClpO9LQAUlLRQAlLSUtABRRRQAUlLRQAUlFLQAlLRRQAUUUUAFFFFAHlvwD/5JpH/19Sf0r1Eda8u+Af8AyTSP/r6k/pXqI60ALRS0lABS0lLQAUlLSUAFFFFAC0lFFABRRS0AJRS0lAC0lLSUAFFFFABRRRQAUUUUAFFFFABRRSUgCiiimAtFFFACUUUUAFFFFABSUtJQAUUUUgFFeAfHJv8AittPX008H/yK9e/ivn344nPjyxHppq/+jXoY0cAOlLTR0pagYtPQ80ynJ1pDRaSrEZqslTp1pM1RR1Bf3oNVKv6gvANUKa2JluOFPFRinimIliPNOfrUaH5qe1AETVGalaozQBLaf6w/Srwqja/66r9Jlw2FpRSCnVJoGKhlHep6ZKPloQNFQ9aSlNIasyYlIaWkNBIlJS0lAgpwptKKBjqWkpaQxaKKKBi0UUUAFJQaKAEooooEJSikpRQA8U4UwU8UFIeKlWohUqdRSZSLUQq2lVYqtr0qS0OoooNIoaajapDUbUDIWqI1K1QsaTGiSIZYCumjXbGq+grntPTzLlF966SokaLYValUUxRUqioGPUVIopiiplFAD1FTKKYoqZRTJHKKeBQBTwKYhQKeBSKKkAoEKBUgFIBTwKCRy1IKYBUgFAh4pwpopwoAdS0lLQAUtJRQAtFFFABRRRSAKSiigAooopgFFFFABSUtJQAlNNONIaAGmkpaKBjCKQ0/FIRQBERTCKlIppFAFdhUTCrLLUbLSYyqwqJhVllqJlqSkVmFRMKsstRMtIorsKiYVaZaiZaBlVhULirbJUDrQBUcVSnGRWhItVJl4q0QzHnXk1Tfg1o3C4zWdIOa6InNMjpabS1ZiBqJqkNRtTAhamGntTDSASkpaSgQlJS0lICWI81OwzGfpVaM4YVbHK0hlDvRQww5FAqiQpaKKALaHKA0tRwn5cVJSLQlFLSUABpppTSUCGNSr0pHpR0pgMfrUZp79aZQADrV2P7gqkOtXU+6KQhxphpxphoAd2plOzxTaYBSUtNoActSCol61LQUhaSiikMKKSigCxB90/WnOcCm2/3T9aJT82KBMjNJRSVRIGmtSmmMaYiCZtq5PQc17JpFv9k0HT7cjmO3RT9cV48kRubmKAdZXWP/AL6IH9a9ucBQFHQAD8uKyq7I2oLVjRUi0wU9awOklWplqFalWmSyZakFRrTxVEjxTwaYKcDTESKakU1CDTwaYmWFapFaqympFaghlpWqRXqsGp4aquTYsh6kWSqganh6dxWLqy1IsgPeqAeniTFPmFymgGzS5qiJiKkE/rT5hWLe6jdVbzxSefmncVi1mjdVYS0oko5gsWc0ZqAPTw9FwsTZoqMNTgaq4h9LTQaWmIWikzS0AFJS0UAFFFFACUtFFACUtJRQAtJS0lAC0UUUAFFFFIDy34B/8k0j/wCvqT+leoivLvgH/wAk0j/6+pP6V6iOtMBaKKKQBS0lLTAKSlooASiiigAopaSgApaSigAooooAKKKKACiiigAooooAKKKKQBSUUUwCiijFABRRRQAUUUUAFFFJQAtJRSZoAWkozSZpALRTc0ZoGPHWvnr42Nu+IUA/u6eg/wDH3NfQimvnb4zNu+I2P7tjEP1Y0mCOJHSigUVIwp6daZTk60hotoMipRwaZF0pZG2mg0Q26XfEay8Vqht4INZ8y7ZCKEJkYp1IKUUyRy9akqMVJ2oGNNRmpTTDSAWDiZa0azYuJFPvWnQy4CU6kpak1HCkcZU0oobpSGUD1pDTnGGNNNaGDEpDS0hoJEpKWkoEFLSUUDHCnCmilFIY6lpKKBi0UUtACUlLSUAJRS0UAJRRRQIcKcKYKeKCkSCpU7VCKmSpLRci6VZWqsZqwppFpEmaCabmkzSKFJqNjSk0wmgZG1QtUrGompAjR0Vc3LH0Wt0daxdDH7yU+wraHWspbmq2JFqVRUaiplFSMkUVOi1Ggqwgpksei1Mq01FqZVpiALTwtOVakC0xDQtPC05VqQLTJGhaeFpwFOAoENAp4FKBSgUCACnAUAU4CkAUtFFACUtFJQAUUUUgCiiigAooooAKKKKACiiigApKWimA2kp1JQAlJinYoxQMbikxT6TFAEZFNIqTFIRQBEVphSp8U0ikMqslRMlWytRstIpFNkqJkq6UqMpSHcplKjaOrpSmFKB3KDR1C8daLR1A8dAzMkSqcycVqyJVKZOKaIZh3S9ay5hjNbV0tZNyvBreBhMpd6dTM804VqYAajapDUbUxELVGakeozSASiikpAFFFFAAOtWkbKiqtSxNg4pARTjElNFPueoNRr0qiWOooooAlhPzYqeq0Zw4qzSKQUUUlAxDSGlpDQIY9Hah6TtTAa1NpTSUCBetWx0qsg+YVZHSgBTTDTjTTQAUUlFAC000tNNADl61JUS9akoKQtFFJSAKKKSgC5ajKGopDlzU9r/qSarMfmNC3BiUUUh6VRIhpjGnZqNjTEaHhq3+1+KNOi6jzg5/4CC38wK9dkOWz615r4Ag83xHJMRxDAxz6EkAf1r0djzWFV6nTRWlxRTxUYp4NZGxMtTLUC1KtMlk608VEpqUVRI8U4UwU4UxDxTgaYKcDTESA08GogaeKBEwNPBqEGng0ybEoNODVCDTs0AS7qXdUO6lzQKxNupQ9Q5pQaAsThqcGqAGng0xWJg1ODVCDTgaAsThqcGqENTgaYrFhXqQPVUNTg9NMTRbDU4GqwepA9UpEtE2aWow1ODVVyR1FJmlpgLRSUUAFFFFABRRRQAUUUUALRRRQAUUUUAeW/AP/kmkf/X1J/SvURXl3wD/AOSaR/8AX1J/SvURQAtFFFABS0lLQAUUUUAJRRRQAtFJRQAUtJRQAUUUUAFFFFABRS0lABRRSUALSUtJQAUUUUAFFFFABRSUUgFpKM0maAFpKTNJmgB1ITTS1NLUXGPJpuaYWpu6puOxJmjNRbqN1K4WJlbmvnf4vnPxHl9rSIfpX0Ijc188fFw5+I9x/wBe0X/oNAzjxRRRSEJT060ynp1oGXYulRytlqFkAWoi2TmgoniqpdjE31q1FUF6OVNA+hWFKKQU6mSKKeKYKeKQwNNNPppoAYOGFag5UGsytKPmJT7UMqG4tFBpKk2HrSmminGkBTlHzmozU8w+bNQkVaMpbjaQ0tIaZA00lKaSgQUtJRQMcKcKaKUUhjqWkooGOopBS0AFFFLQA2ilpKAEpKWmmgQ4GniohUgoKRKtTJUK1KlSzRFuM8VMDVdDUoNSaJEmaQmmZpM0DHE00mkJppNIBCaaaWigZp6Lx5v4VsrWPpHAk/CtiOspbmi2J0qdBUKCrCCkMlQVZRahQVZQUyWSoKmVaYgqZRTJHKtSBaFFPAoEAFPAoApwFMQAU4CgCnAUCAClxS4pcUEiUtFFABRS0lIYUlLSUAFFFFIApKKKACiiigApaSloAKKKWmAUUUUAJSYp1JQAlGKUUuKYDcUmKfSYoAZikxTyKTFAxhFNIqTFNxSAjIphWpiKaRSGQFaYVqcimkUWHcrlaYVqwRUbLSsO5XZahdatMKhcUDKEq1RmXrWpItUZl4NCBmFdDmsm6X5TW1eL81ZN0PkNbQMZGMfvU8VG33zTxW5zjqjanmmmkIgeoqlkqOgQlJS0lIAoopKAClU4akpKBEk3KVEvSpj80dQrQhMdRSUUwHKeRVociqgNWlOVFIaHUlLSUDEpDS000AMakJpW60w0xCGkoNAoAlj61Nmok4FPoAdmm0UUAFFFJQIWmGlppNAxy9akqJfvVLQNC0lFJSGOpKO1FMC7bHFu1VSfmNWITi3aqueaSBjs0jUA01qokQnionPFSGoZDxTA7v4dW+22v7oj7zrGPwGf612WeawfBkPkeFrdsYMrPIfzwP0ArcBrmqP3jrpK0R4p4qMU8GoNCZTUq1CtSrTIZOtSColqQVRI8U4U0U4U0IcKcKaKUUxDxTxTBThQIkFOBpgpc0xD80uaZmjNAD80uaYDSg0gJAaUGmA04GmIeDTgajBpQaAJQacDUOacDQImBpQaiBpwNMLEoanBqhBpwagViYNTw9Vw1ODUXFYsh6kD1VDU8NVJiaLQang1VV6lV6pSJsTZopganA1Qh1FJS0CCiiigAooooAWikopgLRRRQB5b8A/+SaR/9fUn9K9RFeXfAP8A5JpH/wBfUn9K9RFADqSlpKAClpKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigApKWkoAKKKKACiikpALSUZpM0AGaM03NIWoAcTSE0wtTC9K47EhamlqjLU0tSuOw8tTS9MLU0tU3KsOLUhamE03NA7Em6jdUW6jdQFieNua+evis274j3ftBEP/HRX0DGea+evig274j3/ALRxD/xwUCOXHSilApKBCU9abThTAdmlFNp60DRNHUd4Mxg+lSJSTjMJpFFAU4U0U4UyRRThTRThSAWkNLSGgBK0IDmBaoVdt/8AUihlw3JDSUppKk1HCnUwU7tSGRTDpVY1al+7VY1UdjOe400006kNUZjTTacaQ0CEooopDFFOFNFOoGLS0lLQMWlpKWgBaKKKACkNLSGgBppppxpppgAp61GKetDBEyVOlQJU61DNok6VJmo1p4qTRC5ozSUmaQwJpDRSUAFKKSlFIDU0kcSfUVsxisfSvuyfUVsx1nLc0RYjFWUFQRirUYpAyVBVlBUSCrCCmSyRRUyimKKlUUyR6ingU0VIBQIUU4CkAp4FMQAU4CgClxQIKWjFLQISilxRQAlFLRSASkpaKBjaKWigBtFLRQAlFFLQAUUUuKBhS4oooAKKKKYBSGlooEIKWgUtACUlOpKAEpKdSUANxSEU6kIoGMIppFSEU0ikBGRTSKlIppFAyIioyKnIpjLQBWYVEy1ZYVEy0hlORapTLxWjItUphSGYF8OayLkfIa2r8c1j3P3TWsDKZz8hxKaepqKc4mNOU1uc5JQaBQaBEEnWojUsvWoqAEooopCEpKU0lABSU7tSGgQ9Pu1GeGNPQ01/v00ISiiigAqzGflFVqsRfcpDRJRRRQMQ0004000ARvTDT2plMQlKOtJTloESjgUtIKWgAopKKAFpKKDQAhpppTTTQA5PvVLUKfeqagoKSg0UAO7UUDpSUDLUZxAarZqdTiE1XoQMUUGgUjGqEMJqGQ1ITTAnmypGOrsFH48UCPX9Hh+zaDYQ9CsCA/XFXAaQgIioOigCkBrkk9TuS0JBUgqIGpFqRkq1MtQrUy1SJZKtSio1p4qiR4p4pgp4pokUU4U0U4UxDhTxTBTgaBDxRmmg0uaYC5pc0zNLmgB4NOBqPNOBoAeDS5pgNOzQA8GlBpgNKDSAeDSg0zNOFMVh4NKDTM0oNAWJAaUGo80oNAWJQaUNUYNLmgLEoanBqiBpQaLk2Jw1SK9Vg1PDU7isW1epA1VFapVeqUiGiwDTgahVqkBq0yR1LSUtMQUUUUAFFFFMAooopAeXfAP/AJJpH/19Sf0r1EV5d8A/+SaR/wDX1J/SvURTAWiiigAooooAKKKWgBKKKKACiiigAooooAKKKKACkoooAWiikoAKKKSkAtJRmkzQAuaTNJmkJoAUmmk0haoy1K4x5aoy9NLUwtU3HYcWppamk0hNK47DiaaTTSaTNIqw4mmk0maaTQMUmkzTc0maBjs0ZpmaM0ATRnmvnn4jHf8AEXVD6eUP/Ia19CRmvnbx0/mePtXb0lUfkoFMl7GFikNPppoIEpw6U0U6mAU9aZT1oKRKtOYZUj2pq0/qKkoze5pwocYkYe9FUSLS0CloAWiilpAJVu3P7v8AGqtWYPuH60MqG5KaSikqDYcKeKYKeKBjJfuVVNWpvuVUNVEzmJSGlpKozG0hp1NoEJRRRSGApwpopwoGOpRSUooGLS0lFAC0tJS0AFIaWkoAaaaacaaaYCCnrTKetDBE6VOtQJU61mzaJKtPpgp1SaC5pCaCaaTQMXNFNzRQA6nCminqKTGjV0ofI/1rYirJ01cRH3Na8PWs2WW4xVqMVXjFW4hQJsmQVYQVEg4qwopkMeoqVaYoqQCgQ4CpAKaop4piHAU4CkAp4oEAFLQKdQAlLRS0CEopaKBCUUtFAxuKKWjFIY2jFOpKAG4oxTqSgBMUUtFACUtFLQAUUUUxhRS0lABSUtJSEApaQUtMApKWigBKSlooASkp1FADCKTFOxRigBmKaRUmKQigCMimEVMRTCKAuQMKiZasMKjYUiinItUph1rRkHFUZx1qWM57UeDWLcfdNbepdaxZ/umtIGcjm7jic05Kbdf680qV0HO9yUU7tTRSnpQIgl61Ealk61EaQBSUUUCENJSmkoAWkNLSUCHJSSfepVpJPvUANopKWmIKni+7UFTR9KQyWikooGLTTSmmmgQxqZT2plMBKelNFSLQIdRS0UAJRRRQAUhpTSGgBpptKabQA9PvVLUSdalFBSA0lOIptAx/akpaKAJQf3dVzU2fkqE0AOWmsaVaa9UIYTVnSY/O1ywj9Z0z/wB9CqhrV8Kx+b4nsh/dZm/JTSeiHFXaPVZD81NFIxyaK42do8GpVqEVMlJAyZKnUVEgqdRVohj1qQU0CniqJHCnCminCmhCilFJS0xDhSimilzQA7NLTc0ZoAdRTc0tADgacDTBThQA8U4UwU4UAOFOpop1AC0opKWgBaWkooAdS02igB+aUGmZpc0DsPzSg0zNFArEgNPDVDmnA0CsThqerVADTwaCGiyrVMrZqorVKrVaZDRaBp1RK2akBrREC0UZpaYBRRRQISilooA8u+Af/JNI/wDr6k/pXqIry74B/wDJNI/+vqT+leoimAtFFFABS9qSloASiiigAopKKAFzRSUUAFFFFAC0UlLQAUUlFABRSZoJoAKTNJmkJpALmkzTS1NLUrgPLUwtTS1MLUmyrDi1MLU0tTCam4xxNNJpCaaTSGKTSE00mkJoGOzTc0mabmkUOJppNITTSaAHZpM03NJmgY7NGabmjNAEyHg184+LG8zxprDf9PTD8uK+i1OFNfNuuP5vibVH/vXcn/oRpx3JlsUjTTTjTKozFpabS5oAKetMzT1oGiValFRrUq1LLRRuBic0ypbwYmH0qIVS2Je4opaSloAWlpKKAFqxB901WqzB900mXDckNJSmkqDYcKeKjFPFACTf6s1TNXJv9WapGqiZzCiiiqMxKbTjTaAEooopAFOptKKBjqWm0ooAdS02loGLS0lLQAtJS0UAMNMNSGo2pgJT1plPWhjRYSp1qulWFrNmsSUUtNBpc0jRATTSaUmmmkMM0opKUUASCrEceQKhjGSK0Io+BUsqJcsk2w/jWnB1qlbrhBV6Ac1BTLsdW4hVVKtw9KCSwgqdaiWp1pkseKkWmCpBTEPFPFNFPFAhwpwpBThQIUUooFKKBBS0UUCCiiigApKWkoGFFFFAxKKWkoASilooASiiigAoopaAEpaKKACiiigBKSnUlAAKKBRQIKKKWgBKKWigBKKKKYCUlOpKAEpKWigBhpDT8U0igCJhUTCp2qFhSY0VpelUJxwa0ZOlUJxwahlI5zUutYs/3TW5qPWsS5+4a0gRI5q6/wBeaROlFz/rjQlbnM9yZaeelMWnnpQBXk61CamlqGgAooooEJSUtFACUUUUCHLTX60opG60ANopaKYBUsfSoqkSkBLmlpopaAA0hpaaaAGmm0402mIAKkXpTBUgoAdRRSUAFFFFACUhpaaaAGmm0pNNoAenWpl61ClTJQUhxpKU0lBQ6iiigQpPFRGnmmGmAq/dqNqkH3ajamIYa6HwPHv8Ql/+ecLN/If1rnjXV+Ao/wDTbyX+7Gq/mf8A61TP4WVT+JHdE80ZpueaWuNnaSLViMVWXrVuMcUITJ0FTqKiQVOtWiGPApwpBThVEi0tJS0xC0UUUwFpaSigB1FJS0ALRRS0AAp4popwoAcKcKaKeKAFp1NFLQAtLSUtAC0tJS0AFLSUUALS0lFIY6ikooAdmlBplKDQIkBp4NRA1IDQQyUGpFNQA1IDVIhlhGxUytVVWqVWq0yGWAadUQNPBq0yR1LTaWmAUUUUxHl/wE/5JrF/19Sf0r1EV5d8BP8AkmsX/X1J/SvURQAtFFFABRS0hoASiiigAooooAKKKKAClopKACiikzQAUlGaaTSAdmmk0hNNJoAUmmlqaWphapbHYcWppamlqYTU3HYcWppamk00mkMcWppNNJpCaQxSaQmmk0hNAxSaQmmk0hNBQpNJmmk0maBjiaaTSZpCaAFzRmm5ozQMdmjNNozSAe7bYXPtXzTdP5upXUv9+Z2/MmvorVJxb6Tcyk/cjY/pXzimSST1Jpx3FLYQ0w1IwqM1ZkxKM0lJmmIcDUi1CDUy0honWpVqFamWky0Vb0fOp9qrirN6Pumq1NbEvcWlptLQIdRSUUDHCrMP3TVZetWY+lJlw3HmkpTSVBsKKkWohUi0AJN/qzVM1cn/ANWapGrjsZzCiiimZgabTjTTQAlFFFIApRSUtAC0tJS0DFpaQUUDFp1Np1AC0UUUAIajapDUZpoBtPWmU9aGNEyVOtQJUy1mzWJKDS00UtSWGaSiigYU9RTKevWkxlq3TLVqQpVO2j4FakS4WpZaJYhhau245qqnQVcgGFzUgyytXIO9Ulq7bc5oEWkFTqKiQVMoqiGPFPFNFPFADxTxTBUgoEOFOFNFPFAhRS0gpaBC0UUUCFpKWkoAKKKKBhRRRQAlFLiigBMUUtFADaKWigBKKWigBKKWigYlFLRQAlJS0UAIKWkFLQIKKWigBKKKKYBSUtFACUlOpKAEpKdSUxDaQ06kNAEbVC1TtULVLGivIKoT9DWhJVC46GpZRzuo/erCu/uGty/+8aw7z/VmrgRI5mf/AFpoWib/AFhpFroOd7k61IelRIam7UgKsvWojUkvWoqBBS0lLQAUlLSUCEpKWkoAUUGgUUAJRS0lMAp6UynLSAlFOpgp1ABSGlzTTTAQ0lBooEKKeKYKeKAFpaSlpgJRRRQISmmnUxqBjDTaU02kMkSp0quhqxHSKQ40lKaSgY6iiimIQ000ppDTEJ2php5phpiGGu18CptsryX+9IF/IZ/rXFNXe+D08vQgxGPMkZv6f0qKnwmlH4jpAaeKjQ8VIK5GdY9OtXYxwKqRjmrcfShAywlTLUK1KtWZslFOFNFOFUIdRRRTELRRRTAKUUUooAUUtIKdQAUUUtAwFOFJThQIUU8U0U4UDFFOpKWkAUtFFMBaKKKQC0UUUALRRRQAUUUUAFLmkooEPBp4NRiniglkgNOBqMGnA00QyYGpFNQA09TVEtFlWqQGqytUytVpk2JgaUUwGnCrRI6iiigR5f8AAP8A5JpH/wBfUn9K9RFeXfAP/kmkf/X1J/SvURTAWgUUUALSGlpKAEooooAKKKKACiiigApKKQ0AKTTSaCaaTSAUmmE0E0wtRcYpamFqQtUZNQ2NIcWppamk00tU3KsOLU0mmk00tSuFhxNNJppNNJoGOJpuaQmmk0h2HZpCabmm5oGOJpCaaTSZoGLmkzSZpM0AOzSZpM0ZpgLmikopALSZpM0ZoGYXjS6+zeFL45wTEVH48V4SgwK9c+Jl15Xh9YgeZZFH9f6V5KOlOISGmozUjUw1Zixhppp5FMNMQg61MlQA81MhpAidalBqFTUimkWiO8+4v1qpVq7/ANWPrVSmhS3FzS5pmadTEOFLTRSikBInWrCdKrp1qwvSkzSG46iiioNgFSLTBT1oAbcf6uqdW7j7lVKtbGc9wopKWmZhTTSmkpAJRRRQAUtIKWgBaKKKBi0tJS0DFFOptOoAWiiigYhphp5phoENpwpKcKBolWplqBalU1LNUSilptLUli0UlLSGFTQrucCohV2xj3Pmkxo0YI8Yq7jC1FEmKlbsKhlolj5xV+MYQVShGSKv9FqRscDV205BqgKv2X3W+tNbksvoKmWo0FSqKogcKcKQClFIRIKeKjFSCmA4U8UwU8UCFp1IKWgQUtJS0AFFFFMAopaKBBSUtFACUUUUAFJS0UgEopaSgYlFLRQAlFFFAwooooAKSlpKBBS0gpaYBRRS0AJRS0lABRRRQAUlLRQA2ilNJTEJTTTqQ0xEbVC1TNULVLKRA9ULnoavvVC6+6ahlHN33LmsO+4jNbd7981h6gf3ZrSBnM5qX/WGkBok++abmtzmZPGeatY+WqcZ+YVfUfu6ljRnS/eqOpJvvmo6YBS0lLQAUlLSUCEpKWkoAKWkooELSUUUwCnCm04UASCnUwU6kAUhpaaaYCGkpaSgBwp4pgp4pgLRRRQISiikoAWo2qSom60AhhptONNpFEiVPH0quvSp4+lIaJKSlooGFFLSUxCGkNBpKYhDTTSmmmmAxq9J0VPJ0azT/pmD+fP9a82avULdfKijj/uKF/IVnV2NaO5fj6VMtQx9KmWuRnUTR9atp0qtGKtJTQMlWpVqNRUqirRmyRakFMWniqJFpaKKYBRRS0wCnCkFKKAFpaAKUCgYUuKMUtABinCkxSigBRThSClFIBwpRSUtAC0tIKWgApaSloAKKKWgAooopgFFFFIQUUlLQAop4pgpwoEPFOFMFKKZLJAacDUeacDTJsTA1IrVADTwaaJaLSNmpBVZG5qdTWiZDRJRSUVQjzD4Bf8AJNU/6+5P6V6kK8t+AX/JNU/6+5P6V6kKYhaWko7UAFFFIaACiiigAooooAKSikJoACaaTQTTC1IBSaYWpC1RlqlsdhxamFqaWppapbKSFLUwmkJppNTcqwpNNJpCaaTSuApNNJpCaaTQMcTTS1NJppNAxxNNzTSaTNIY7NGabmkzTAXNGabmjNAC5ozTaM0ALmjNJmkzQA7NGabmmk0APzRnmmbqAeaQ0ea/FK6zNY22f7zn+Vefdq6j4i3HneKfLz/qogPzrlu1VHYJDTTacabVmTGmmN0p5pjdKZJGOtTJUGealQ0AWFp4NRrTxUloZdH92PrVOrVyfkFVaaE9wpwplOFMkeKUU0U4UhksdTjpUMdSikzSG46iiipNRRUi1GKkWkMjuT8oqpVm5PAqqatbGUtxaKTNFMgKKKSkAUlLSUCFFLSUtAxaWkpaBhS0lLQAopwpKWgYopaSloGIaYRUhphoAbSikpaAQ9alWoRUgqWaIlBpRTRThUli0tJSikMcK19PjxHmslBlhXQWibYlpMaLKCg8uKctIBl6zZoi3bjLCrjVWthzVhzzSGIK0LH7h+tZ1aVh/qz9aa3E9jRSplqJKmWqMh2KMUopaQCinCminCmIeKcKaKcKAHilpopaYhaWkpaAClpKWmAUUUtACUUtFAhKSlopAJRS0UAJSUtFACUUUUDCiiigBKWiikMSilpKBAKKKKYC0UUUAFFFFABRRRQAUlLRTAaaSlNIaBCUhpTTTTAY3SoWqZqgaoY0QvVG7+4avPVG6+4akZzF6fnNYWoH92a274/Oaw78/uzWsTORzcn3zTc06T75plbHOSIea04hmKstOtatvzFUsaM24GJTUVTXQxMahoBhS0lFMQUUUUAJSUtJQIKKKKACloopgFKKSloAcKdTRS5oAWkoooASiiigBwp9NFLTELSZoJpuaACikooAdUbdakFRnqaAQw0lKabSGPWp4qrg1PEaRSJaKWigYUhopDTEIaQ0E0lMkQ0hpabTAfax+dfW8X9+VV/M16avLV59oUfm67aDHR935DP9K9DRctWNZnRQWjLMQ4qygqKFeKtotcx0j41qygqNFqdRTRLHKKmUUwCpBVozHinCmCnZpgOopM0UxDqWm04UwHCloFOApgAFOAoApwFACAUuKWigYmKWlooABThSClFACiloFKKQBS0CloAKKKKACloopiCiiloGJSUtJQIKQEHoc0N0qC0AzOw7ysPy4oAtCnCmCnCgQ4UtIKWgTHCnCmCnCmIeDTwajFOFBLJVNToeKrg1KhqkyGWM0UzdRV3JPNfgF/yTVf8Ar7k/pXqQry34Bf8AJNU/6+5P6V6kKskWiiigApDS0hoAKKKKACkopKAA00mlNMY8UgEZqiZqGNRk1DZaQFqaTSE0wmpbHYUmmk00mmk1IxSaaTSE00mkMUmmk0hNITQAE0hNITTc0DFJpCaSkNABmkzSZpCaBi5ozTc0ZoGLmjNJmjNAC0U3NGaYhc0hNITSE0ABNNLUhNNJpDHbqA1RE0b9qsfQUho8R8VXH2nxXqD5ziTaPw4rKqW9kM+p3U39+Vj+pqM1a2FIYaaaeaaasyY01E54qQ1C5pkjM81IpqIU9aALMZqXNQRnipM0ikMnOQKrmppOaiNAmNpwpKUUAOFPFMFPWgCZOlSio1qQUmaRFFFFLUmqAVKvSmAVIBxSGVLo8iq9TXB/eVDVrYyluFLTacKZAGm04000gCikpaBC0tNp1AC0tJS0hhTqSlFMYopaSigYtLSUtAwpDS000AJSClpKBjxUgqIVIKllIkFOFNFOFItDhSigCnAVJSJbdd0qj3ro4l2oBWFYruuVFb/QVLKQ9elIn3qB92iPrUMtGhb1I3Wo4OBTz1pDAVp2P+q/Gswda1LL/VCmiZbGglTLUKVOtUZj6KKWgQopRSU4UAOFOFNFOFMQ4UopBTqAClpKWmIKWkpaBi0UUtMQlFLRQAlFLRQAlJS0UgEooooASilooASkpaKQxKKWkoAKSlpKAAUUClpgFFFFABRS0UCCiiigYlBpaSgQhpppxptMBppppxpppAMaoWqVqhapZSInqjc/cNXXqlcfdNIDltQ++awr7/Vmt3UP9Yawr0fIa0gRI5yT75plPk++aZWxzDl61qWh/d1litCzPymk9gW5WvOJqr1Zvf8AXVWpIb3CiiimIKKKDQISkpaSgApaSlpgFFFFABS0UUALS0lLQAtJmikoEFKKSlFADxRmikJpgBNNzRmkoAWlpKKBDqjbrT6jbrQNCGm0ppKQxRU0PWoKmh+9QBapKUUGgoaaaacaYaBCGkoNJVIkKSikNAG54Ti36yXx9yMn8Tx/U16BGlcX4Ni/eTy+pCiu7jTgVz1X7x2UVaJLEmBVlFqOMVOorE1HqKlWmCniqRLHinioxTgaZJIDS5pgpwpiHCnCminAUwFFPFNFPFMQ4CnAUgFPApgKBS4oxS4oAKMUtFACUtLRQAUopKWkMWlpBSigBaWgUtABRRRQAUUUUxBS0UUAJSU6m0AIxwM9hUFhn7GpP8RZvzNF4/l2krDqFqWFPLhRB/CoFAEgpwptKKAHUopKWgQ4UopopwoEOFOFNFOFMTHg1IpqIU8GmjNk2aKZmiqJPPfgH/yTRP8Ar7k/pXqIry74B/8AJNY/+vqT+leoitSBaKKKACkpaO9ACUUUUAJSGlphNACE1EzU5jUTGokykhrGoyaVjUZNZ3KAmmE0E00mkUBNNJoJphNIYE00mg0hoACaaTRSUAFJRSUDCkoNIaAENIaDSUAFJmikzQMXNFJmkzQA7NJmkzSZoEKTTSaCaaTSGBNMJpSaYTSuMQmqmpz/AGbSrqbONkTH9KssawfF1x5Phm85wXXYPxOKVxo8fXk5PU04ilUYoNaohkZpppxphqzNjGNV3OTUrmoDyaZIopwpopw60ATJ0p+aYOlLSGhG5qM1IaaRQMbilFGKUUCFFPWminrQMlWpBUa1IKTLQopwpKUVJohyjmpDwtNQUshwhpFGdMcyGmUOcuaKsxYU4U0U4UCA0w1IajNAhKWkooEOpabS0AOpRTRThQA4UopopwpDQUtJS0yhaWkpaQwpKWkpjG0UtFIBRUi1GKkWkUh4p4pq1IBUloUCngUKKkApFIt6aubn6Ctk1maWv71j7VptUstDx92iPrQOlEXWoZSL8P3ad3pkX3adSGOHWtSz/wBStZYrVs/9UtNEy2NCOplqGPpU61RmPFLSClFAhaUUlLQIcKcKaKcKYDhS0gpaYhaWkpaAAUtJS0xi0tNpaBC0UmaKAFopKKACiiigApKWkoAKKKKQBRRRQMSkpaKAEpKWkoAKWkFLQAUUUtABRRRQIKKKKACkNLSGgBppppxpppgNNMNONNNIBjGoWqRqic1JRC5qnP8AdNW3NU5jwaQzmtRHzmsK8HyGt/UR8xrDuh8hrSJnI5iT75+tMqST/WN9aZWxzMBVy0bkiqdWLY4ekwW4t998GqlW73+E1UpIb3ClpKWmIKKKSgQUlLRTAKKKKAClpKWgAooooAKWkooELRRRQAlPFNpwoAWmk0pNNNMBKWkpRQAtFFLQAVGetSVGetAIbSUtFIYlTRfeFRVJF94UAXBSGgUHpSGMNMNPNMNMBppKU0lUiQpDS0mMkD1oA7fwnCY9PQkcuxb/AD+Vdgg6VgaND5VtCg7KBXQR9q5Ju7O+CsiwgqYVGlSgVBQ4U8U0U4VRItOFNFPWmJjxThSCnCgQtOFIKcKYhQKeBTRUiiqEOAp4FIBThTAUUUtFABRRS0AJRS0UDClpKWgBRS0lKKBC0tJS0AFFFFIYUUUUxC0UlFABSUtJQBUvfnEUX99x+Q61bqqf3moKO0SZ/E1aoGLSikpaBCinU2nCkAopwptOFMQ4UopopwoJY8U8UwU4U0Qx9FJmimSef/AP/kmkf/X1J/SvURXl3wD/AOSaR/8AX1J/SvURW5mLQaKKACiiigBKKKQ0AIajY081ExpMBjGomNOY1GxrNstDCaYTTjTDUFjSaaTSmmmkMQmmmlNNNAwNNpTTTQAUlFJQAUlLSGgBKaaWkNADTSGlppoGFJRSE0AGaTNFJSAXNJmkzSE0AKTTSaQmkJpXACaYTQTTSakoaxrkfH0+3Ro4s/6yUfpzXWMea4Dx/cbri1gz0UsRTW4dDiu1NNPNRtWyM2MNROakaq8jVSM2Ru1RignNApiHinoOajHNTKMCkA8UUCikMQ0hp1IaBjaKKKBDhUi1GKlQUDJFFPFIop+KTNEFKKSnKKk0RIgply2IzUo4FVLtuMULcHsU6KKKsxFFSCoxTxQApqM081GaCRKKKKAFpaSloEKKcKaKdQMWnCminUDQUtJS0ihaWkFLQULSUtGKYDcUU7FJSGIKkWmCnrSGiValUVGtTIKlmiHqKkApFFPAqSkaGmD75+lXz1qlpwwj/UVdqWWh46URUDpSxVJSLkX3afUcf3aeKAHrWpaf6tfpWWtatp/q1+lNEs0I+lTLUMfSphTMyQU4U0U4UCFooopiHCnCminCgBwpaQUopiFpaSlpgFLSUUDFooooAWikopiFooopAFFFFABRSUtABSUUUDCiiikAUlFFACUlKaSgApaQUtABS0UUxBRRRQAUUUlABQaKSgBDTTTjTTQAw0w081GaQEbVE5qVqhekxoryGqU54NW5DVOXmpKMS/Gc1iXK/Ka6G9TisK6XCNVxJkcjL/rW+tMp0v8ArW+tNrc5GFTQHElQ1LF98UAS3nKA1Tq5df6ofWqlIGJS0lLQIKSiigAooopgFFFFABS0UUAFFFFAgooooAWiiloAKWkooADSUtJTAKWilpAFFFFMAqM9akphoGMopaSkAVJH94Uynp1oAtDpQ1A6UjUDGGkNKabQISkpTSUxCVNaJ5l3EvqwqGtDRY/M1KP25obHFXaPQbFcBR6CteKsu0GCK1Yea42egi0g4qYVGgqUUCYopaBS4piGngVNHyophUkYFSoMAUxMcBThSAU4CmSKKcKBTgKYhQKkUU0CngUwHCnUgp1MQUtJS0AFFFFAwooooAKWiigBRS0lLQAtFFFAC0UUUhhRRRTEFFFJQAUhpahuJCkDEdeg+p6UAMtBuMs399uPoOKs0yJBFEqDsMU+gYtLSUtAhaWkpRSAcKUUgpRTBjhThTRThTIY4U4U0U6gljqKSimI4H4B/wDJNI/+vqT+leoivLvgH/yTRP8Ar7k/pXqIrcxFooooAKSlooASkNLTSaQDWNQsakY1CxqWykhjGoiae1Rms2y0NNMNONNNSUhpphpxppoGIaaaU000FCGkNKaSgBKSlpKBCUlKaSgBDTTTjTTQAhptKaQ0AIaaaU000gEJpDS0hpAIaTNFIaQCE00mlJqMmkMCaYWoY1GTSGBavL/F9x5/iCUA8RgJXpjNhSfSvHtSmNxqdzKed0hP61cNxPYqmo2qQ1DI2BWqM2QyNVdjk052yajNUZsaaKDSUwJEGTU4qKIVNSYBRRRSGFIaWkNADTRRSUAOFTxjNQL1q1EKBolApadjAppNJmyQlSIKjHJqZBUlDjwKzrp8vir8x2qayZG3OTTihSYClpmacKoyHCnimCnigBDTDTjTDQSwopKWgQopRSUooAdS0lKKBi06minUikFLSUUFCinimU8UDFpaKKBiUlLSGgBKetNpy9aTKROgqwgqCMVaQVLLQ8CpAKQCngVLLRdsP9W/1q72qnY/cb61dqGWOHSljpB0pU6UhlmPpUgqOPpUgoAetatp/q1rLWtWz/1Ypoll9OlTLUSdKlWmZseKeKaKdQIWiiimIcKUU0U4UCH0tNpwpgLS0lFMBaKKKAClpKWgYUUUUAFFFFABRRS0AFFFFABSUUUAFFFFIBKSlopgJSUtJSABS0gpaAFopKWmIKKKSgBaSiigApDRSUAIaaacaaaAGGmGnmo2pAMaoJOlTNVeQ8UmNFaSoCuamfk03FSWZd+uErnb37jfSul1LiOuZvT+7ariRI46T/Wt9abTpP8AWN9abW5yMBUkf3xUYp6feFAixc/6qqVXbj/VVTpDYUUUUCCkpaSgAooopgFFFFAC0UUUAFFFFAgpaKKQC0UUtMAooooASiiimAUtJRSGLRSZozQAGmmlppoASiiigYVIvWoxUi9aALA6UjdKRelDdKQDDSUppKYhKKKSmAVt+GY998zegrErp/CceTI/vUz2Lpq8kdfbDBrUh7VnwLg1owiuU7i2nSpBUa08UEskFOFNFPApkigVIBSAU8CmIUU4CgCnAUyQAp4FIBTwKYhQKeKaKeKoBRS0gpaBC0UUUAFLRRQMKKKKACiiigYtLSUtAC0UUUAFFFFAC0UlFABRRSUAFV5PnuY07L85/kP8+1Tmo0TEjPnJPH0FAyaikFLQAtLSUtAC0opKUUAOFOFNFOFBLHUopKcKZLFFLSUtAhaKKKYjgvgH/wAk0T/r7k/pXqIry74B/wDJNU/6+5P6V6iK3MBaKKKACkpaSgBDTSaU0xjUsaGMahY09jUTVDZSGmmGlNNNZstDTTDTzTDQUNNNNONNNAxppDSmkNAxppKWkoASkpaSgBKSlpKAGmkNKaSgBppppxpppCENNpaSgAppp1IaQDDSGlNNJpAMJqNjTmNRMaQxCajJpxNNxSGVNSm+z6Zcy/3Y2P6V5AeSSe9eo+K5PK8O3POC2E/M15hWkBSI24FUpnycVbmbapqg3JrRGUhlIaeaYasgaaQDmlNKo5oETRjipDSRjig9aQwoopKQwpDS0hoASkoooAkQZNXo1wtU4RlhV/oKC4IQmoiacxpnepNh6DmrKDioIxzVkcLSYyrdthTWWetXrx+1UKqOxlN6iinCminCmSPWn0xafQAhqM09qiNBLClFIKUUCFFOFNpwoAdS0lFIY4U6minUFIKWkooKFp69Kjp60DQ+igUtBQlIadTTSGJT0plSJSGWIxVtBVWOriCkUh4FPxSAU7FSaIuWQ/dt9auCqlnxGfrVsdKhljh0py9BTRTl6CkBOnSpRUSdKlWgCVa1bL/VCspa1rL/AFQ+tNEsvLUq1EtSrTMyQU6milFMQ6ikpaBCinCminCgBwp1IKUUxC0UUUwFooooAKWkpaBhRRRQAUUUUAFFFFABRRRQAUUUUgCkpaSgApKWkoASiiigAFLSUUCFooopgLSUUUAFFFJQAUlLSUANNNNONNNADDUZqQ1G1ICNqrTHirDGqkxyaTKRCaKDTSakoztTP7uuXvj+6b6V02qH91XK6g2IH+lVEiRyr/fP1ptOPU02ug5Ap6feFMpy/eFAixN/qqq1Zk/1dVqQMSilooASkpaKACiiimAUUUUAFFFFIAooooELRSUtAC0tJS0wCiiigBKSlpKYBRRRSGFJmiigBDSGlNNoAKKKKBiipFpgp4oAlXpQ1IKGoAbRRRQISkpaKYhK7LwlF/o271Oa47Fd/wCF4ttrGP8AZzWdR+6bUF7x0EaYNXIxiokXmrKDFcx2MlSpVFRqKmUUyGOUVKopqipAKZIoFPApAKeBTJFApwFIKcKoQoFOFIKcKYhRThTRThTAcKWkFLQIKWiigYUUUUAFFFFAwooooGLS0lLQAUtJRQMWikooAWkopKAFpKKSgANApKUUAOFLSCloAWlpBS0AKKUUgpwoEKKcKQUooEOpwptOFMkWlpKWgTCiiigRwfwD/wCSaJ/19yf0r1EV5d8A/wDkmif9fcn9K9RFdBgLRRRSASg0UUANNRMakbpULGpZSGMaiNPY1GazZSGmmmlNNNSWhppppxppoGNNNNONNNIoaaaacabTAQ0lKaSgBDSUtJQAlJS0hoAaaQ0ppDQA00004000hDaKKSgApppaaTSEIajY04momNIY1jURNOY0ykMKULSqpNSBaBnI+PJvL0mCLvJLn8hXnvauz+IU2buztwfuoXP4muLY4WrjsS9yrcNk4qsamkOWqI1qjKQw1GTT2qOqICnoOaZUsY5oAnUcU3vTzwtMFSUFFLSGgBppDSmmmgAoFNzT15OKBFq1TJzVljimwptShzzSN4KyGGkFFOApFk0YqVztSmRimXL4WkBnXL5eoBRI25yaFq0Yt3Y7FOApBThQIctOpBS0DGNUTVI5qI00QxRTqaKcKAFFOFNpRSAcKWkopDHilpopRQUh1FJRQULT1qOpFoKQ8UtIKWgoKQ06mmkMbU0Y4qGrEY4pAieMc1bTpVaMVbTpUlokFOA4pAKcBUstFy1+5+NWRVe2/wBXVkVLLHCnL0pBTlFICVKlWolqVaBEq1r2P+pH1rJWtax/1P400Jl5akWolqVaozHinU0U4UCFpaSigQ4U4UwU8UAPFLTRTqYhaWkopgLRRS0AFFFFABRRRQMKKKKACiiigAooooAKKKKAEooopAFJS0lACUUUGgBKWkpaBC0UlFAC0UlFAC0lFFMBKQ0tIaQDTTTTjTDQA01ETUjVExoAY54qm5yxqxI2AaqE1LLQhpjGnE1GxpDM3VT+4rkdSf8AcNXVau2IK43U3/dMKqBEzDNJSmkroOMKVeoptKOtAE7/AHKgqZuUqE0gEopaSgBKKWkoAKKKKACiiigAooooAKKKKBBRSUtACinUwU8UwCilpDTASkopKQBRRSUDDNFJRQAUlLSUAFKKSlFAxRTxTRThSAeKDQKDTEJRRRQIDSUUUwHKMkD1NeleHo9qBfRRXnVonmXUS+rCvTtBX730rKqdNA11WplFCrUiiuc6GOUVKopiipVFMlj1FSAU0CpBTIYoFOApAKeKolgBTqBSimSApwpBThTAUU4U0U4UxC0tJS0DFooooAKKKKBhRRRQMKKSloGLRSUtAC0UlLQAUUlFAwoopKACkpaSgApRSUooAUU6kFLQAtLSCnCgBRSikFOoEKKcKaKcKYmKKdTRThSJFpaQUtMQUUUUCOD+Af8AyTRP+vuT+leoivLvgF/yTRP+vuT+leo10GAtJSikpAFFFJQAx+lQMamk6VXY1nItDWqM081GahlDTTSacabSKENMNONNNIpDTTTTjSGgY002nGmmmAlJS0lACUlLSUAJSUppKBDTSGnGmmgBppppxppoAQ000ppppCEJphNKTTGNIYjGoWalZqiJqQA05Iy3WlRM8mpwMCgqwgXApQKdR0Un0oA8n8a3HneJZlByIlVP0/8Ar1zkjfLVzWLr7VrF5NnO6Vv54/pWdI2a1SIbIWphp5phq0ZMieo6e/WmVRAVNEOahq1CvFIaHtwtMFOfsKQCkULTTT6YaYDTTDTjTTQIaasWse581AFya0raPYlIqKuyY8LULHNPdqipGyCnqOaYKljHNIosIMLWfeyckVfY4Ssa6fMhFCRM3ZENOWminLVmRIKcKaKetIBwpDS01jigGRsaZSmkpkCinCminCgYtKKKKQC0tJS0DHClpop1IaFooooLQU9aZT1oKRIKdTRTqCgppp1NNIY0dasxdKrirMXSkNFhBVtKqp1q2lSUiQCn44pqin9qk0Rat/8AVirIqCD7gqwtQyx4FPUUiipFFAgFSrUeOaetAE61rWP+p/GslK1rL/U/jTRLLq1KKiWpRTIY8UtIKWmSLS0lFMQ4U8UwU8UAOFOpopwoELRRS0wClpKWgApaKKACiiigBKKKKACilooASiiigYUUUUAJRS0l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'
  faceImageUrl.value = 'data:image/jpeg;base64,' + base64Data
  
  // 创建对应的文件对象
  try {
    // 将base64转换为Blob
    const byteCharacters = atob(base64Data)
    const byteNumbers = new Array(byteCharacters.length)
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i)
    }
    const byteArray = new Uint8Array(byteNumbers)
    const blob = new Blob([byteArray], { type: 'image/jpeg' })
    
    // 创建File对象
    currentFaceFile.value = new File([blob], 'demo-face.jpg', { type: 'image/jpeg' })
    
    ElMessage.success('已加载示例人脸图片')
  } catch (error) {
    console.error('创建示例文件失败:', error)
    ElMessage.error('加载示例图片失败')
  }
}

// 格式化base64用于显示
const formatBase64ForDisplay = (base64) => {
  if (!base64) return ''
  
  // 如果已经是data URL格式，直接返回
  if (base64.startsWith('data:image')) {
    return base64
  }
  
  // 如果是纯base64，添加data URL前缀
  return `data:image/jpeg;base64,${base64}`
}

// 获取会员人脸缩略图
const getMemberFaceThumbnail = async (memberId) => {
  try {
    const response = await memberApi.getFaceThumbnail(memberId)
    if (response.code === 200 && response.data) {
      return formatBase64ForDisplay(response.data)
    }
  } catch (error) {
    console.warn('获取人脸缩略图失败:', error)
  }
  return ''
}

// 获取会员人脸原图
const getMemberFaceOriginal = async (memberId) => {
  try {
    const response = await memberApi.getFaceBase64(memberId)
    if (response.code === 200 && response.data) {
      return formatBase64ForDisplay(response.data)
    }
  } catch (error) {
    console.warn('获取人脸原图失败:', error)
  }
  return ''
}

// 生命周期
// 获取会员头像
const getMemberAvatar = (memberNo) => {
  if (!memberNo) return '/default-avatar.png'
  return `/api/face/image/${memberNo}`
}

// 头像加载错误处理
const handleAvatarError = (event) => {
  event.target.src = '/default-avatar.png'
}

// ==================== 设备人员查询相关方法 ====================

// 处理设备人员查询按钮点击
const handleDevicePersonQuery = async (row) => {
  currentQueryMember.value = row
  devicePersonQueryDialogVisible.value = true
  
  // 自动查询设备同步信息
  await fetchMemberDeviceSyncInfo(row.id)
}

// 获取会员设备同步信息
const fetchMemberDeviceSyncInfo = async (memberId) => {
  if (!memberId) return
  
  devicePersonQueryLoading.value = true
  try {
    const response = await memberDevicePersonApi.getMemberDeviceSyncInfo(memberId)
    
    if (response.code === 200) {
      deviceSyncInfoList.value = response.data || []
      
      // 统计同步情况
      const syncedCount = deviceSyncInfoList.value.filter(item => item.syncSuccess).length
      const totalCount = deviceSyncInfoList.value.length
      
      ElMessage.success(`查询完成！已同步设备：${syncedCount}/${totalCount}`)
    } else {
      ElMessage.error(response.message || '查询设备同步信息失败')
      deviceSyncInfoList.value = []
    }
  } catch (error) {
    console.error('查询设备同步信息失败:', error)
    ElMessage.error('查询设备同步信息失败')
    deviceSyncInfoList.value = []
  } finally {
    devicePersonQueryLoading.value = false
  }
}

// 刷新设备人员查询
const refreshDevicePersonQuery = async () => {
  if (!currentQueryMember.value) return
  await fetchMemberDeviceSyncInfo(currentQueryMember.value.id)
}

// 查看设备人员详情
const handleViewDevicePersonDetail = (row) => {
  currentDevicePersonDetail.value = row
  devicePersonDetailDialogVisible.value = true
}

// 格式化设备人员信息为JSON字符串
const formattedDevicePersonInfo = computed(() => {
  if (!currentDevicePersonDetail.value?.devicePersonInfo) {
    return ''
  }
  try {
    return JSON.stringify(currentDevicePersonDetail.value.devicePersonInfo, null, 2)
  } catch (error) {
    return '数据格式错误'
  }
})

// 关闭设备人员查询对话框
const handleDevicePersonQueryDialogClose = () => {
  currentQueryMember.value = null
  deviceSyncInfoList.value = []
}

// 获取同步状态标签类型
const getSyncStatusTagType = (status) => {
  switch (status) {
    case '已同步':
      return 'success'
    case '未同步':
      return 'warning'
    case '查询失败':
      return 'danger'
    case '查询超时':
      return 'info'
    default:
      return 'info'
  }
}

// 格式化时间戳
const formatTimestamp = (timestamp) => {
  if (!timestamp) return '-'
  try {
    return new Date(timestamp).toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  } catch (error) {
    return '-'
  }
}

onMounted(() => {
  fetchMemberList()
})
</script>

<style lang="scss" scoped>
.member-management {
  .page-card {
    margin: 20px;
  }
  
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    
    h2 {
      margin: 0;
      color: #e91e63;
    }
    
    .header-actions {
      display: flex;
      gap: 10px;
    }
  }
  
  .search-area {
    margin-bottom: 20px;
    padding: 20px;
    background: #f8f9fa;
    border-radius: 8px;
  }
  
  .pagination {
    margin-top: 20px;
    display: flex;
    justify-content: center;
  }
  
  .ml-2 {
    margin-left: 8px;
  }
}

:deep(.el-table) {
  .el-table__row {
    transition: all 0.3s ease;
  }
  
  .el-table__row:hover {
    background-color: #fafafa;
  }
}

// 设备人员查询对话框样式
.device-person-query-content {
  .member-info-card {
    margin-bottom: 20px;
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
  }
  
  .device-sync-info-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      .el-text {
        font-size: 12px;
      }
    }
  }
}

// 设备人员详情对话框样式
.device-person-detail-content {
  .detail-card {
    margin-bottom: 20px;
    
    &:last-child {
      margin-bottom: 0;
    }
  }
}

:deep(.el-dialog) {
  border-radius: 12px;
}

:deep(.el-card__header) {
  border-bottom: 2px solid #e91e63;
}

// 人脸管理样式
.face-management-content {
  .member-info-card {
    margin-bottom: 20px;
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      span {
        font-weight: 600;
        color: #e91e63;
      }
    }
  }
  
  .face-upload-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      span {
        font-weight: 600;
        color: #e91e63;
      }
      
      .header-extra {
        display: flex;
        gap: 10px;
        align-items: center;
      }
    }
    
    .face-upload-area {
      text-align: center;
      
      .face-uploader {
        :deep(.el-upload) {
          border: 2px dashed #d9d9d9;
          border-radius: 12px;
          cursor: pointer;
          position: relative;
          overflow: hidden;
          transition: all 0.3s ease;
          width: 300px;
          height: 200px;
          display: inline-block;
          
          &:hover {
            border-color: #e91e63;
            background-color: #fafafa;
          }
        }
        
        :deep(.el-upload-dragger) {
          width: 100%;
          height: 100%;
          border: none;
          border-radius: 12px;
          background: transparent;
        }
        
        .face-preview {
          position: relative;
          width: 100%;
          height: 100%;
          pointer-events: none; /* 允许点击事件穿透 */
          
          .face-image {
            width: 100%;
            height: 100%;
            object-fit: cover;
            border-radius: 12px;
          }
          
          .face-overlay {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.7);
            color: white;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            opacity: 0;
            transition: opacity 0.3s ease;
            border-radius: 12px;
            
            &:hover {
              opacity: 1;
            }
            
            .upload-icon {
              font-size: 32px;
              margin-bottom: 8px;
            }
            
            p {
              margin: 0;
              font-size: 14px;
            }
          }
        }
        
        .face-upload-placeholder {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          height: 100%;
          color: #999;
          
          .upload-icon {
            font-size: 48px;
            color: #e91e63;
            margin-bottom: 16px;
          }
          
          p {
            margin: 4px 0;
            font-size: 14px;
            
            &.upload-tips {
              font-size: 12px;
              color: #bbb;
            }
          }
        }
      }
    }
  }
}

// 会员创建表单中的人脸上传样式
.face-upload-container {
  .face-uploader {
    :deep(.el-upload) {
      border: 2px dashed #dcdfe6;
      border-radius: 8px;
      cursor: pointer;
      position: relative;
      overflow: hidden;
      transition: all 0.3s ease;
      width: 200px;
      height: 150px;
      display: flex;
      align-items: center;
      justify-content: center;
      
      &:hover {
        border-color: #409eff;
        background-color: #fafafa;
      }
    }
  }
  
  .face-preview {
    position: relative;
    width: 200px;
    height: 150px;
    border-radius: 8px;
    overflow: hidden;
    
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    
    .face-preview-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.6);
      color: white;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transition: opacity 0.3s;
      
      &:hover {
        opacity: 1;
      }
      
      .face-preview-icon {
        font-size: 24px;
        margin-bottom: 8px;
      }
      
      span {
        font-size: 14px;
      }
    }
  }
  
  .face-upload-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: #8c939d;
    
    .face-upload-icon {
      font-size: 32px;
      margin-bottom: 12px;
      color: #c0c4cc;
    }
    
    .face-upload-text {
      font-size: 14px;
      margin-bottom: 4px;
      color: #606266;
    }
    
    .face-upload-hint {
      font-size: 12px;
      color: #909399;
      text-align: center;
      line-height: 1.4;
    }
  }
  
  .face-upload-actions {
    margin-top: 10px;
    text-align: center;
  }
}

.face-upload-note {
  margin-top: 8px;
  display: flex;
  align-items: center;
  color: #909399;
  font-size: 12px;
  
  .el-icon {
    margin-right: 4px;
    color: #409eff;
  }
}

/* 头像样式 */
.avatar-container {
  display: flex;
  justify-content: center;
  align-items: center;
}

.member-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid var(--el-border-color);
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    transform: scale(1.1);
    border-color: var(--el-color-primary);
  }
}

.dark .member-avatar {
  border-color: var(--el-border-color-darker);
}
</style> 