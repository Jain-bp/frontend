import request from '@/utils/request'

/**
 * 设备网络配置API
 */
export const deviceNetworkAPI = {
  /**
   * 配置有线网络
   * @param {number} deviceId - 设备ID
   * @param {Object} config - 网络配置
   * @param {number} config.isDHCPMod - DHCP模式：1-自动获取IP，2-静态IP配置
   * @param {string} config.ip - IP地址（静态IP模式必填）
   * @param {string} config.gateway - 网关（静态IP模式必填）
   * @param {string} config.DNS - DNS服务器（静态IP模式必填）
   * @param {string} config.subnetMask - 子网掩码（可选）
   */
  configureWiredNetwork(deviceId, config) {
    return request({
      url: `/device-network/wired/${deviceId}`,
      method: 'post',
      data: config
    })
  },

  /**
   * 配置无线网络
   * @param {number} deviceId - 设备ID
   * @param {Object} config - 无线网络配置
   * @param {Object} config.wifiMsg - WiFi配置信息
   * @param {string} config.wifiMsg.ssId - WiFi名称(SSID)
   * @param {string} config.wifiMsg.pwd - WiFi密码
   * @param {boolean} config.wifiMsg.isDHCPMod - 是否自动获取IP：true-自动获取，false-静态IP
   * @param {string} config.wifiMsg.ip - IP地址（静态IP模式必填）
   * @param {string} config.wifiMsg.gateway - 网关（静态IP模式必填）
   * @param {string} config.wifiMsg.dns - DNS服务器（静态IP模式必填）
   * @param {string} config.wifiMsg.subnetMask - 子网掩码（可选）
   */
  configureWirelessNetwork(deviceId, config) {
    return request({
      url: `/device-network/wireless/${deviceId}`,
      method: 'post',
      data: config
    })
  },

  /**
   * 获取设备网络状态
   * @param {number} deviceId - 设备ID
   */
  getNetworkStatus(deviceId) {
    return request({
      url: `/device-network/status/${deviceId}`,
      method: 'get'
    })
  },

  /**
   * 测试网络连接
   * @param {number} deviceId - 设备ID
   */
  testNetworkConnection(deviceId) {
    return request({
      url: `/device-network/test/${deviceId}`,
      method: 'post'
    })
  }
}

export default deviceNetworkAPI 