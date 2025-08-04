import request from '@/utils/request'

/**
 * 人脸识别设备API服务
 */
class FaceDeviceAPI {
  constructor() {
    this.devices = [] // 设备列表
    this.initialized = false
  }

  // 初始化设备配置
  async initialize() {
    if (this.initialized) return
    
    try {
      // 从后端获取设备配置
      const response = await request({
        url: '/access-control-device/enabled',
        method: 'GET'
      })
      
      if (response.data && response.data.length > 0) {
        this.devices = response.data.map(device => ({
          id: device.id,
          ip: device.deviceIp,
          port: device.devicePort,
          password: device.devicePassword,
          serialNumber: device.serialNumber
        }))
        this.initialized = true
      }
    } catch (error) {
      console.error('初始化设备配置失败:', error)
    }
  }

  // 获取设备信息
  getDevice(deviceId) {
    return this.devices.find(d => d.id === deviceId)
  }

  // 获取设备密码
  getDevicePassword(deviceId) {
    const device = this.getDevice(deviceId)
    return device ? device.password : null
  }

  // 创建设备请求对象
  createDeviceRequest(deviceId) {
    const device = this.getDevice(deviceId)
    if (!device) {
      throw new Error(`设备不存在: ${deviceId}`)
    }
    
    const baseURL = `http://${device.ip}:${device.port}`
    
    return {
      post: (url, data) => {
        return request({
          url: baseURL + url,
          method: 'POST',
          data,
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        })
      },
      get: (url) => {
        return request({
          url: baseURL + url,
          method: 'GET'
        })
      }
    }
  }

  // 对象转URL编码
  objectToUrlEncoded(obj) {
    const params = new URLSearchParams()
    for (const key in obj) {
      if (obj[key] !== null && obj[key] !== undefined) {
        params.append(key, obj[key])
      }
    }
    return params.toString()
  }

  // 测试设备连接
  async testDeviceConnection(deviceId) {
    await this.initialize()
    
    const request = this.createDeviceRequest(deviceId)
    const password = this.getDevicePassword(deviceId)
    
    const data = this.objectToUrlEncoded({
      pass: password
    })
    
    try {
      const response = await request.post('/device/info', data)
      return response.data
    } catch (error) {
      throw new Error(`测试设备连接失败: ${error.message}`)
    }
  }

  // 获取设备序列号
  async getDeviceKey(deviceId) {
    await this.initialize()
    
    const request = this.createDeviceRequest(deviceId)
    const password = this.getDevicePassword(deviceId)
    
    const data = this.objectToUrlEncoded({
      pass: password
    })
    
    try {
      const response = await request.post('/device/key', data)
      return response.data
    } catch (error) {
      throw new Error(`获取设备序列号失败: ${error.message}`)
    }
  }

  // 设备心跳
  async deviceHeartbeat(deviceId) {
    await this.initialize()
    
    const request = this.createDeviceRequest(deviceId)
    const password = this.getDevicePassword(deviceId)
    
    const data = this.objectToUrlEncoded({
      pass: password
    })
    
    try {
      const response = await request.post('/device/heartbeat', data)
      return response.data
    } catch (error) {
      throw new Error(`设备心跳失败: ${error.message}`)
    }
  }

  // 人员注册
  async registerPerson(deviceId, personData) {
    await this.initialize()
    
    const request = this.createDeviceRequest(deviceId)
    const password = this.getDevicePassword(deviceId)
    
    const data = this.objectToUrlEncoded({
      pass: password,
      person: JSON.stringify(personData.person),
      face1: personData.face1 ? JSON.stringify(personData.face1) : null,
      face2: personData.face2 ? JSON.stringify(personData.face2) : null,
      face3: personData.face3 ? JSON.stringify(personData.face3) : null
    })
    
    try {
      const response = await request.post('/person/create', data)
      return response.data
    } catch (error) {
      throw new Error(`人员注册失败: ${error.message}`)
    }
  }

  // 人员删除
  async deletePerson(deviceId, personId) {
    await this.initialize()
    
    const request = this.createDeviceRequest(deviceId)
    const password = this.getDevicePassword(deviceId)
    
    const data = this.objectToUrlEncoded({
      pass: password,
      id: personId
    })
    
    try {
      const response = await request.post('/person/delete', data)
      return response.data
    } catch (error) {
      throw new Error(`人员删除失败: ${error.message}`)
    }
  }


  // 重启设备
  async restartDevice(deviceId) {
    await this.initialize()
    
    const request = this.createDeviceRequest(deviceId)
    const password = this.getDevicePassword(deviceId)
    
    const data = this.objectToUrlEncoded({
      pass: password
    })
    
    try {
      const response = await request.post('/device/restart', data)
      return response.data
    } catch (error) {
      throw new Error(`重启设备失败: ${error.message}`)
    }
  }

  // 同步人员到所有设备
  async syncPersonToAllDevices(memberId, faceBase64, memberInfo = {}) {
    await this.initialize()
    
    if (!this.devices || this.devices.length === 0) {
      throw new Error('没有可用的设备')
    }
    
    if (!faceBase64) {
      throw new Error('人脸数据不能为空')
    }
    
    const results = []
    
    for (const device of this.devices) {
      try {
        const request = this.createDeviceRequest(device.id)
        
        // 构建人员数据
        const personData = {
          person: {
            id: memberId.toString(),
            name: memberInfo.name || `会员${memberId}`,
            idcardNum: memberInfo.cardNumber || memberId.toString(),
            iDNumber: memberInfo.cardNumber || '',
            phone: memberInfo.tag || '',
            tag: memberInfo.tag || '健身房会员',
            password: '',
            qrCode: '',
            facePermission: 2,
            idCardPermission: 2,
            iDNumberPermission: 2,
            passwordPermission: 2,
            qrCodePermission: 2
          },
          face1: {
            id: memberId.toString(),
            imgBase64: faceBase64,
            isEasyWay: false
          }
        }
        
        const data = this.objectToUrlEncoded({
          pass: device.password,
          person: JSON.stringify(personData.person),
          face1: JSON.stringify(personData.face1)
        })
        
        const response = await request.post('/person/create', data)
        
        results.push({
          deviceId: device.id,
          deviceName: `设备${device.id}`,
          success: true,
          message: '同步成功',
          data: response.data
        })
        
      } catch (error) {
        results.push({
          deviceId: device.id,
          deviceName: `设备${device.id}`,
          success: false,
          message: error.message,
          data: null
        })
      }
    }
    
    return results
  }
}

// 导出单例实例
export const faceDeviceAPI = new FaceDeviceAPI()
export default faceDeviceAPI 