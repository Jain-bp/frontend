import request from '@/utils/request'

// 模拟数据开关
const USE_MOCK_DATA = false

// 模拟延迟
const mockDelay = () => new Promise(resolve => setTimeout(resolve, 300))

// 模拟响应格式
const mockApiResponse = {
  success: (data = null) => ({
    code: 200,
    message: '操作成功',
    data
  }),
  error: (message = '操作失败') => ({
    code: 500,
    message,
    data: null
  })
}

// 模拟统计数据
const mockStatistics = {
  todayEntry: 25,
  todayExit: 20,
  currentPresent: 5,
  callbackCount: 156
}

// 模拟实时状态数据
const mockRealtimeList = [
  {
    memberNo: 'BP20250706457',
    memberName: 'Jain',
    phone: '18510665581',
    status: 'present',
    lastEntryTime: '2025-01-18 09:30:15',
    lastExitTime: '2025-01-17 18:45:20',
    duration: '2小时30分',
    deviceName: '主门闸机'
  },
  {
    memberNo: 'BP20250717709',
    memberName: 'asdasd',
    phone: '18222222222',
    status: 'absent',
    lastEntryTime: '2025-01-18 08:15:30',
    lastExitTime: '2025-01-18 10:20:15',
    duration: '2小时5分',
    deviceName: '主门闸机'
  }
]

// 模拟进出记录数据
const mockRecordsList = [
  {
    id: 1,
    memberNo: 'BP20250706457',
    memberName: 'Jain',
    recordType: 'ENTRY',
    deviceName: '主门闸机',
    deviceIp: '192.168.1.102',
    identifyType: '人脸识别',
    identifyResult: 'SUCCESS',
    recordTime: '2025-01-18 09:30:15',
    duration: '-',
    billingAmount: 0,
    billingProcessed: false,
    photoPath: '/uploads/face/face_1_1751622677205.jpg'
  },
  {
    id: 2,
    memberNo: 'BP20250717709',
    memberName: 'asdasd',
    recordType: 'EXIT',
    deviceName: '主门闸机',
    deviceIp: '192.168.1.102',
    identifyType: '人脸识别',
    identifyResult: 'SUCCESS',
    recordTime: '2025-01-18 10:20:15',
    duration: '2小时5分',
    billingAmount: 15.5,
    billingProcessed: true,
    photoPath: '/uploads/face/face_29_1751805830270.jpg'
  }
]

// 模拟回调统计数据
const mockCallbackStats = {
  totalCount: 156,
  faceRecognitionCount: 89,
  accessRecordCount: 45,
  deviceStatusCount: 22
}

export const entryExitAPI = {
  /**
   * 获取进出场统计数据
   */
  async getStatistics() {
    if (USE_MOCK_DATA) {
      await mockDelay()
      return mockApiResponse.success(mockStatistics)
    }
    return request({
      url: '/member-entry-exit/statistics',
      method: 'get'
    })
  },

  /**
   * 获取实时状态列表
   */
  async getRealtimeStatus(params = {}) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      let filteredList = [...mockRealtimeList]
      
      // 模拟搜索过滤
      if (params.keyword) {
        filteredList = filteredList.filter(item => 
          item.memberNo.includes(params.keyword) ||
          item.memberName.includes(params.keyword) ||
          item.phone.includes(params.keyword)
        )
      }
      
      if (params.status) {
        filteredList = filteredList.filter(item => item.status === params.status)
      }
      
      return mockApiResponse.success(filteredList)
    }
    return request({
      url: '/member-entry-exit/realtime-status',
      method: 'get',
      params
    })
  },

  /**
   * 获取进出记录列表
   */
  async getRecords(params = {}) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      let filteredList = [...mockRecordsList]
      
      // 模拟搜索过滤
      if (params.keyword) {
        filteredList = filteredList.filter(item => 
          item.memberNo.includes(params.keyword) ||
          item.memberName.includes(params.keyword)
        )
      }
      
      if (params.recordType) {
        filteredList = filteredList.filter(item => item.recordType === params.recordType)
      }
      
      if (params.identifyResult) {
        filteredList = filteredList.filter(item => item.identifyResult === params.identifyResult)
      }
      
      return mockApiResponse.success({
        records: filteredList,
        total: filteredList.length,
        current: params.current || 1,
        size: params.size || 20
      })
    }
    return request({
      url: '/member-entry-exit/records',
      method: 'get',
      params
    })
  },

  /**
   * 获取会员详细记录
   */
  async getMemberRecords(memberNo) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      const memberRecords = [
        {
          recordType: 'ENTRY',
          deviceName: '主门闸机',
          recordTime: '2025-01-18 09:30:15',
          duration: '-',
          billingAmount: 0
        },
        {
          recordType: 'EXIT',
          deviceName: '主门闸机',
          recordTime: '2025-01-17 18:45:20',
          duration: '8小时15分',
          billingAmount: 25.5
        }
      ]
      return mockApiResponse.success(memberRecords)
    }
    return request({
      url: `/member-entry-exit/member-records/${memberNo}`,
      method: 'get'
    })
  },

  /**
   * 手动设置会员离场
   */
  async manualExit(memberNo) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      // 模拟更新状态
      const member = mockRealtimeList.find(m => m.memberNo === memberNo)
      if (member) {
        member.status = 'absent'
        member.lastExitTime = new Date().toLocaleString()
      }
      return mockApiResponse.success({ message: '手动离场成功' })
    }
    return request({
      url: '/member-entry-exit/manual-exit',
      method: 'post',
      data: { memberNo }
    })
  },

  /**
   * 处理计费
   */
  async processBilling(recordId) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      // 模拟处理计费
      const record = mockRecordsList.find(r => r.id === recordId)
      if (record) {
        record.billingProcessed = true
      }
      return mockApiResponse.success({ message: '计费处理成功' })
    }
    return request({
      url: `/member-entry-exit/process-billing/${recordId}`,
      method: 'post'
    })
  },

  /**
   * 获取回调统计信息
   */
  async getCallbackStats() {
    if (USE_MOCK_DATA) {
      await mockDelay()
      return mockApiResponse.success(mockCallbackStats)
    }
    return request({
      url: '/device-callback/stats',
      method: 'get'
    })
  },

  /**
   * 测试回调端点
   */
  async testCallbackEndpoint(endpoint) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      // 模拟测试结果
      const success = Math.random() > 0.2 // 80% 成功率
      if (success) {
        return mockApiResponse.success({ message: '测试成功', timestamp: Date.now() })
      } else {
        return mockApiResponse.error('测试失败：连接超时')
      }
    }
    return request({
      url: '/device-callback/test',
      method: 'post',
      data: {
        endpoint: endpoint.path,
        testData: {
          deviceSn: 'TEST_DEVICE',
          personId: 'TEST_PERSON',
          testType: 'endpoint_test'
        }
      }
    })
  },

  /**
   * 切换回调端点状态
   */
  async toggleCallbackEndpoint(endpoint) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      return mockApiResponse.success({ 
        message: `${endpoint.active ? '禁用' : '启用'}成功`,
        active: !endpoint.active 
      })
    }
    return request({
      url: '/device-callback/toggle-endpoint',
      method: 'post',
      data: {
        endpoint: endpoint.path,
        active: !endpoint.active
      }
    })
  },

  /**
   * 导出进出记录
   */
  async exportRecords(params = {}) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      // 模拟导出文件下载
      const blob = new Blob(['模拟导出数据'], { type: 'text/csv' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `entry_exit_records_${new Date().getTime()}.csv`
      link.click()
      window.URL.revokeObjectURL(url)
      return mockApiResponse.success({ message: '导出成功' })
    }
    return request({
      url: '/member-entry-exit/export',
      method: 'post',
      data: params,
      responseType: 'blob'
    })
  },

  /**
   * 获取进出场趋势数据
   */
  async getTrendData(timeRange = '7d') {
    if (USE_MOCK_DATA) {
      await mockDelay()
      const trendData = {
        dates: ['2025-01-12', '2025-01-13', '2025-01-14', '2025-01-15', '2025-01-16', '2025-01-17', '2025-01-18'],
        entryData: [15, 22, 18, 25, 30, 28, 25],
        exitData: [14, 20, 17, 23, 28, 27, 20]
      }
      return mockApiResponse.success(trendData)
    }
    return request({
      url: '/member-entry-exit/trend',
      method: 'get',
      params: { timeRange }
    })
  },

  /**
   * 获取设备使用统计
   */
  async getDeviceUsageStats() {
    if (USE_MOCK_DATA) {
      await mockDelay()
      const deviceStats = [
        { deviceName: '主门闸机', entryCount: 156, exitCount: 142, utilization: 85.2 },
        { deviceName: '侧门闸机', entryCount: 89, exitCount: 76, utilization: 62.8 },
        { deviceName: '后门闸机', entryCount: 45, exitCount: 38, utilization: 38.5 }
      ]
      return mockApiResponse.success(deviceStats)
    }
    return request({
      url: '/member-entry-exit/device-stats',
      method: 'get'
    })
  },

  /**
   * 获取会员活跃度统计
   */
  async getMemberActivityStats(timeRange = '30d') {
    if (USE_MOCK_DATA) {
      await mockDelay()
      const activityStats = {
        totalMembers: 156,
        activeMembers: 89,
        newMembers: 12,
        averageVisitsPerMember: 3.2,
        topActiveMembers: [
          { memberNo: 'BP20250706457', memberName: 'Jain', visitCount: 15 },
          { memberNo: 'BP20250717709', memberName: 'asdasd', visitCount: 12 },
          { memberNo: 'BP20250718001', memberName: '张三', visitCount: 10 }
        ]
      }
      return mockApiResponse.success(activityStats)
    }
    return request({
      url: '/member-entry-exit/activity-stats',
      method: 'get',
      params: { timeRange }
    })
  },

  // ==================== 设备配置管理 API ====================

  /**
   * 获取设备方向配置列表
   */
  async getDeviceConfigs() {
    if (USE_MOCK_DATA) {
      await mockDelay()
      const deviceConfigs = [
        {
          id: 1,
          deviceId: 1,
          deviceName: '主门闸机',
          deviceIp: '192.168.1.102',
          location: '大厅入口',
          direction: 'ENTRY',
          enabled: true,
          createTime: '2025-01-18 10:00:00'
        },
        {
          id: 2,
          deviceId: 2,
          deviceName: '侧门闸机',
          deviceIp: '192.168.1.103',
          location: '侧门',
          direction: 'EXIT',
          enabled: true,
          createTime: '2025-01-18 10:05:00'
        }
      ]
      return mockApiResponse.success(deviceConfigs)
    }
    return request({
      url: '/device-direction/list',
      method: 'get'
    })
  },

  /**
   * 获取可用设备列表
   */
  async getAvailableDevices() {
    if (USE_MOCK_DATA) {
      await mockDelay()
      const devices = [
        { id: 1, deviceName: '主门闸机', deviceIp: '192.168.1.102', location: '大厅入口' },
        { id: 2, deviceName: '侧门闸机', deviceIp: '192.168.1.103', location: '侧门' },
        { id: 3, deviceName: '后门闸机', deviceIp: '192.168.1.104', location: '后门' }
      ]
      return mockApiResponse.success(devices)
    }
    return request({
      url: '/device-direction/available-devices',
      method: 'get'
    })
  },

  /**
   * 保存设备方向配置
   */
  async saveDeviceConfig(config) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      return mockApiResponse.success({ message: '保存成功' })
    }
    return request({
      url: '/device-direction/save',
      method: 'post',
      data: config
    })
  },

  /**
   * 删除设备方向配置
   */
  async deleteDeviceConfig(deviceId) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      return mockApiResponse.success({ message: '删除成功' })
    }
    return request({
      url: `/device-direction/${deviceId}`,
      method: 'delete'
    })
  },

  /**
   * 为单个设备设置回调地址
   */
  async setDeviceCallback(params) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      const success = Math.random() > 0.1 // 90% 成功率
      if (success) {
        return mockApiResponse.success({ message: '回调地址设置成功' })
      } else {
        return mockApiResponse.error('设备连接失败，请检查设备状态')
      }
    }
    return request({
      url: '/device-direction/set-callback',
      method: 'post',
      data: params
    })
  },

  /**
   * 批量设置回调地址
   */
  async batchSetCallback(params) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      const result = {
        message: '批量设置完成，成功2个，失败0个',
        successCount: 2,
        failCount: 0,
        totalCount: 2,
        successDevices: ['主门闸机', '侧门闸机'],
        failDevices: []
      }
      return mockApiResponse.success(result)
    }
    return request({
      url: '/device-direction/batch-set-callback',
      method: 'post',
      data: params
    })
  },

  /**
   * 测试设备回调连通性
   */
  async testDeviceCallback(deviceId, callbackType) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      const success = Math.random() > 0.2 // 80% 成功率
      if (success) {
        return mockApiResponse.success({
          success: true,
          message: '测试成功',
          deviceName: '主门闸机',
          testData: {
            testType: callbackType,
            deviceSn: 'TEST_DEVICE_001',
            timestamp: Date.now()
          }
        })
      } else {
        return mockApiResponse.success({
          success: false,
          message: '测试失败：设备无响应'
        })
      }
    }
    return request({
      url: '/device-direction/test-callback',
      method: 'post',
      data: { deviceId, callbackType }
    })
  },

  /**
   * 获取设备当前回调配置
   */
  async getDeviceCallbackConfig(deviceId) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      const config = {
        identifyCallbackAddress: 'http://192.168.1.100:8080/device-callback/identify',
        identifyCallbackEnable: 1,
        heartbeatCallbackAddress: 'http://192.168.1.100:8080/device-callback/heartbeat',
        heartbeatCallbackEnable: 1,
        statusCallbackAddress: 'http://192.168.1.100:8080/device-callback/status',
        statusCallbackEnable: 0,
        base64Enable: 1,
        heartbeatInterval: 60,
        deviceName: '主门闸机',
        deviceIp: '192.168.1.102',
        success: true
      }
      return mockApiResponse.success(config)
    }
    return request({
      url: `/device-direction/callback-config/${deviceId}`,
      method: 'get'
    })
  },

  /**
   * 获取设备统计信息
   */
  async getDeviceStatistics() {
    if (USE_MOCK_DATA) {
      await mockDelay()
      const statistics = {
        totalDevices: 3,
        enabledDevices: 3,
        onlineDevices: 2,
        configuredDevices: 2,
        entryDevices: 1,
        exitDevices: 1,
        bothDevices: 0,
        unconfiguredDevices: 1
      }
      return mockApiResponse.success(statistics)
    }
    return request({
      url: '/device-direction/statistics',
      method: 'get'
    })
  }
}

export default entryExitAPI 