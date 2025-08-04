<template>
  <div class="fitness-nutrition-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1>营养健身计划管理</h1>
      <p>管理会员的健身计划、体测记录和营养方案</p>
    </div>

    <!-- 标签页 -->
    <div class="tab-container">
      <div class="tab-header">
        <button 
          v-for="tab in tabs"
          :key="tab.key"
          :class="['tab-btn', { active: activeTab === tab.key }]"
          @click="activeTab = tab.key"
        >
          <i :class="tab.icon"></i>
          {{ tab.label }}
        </button>
      </div>

      <!-- 健身计划管理 -->
      <div v-if="activeTab === 'fitness'" class="tab-content">
        <div class="section-header">
          <h2>健身计划管理</h2>
          <button class="btn-primary" @click="showCreatePlanModal = true">
            <i class="fas fa-plus"></i>
            新建计划
          </button>
        </div>

        <!-- 搜索过滤 -->
        <div class="search-filters">
          <input 
            v-model="searchForm.planName" 
            placeholder="计划名称" 
            class="search-input"
          />
          <input 
            v-model="searchForm.memberName" 
            placeholder="会员姓名" 
            class="search-input"
          />
          <select v-model="searchForm.planType" class="search-select">
            <option value="">所有类型</option>
            <option value="WEIGHT_LOSS">减脂</option>
            <option value="MUSCLE_GAIN">增肌</option>
            <option value="MAINTENANCE">维持</option>
          </select>
          <select v-model="searchForm.status" class="search-select">
            <option value="">所有状态</option>
            <option value="ACTIVE">进行中</option>
            <option value="COMPLETED">已完成</option>
            <option value="PAUSED">暂停</option>
          </select>
          <button class="btn-secondary" @click="searchPlans">
            <i class="fas fa-search"></i>
            搜索
          </button>
        </div>

        <!-- 健身计划列表 -->
        <div class="plans-grid">
          <div 
            v-for="plan in fitnessPlanList" 
            :key="plan.id" 
            class="plan-card"
          >
            <div class="plan-header">
              <h3>{{ plan.planName }}</h3>
              <span :class="['status-badge', plan.status.toLowerCase()]">
                {{ getStatusText(plan.status) }}
              </span>
            </div>
            
            <div class="plan-info">
              <div class="info-row">
                <span class="label">会员:</span>
                <span>{{ plan.memberName || plan.memberNumber }}</span>
              </div>
              <div class="info-row">
                <span class="label">类型:</span>
                <span>{{ getPlanTypeText(plan.planType) }}</span>
              </div>
              <div class="info-row">
                <span class="label">目标体重:</span>
                <span>{{ plan.targetWeight }}kg</span>
              </div>
              <div class="info-row">
                <span class="label">目标体脂:</span>
                <span>{{ plan.targetBodyFat }}%</span>
              </div>
              <div class="info-row">
                <span class="label">计划周期:</span>
                <span>{{ plan.durationWeeks }}周</span>
              </div>
            </div>

            <div class="plan-actions">
              <button class="btn-small btn-info" @click="viewPlanDetails(plan)">
                详情
              </button>
              <button class="btn-small btn-primary" @click="editPlan(plan)">
                编辑
              </button>
              <button 
                v-if="plan.status === 'ACTIVE'"
                class="btn-small btn-warning" 
                @click="pausePlan(plan.id)"
              >
                暂停
              </button>
              <button 
                v-if="plan.status === 'PAUSED'"
                class="btn-small btn-success" 
                @click="resumePlan(plan.id)"
              >
                恢复
              </button>
              <button 
                v-if="plan.status === 'ACTIVE'"
                class="btn-small btn-success" 
                @click="completePlan(plan.id)"
              >
                完成
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 体测记录管理 -->
      <div v-if="activeTab === 'measurement'" class="tab-content">
        <div class="section-header">
          <h2>体测记录管理</h2>
          <button class="btn-primary" @click="showAddMeasurementModal = true">
            <i class="fas fa-plus"></i>
            新增记录
          </button>
        </div>

        <!-- 体测记录图表 -->
        <div class="measurement-charts">
          <div class="chart-container">
            <h3>体重变化趋势</h3>
            <div class="chart-placeholder">
              📈 体重变化图表（示例数据）
            </div>
          </div>
          <div class="chart-container">
            <h3>体脂率变化趋势</h3>
            <div class="chart-placeholder">
              📉 体脂率变化图表（示例数据）
            </div>
          </div>
        </div>

        <!-- 体测记录列表 -->
        <div class="measurement-list">
          <h3>最近体测记录</h3>
          <div class="measurement-cards">
            <div class="measurement-card" v-for="record in measurementList" :key="record.id">
              <div class="card-header">
                <span class="member-name">{{ record.memberName }}</span>
                <span class="measurement-date">{{ record.measurementDate }}</span>
              </div>
              <div class="measurement-data">
                <div class="data-item">
                  <span class="label">体重</span>
                  <span class="value">{{ record.weightKg }}kg</span>
                </div>
                <div class="data-item">
                  <span class="label">体脂率</span>
                  <span class="value">{{ record.bodyFatRate }}%</span>
                </div>
                <div class="data-item">
                  <span class="label">肌肉量</span>
                  <span class="value">{{ record.muscleMassKg }}kg</span>
                </div>
                <div class="data-item">
                  <span class="label">BMI</span>
                  <span class="value">{{ record.bmi }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 营养计划管理 -->
      <div v-if="activeTab === 'nutrition'" class="tab-content">
        <div class="section-header">
          <h2>营养计划管理</h2>
          <button class="btn-primary" @click="showCreateNutritionModal = true">
            <i class="fas fa-plus"></i>
            新建营养计划
          </button>
        </div>

        <!-- 营养计划卡片 -->
        <div class="nutrition-grid">
          <div v-for="nutrition in nutritionList" :key="nutrition.id" class="nutrition-card">
            <div class="card-header">
              <h3>{{ nutrition.planName }}</h3>
              <span :class="['status-badge', nutrition.status.toLowerCase()]">
                {{ nutrition.status === 'ACTIVE' ? '启用' : '停用' }}
              </span>
            </div>
            
            <div class="nutrition-info">
              <div class="info-item">
                <span class="label">会员:</span>
                <span>{{ nutrition.memberName }}</span>
              </div>
              <div class="macros">
                <div class="macro-item">
                  <span class="macro-label">卡路里</span>
                  <span class="macro-value">{{ nutrition.dailyCalories }}kcal</span>
                </div>
                <div class="macro-item">
                  <span class="macro-label">蛋白质</span>
                  <span class="macro-value">{{ nutrition.proteinG }}g</span>
                </div>
                <div class="macro-item">
                  <span class="macro-label">碳水</span>
                  <span class="macro-value">{{ nutrition.carbsG }}g</span>
                </div>
                <div class="macro-item">
                  <span class="macro-label">脂肪</span>
                  <span class="macro-value">{{ nutrition.fatG }}g</span>
                </div>
              </div>
            </div>

            <div class="card-actions">
              <button class="btn-small btn-info" @click="viewNutritionDetails(nutrition)">
                详情
              </button>
              <button class="btn-small btn-primary" @click="editNutrition(nutrition)">
                编辑
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 数据统计 -->
      <div v-if="activeTab === 'stats'" class="tab-content">
        <div class="section-header">
          <h2>数据统计</h2>
        </div>

        <div class="stats-overview">
          <div class="stat-card">
            <div class="stat-icon">🏃‍♀️</div>
            <div class="stat-info">
              <h3>{{ totalActivePlans }}</h3>
              <p>进行中的健身计划</p>
            </div>
          </div>
          
          <div class="stat-card">
            <div class="stat-icon">📊</div>
            <div class="stat-info">
              <h3>{{ totalMeasurements }}</h3>
              <p>本月体测记录</p>
            </div>
          </div>
          
          <div class="stat-card">
            <div class="stat-icon">🥗</div>
            <div class="stat-info">
              <h3>{{ totalNutritionPlans }}</h3>
              <p>活跃营养计划</p>
            </div>
          </div>
          
          <div class="stat-card">
            <div class="stat-icon">✅</div>
            <div class="stat-info">
              <h3>{{ completedPlans }}</h3>
              <p>已完成计划</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 创建健身计划模态框 -->
    <div v-if="showCreatePlanModal" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>创建健身计划</h3>
          <button class="close-btn" @click="closeModal">&times;</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="createPlan">
            <div class="form-group">
              <label>计划名称</label>
              <input v-model="newPlan.planName" type="text" required />
            </div>
            <div class="form-group">
              <label>会员编号</label>
              <input v-model="newPlan.memberNumber" type="text" required />
            </div>
            <div class="form-group">
              <label>计划类型</label>
              <select v-model="newPlan.planType" required>
                <option value="WEIGHT_LOSS">减脂</option>
                <option value="MUSCLE_GAIN">增肌</option>
                <option value="MAINTENANCE">维持</option>
              </select>
            </div>
            <div class="form-group">
              <label>目标体重 (kg)</label>
              <input v-model="newPlan.targetWeight" type="number" step="0.1" />
            </div>
            <div class="form-group">
              <label>目标体脂率 (%)</label>
              <input v-model="newPlan.targetBodyFat" type="number" step="0.1" />
            </div>
            <div class="form-group">
              <label>计划周期 (周)</label>
              <input v-model="newPlan.durationWeeks" type="number" />
            </div>
            <div class="form-group">
              <label>目标描述</label>
              <textarea v-model="newPlan.goalDescription" rows="3"></textarea>
            </div>
            <div class="form-actions">
              <button type="button" class="btn-secondary" @click="closeModal">取消</button>
              <button type="submit" class="btn-primary">创建</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'FitnessNutrition',
  data() {
    return {
      activeTab: 'fitness',
      tabs: [
        { key: 'fitness', label: '健身计划', icon: 'fas fa-dumbbell' },
        { key: 'measurement', label: '体测记录', icon: 'fas fa-weight' },
        { key: 'nutrition', label: '营养计划', icon: 'fas fa-apple-alt' },
        { key: 'stats', label: '数据统计', icon: 'fas fa-chart-bar' }
      ],
      
      // 搜索表单
      searchForm: {
        planName: '',
        memberName: '',
        planType: '',
        status: ''
      },
      
      // 数据列表
      fitnessPlanList: [],
      measurementList: [],
      nutritionList: [],
      
      // 统计数据
      totalActivePlans: 0,
      totalMeasurements: 0,
      totalNutritionPlans: 0,
      completedPlans: 0,
      
      // 模态框状态
      showCreatePlanModal: false,
      showAddMeasurementModal: false,
      showCreateNutritionModal: false,
      
      // 新建计划表单
      newPlan: {
        planName: '',
        memberNumber: '',
        planType: '',
        targetWeight: null,
        targetBodyFat: null,
        durationWeeks: 12,
        goalDescription: ''
      }
    }
  },
  
  created() {
    this.loadData()
  },
  
  methods: {
    async loadData() {
      try {
        // 加载健身计划
        await this.loadFitnessPlans()
        
        // 加载体测记录
        await this.loadMeasurements()
        
        // 加载营养计划
        await this.loadNutritionPlans()
        
        // 加载统计数据
        this.loadStats()
      } catch (error) {
        console.error('加载数据失败:', error)
      }
    },
    
    async loadFitnessPlans() {
      try {
        // TODO: 从后端API获取健身计划数据
        // const response = await fitnessApi.getFitnessPlans()
        // this.fitnessPlanList = response.data || []
        this.fitnessPlanList = []
      } catch (error) {
        console.error('加载健身计划失败:', error)
        this.fitnessPlanList = []
      }
    },
    
    async loadMeasurements() {
      try {
        // TODO: 从后端API获取测量数据
        // const response = await fitnessApi.getMeasurements()
        // this.measurementList = response.data || []
        this.measurementList = []
      } catch (error) {
        console.error('加载测量数据失败:', error)
        this.measurementList = []
      }
    },
    
    async loadNutritionPlans() {
      try {
        // TODO: 从后端API获取营养计划数据
        // const response = await fitnessApi.getNutritionPlans()
        // this.nutritionList = response.data || []
        this.nutritionList = []
      } catch (error) {
        console.error('加载营养计划失败:', error)
        this.nutritionList = []
      }
    },
    
    loadStats() {
      this.totalActivePlans = this.fitnessPlanList.filter(p => p.status === 'ACTIVE').length
      this.totalMeasurements = this.measurementList.length
      this.totalNutritionPlans = this.nutritionList.filter(n => n.status === 'ACTIVE').length
      this.completedPlans = this.fitnessPlanList.filter(p => p.status === 'COMPLETED').length
    },
    
    searchPlans() {
      // TODO: 实现搜索功能
      console.log('搜索计划:', this.searchForm)
    },
    
    async createPlan() {
      try {
        // TODO: 调用API创建健身计划
        console.log('创建计划:', this.newPlan)
        
        // 重置表单并关闭模态框
        this.newPlan = {
          planName: '',
          memberNumber: '',
          planType: '',
          targetWeight: null,
          targetBodyFat: null,
          durationWeeks: 12,
          goalDescription: ''
        }
        this.closeModal()
        
        // 重新加载数据
        await this.loadFitnessPlans()
      } catch (error) {
        console.error('创建失败:', error)
      }
    },
    
    async pausePlan(id) {
      try {
        // TODO: 调用API暂停计划
        console.log('暂停计划:', id)
        await this.loadFitnessPlans()
      } catch (error) {
        console.error('暂停失败:', error)
      }
    },
    
    async resumePlan(id) {
      try {
        // TODO: 调用API恢复计划
        console.log('恢复计划:', id)
        await this.loadFitnessPlans()
      } catch (error) {
        console.error('恢复失败:', error)
      }
    },
    
    async completePlan(id) {
      try {
        // TODO: 调用API完成计划
        console.log('完成计划:', id)
        await this.loadFitnessPlans()
      } catch (error) {
        console.error('完成失败:', error)
      }
    },
    
    viewPlanDetails(plan) {
      console.log('查看计划详情:', plan)
      // TODO: 显示计划详情模态框
    },
    
    editPlan(plan) {
      console.log('编辑计划:', plan)
      // TODO: 显示编辑计划模态框
    },
    
    viewNutritionDetails(nutrition) {
      console.log('查看营养计划详情:', nutrition)
      // TODO: 显示营养计划详情模态框
    },
    
    editNutrition(nutrition) {
      console.log('编辑营养计划:', nutrition)
      // TODO: 显示编辑营养计划模态框
    },
    
    closeModal() {
      this.showCreatePlanModal = false
      this.showAddMeasurementModal = false
      this.showCreateNutritionModal = false
    },
    
    getStatusText(status) {
      const statusMap = {
        'ACTIVE': '进行中',
        'COMPLETED': '已完成',
        'PAUSED': '暂停'
      }
      return statusMap[status] || status
    },
    
    getPlanTypeText(type) {
      const typeMap = {
        'WEIGHT_LOSS': '减脂',
        'MUSCLE_GAIN': '增肌',
        'MAINTENANCE': '维持'
      }
      return typeMap[type] || type
    }
  }
}
</script>

<style scoped>
.fitness-nutrition-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  text-align: center;
  margin-bottom: 30px;
}

.page-header h1 {
  color: #2c3e50;
  margin-bottom: 10px;
}

.page-header p {
  color: #7f8c8d;
  font-size: 16px;
}

/* 标签页样式 */
.tab-header {
  display: flex;
  border-bottom: 2px solid #ecf0f1;
  margin-bottom: 30px;
}

.tab-btn {
  padding: 15px 25px;
  border: none;
  background: none;
  cursor: pointer;
  font-size: 16px;
  color: #7f8c8d;
  border-bottom: 3px solid transparent;
  transition: all 0.3s ease;
}

.tab-btn:hover,
.tab-btn.active {
  color: #e91e63;
  border-bottom-color: #e91e63;
}

.tab-btn i {
  margin-right: 8px;
}

/* 内容区域 */
.tab-content {
  min-height: 500px;
}

.section-header {
  display: flex;
  justify-content: between;
  align-items: center;
  margin-bottom: 25px;
}

.section-header h2 {
  color: #2c3e50;
  margin: 0;
}

/* 搜索过滤器 */
.search-filters {
  display: flex;
  gap: 15px;
  margin-bottom: 25px;
  flex-wrap: wrap;
}

.search-input,
.search-select {
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 5px;
  font-size: 14px;
}

.search-input {
  min-width: 150px;
}

.search-select {
  min-width: 120px;
}

/* 健身计划卡片网格 */
.plans-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.plan-card {
  background: white;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  transition: transform 0.3s ease;
}

.plan-card:hover {
  transform: translateY(-2px);
}

.plan-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.plan-header h3 {
  margin: 0;
  color: #2c3e50;
}

.status-badge {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: bold;
  text-transform: uppercase;
}

.status-badge.active {
  background: #d4edda;
  color: #155724;
}

.status-badge.completed {
  background: #cce7ff;
  color: #004085;
}

.status-badge.paused {
  background: #fff3cd;
  color: #856404;
}

.plan-info {
  margin-bottom: 15px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.info-row .label {
  font-weight: bold;
  color: #7f8c8d;
}

.plan-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

/* 体测记录样式 */
.measurement-charts {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 30px;
}

.chart-container {
  background: white;
  padding: 20px;
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.chart-container h3 {
  margin-top: 0;
  color: #2c3e50;
}

.chart-placeholder {
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8f9fa;
  border-radius: 5px;
  color: #6c757d;
  font-size: 18px;
}

.measurement-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 15px;
}

.measurement-card {
  background: white;
  padding: 15px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.measurement-card .card-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.member-name {
  font-weight: bold;
  color: #2c3e50;
}

.measurement-date {
  color: #7f8c8d;
  font-size: 14px;
}

.measurement-data {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.data-item {
  display: flex;
  justify-content: space-between;
}

.data-item .label {
  color: #7f8c8d;
}

.data-item .value {
  font-weight: bold;
  color: #2c3e50;
}

/* 营养计划样式 */
.nutrition-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
}

.nutrition-card {
  background: white;
  padding: 20px;
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.nutrition-card .card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.nutrition-card h3 {
  margin: 0;
  color: #2c3e50;
}

.nutrition-info {
  margin-bottom: 15px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.macros {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid #ecf0f1;
}

.macro-item {
  text-align: center;
}

.macro-label {
  display: block;
  font-size: 12px;
  color: #7f8c8d;
  margin-bottom: 4px;
}

.macro-value {
  display: block;
  font-weight: bold;
  color: #e91e63;
  font-size: 14px;
}

.card-actions {
  display: flex;
  gap: 8px;
}

/* 统计概览 */
.stats-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.stat-card {
  background: white;
  padding: 25px;
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  display: flex;
  align-items: center;
  gap: 20px;
}

.stat-icon {
  font-size: 3em;
  opacity: 0.8;
}

.stat-info h3 {
  margin: 0 0 5px 0;
  font-size: 2em;
  color: #e91e63;
}

.stat-info p {
  margin: 0;
  color: #7f8c8d;
}

/* 按钮样式 */
.btn-primary {
  background: #e91e63;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 5px;
  cursor: pointer;
  font-size: 14px;
  transition: background 0.3s ease;
}

.btn-primary:hover {
  background: #c2185b;
}

.btn-secondary {
  background: #6c757d;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 5px;
  cursor: pointer;
  font-size: 14px;
}

.btn-secondary:hover {
  background: #545b62;
}

.btn-small {
  padding: 6px 12px;
  font-size: 12px;
  border-radius: 4px;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-info {
  background: #17a2b8;
  color: white;
}

.btn-info:hover {
  background: #138496;
}

.btn-warning {
  background: #ffc107;
  color: #212529;
}

.btn-warning:hover {
  background: #e0a800;
}

.btn-success {
  background: #28a745;
  color: white;
}

.btn-success:hover {
  background: #218838;
}

/* 模态框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 10px;
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #ecf0f1;
}

.modal-header h3 {
  margin: 0;
  color: #2c3e50;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #7f8c8d;
}

.close-btn:hover {
  color: #2c3e50;
}

.modal-body {
  padding: 20px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
  color: #2c3e50;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 5px;
  font-size: 14px;
}

.form-group textarea {
  resize: vertical;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .fitness-nutrition-container {
    padding: 10px;
  }
  
  .tab-header {
    flex-wrap: wrap;
  }
  
  .tab-btn {
    flex: 1;
    min-width: 120px;
    padding: 12px 15px;
    font-size: 14px;
  }
  
  .search-filters {
    flex-direction: column;
  }
  
  .search-input,
  .search-select {
    width: 100%;
  }
  
  .plans-grid,
  .nutrition-grid {
    grid-template-columns: 1fr;
  }
  
  .measurement-charts {
    grid-template-columns: 1fr;
  }
  
  .stats-overview {
    grid-template-columns: 1fr;
  }
  
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
}
</style> 