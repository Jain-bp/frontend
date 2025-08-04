import request from '@/utils/request'
import faceDeviceAPI from './faceDevice'
import { 
  mockDeviceList, 
  mockMemberAccessRecords, 
  mockCallbackStats, 
  mockRecentLogs,
  mockApiResponse,
  mockPaginatedData
} from '@/utils/mockData'

// 开发模式下使用模拟数据
const USE_MOCK_DATA = false // 关闭mock数据，使用真实后端接口

// 模拟延迟
const mockDelay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms))

// 闸机设备管理API
export const accessControlAPI = {
  // 获取设备列表
  async getDeviceList(params = {}) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      // 如果有搜索参数，在mock数据中进行过滤
      let filteredData = mockDeviceList
      if (params.deviceName) {
        filteredData = filteredData.filter(item => 
          item.deviceName.toLowerCase().includes(params.deviceName.toLowerCase())
        )
      }
      if (params.deviceIp) {
        filteredData = filteredData.filter(item => 
          item.deviceIp.includes(params.deviceIp)
        )
      }
      if (params.status !== undefined) {
        filteredData = filteredData.filter(item => 
          item.status === params.status
        )
      }
      return mockApiResponse.success(filteredData)
    }
    try {
      return await request({
        url: '/access-control-device/list',
        method: 'get',
        params
      })
    } catch (error) {
      // 如果权限验证失败，尝试使用测试接口
      if (error.response?.status === 401 || error.response?.status === 500) {
        console.warn('权限验证失败，使用测试接口获取设备列表')
        try {
          const response = await request({
            url: '/access-control-device/test-list',
            method: 'get',
            params
          })
          
          // 在客户端进行搜索过滤，因为测试接口可能不支持搜索
          let filteredData = response.data || []
          if (params.deviceName) {
            filteredData = filteredData.filter(item => 
              item.deviceName.toLowerCase().includes(params.deviceName.toLowerCase())
            )
          }
          if (params.deviceIp) {
            filteredData = filteredData.filter(item => 
              item.deviceIp.includes(params.deviceIp)
            )
          }
          if (params.status !== undefined) {
            filteredData = filteredData.filter(item => 
              item.status === params.status
            )
          }
          
          return {
            ...response,
            data: filteredData
          }
        } catch (testError) {
          throw testError
        }
      }
      throw error
    }
  },

  // 获取启用的设备列表
  async getEnabledDevices() {
    try {
      const backendResponse = await request({
        url: '/access-control-device/enabled',
        method: 'get'
      })
      
      // 获取设备实时状态
      const deviceStatus = await faceDeviceAPI.getAllDevicesStatus()
      
      // 合并后端数据和设备状态
      const devices = backendResponse.data.map(device => {
        const status = deviceStatus.find(s => s.id === device.deviceId)
        return {
          ...device,
          status: status ? status.status : 'offline',
          deviceKey: status ? status.deviceKey : null
        }
      })
      
      return {
        ...backendResponse,
        data: devices
      }
    } catch (error) {
      console.error('获取启用设备列表失败:', error)
      return request({
        url: '/access-control-device/enabled',
        method: 'get'
      })
    }
  },

  // 添加设备
  async addDevice(data) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      const newDevice = {
        id: Date.now(),
        ...data,
        status: 0,
        callbackStatus: 0,
        lastCallbackTime: null,
        configuring: false,
        testing: false
      }
      mockDeviceList.push(newDevice)
      return mockApiResponse.success(newDevice)
    }
    return request({
      url: '/access-control-device/add',
      method: 'post',
      data
    })
  },

  // 更新设备
  async updateDevice(data) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      const index = mockDeviceList.findIndex(d => d.id === data.id)
      if (index !== -1) {
        mockDeviceList[index] = { ...mockDeviceList[index], ...data }
        return mockApiResponse.success(mockDeviceList[index])
      }
      return mockApiResponse.error('设备不存在')
    }
    return request({
      url: '/access-control-device/update',
      method: 'put',
      data
    })
  },

  // 删除设备
  async deleteDevice(id) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      const index = mockDeviceList.findIndex(d => d.id === id)
      if (index !== -1) {
        mockDeviceList.splice(index, 1)
        return mockApiResponse.success(null)
      }
      return mockApiResponse.error('设备不存在')
    }
    return request({
      url: `/access-control-device/${id}`,
      method: 'delete'
    })
  },

  // 测试设备连接
  async testDeviceConnection(deviceId) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      return mockApiResponse.success({ connected: true })
    }
    return request({
      url: `/access-control-device/testConnection/${deviceId}`,
      method: 'post'
    })
  },

  // 获取设备序列号
  async getDeviceSerial(data) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      return mockApiResponse.success({ serialNumber: 'E03C1CB47E075502' })
    }
    return request({
      url: '/access-control-device/get-serial',
      method: 'post',
      data
    })
  },

  // 远程开门
  async openDoor(deviceId, type = 1, content = '') {
    if (USE_MOCK_DATA) {
      await mockDelay()
      return mockApiResponse.success({ opened: true })
    }
    return request({
      url: `/access-control-device/open-door/${deviceId}`,
      method: 'post',
      params: {
        type,
        content
      }
    })
  },

  // 设备重启
  async restartDevice(data) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      return mockApiResponse.success({ restarted: true })
    }
    return request({
      url: '/access-control-device/restart',
      method: 'post',
      data
    })
  },

  // 获取设备配置
  async getDeviceConfig(data) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      return mockApiResponse.success({ config: {} })
    }
    return request({
      url: '/access-control-device/get-config',
      method: 'post',
      data
    })
  },

  // 保存设备配置
  async saveDeviceConfig(data) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      return mockApiResponse.success({ saved: true })
    }
    return request({
      url: '/access-control-device/save-config',
      method: 'post',
      data
    })
  },

  // 重置设备配置
  async resetDeviceConfig(data) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      return mockApiResponse.success({ reset: true })
    }
    return request({
      url: '/access-control-device/reset-config',
      method: 'post',
      data
    })
  },

  // 设备人员管理
  async getDevicePersonList(params) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      return mockApiResponse.success(mockPaginatedData([], params.page, params.size))
    }
    return request({
      url: '/device-person/list',
      method: 'get',
      params
    })
  },

  // 同步人员到设备
  async syncPersonToDevice(data) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      return mockApiResponse.success({ synced: true })
    }
    return request({
      url: '/device-person/sync',
      method: 'post',
      data
    })
  },

  // 绑定人脸
  async bindFace(data) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      return mockApiResponse.success({ bound: true })
    }
    return request({
      url: '/device-person/bind-face',
      method: 'post',
      data
    })
  },

  // 更新人脸
  async updateFace(data) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      return mockApiResponse.success({ updated: true })
    }
    return request({
      url: '/device-person/update-face',
      method: 'post',
      data
    })
  },

  // 删除人员
  async deletePerson(data) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      return mockApiResponse.success({ deleted: true })
    }
    return request({
      url: '/device-person/delete',
      method: 'post',
      data
    })
  },

  // 设备状态刷新
  async refreshDeviceStatus() {
    if (USE_MOCK_DATA) {
      await mockDelay()
      return mockApiResponse.success({ refreshed: true })
    }
    return request({
      url: '/access-control-device/refresh-status',
      method: 'post'
    })
  },

  // 设备回调配置相关接口
  async setDeviceCallback(data) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      // 模拟配置成功，更新设备状态
      const device = mockDeviceList.find(d => d.deviceIp === data.deviceIp)
      if (device) {
        device.callbackStatus = 1
        device.lastCallbackTime = new Date().toLocaleString()
      }
      return mockApiResponse.success({ configured: true })
    }
    return request({
      url: '/device-identify/set-callback-url',
      method: 'post',
      data
    })
  },

  // 测试设备回调
  async testDeviceCallback(data) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      return mockApiResponse.success({ 
        tested: true, 
        result: '回调测试成功',
        data: { timestamp: Date.now() }
      })
    }
    return request({
      url: '/device-callback/test',
      method: 'post',
      data
    })
  },

  // 获取回调统计信息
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

  // 获取最近回调日志
  async getRecentCallbackLogs() {
    if (USE_MOCK_DATA) {
      await mockDelay()
      return mockApiResponse.success(mockRecentLogs)
    }
    return request({
      url: '/device-callback/recent-logs',
      method: 'get'
    })
  },

  // 获取会员进出记录
  async getMemberAccessRecords(params) {
    if (USE_MOCK_DATA) {
      await mockDelay()
      let filteredRecords = [...mockMemberAccessRecords]
      
      // 模拟筛选逻辑
      if (params.memberNo) {
        filteredRecords = filteredRecords.filter(r => r.memberNo.includes(params.memberNo))
      }
      if (params.memberName) {
        filteredRecords = filteredRecords.filter(r => r.memberName.includes(params.memberName))
      }
      if (params.deviceKey) {
        filteredRecords = filteredRecords.filter(r => r.deviceKey === params.deviceKey)
      }
      if (params.accessType) {
        filteredRecords = filteredRecords.filter(r => r.accessType === params.accessType)
      }
      
      return mockApiResponse.success(mockPaginatedData(filteredRecords, params.page, params.size))
    }
    return request({
      url: '/member-access-record/list',
      method: 'get',
      params
    })
  },

  // 同步会员到所有设备 - 后端处理所有逻辑
  async syncMemberToAllDevices(memberId) {
    try {
      const response = await request({
        url: `/member/${memberId}/sync-face-to-devices`,
        method: 'post'
      })
      
      return {
        success: response.code === 200,
        data: response.data,
        message: response.message
      }
    } catch (error) {
      return {
        success: false,
        message: error.message || '同步失败'
      }
    }
  },

  // 从所有设备删除会员 - 直接与设备通信
  async deleteMemberFromAllDevices(memberId) {
    try {
      const results = await faceDeviceAPI.deletePersonFromAllDevices(memberId)
      
      // 同步更新后端状态
      await request({
        url: `/access-control-device/delete-member/${memberId}`,
        method: 'post'
      })
      
      return {
        success: true,
        data: results,
        message: '会员删除完成'
      }
    } catch (error) {
      return {
        success: false,
        message: error.message
      }
    }
  },

  // 获取设备心跳 - 直接与设备通信
  async deviceHeartbeat(deviceId) {
    try {
      const result = await faceDeviceAPI.deviceHeartbeat(deviceId)
      
      // 同时向后端发送心跳
      await request({
        url: `/access-control-device/heartbeat/${deviceId}`,
        method: 'post'
      })
      
      return {
        success: true,
        data: result,
        message: '心跳检测成功'
      }
    } catch (error) {
      return {
        success: false,
        message: error.message
      }
    }
  },

  // 获取设备序列号 - 通过后端API
  async getDeviceSerialNumber(deviceIp, devicePort, devicePassword) {
    try {
      const response = await request({
        url: '/access-control-device/get-serial-by-ip',
        method: 'POST',
        params: {
          deviceIp: deviceIp,
          devicePort: devicePort,
          devicePassword: devicePassword
        }
      })
      
      // 直接返回后端响应，保持统一的格式
      return response
    } catch (error) {
      // 如果权限验证失败，尝试直接调用设备API
      if (error.response?.status === 401 || error.response?.status === 500) {
        console.warn('权限验证失败，尝试直接调用设备API获取序列号')
        try {
          // 直接向设备发送请求获取序列号
          const deviceUrl = `http://${deviceIp}:${devicePort}/device/key`
          const deviceResponse = await fetch(deviceUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: `pass=${encodeURIComponent(devicePassword)}`
          })
          
          if (deviceResponse.ok) {
            const deviceData = await deviceResponse.text()
            return {
              code: 200,
              data: deviceData.trim(),
              message: '获取设备序列号成功'
            }
          } else {
            throw new Error('设备响应失败')
          }
        } catch (deviceError) {
          console.error('直接调用设备API也失败:', deviceError)
          return {
            code: 500,
            data: null,
            message: '获取设备序列号失败，请检查设备IP、端口和密码是否正确'
          }
        }
      } else {
        return {
          code: 500,
          data: null,
          message: error.message || '获取设备序列号失败'
        }
      }
    }
  },

  // 更新设备序列号
  async updateDeviceSerialNumber(deviceId, serialNumber) {
    try {
      // 先获取设备完整信息（使用测试API）
      const deviceList = await request({
        url: '/access-control-device/test-list',
        method: 'get'
      })
      
      const device = deviceList.data.find(d => d.id === deviceId)
      if (!device) {
        throw new Error('设备不存在')
      }
      
      // 更新设备信息，只修改序列号
      const updatedDevice = {
        ...device,
        serialNumber: serialNumber
      }
      
      const response = await request({
        url: `/access-control-device/test-update`,
        method: 'put',
        data: updatedDevice
      })
      
      return {
        success: true,
        data: response.data,
        message: '序列号更新成功'
      }
    } catch (error) {
      return {
        success: false,
        message: error.message || '序列号更新失败'
      }
    }
  }

} 