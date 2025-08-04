<template>
  <div class="device-person-test">
    <h2>设备人员查询功能测试</h2>
    
    <div class="test-section">
      <h3>1. 设备列表获取测试</h3>
      <el-button @click="testDeviceList">测试设备列表API</el-button>
      <div v-if="deviceTestResult">
        <h4>API响应:</h4>
        <pre>{{ JSON.stringify(deviceTestResult, null, 2) }}</pre>
        <h4>解析结果:</h4>
        <p>设备数量: {{ deviceList.length }}</p>
        <ul>
          <li v-for="device in deviceList" :key="device.id">
            ID: {{ device.id }}, 名称: {{ device.deviceName }}
          </li>
        </ul>
      </div>
    </div>

    <div class="test-section">
      <h3>2. 设备人员列表获取测试</h3>
      <el-button @click="testDevicePersonList">测试设备人员列表API</el-button>
      <div v-if="personTestResult">
        <h4>API响应:</h4>
        <pre>{{ JSON.stringify(personTestResult, null, 2) }}</pre>
        <h4>解析结果:</h4>
        <p>设备人员数量: {{ personList.length }}</p>
        <ul>
          <li v-for="person in personList" :key="person.id">
            ID: {{ person.id }}, 姓名: {{ person.name }}, 设备ID: {{ person.deviceId }}
          </li>
        </ul>
      </div>
    </div>

    <div class="test-section">
      <h3>3. 设备选择下拉测试</h3>
      <el-select v-model="selectedDevice" placeholder="请选择设备">
        <el-option 
          v-for="device in deviceList" 
          :key="device.id" 
          :label="device.deviceName" 
          :value="device.id"
        />
      </el-select>
      <p v-if="selectedDevice">选中设备ID: {{ selectedDevice }}</p>
    </div>

    <div class="test-section">
      <h3>4. 网络请求测试</h3>
      <el-button @click="testDirectRequest">直接请求测试</el-button>
      <div v-if="directTestResult">
        <h4>直接请求结果:</h4>
        <pre>{{ JSON.stringify(directTestResult, null, 2) }}</pre>
      </div>
    </div>

    <div class="test-section">
      <h3>5. 错误信息</h3>
      <div v-if="errors.length > 0">
        <ul>
          <li v-for="error in errors" :key="error" class="error">{{ error }}</li>
        </ul>
      </div>
      <div v-else>
        <p class="success">暂无错误</p>
      </div>
    </div>
  </div>
</template>

<script>
import { getDeviceList, getDevicePersonList } from '@/api/devicePerson'
import request from '@/utils/request'

export default {
  name: 'DevicePersonTest',
  data() {
    return {
      deviceList: [],
      personList: [],
      deviceTestResult: null,
      personTestResult: null,
      directTestResult: null,
      selectedDevice: '',
      errors: []
    }
  },
  methods: {
    async testDeviceList() {
      try {
        console.log('开始测试设备列表API...')
        const response = await getDeviceList({ page: 1, size: 100 })
        console.log('设备列表API响应:', response)
        
        this.deviceTestResult = response
        this.errors = []
        
        // 尝试不同的数据解析方式
        if (response && response.code === 200) {
          this.deviceList = response.data || []
        } else {
          this.errors.push('设备列表API响应格式不正确')
        }
      } catch (error) {
        console.error('设备列表API调用失败:', error)
        this.errors.push('设备列表API调用失败: ' + error.message)
        this.deviceTestResult = { error: error.message }
      }
    },
    
    async testDevicePersonList() {
      try {
        console.log('开始测试设备人员列表API...')
        const response = await getDevicePersonList({ page: 1, size: 10 })
        console.log('设备人员列表API响应:', response)
        
        this.personTestResult = response
        
        if (response && response.code === 200) {
          this.personList = response.data.records || []
        } else {
          this.errors.push('设备人员列表API响应格式不正确')
        }
      } catch (error) {
        console.error('设备人员列表API调用失败:', error)
        this.errors.push('设备人员列表API调用失败: ' + error.message)
        this.personTestResult = { error: error.message }
      }
    },
    
    async testDirectRequest() {
      try {
        console.log('开始直接请求测试...')
        const response = await request.get('/access-control-device/test-list')
        console.log('直接请求响应:', response)
        
        this.directTestResult = response
      } catch (error) {
        console.error('直接请求失败:', error)
        this.errors.push('直接请求失败: ' + error.message)
        this.directTestResult = { error: error.message }
      }
    }
  },
  
  mounted() {
    console.log('设备人员测试页面已加载')
    this.testDeviceList()
    this.testDevicePersonList()
  }
}
</script>

<style scoped>
.device-person-test {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.test-section {
  margin-bottom: 30px;
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
}

.test-section h3 {
  margin-top: 0;
  color: #333;
}

pre {
  background-color: #f5f5f5;
  padding: 10px;
  border-radius: 4px;
  overflow-x: auto;
  font-size: 12px;
  max-height: 300px;
  overflow-y: auto;
}

.error {
  color: red;
}

.success {
  color: green;
}

ul {
  list-style-type: disc;
  padding-left: 20px;
}
</style> 