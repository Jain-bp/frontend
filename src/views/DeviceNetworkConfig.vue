<template>
  <div class="device-network-config">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>设备网络配置</h1>
      <p>配置闸机设备的有线和无线网络连接</p>
    </div>

    <!-- 设备选择 -->
    <div class="device-selection">
      <el-card>
        <template #header>
          <span>选择设备</span>
        </template>
        <el-select
          v-model="selectedDeviceId"
          placeholder="请选择要配置的设备"
          style="width: 300px"
          @change="handleDeviceChange"
        >
          <el-option
            v-for="device in deviceList"
            :key="device.id"
            :label="`${device.deviceName} (${device.deviceIp}:${device.devicePort})`"
            :value="device.id"
          />
        </el-select>
        
        <el-button
          v-if="currentDevice"
          type="info"
          @click="handleTestConnection"
          :loading="testingConnection"
          style="margin-left: 10px"
        >
          测试连接
        </el-button>
        
        <el-button
          v-if="currentDevice"
          type="success"
          @click="handleGetNetworkStatus"
          :loading="gettingStatus"
          style="margin-left: 10px"
        >
          获取网络状态
        </el-button>
      </el-card>
    </div>

    <!-- 当前设备信息 -->
    <div v-if="currentDevice" class="device-info">
      <el-card>
        <template #header>
          <span>当前设备信息</span>
        </template>
        <div class="device-details">
          <p><strong>设备名称：</strong>{{ currentDevice.deviceName }}</p>
          <p><strong>设备IP：</strong>{{ currentDevice.deviceIp }}</p>
          <p><strong>设备端口：</strong>{{ currentDevice.devicePort }}</p>
          <p><strong>设备位置：</strong>{{ currentDevice.location }}</p>
          <p><strong>设备状态：</strong>
            <el-tag :type="currentDevice.status === 1 ? 'success' : 'danger'">
              {{ currentDevice.status === 1 ? '在线' : '离线' }}
            </el-tag>
          </p>
        </div>
      </el-card>
    </div>

    <!-- 网络配置选项卡 -->
    <div v-if="currentDevice" class="network-config">
      <el-card>
        <el-tabs v-model="activeTab" type="border-card">
          <!-- 有线网络配置 -->
          <el-tab-pane label="有线网络配置" name="wired">
            <el-form
              ref="wiredFormRef"
              :model="wiredConfig"
              :rules="wiredRules"
              label-width="120px"
              style="max-width: 600px"
            >
              <el-form-item label="网络模式" prop="isDHCPMod">
                <el-radio-group v-model="wiredConfig.isDHCPMod">
                  <el-radio :label="1">自动获取IP (DHCP)</el-radio>
                  <el-radio :label="2">静态IP配置</el-radio>
                </el-radio-group>
              </el-form-item>

              <!-- 静态IP配置选项 -->
              <template v-if="wiredConfig.isDHCPMod === 2">
                <el-form-item label="IP地址" prop="ip">
                  <el-input v-model="wiredConfig.ip" placeholder="如：192.168.1.100" />
                </el-form-item>

                <el-form-item label="网关" prop="gateway">
                  <el-input v-model="wiredConfig.gateway" placeholder="如：192.168.1.1" />
                </el-form-item>

                <el-form-item label="DNS服务器" prop="DNS">
                  <el-input v-model="wiredConfig.DNS" placeholder="如：8.8.8.8" />
                </el-form-item>

                <el-form-item label="子网掩码" prop="subnetMask">
                  <el-input v-model="wiredConfig.subnetMask" placeholder="如：255.255.255.0（可选）" />
                </el-form-item>
              </template>

              <el-form-item>
                <el-button type="primary" @click="handleConfigureWired" :loading="configuringWired">
                  应用有线网络配置
                </el-button>
                <el-button @click="resetWiredForm">重置</el-button>
              </el-form-item>
            </el-form>
          </el-tab-pane>

          <!-- 无线网络配置 -->
          <el-tab-pane label="无线网络配置" name="wireless">
            <el-form
              ref="wirelessFormRef"
              :model="wirelessConfig"
              :rules="wirelessRules"
              label-width="120px"
              style="max-width: 600px"
            >
              <el-form-item label="WiFi名称" prop="ssId">
                <el-input v-model="wirelessConfig.wifiMsg.ssId" placeholder="请输入WiFi名称(SSID)" />
              </el-form-item>

              <el-form-item label="WiFi密码" prop="pwd">
                <el-input
                  v-model="wirelessConfig.wifiMsg.pwd"
                  type="password"
                  placeholder="请输入WiFi密码"
                  show-password
                />
              </el-form-item>

              <el-form-item label="IP配置模式" prop="isDHCPMod">
                <el-radio-group v-model="wirelessConfig.wifiMsg.isDHCPMod">
                  <el-radio :label="true">自动获取IP (DHCP)</el-radio>
                  <el-radio :label="false">静态IP配置</el-radio>
                </el-radio-group>
              </el-form-item>

              <!-- 静态IP配置选项 -->
              <template v-if="!wirelessConfig.wifiMsg.isDHCPMod">
                <el-form-item label="IP地址" prop="ip">
                  <el-input v-model="wirelessConfig.wifiMsg.ip" placeholder="如：192.168.1.100" />
                </el-form-item>

                <el-form-item label="网关" prop="gateway">
                  <el-input v-model="wirelessConfig.wifiMsg.gateway" placeholder="如：192.168.1.1" />
                </el-form-item>

                <el-form-item label="DNS服务器" prop="dns">
                  <el-input v-model="wirelessConfig.wifiMsg.dns" placeholder="如：8.8.8.8" />
                </el-form-item>

                <el-form-item label="子网掩码" prop="subnetMask">
                  <el-input v-model="wirelessConfig.wifiMsg.subnetMask" placeholder="如：255.255.255.0（可选）" />
                </el-form-item>
              </template>

              <el-form-item>
                <el-button type="primary" @click="handleConfigureWireless" :loading="configuringWireless">
                  应用无线网络配置
                </el-button>
                <el-button @click="resetWirelessForm">重置</el-button>
              </el-form-item>
            </el-form>
          </el-tab-pane>
        </el-tabs>
      </el-card>
    </div>

    <!-- 网络状态显示 -->
    <div v-if="networkStatus" class="network-status">
      <el-card>
        <template #header>
          <span>网络状态信息</span>
        </template>
        <pre>{{ networkStatus }}</pre>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { accessControlAPI } from '@/api/accessControl'
import { devicePersonAPI } from '@/api/devicePerson'
import { deviceNetworkAPI } from '@/api/deviceNetwork'

// 响应式数据
const deviceList = ref([])
const selectedDeviceId = ref(null)
const currentDevice = ref(null)
const activeTab = ref('wired')
const testingConnection = ref(false)
const gettingStatus = ref(false)
const configuringWired = ref(false)
const configuringWireless = ref(false)
const networkStatus = ref('')

// 有线网络配置
const wiredConfig = reactive({
  isDHCPMod: 1,
  ip: '',
  gateway: '',
  DNS: '',
  subnetMask: ''
})

// 无线网络配置
const wirelessConfig = reactive({
  wifiMsg: {
    ssId: '',
    pwd: '',
    isDHCPMod: true,
    ip: '',
    gateway: '',
    dns: '',
    subnetMask: ''
  }
})

// 表单引用
const wiredFormRef = ref()
const wirelessFormRef = ref()

// IP地址验证规则
const ipPattern = /^((2[0-4]\d|25[0-5]|[01]?\d\d?)\.){3}(2[0-4]\d|25[0-5]|[01]?\d\d?)$/

// 有线网络配置验证规则
const wiredRules = {
  isDHCPMod: [
    { required: true, message: '请选择网络模式', trigger: 'change' }
  ],
  ip: [
    { required: true, message: '请输入IP地址', trigger: 'blur' },
    { pattern: ipPattern, message: 'IP地址格式不正确', trigger: 'blur' }
  ],
  gateway: [
    { required: true, message: '请输入网关地址', trigger: 'blur' },
    { pattern: ipPattern, message: '网关地址格式不正确', trigger: 'blur' }
  ],
  DNS: [
    { required: true, message: '请输入DNS服务器地址', trigger: 'blur' },
    { pattern: ipPattern, message: 'DNS服务器地址格式不正确', trigger: 'blur' }
  ]
}

// 无线网络配置验证规则
const wirelessRules = {
  ssId: [
    { required: true, message: '请输入WiFi名称', trigger: 'blur' }
  ],
  pwd: [
    { required: true, message: '请输入WiFi密码', trigger: 'blur' },
    { min: 8, message: 'WiFi密码至少8位', trigger: 'blur' }
  ],
  ip: [
    { required: true, message: '请输入IP地址', trigger: 'blur' },
    { pattern: ipPattern, message: 'IP地址格式不正确', trigger: 'blur' }
  ],
  gateway: [
    { required: true, message: '请输入网关地址', trigger: 'blur' },
    { pattern: ipPattern, message: '网关地址格式不正确', trigger: 'blur' }
  ],
  dns: [
    { required: true, message: '请输入DNS服务器地址', trigger: 'blur' },
    { pattern: ipPattern, message: 'DNS服务器地址格式不正确', trigger: 'blur' }
  ]
}

// 方法
const loadDeviceList = async () => {
  try {
    const response = await devicePersonAPI.getDeviceList()
    deviceList.value = response.data || []
  } catch (error) {
    ElMessage.error('加载设备列表失败')
  }
}

const handleDeviceChange = (deviceId) => {
  currentDevice.value = deviceList.value.find(device => device.id === deviceId)
  networkStatus.value = ''
}

const handleTestConnection = async () => {
  testingConnection.value = true
  try {
    const response = await deviceNetworkAPI.testNetworkConnection(selectedDeviceId.value)
    if (response.data) {
      ElMessage.success('设备连接正常')
    } else {
      ElMessage.error('设备连接失败')
    }
  } catch (error) {
    ElMessage.error('测试连接失败：' + error.message)
  } finally {
    testingConnection.value = false
  }
}

const handleGetNetworkStatus = async () => {
  gettingStatus.value = true
  try {
    const response = await deviceNetworkAPI.getNetworkStatus(selectedDeviceId.value)
    networkStatus.value = JSON.stringify(response.data, null, 2)
    ElMessage.success('获取网络状态成功')
  } catch (error) {
    ElMessage.error('获取网络状态失败：' + error.message)
  } finally {
    gettingStatus.value = false
  }
}

const handleConfigureWired = async () => {
  try {
    await wiredFormRef.value.validate()
    
    await ElMessageBox.confirm(
      '确定要应用有线网络配置吗？配置后设备可能需要重启。',
      '确认配置',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    configuringWired.value = true
    const response = await deviceNetworkAPI.configureWiredNetwork(selectedDeviceId.value, wiredConfig)
    ElMessage.success('有线网络配置成功')
    
    // 如果是静态IP配置，提醒用户IP可能已更改
    if (wiredConfig.isDHCPMod === 2) {
      ElMessage.info(`如果配置了新的IP地址 ${wiredConfig.ip}，请在设备列表中更新设备IP地址`)
    }
    
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('有线网络配置失败：' + error.message)
    }
  } finally {
    configuringWired.value = false
  }
}

const handleConfigureWireless = async () => {
  try {
    await wirelessFormRef.value.validate()
    
    await ElMessageBox.confirm(
      '确定要应用无线网络配置吗？设备将开始连接WiFi。',
      '确认配置',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    configuringWireless.value = true
    const response = await deviceNetworkAPI.configureWirelessNetwork(selectedDeviceId.value, wirelessConfig)
    ElMessage.success('无线网络配置成功，设备开始连接WiFi')
    
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('无线网络配置失败：' + error.message)
    }
  } finally {
    configuringWireless.value = false
  }
}

const resetWiredForm = () => {
  Object.assign(wiredConfig, {
    isDHCPMod: 1,
    ip: '',
    gateway: '',
    DNS: '',
    subnetMask: ''
  })
  wiredFormRef.value?.clearValidate()
}

const resetWirelessForm = () => {
  Object.assign(wirelessConfig.wifiMsg, {
    ssId: '',
    pwd: '',
    isDHCPMod: true,
    ip: '',
    gateway: '',
    dns: '',
    subnetMask: ''
  })
  wirelessFormRef.value?.clearValidate()
}

// 生命周期
onMounted(() => {
  loadDeviceList()
})
</script>

<style scoped>
.device-network-config {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0 0 10px 0;
  color: #2c3e50;
}

.page-header p {
  margin: 0;
  color: #7f8c8d;
}

.device-selection,
.device-info,
.network-config,
.network-status {
  margin-bottom: 20px;
}

.device-details p {
  margin: 10px 0;
  color: #606266;
}

.network-status pre {
  background: #f5f7fa;
  padding: 15px;
  border-radius: 4px;
  max-height: 300px;
  overflow-y: auto;
  font-size: 12px;
  line-height: 1.5;
}
</style> 