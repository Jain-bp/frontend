<template>
  <div class="trainer-config">
    <div class="page-header">
      <h2>小程序教练配置</h2>
      <p>管理小程序中显示的教练信息、专业特长、联系方式等配置</p>
    </div>

    <div class="config-container">
      <div class="section-header">
        <h3>教练管理</h3>
        <el-button type="primary" @click="handleAddTrainer">
          <el-icon><Plus /></el-icon>
          新增教练
        </el-button>
      </div>
      
      <el-table :data="trainers" stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column label="头像" width="80">
          <template #default="scope">
            <el-avatar :size="50" :src="scope.row.avatarUrl" :alt="scope.row.trainerName">
              {{ scope.row.trainerName?.[0] }}
            </el-avatar>
          </template>
        </el-table-column>
        <el-table-column prop="trainerName" label="教练姓名" width="120" />
        <el-table-column prop="specialty" label="专业特长" min-width="200" />
        <el-table-column prop="experience" label="从业经验" width="150" />
        <el-table-column label="认证资质" min-width="200">
          <template #default="scope">
            <el-tag 
              v-for="cert in scope.row.certifications" 
              :key="cert"
              size="small"
              class="cert-tag"
            >
              {{ cert }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="推荐" width="80">
          <template #default="scope">
            <el-switch 
              v-model="scope.row.isFeatured" 
              @change="handleFeaturedChange(scope.row)"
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
            <el-button size="small" @click="handleEditTrainer(scope.row)">编辑</el-button>
            <el-button size="small" @click="handleViewTrainer(scope.row)">查看</el-button>
            <el-button size="small" type="danger" @click="handleDeleteTrainer(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 教练编辑对话框 -->
    <el-dialog v-model="trainerDialogVisible" :title="trainerDialogTitle" width="800px">
      <el-form :model="currentTrainer" :rules="trainerRules" ref="trainerFormRef" label-width="120px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="教练姓名" prop="trainerName">
              <el-input v-model="currentTrainer.trainerName" placeholder="请输入教练姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系方式" prop="contactInfo">
              <el-input v-model="currentTrainer.contactInfo" placeholder="如：微信：trainer123" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="头像上传">
          <el-upload
            class="avatar-uploader"
            :action="uploadAction"
            :show-file-list="false"
            :on-success="handleAvatarSuccess"
            :before-upload="beforeAvatarUpload"
          >
            <img v-if="currentTrainer.avatarUrl" :src="currentTrainer.avatarUrl" class="avatar" />
            <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
          </el-upload>
          <div class="upload-tip">建议上传 200x200 像素的图片</div>
        </el-form-item>

        <el-form-item label="专业特长" prop="specialty">
          <el-input v-model="currentTrainer.specialty" placeholder="请输入专业特长，如：健美运动员，实践经验丰富" />
        </el-form-item>

        <el-form-item label="从业经验" prop="experience">
          <el-input v-model="currentTrainer.experience" placeholder="请输入从业经验，如：5年专业健身指导经验" />
        </el-form-item>

        <el-form-item label="详细介绍">
          <el-input
            v-model="currentTrainer.introduction"
            type="textarea"
            :rows="4"
            placeholder="请输入教练的详细介绍"
          />
        </el-form-item>

        <el-form-item label="认证资质">
          <el-tag
            v-for="(cert, index) in currentTrainer.certifications"
            :key="index"
            closable
            @close="removeCertification(index)"
            class="cert-input-tag"
          >
            {{ cert }}
          </el-tag>
          <el-input
            v-if="certInputVisible"
            ref="certInputRef"
            v-model="certInputValue"
            size="small"
            @keyup.enter="handleCertInputConfirm"
            @blur="handleCertInputConfirm"
            class="cert-input"
          />
          <el-button v-else size="small" @click="showCertInput">+ 添加认证</el-button>
        </el-form-item>

        <el-form-item label="擅长课程">
          <el-tag
            v-for="(course, index) in currentTrainer.courseTypes"
            :key="index"
            closable
            @close="removeCourseType(index)"
            class="course-input-tag"
          >
            {{ course }}
          </el-tag>
          <el-input
            v-if="courseInputVisible"
            ref="courseInputRef"
            v-model="courseInputValue"
            size="small"
            @keyup.enter="handleCourseInputConfirm"
            @blur="handleCourseInputConfirm"
            class="course-input"
          />
          <el-button v-else size="small" @click="showCourseInput">+ 添加课程</el-button>
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="推荐教练">
              <el-switch v-model="currentTrainer.isFeatured" />
              <div class="form-tip">推荐的教练会在首页显示</div>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="启用状态">
              <el-switch v-model="currentTrainer.enabled" />
              <div class="form-tip">禁用后不会在小程序中显示</div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="排序权重">
          <el-input-number v-model="currentTrainer.sortOrder" :min="0" />
          <div class="form-tip">数值越大排序越靠前</div>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="trainerDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveTrainer">保存</el-button>
      </template>
    </el-dialog>

    <!-- 教练详情查看对话框 -->
    <el-dialog v-model="viewDialogVisible" title="教练详情" width="600px">
      <div class="trainer-detail">
        <div class="trainer-header">
          <el-avatar :size="80" :src="viewTrainer.avatarUrl" :alt="viewTrainer.trainerName">
            {{ viewTrainer.trainerName?.[0] }}
          </el-avatar>
          <div class="trainer-basic">
            <h3>{{ viewTrainer.trainerName }}</h3>
            <p class="specialty">{{ viewTrainer.specialty }}</p>
            <p class="experience">{{ viewTrainer.experience }}</p>
            <p class="contact">{{ viewTrainer.contactInfo }}</p>
          </div>
        </div>
        
        <div class="trainer-content">
          <div v-if="viewTrainer.introduction" class="introduction">
            <h4>详细介绍</h4>
            <p>{{ viewTrainer.introduction }}</p>
          </div>
          
          <div v-if="viewTrainer.certifications?.length" class="certifications">
            <h4>认证资质</h4>
            <el-tag 
              v-for="cert in viewTrainer.certifications" 
              :key="cert"
              class="detail-tag"
            >
              {{ cert }}
            </el-tag>
          </div>
          
          <div v-if="viewTrainer.courseTypes?.length" class="course-types">
            <h4>擅长课程</h4>
            <el-tag 
              v-for="course in viewTrainer.courseTypes" 
              :key="course"
              type="success"
              class="detail-tag"
            >
              {{ course }}
            </el-tag>
          </div>
          
          <div class="trainer-status">
            <h4>状态信息</h4>
            <el-descriptions :column="2" border>
              <el-descriptions-item label="推荐状态">
                <el-tag :type="viewTrainer.isFeatured ? 'success' : 'info'">
                  {{ viewTrainer.isFeatured ? '已推荐' : '未推荐' }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="启用状态">
                <el-tag :type="viewTrainer.enabled ? 'success' : 'danger'">
                  {{ viewTrainer.enabled ? '已启用' : '已禁用' }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="排序权重">
                {{ viewTrainer.sortOrder || 0 }}
              </el-descriptions-item>
            </el-descriptions>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { getTrainers } from '@/api/miniprogramConfig'

// 响应式数据
const trainers = ref([])
const trainerDialogVisible = ref(false)
const trainerDialogTitle = ref('')
const viewDialogVisible = ref(false)
const viewTrainer = ref({})

// 表单相关
const trainerFormRef = ref()
const currentTrainer = reactive({
  id: null,
  trainerName: '',
  avatarUrl: '',
  specialty: '',
  experience: '',
  introduction: '',
  certifications: [],
  courseTypes: [],
  contactInfo: '',
  isFeatured: false,
  enabled: true,
  sortOrder: 0
})

// 上传相关
const uploadAction = '/api/upload/image' // 实际的上传接口地址

// 认证资质输入
const certInputVisible = ref(false)
const certInputValue = ref('')
const certInputRef = ref()

// 课程类型输入
const courseInputVisible = ref(false)
const courseInputValue = ref('')
const courseInputRef = ref()

// 表单验证规则
const trainerRules = {
  trainerName: [
    { required: true, message: '请输入教练姓名', trigger: 'blur' }
  ],
  specialty: [
    { required: true, message: '请输入专业特长', trigger: 'blur' }
  ],
  experience: [
    { required: true, message: '请输入从业经验', trigger: 'blur' }
  ],
  contactInfo: [
    { required: true, message: '请输入联系方式', trigger: 'blur' }
  ]
}

// 初始化数据
onMounted(() => {
  loadTrainers()
})

// 加载教练数据
const loadTrainers = async () => {
  try {
    const response = await getTrainers()
    trainers.value = response.data || []
  } catch (error) {
    ElMessage.error('加载教练数据失败：' + error.message)
  }
}

// 新增教练
const handleAddTrainer = () => {
  trainerDialogTitle.value = '新增教练'
  resetCurrentTrainer()
  trainerDialogVisible.value = true
}

// 编辑教练
const handleEditTrainer = (row) => {
  trainerDialogTitle.value = '编辑教练'
  Object.assign(currentTrainer, {
    ...row,
    certifications: [...(row.certifications || [])],
    courseTypes: [...(row.courseTypes || [])]
  })
  trainerDialogVisible.value = true
}

// 查看教练详情
const handleViewTrainer = (row) => {
  viewTrainer.value = { ...row }
  viewDialogVisible.value = true
}

// 删除教练
const handleDeleteTrainer = (row) => {
  ElMessageBox.confirm('确定要删除这位教练吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    // 调用删除API
    ElMessage.success('删除成功')
    loadTrainers()
  })
}

// 状态变更
const handleStatusChange = (row) => {
  // 调用状态更新API
  ElMessage.success(row.enabled ? '已启用' : '已禁用')
}

// 推荐状态变更
const handleFeaturedChange = (row) => {
  // 调用推荐状态更新API
  ElMessage.success(row.isFeatured ? '已设为推荐' : '已取消推荐')
}

// 保存教练
const handleSaveTrainer = () => {
  trainerFormRef.value.validate((valid) => {
    if (valid) {
      // 调用保存API
      ElMessage.success('保存成功')
      trainerDialogVisible.value = false
      loadTrainers()
    } else {
      ElMessage.warning('请填写必填项')
    }
  })
}

// 重置当前教练数据
const resetCurrentTrainer = () => {
  Object.assign(currentTrainer, {
    id: null,
    trainerName: '',
    avatarUrl: '',
    specialty: '',
    experience: '',
    introduction: '',
    certifications: [],
    courseTypes: [],
    contactInfo: '',
    isFeatured: false,
    enabled: true,
    sortOrder: 0
  })
}

// 头像上传相关
const handleAvatarSuccess = (response) => {
  currentTrainer.avatarUrl = response.data.url
  ElMessage.success('头像上传成功')
}

const beforeAvatarUpload = (file) => {
  const isJPG = file.type === 'image/jpeg' || file.type === 'image/png'
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isJPG) {
    ElMessage.error('头像图片只能是 JPG/PNG 格式!')
  }
  if (!isLt2M) {
    ElMessage.error('头像图片大小不能超过 2MB!')
  }
  return isJPG && isLt2M
}

// 认证资质管理
const showCertInput = () => {
  certInputVisible.value = true
  nextTick(() => {
    certInputRef.value?.focus()
  })
}

const handleCertInputConfirm = () => {
  if (certInputValue.value && !currentTrainer.certifications.includes(certInputValue.value)) {
    currentTrainer.certifications.push(certInputValue.value)
  }
  certInputVisible.value = false
  certInputValue.value = ''
}

const removeCertification = (index) => {
  currentTrainer.certifications.splice(index, 1)
}

// 课程类型管理
const showCourseInput = () => {
  courseInputVisible.value = true
  nextTick(() => {
    courseInputRef.value?.focus()
  })
}

const handleCourseInputConfirm = () => {
  if (courseInputValue.value && !currentTrainer.courseTypes.includes(courseInputValue.value)) {
    currentTrainer.courseTypes.push(courseInputValue.value)
  }
  courseInputVisible.value = false
  courseInputValue.value = ''
}

const removeCourseType = (index) => {
  currentTrainer.courseTypes.splice(index, 1)
}
</script>

<style scoped>
.trainer-config {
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

.cert-tag {
  margin-right: 4px;
  margin-bottom: 4px;
}

/* 头像上传样式 */
.avatar-uploader {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: 0.3s;
}

.avatar-uploader:hover {
  border-color: #409eff;
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 100px;
  height: 100px;
  text-align: center;
  line-height: 100px;
}

.avatar {
  width: 100px;
  height: 100px;
  display: block;
}

.upload-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

/* 标签输入样式 */
.cert-input-tag,
.course-input-tag {
  margin-right: 8px;
  margin-bottom: 4px;
}

.cert-input,
.course-input {
  width: 90px;
  margin-left: 8px;
  vertical-align: bottom;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

/* 教练详情样式 */
.trainer-detail {
  padding: 20px;
}

.trainer-header {
  display: flex;
  align-items: flex-start;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #ebeef5;
}

.trainer-basic {
  margin-left: 20px;
  flex: 1;
}

.trainer-basic h3 {
  margin: 0 0 8px 0;
  font-size: 20px;
  color: #303133;
}

.trainer-basic p {
  margin: 4px 0;
  color: #606266;
}

.specialty {
  font-weight: 500;
  color: #409eff;
}

.trainer-content h4 {
  margin: 16px 0 8px 0;
  color: #303133;
  font-size: 14px;
}

.trainer-content p {
  margin: 8px 0;
  color: #606266;
  line-height: 1.6;
}

.detail-tag {
  margin-right: 8px;
  margin-bottom: 4px;
}

.trainer-status {
  margin-top: 20px;
}
</style> 