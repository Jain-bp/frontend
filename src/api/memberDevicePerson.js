import request from '@/utils/request'

/**
 * 会员设备人员查询API
 */
export default {
  /**
   * 获取会员在所有设备中的同步信息
   * @param {number} memberId 会员ID
   * @returns {Promise} API响应
   */
  getMemberDeviceSyncInfo(memberId) {
    return request({
      url: `/member-device-person/member/${memberId}/device-sync-info`,
      method: 'get'
    })
  }
} 