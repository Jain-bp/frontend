import request from '@/utils/request'

/**
 * 会员多卡类型管理API
 */
export const memberCardApi = {
  /**
   * 获取会员卡状态详情
   */
  getCardStatus(memberId) {
    return request({
      url: `/member-card/${memberId}/status`,
      method: 'get'
    })
  },

  /**
   * 获取会员当前有效的卡类型
   */
  getValidCardTypes(memberId) {
    return request({
      url: `/member-card/${memberId}/valid-cards`,
      method: 'get'
    })
  },

  /**
   * 获取会员当前优先使用的卡类型
   */
  getPriorityCardType(memberId) {
    return request({
      url: `/member-card/${memberId}/priority-card`,
      method: 'get'
    })
  },

  /**
   * 会员使用卡（签到/消费）
   */
  useCard(memberId, data) {
    return request({
      url: `/member-card/${memberId}/use`,
      method: 'post',
      data
    })
  },

  /**
   * 充值指定类型的卡
   */
  rechargeCard(memberId, data) {
    return request({
      url: `/member-card/${memberId}/recharge`,
      method: 'post',
      data
    })
  },

  /**
   * 获取会员卡使用记录
   */
  getUsageLog(memberId, limit = 20) {
    return request({
      url: `/member-card/${memberId}/usage-log`,
      method: 'get',
      params: { limit }
    })
  },

  /**
   * 检查会员是否有可用的卡
   */
  hasValidCard(memberId) {
    return request({
      url: `/member-card/${memberId}/has-valid-card`,
      method: 'get'
    })
  },

  /**
   * 获取会员卡到期提醒信息
   */
  getExpiryWarnings(memberId) {
    return request({
      url: `/member-card/${memberId}/expiry-warnings`,
      method: 'get'
    })
  },

  /**
   * 批量更新过期卡状态
   */
  updateExpiredCards() {
    return request({
      url: '/member-card/update-expired',
      method: 'post'
    })
  }
} 