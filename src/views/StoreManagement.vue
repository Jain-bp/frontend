<template>
  <div class="store-management">
    <div class="page-header">
      <h2>门店管理</h2>
      <el-button type="primary" @click="showAddDialog">
        <i class="el-icon-plus"></i>
        新增门店
      </el-button>
    </div>

    <!-- 搜索筛选 -->
    <div class="search-bar">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="门店名称">
          <el-input
            v-model="searchForm.storeName"
            placeholder="请输入门店名称"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="门店状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 120px">
            <el-option label="营业中" :value="1" />
            <el-option label="暂停营业" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadStores">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 门店列表 -->
    <div class="store-table">
      <el-table :data="storeList" style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="storeName" label="门店名称" width="150" />
        <el-table-column prop="storeCode" label="门店编码" width="120" />
        <el-table-column prop="address" label="门店地址" min-width="200" />
        <el-table-column prop="phone" label="联系电话" width="120" />
        <el-table-column prop="businessHours" label="营业时间" width="120" />
        <el-table-column label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
              {{ scope.row.status === 1 ? '营业中' : '暂停营业' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="默认门店" width="100">
          <template #default="scope">
            <el-tag v-if="scope.row.isDefault === 1" type="warning">默认</el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="sortOrder" label="排序" width="80" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button size="small" @click="editStore(scope.row)">编辑</el-button>
            <el-button 
              v-if="scope.row.isDefault !== 1"
              size="small" 
              type="warning" 
              @click="setDefault(scope.row.id)"
            >
              设为默认
            </el-button>
            <el-button 
              v-if="scope.row.isDefault !== 1"
              size="small" 
              type="danger" 
              @click="deleteStore(scope.row.id)"
            >
              删除
            </el-button>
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
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <!-- 新增/编辑门店对话框 -->
    <el-dialog
      :title="dialogTitle"
      v-model="dialogVisible"
      width="600px"
      @close="resetForm"
    >
      <el-form
        ref="storeFormRef"
        :model="storeForm"
        :rules="storeRules"
        label-width="100px"
      >
        <el-form-item label="门店名称" prop="storeName">
          <el-input v-model="storeForm.storeName" placeholder="请输入门店名称" />
        </el-form-item>
        <el-form-item label="门店编码" prop="storeCode">
          <el-input v-model="storeForm.storeCode" placeholder="请输入门店编码" />
        </el-form-item>
        <el-form-item label="门店地址" prop="address">
          <el-input v-model="storeForm.address" placeholder="请输入门店地址" />
        </el-form-item>
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="storeForm.phone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="营业时间" prop="businessHours">
          <el-input v-model="storeForm.businessHours" placeholder="如：00:00-23:59" />
        </el-form-item>
        <el-form-item label="门店描述">
          <el-input
            v-model="storeForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入门店描述"
          />
        </el-form-item>
        <el-form-item label="门店状态">
          <el-radio-group v-model="storeForm.status">
            <el-radio :label="1">营业中</el-radio>
            <el-radio :label="0">暂停营业</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="是否默认">
          <el-radio-group v-model="storeForm.isDefault">
            <el-radio :label="1">是</el-radio>
            <el-radio :label="0">否</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="排序序号">
          <el-input-number v-model="storeForm.sortOrder" :min="0" />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveStore">确定</el-button>
        </span>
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
const storeList = ref([])
const dialogVisible = ref(false)
const dialogTitle = ref('新增门店')
const isEdit = ref(false)
const editId = ref(null)

// 搜索表单
const searchForm = reactive({
  storeName: '',
  status: null
})

// 分页数据
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 门店表单
const storeForm = reactive({
  storeName: '',
  storeCode: '',
  address: '',
  phone: '',
  businessHours: '00:00-23:59',
  description: '',
  status: 1,
  isDefault: 0,
  sortOrder: 0
})

// 表单验证规则
const storeRules = {
  storeName: [
    { required: true, message: '请输入门店名称', trigger: 'blur' }
  ],
  storeCode: [
    { required: true, message: '请输入门店编码', trigger: 'blur' }
  ],
  address: [
    { required: true, message: '请输入门店地址', trigger: 'blur' }
  ],
  businessHours: [
    { required: true, message: '请输入营业时间', trigger: 'blur' }
  ]
}

const storeFormRef = ref()

// 加载门店列表
const loadStores = async () => {
  loading.value = true
  try {
    const response = await request.get('/api/store/page', {
      params: {
        current: pagination.current,
        size: pagination.size,
        storeName: searchForm.storeName,
        status: searchForm.status
      }
    })
    
    if (response.data.code === 200) {
      storeList.value = response.data.data.records
      pagination.total = response.data.data.total
    } else {
      ElMessage.error(response.data.message || '加载门店列表失败')
    }
  } catch (error) {
    console.error('加载门店列表失败:', error)
    ElMessage.error('加载门店列表失败')
  } finally {
    loading.value = false
  }
}

// 重置搜索
const resetSearch = () => {
  searchForm.storeName = ''
  searchForm.status = null
  pagination.current = 1
  loadStores()
}

// 分页处理
const handleSizeChange = (val) => {
  pagination.size = val
  pagination.current = 1
  loadStores()
}

const handleCurrentChange = (val) => {
  pagination.current = val
  loadStores()
}

// 显示新增对话框
const showAddDialog = () => {
  dialogTitle.value = '新增门店'
  isEdit.value = false
  editId.value = null
  resetForm()
  dialogVisible.value = true
}

// 编辑门店
const editStore = (store) => {
  dialogTitle.value = '编辑门店'
  isEdit.value = true
  editId.value = store.id
  
  Object.assign(storeForm, {
    storeName: store.storeName,
    storeCode: store.storeCode,
    address: store.address,
    phone: store.phone,
    businessHours: store.businessHours,
    description: store.description,
    status: store.status,
    isDefault: store.isDefault,
    sortOrder: store.sortOrder
  })
  
  dialogVisible.value = true
}

// 保存门店
const saveStore = async () => {
  if (!storeFormRef.value) return
  
  await storeFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        let response
        if (isEdit.value) {
          response = await request.put(`/api/store/${editId.value}`, storeForm)
        } else {
          response = await request.post('/api/store', storeForm)
        }
        
        if (response.data.code === 200) {
          ElMessage.success(response.data.message || '操作成功')
          dialogVisible.value = false
          loadStores()
        } else {
          ElMessage.error(response.data.message || '操作失败')
        }
      } catch (error) {
        console.error('保存门店失败:', error)
        ElMessage.error('保存门店失败')
      }
    }
  })
}

// 设置默认门店
const setDefault = async (id) => {
  try {
    const response = await request.put(`/api/store/${id}/default`)
    if (response.data.code === 200) {
      ElMessage.success('设置默认门店成功')
      loadStores()
    } else {
      ElMessage.error(response.data.message || '设置默认门店失败')
    }
  } catch (error) {
    console.error('设置默认门店失败:', error)
    ElMessage.error('设置默认门店失败')
  }
}

// 删除门店
const deleteStore = async (id) => {
  try {
    await ElMessageBox.confirm('确定要删除这个门店吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const response = await request.delete(`/api/store/${id}`)
    if (response.data.code === 200) {
      ElMessage.success('删除门店成功')
      loadStores()
    } else {
      ElMessage.error(response.data.message || '删除门店失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除门店失败:', error)
      ElMessage.error('删除门店失败')
    }
  }
}

// 重置表单
const resetForm = () => {
  Object.assign(storeForm, {
    storeName: '',
    storeCode: '',
    address: '',
    phone: '',
    businessHours: '00:00-23:59',
    description: '',
    status: 1,
    isDefault: 0,
    sortOrder: 0
  })
  
  if (storeFormRef.value) {
    storeFormRef.value.resetFields()
  }
}

// 组件挂载时加载数据
onMounted(() => {
  loadStores()
})
</script>

<style scoped>
.store-management {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  color: #303133;
}

.search-bar {
  background: #fff;
  padding: 20px;
  border-radius: 4px;
  margin-bottom: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.search-form {
  margin: 0;
}

.store-table {
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.pagination {
  padding: 20px;
  text-align: right;
}

.dialog-footer {
  text-align: right;
}
</style> 