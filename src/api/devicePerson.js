import request from '@/utils/request'

/**
 * 设备人员管理API
 * 基于会员-设备关联的人员管理
 */
export const devicePersonAPI = {
  // ==================== 新增：会员-设备关联接口 ====================
  
  /**
   * 获取会员设备关联列表
   * @param {Object} params - 查询参数
   * @param {number} params.page - 页码
   * @param {number} params.size - 每页大小
   * @param {number} params.deviceId - 设备ID
   * @param {string} params.memberName - 会员姓名
   * @param {string} params.memberNumber - 会员编号
   * @param {number} params.faceBindingStatus - 人脸绑定状态
   */
  getMemberDeviceList(params) {
    return request({
      url: '/device-person/member-device-list',
      method: 'get',
      params
    })
  },

  /**
   * 获取设备为主的人员列表（优先从设备获取数据）
   * @param {Object} params - 查询参数
   * @param {number} params.page - 页码
   * @param {number} params.size - 每页大小
   * @param {number} params.deviceId - 设备ID
   * @param {string} params.personName - 人员姓名
   * @param {string} params.personId - 人员ID
   */
  getDevicePrimaryPersonList(params) {
    return request({
      url: '/device-person/device-primary-list',
      method: 'get',
      params
    })
  },

  /**
   * 为会员绑定人脸并注册到设备
   * @param {Object} data - 绑定数据
   * @param {number} data.memberId - 会员ID
   * @param {number} data.deviceId - 设备ID
   * @param {string} data.faceImageData - 人脸图片数据
   * @param {Object} data.permissions - 权限配置
   */
  bindFaceAndRegister(data) {
    return request({
      url: '/device-person/bind-face-and-register',
      method: 'post',
      data
    })
  },

  /**
   * 更新会员人脸信息
   * @param {Object} data - 更新数据
   * @param {number} data.memberId - 会员ID
   * @param {number} data.deviceId - 设备ID
   * @param {string} data.faceImageData - 人脸图片数据
   */
  updateMemberFace(data) {
    return request({
      url: '/device-person/update-member-face',
      method: 'post',
      data
    })
  },

  /**
   * 从设备注销会员
   * @param {Object} data - 注销数据
   * @param {number} data.memberId - 会员ID
   * @param {number} data.deviceId - 设备ID
   */
  unregisterFromDevice(data) {
    return request({
      url: '/device-person/unregister-from-device',
      method: 'post',
      data
    })
  },

  /**
   * 批量注册会员到设备
   * @param {Object} data - 批量注册数据
   * @param {Array} data.memberIds - 会员ID数组
   * @param {number} data.deviceId - 设备ID
   * @param {Object} data.defaultPermissions - 默认权限配置
   */
  batchRegisterToDevice(data) {
    return request({
      url: '/device-person/batch-register-to-device',
      method: 'post',
      data
    })
  },

  /**
   * 同步会员信息到设备
   * @param {Object} data - 同步数据
   * @param {number} data.memberId - 会员ID
   * @param {number} data.deviceId - 设备ID
   */
  syncMemberToDevice(data) {
    return request({
      url: '/device-person/sync-member-to-device',
      method: 'post',
      data
    })
  },

  /**
   * 获取会员在指定设备中的注册状态
   * @param {number} memberId - 会员ID
   * @param {number} deviceId - 设备ID
   */
  getMemberDeviceStatus(memberId, deviceId) {
    return request({
      url: '/device-person/member-device-status',
      method: 'get',
      params: { memberId, deviceId }
    })
  },

  /**
   * 获取设备中所有已注册的会员信息
   * @param {number} deviceId - 设备ID
   */
  getRegisteredMembers(deviceId) {
    return request({
      url: '/device-person/device-registered-members',
      method: 'get',
      params: { deviceId }
    })
  },

  /**
   * 检查会员是否需要同步到设备
   * @param {number} memberId - 会员ID
   * @param {number} deviceId - 设备ID
   */
  checkMemberSyncStatus(memberId, deviceId) {
    return request({
      url: '/device-person/check-member-sync-status',
      method: 'get',
      params: { memberId, deviceId }
    })
  },

  /**
   * 获取会员人脸绑定历史
   * @param {number} memberId - 会员ID
   */
  getMemberFaceBindingHistory(memberId) {
    return request({
      url: '/device-person/member-face-binding-history',
      method: 'get',
      params: { memberId }
    })
  },

  /**
   * 更新会员在设备中的权限配置
   * @param {Object} data - 权限数据
   * @param {number} data.memberId - 会员ID
   * @param {number} data.deviceId - 设备ID
   * @param {Object} data.permissions - 权限配置
   */
  updateMemberDevicePermissions(data) {
    return request({
      url: '/device-person/update-member-device-permissions',
      method: 'put',
      data
    })
  },

  /**
   * 获取统计信息
   * @param {number} deviceId - 设备ID（可选）
   */
  getStatistics(deviceId) {
    return request({
      url: '/device-person/statistics',
      method: 'get',
      params: { deviceId }
    })
  },

  /**
   * 获取设备列表
   */
  getDeviceList() {
    return request({
      url: '/device-person/devices',
      method: 'get'
    })
  },

  /**
   * 获取会员列表
   * @param {Object} params - 查询参数
   * @param {number} params.page - 页码
   * @param {number} params.size - 每页大小
   * @param {string} params.memberName - 会员姓名
   * @param {string} params.memberNumber - 会员编号
   */
  getMemberList(params) {
    return request({
      url: '/device-person/members',
      method: 'get',
      params
    })
  },

  // ==================== 兼容旧接口 ====================

  /**
   * 从设备查询人员信息
   * @param {number} deviceId - 设备ID
   * @param {string} personId - 人员ID（可选）
   */
  queryFromDevice(deviceId, personId) {
    return request({
      url: '/device-person/query-from-device',
      method: 'get',
      params: { deviceId, personId }
    })
  },

  /**
   * 获取设备人员列表（从设备查询）
   * @param {number} deviceId - 设备ID
   */
  getDevicePersonList(deviceId) {
    return request({
      url: '/device-person/list-from-device',
      method: 'get',
      params: { deviceId }
    })
  },

  /**
   * 获取设备人员列表（数据库）
   * @param {Object} params - 查询参数
   */
  getDevicePersonListDB(params) {
    return request({
      url: '/device-person/list',
      method: 'get',
      params
    })
  },

  /**
   * 新增设备人员
   * @param {Object} data - 设备人员数据
   */
  createDevicePerson(data) {
    return request({
      url: '/device-person',
      method: 'post',
      data
    })
  },

  /**
   * 更新设备人员
   * @param {number} id - 设备人员ID
   * @param {Object} data - 更新数据
   */
  updateDevicePerson(id, data) {
    return request({
      url: `/device-person/${id}`,
      method: 'put',
      data
    })
  },

  /**
   * 删除设备人员
   * @param {number} id - 设备人员ID
   */
  deleteDevicePerson(id) {
    return request({
      url: `/device-person/${id}`,
      method: 'delete'
    })
  },

  /**
   * 获取设备人员详情
   * @param {number} id - 设备人员ID
   */
  getDevicePersonById(id) {
    return request({
      url: `/device-person/${id}`,
      method: 'get'
    })
  },

  /**
   * 批量删除设备人员
   * @param {Array} ids - 设备人员ID数组
   */
  batchDeleteDevicePerson(ids) {
    return request({
      url: '/device-person/batch',
      method: 'delete',
      data: ids
    })
  },

  /**
   * 批量同步设备人员到设备
   * @param {Array} ids - 设备人员ID数组
   */
  batchSyncDevicePerson(ids) {
    return request({
      url: '/device-person/batch-sync',
      method: 'post',
      data: ids
    })
  },

  /**
   * 检查会员同步状态
   * @param {number} memberId - 会员ID
   * @param {number} deviceId - 设备ID
   */
  checkMemberSyncStatus(memberId, deviceId) {
    return request({
      url: '/device-person/check-member-sync-status',
      method: 'get',
      params: { memberId, deviceId }
    })
  },

  /**
   * 批量修复会员设备状态不一致问题
   * @param {Object} data - 修复数据
   * @param {number} data.deviceId - 设备ID
   */
  batchFixMemberDeviceStatus(data) {
    return request({
      url: '/device-person/batch-fix-member-device-status',
      method: 'post',
      data
    })
  },

  /**
   * 检查并修复单个会员的设备状态
   * @param {Object} data - 修复数据
   * @param {number} data.memberId - 会员ID
   * @param {number} data.deviceId - 设备ID
   */
  fixMemberDeviceStatus(data) {
    return request({
      url: '/device-person/fix-member-device-status',
      method: 'post',
      data
    })
  },

  // 获取设备为主的人员列表（优先从设备获取数据）
  getDevicePrimaryPersonList: (params) => {
    return request({
      url: '/device-person/device-primary-list',
      method: 'get',
      params
    })
  },
} 