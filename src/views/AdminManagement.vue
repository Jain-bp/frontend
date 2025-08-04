<template>
  <div class="admin-management">
    <el-card class="page-card">
      <template #header>
        <div class="card-header">
          <h2>👤 账户管理</h2>
          <el-button v-if="canCreateAdmin" type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增管理员
          </el-button>
        </div>
      </template>
      
      <!-- 搜索区域 -->
      <div class="search-area">
        <el-form :model="searchForm" inline>
          <el-form-item label="用户名">
            <el-input v-model="searchForm.username" placeholder="请输入用户名" clearable />
          </el-form-item>
          <el-form-item label="角色">
            <el-select v-model="searchForm.role" placeholder="请选择角色" clearable>
              <el-option label="超级管理员" value="SUPER_ADMIN" />
              <el-option label="管理员" value="ADMIN" />
              <el-option label="员工" value="STAFF" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
      
      <!-- 数据表格 -->
      <el-table :data="adminList" v-loading="loading" row-key="id">
        <el-table-column prop="username" label="用户名" />
        <el-table-column prop="realName" label="真实姓名" />
        <el-table-column prop="email" label="邮箱" />
        <el-table-column prop="phone" label="手机号" />
        <el-table-column prop="role" label="角色">
          <template #default="{ row }">
            <el-tag 
              :type="getRoleTagType(row.role)"
              effect="dark"
            >
              {{ getRoleText(row.role) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态">
          <template #default="{ row }">
            <el-tag 
              :type="row.status === 1 ? 'success' : 'danger'"
              effect="dark"
            >
              {{ row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="lastLoginTime" label="最后登录" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button 
              v-if="canUpdateAdmin && canOperateAdmin(row)" 
              type="primary" 
              size="small" 
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button 
              v-if="canResetPassword && canOperateAdmin(row)" 
              type="info" 
              size="small" 
              @click="handleResetPasswordDialog(row)"
            >
              重置密码
            </el-button>
            <el-button 
              v-if="canToggleStatus && canOperateAdmin(row)"
              :type="row.status === 1 ? 'warning' : 'success'" 
              size="small" 
              @click="handleToggleStatus(row)"
            >
              {{ row.status === 1 ? '禁用' : '启用' }}
            </el-button>
            <el-button 
              v-if="canDeleteAdmin && canOperateAdmin(row)" 
              type="danger" 
              size="small" 
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="fetchAdminList"
          @current-change="fetchAdminList"
        />
      </div>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog 
      v-model="dialogVisible" 
      :title="dialogTitle" 
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form 
        ref="adminFormRef" 
        :model="adminForm" 
        :rules="adminFormRules" 
        label-width="100px"
      >
        <el-form-item label="用户名" prop="username">
          <el-input 
            v-model="adminForm.username" 
            placeholder="请输入用户名"
            :disabled="isEdit"
          />
        </el-form-item>
        
        <el-form-item label="真实姓名" prop="realName">
          <el-input v-model="adminForm.realName" placeholder="请输入真实姓名" />
        </el-form-item>
        
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="adminForm.email" placeholder="请输入邮箱" />
        </el-form-item>
        
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="adminForm.phone" placeholder="请输入手机号" />
        </el-form-item>
        
        <el-form-item label="角色" prop="role">
          <el-select v-model="adminForm.role" placeholder="请选择角色" style="width: 100%">
            <el-option 
              v-for="role in creatableRoles" 
              :key="role.value" 
              :label="role.label" 
              :value="role.value" 
            />
          </el-select>
        </el-form-item>
        
        <el-form-item v-if="!isEdit" label="密码" prop="password">
          <el-input 
            v-model="adminForm.password" 
            type="password" 
            placeholder="请输入密码（至少8位，包含字母和数字）"
            show-password
          />
        </el-form-item>
        
        <el-form-item v-if="!isEdit" label="确认密码" prop="confirmPassword">
          <el-input 
            v-model="adminForm.confirmPassword" 
            type="password" 
            placeholder="请再次输入密码"
            show-password
          />
        </el-form-item>
        
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="adminForm.status">
            <el-radio :label="1">启用</el-radio>
            <el-radio :label="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
            {{ isEdit ? '更新' : '创建' }}
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 重置密码对话框 -->
    <el-dialog 
      v-model="passwordDialogVisible" 
      title="重置密码" 
      width="400px"
      :close-on-click-modal="false"
    >
      <el-form 
        ref="passwordFormRef" 
        :model="passwordForm" 
        :rules="passwordFormRules" 
        label-width="100px"
      >
        <el-form-item label="新密码" prop="newPassword">
          <el-input 
            v-model="passwordForm.newPassword" 
            type="password" 
            placeholder="请输入新密码（至少8位，包含字母和数字）"
            show-password
          />
        </el-form-item>
        
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input 
            v-model="passwordForm.confirmPassword" 
            type="password" 
            placeholder="请再次输入新密码"
            show-password
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="passwordDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleResetPassword" :loading="submitLoading">
            重置密码
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  getAdminPage, 
  createAdmin, 
  updateAdmin, 
  deleteAdmin, 
  resetPassword, 
  toggleAdminStatus 
} from '@/api/admin'
import { hasPermission, canManageRole, getCreatableRoles } from '@/utils/permission'

const loading = ref(false)
const submitLoading = ref(false)
const adminList = ref([])
const adminFormRef = ref()
const passwordFormRef = ref()

// 搜索表单
const searchForm = reactive({
  username: '',
  role: ''
})

// 分页数据
const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

// 新增/编辑对话框
const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)
const currentAdminId = ref(null)

// 管理员表单
const adminForm = ref({
  username: '',
  realName: '',
  email: '',
  phone: '',
  role: '',
  password: '',
  confirmPassword: '',
  status: 1
})

// 管理员表单验证规则
const adminFormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  realName: [
    { required: true, message: '请输入真实姓名', trigger: 'blur' },
    { min: 2, max: 10, message: '姓名长度在 2 到 10 个字符', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  role: [
    { required: true, message: '请选择角色', trigger: 'change' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 8, message: '密码至少8位', trigger: 'blur' },
    { pattern: /^(?=.*[a-zA-Z])(?=.*\d).+$/, message: '密码必须包含字母和数字', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    { 
      validator: (rule, value, callback) => {
        if (value !== adminForm.value.password) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      }, 
      trigger: 'blur' 
    }
  ]
}

// 重置密码对话框
const passwordDialogVisible = ref(false)
const currentPasswordAdminId = ref(null)

// 密码表单
const passwordForm = ref({
  newPassword: '',
  confirmPassword: ''
})

// 密码表单验证规则
const passwordFormRules = {
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 8, message: '密码至少8位', trigger: 'blur' },
    { pattern: /^(?=.*[a-zA-Z])(?=.*\d).+$/, message: '密码必须包含字母和数字', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    { 
      validator: (rule, value, callback) => {
        if (value !== passwordForm.value.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      }, 
      trigger: 'blur' 
    }
  ]
}

// 权限控制计算属性
const canCreateAdmin = computed(() => hasPermission('admin:create'))
const canUpdateAdmin = computed(() => hasPermission('admin:update'))
const canDeleteAdmin = computed(() => hasPermission('admin:delete'))
const canResetPassword = computed(() => hasPermission('admin:reset-password'))
const canToggleStatus = computed(() => hasPermission('admin:toggle-status'))

// 可创建的角色选项
const creatableRoles = computed(() => getCreatableRoles())

// 检查是否可以操作特定管理员
const canOperateAdmin = (admin) => {
  return canManageRole(admin.role)
}

// 管理员列表数据
const adminList = ref([])

const fetchAdminList = async () => {
  loading.value = true
  try {
    const params = {
      current: pagination.page,
      size: pagination.size,
      username: searchForm.username || undefined,
      role: searchForm.role || undefined
    }
    
    const response = await getAdminPage(params)
    if (response.code === 200) {
      adminList.value = response.data.records || []
      pagination.total = response.data.total || 0
    } else {
      ElMessage.error(response.message || '获取管理员列表失败')
    }
  } catch (error) {
    console.error('获取管理员列表失败:', error)
    ElMessage.error('获取管理员列表失败: ' + (error.message || '网络错误'))
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchAdminList()
}

const handleReset = () => {
  searchForm.username = ''
  searchForm.role = ''
  handleSearch()
}

const handleAdd = () => {
  dialogVisible.value = true
  dialogTitle.value = '新增管理员'
  isEdit.value = false
  resetForm()
}

const handleEdit = (row) => {
  dialogVisible.value = true
  dialogTitle.value = '编辑管理员'
  isEdit.value = true
  currentAdminId.value = row.id
  
  // 填充表单数据
  adminForm.value = {
    username: row.username,
    realName: row.realName,
    email: row.email || '',
    phone: row.phone || '',
    role: row.role,
    status: row.status
  }
}

// 重置表单
const resetForm = () => {
  adminForm.value = {
    username: '',
    realName: '',
    email: '',
    phone: '',
    role: '',
    password: '',
    confirmPassword: '',
    status: 1
  }
  if (adminFormRef.value) {
    adminFormRef.value.clearValidate()
  }
}

// 提交表单
const handleSubmit = async () => {
  if (!adminFormRef.value) return
  
  try {
    await adminFormRef.value.validate()
    submitLoading.value = true
    
    const formData = { ...adminForm.value }
    delete formData.confirmPassword
    
    let response
    if (isEdit.value) {
      response = await updateAdmin(currentAdminId.value, formData)
    } else {
      response = await createAdmin(formData)
    }
    
    if (response.code === 200) {
      ElMessage.success(response.message || `${isEdit.value ? '更新' : '创建'}成功`)
      dialogVisible.value = false
      fetchAdminList()
    } else {
      ElMessage.error(response.message || `${isEdit.value ? '更新' : '创建'}失败`)
    }
  } catch (error) {
    console.error('提交失败:', error)
    ElMessage.error(`${isEdit.value ? '更新' : '创建'}失败`)
  } finally {
    submitLoading.value = false
  }
}

// 启用/禁用管理员
const handleToggleStatus = async (row) => {
  const action = row.status === 1 ? '禁用' : '启用'
  try {
    await ElMessageBox.confirm(`确定要${action}管理员 ${row.realName} 吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const response = await toggleAdminStatus(row.id)
    if (response.code === 200) {
      ElMessage.success(response.message || `${action}成功`)
      fetchAdminList()
    } else {
      ElMessage.error(response.message || `${action}失败`)
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error(`${action}失败:`, error)
      ElMessage.error(`${action}失败`)
    }
  }
}

// 删除管理员
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(`确定要删除管理员 ${row.realName} 吗？`, '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'error'
    })
    
    const response = await deleteAdmin(row.id)
    if (response.code === 200) {
      ElMessage.success(response.message || '删除成功')
      fetchAdminList()
    } else {
      ElMessage.error(response.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

// 打开重置密码对话框
const handleResetPasswordDialog = (row) => {
  passwordDialogVisible.value = true
  currentPasswordAdminId.value = row.id
  passwordForm.value = {
    newPassword: '',
    confirmPassword: ''
  }
  if (passwordFormRef.value) {
    passwordFormRef.value.clearValidate()
  }
}

// 重置密码
const handleResetPassword = async () => {
  if (!passwordFormRef.value) return
  
  try {
    await passwordFormRef.value.validate()
    submitLoading.value = true
    
    const response = await resetPassword(currentPasswordAdminId.value, passwordForm.value.newPassword)
    if (response.code === 200) {
      ElMessage.success(response.message || '密码重置成功')
      passwordDialogVisible.value = false
    } else {
      ElMessage.error(response.message || '密码重置失败')
    }
  } catch (error) {
    console.error('密码重置失败:', error)
    ElMessage.error('密码重置失败')
  } finally {
    submitLoading.value = false
  }
}

const getRoleTagType = (role) => {
  const roleMap = {
    'SUPER_ADMIN': 'danger',
    'ADMIN': 'warning',
    'STAFF': 'info'
  }
  return roleMap[role] || 'info'
}

const getRoleText = (role) => {
  const roleMap = {
    'SUPER_ADMIN': '超级管理员',
    'ADMIN': '管理员',
    'STAFF': '员工'
  }
  return roleMap[role] || '未知'
}

onMounted(() => {
  fetchAdminList()
})
</script>

<style lang="scss" scoped>
.admin-management {
  .page-card {
    margin-bottom: 20px;
  }
  
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    
    h2 {
      margin: 0;
      color: var(--bp-text-primary);
    }
  }
  
  .search-area {
    margin-bottom: 20px;
    padding: 20px;
    background: var(--bp-bg-tertiary);
    border-radius: 8px;
  }
  
  .pagination {
    margin-top: 20px;
    text-align: right;
  }
}
</style> 