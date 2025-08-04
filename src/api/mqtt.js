import request from '@/utils/request'

// MQTT管理API

/**
 * 获取MQTT连接状态
 */
export function getMqttConnectionStatus() {
  return request({
    url: '/mqtt/management/connection/status',
    method: 'get'
  })
}

/**
 * 获取MQTT消息处理统计信息
 */
export function getMqttStats() {
  return request({
    url: '/mqtt/management/stats',
    method: 'get'
  })
}

/**
 * 清理MQTT消息处理缓存
 */
export function clearMqttCache() {
  return request({
    url: '/mqtt/management/cache/clear',
    method: 'post'
  })
}

/**
 * 手动触发MQTT消息缓存清理
 */
export function manualMqttCleanup() {
  return request({
    url: '/mqtt/management/cache/cleanup',
    method: 'post'
  })
}

/**
 * 发布MQTT消息
 */
export function publishMqttMessage(data) {
  return request({
    url: '/mqtt/management/publish',
    method: 'post',
    data
  })
}

/**
 * 订阅MQTT主题
 */
export function subscribeMqttTopic(data) {
  return request({
    url: '/mqtt/management/subscribe',
    method: 'post',
    data
  })
}

/**
 * 取消订阅MQTT主题
 */
export function unsubscribeMqttTopic(data) {
  return request({
    url: '/mqtt/management/unsubscribe',
    method: 'post',
    data
  })
}

/**
 * 获取活跃的MQTT订阅列表
 */
export function getMqttSubscriptions() {
  return request({
    url: '/mqtt/management/subscriptions',
    method: 'get'
  })
}

/**
 * 获取MQTT消息历史记录
 */
export function getMqttMessageHistory(params) {
  return request({
    url: '/mqtt/management/messages/history',
    method: 'get',
    params
  })
}

/**
 * 获取设备在线状态
 */
export function getDeviceOnlineStatus() {
  return request({
    url: '/mqtt/management/devices/online',
    method: 'get'
  })
}

/**
 * 重置MQTT连接
 */
export function resetMqttConnection() {
  return request({
    url: '/mqtt/connection/reset',
    method: 'post'
  })
}

/**
 * 清空MQTT消息历史
 */
export function clearMqttMessageHistory() {
  return request({
    url: '/mqtt/management/messages/clear',
    method: 'post'
  })
} 