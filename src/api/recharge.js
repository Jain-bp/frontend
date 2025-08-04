import request from '@/utils/request'

// 充值记录API
export const rechargeApi = {
  // 分页查询充值记录
  getPage(params) {
    return request({
      url: '/recharge/page',
      method: 'get',
      params
    })
  },

  // 根据ID获取充值记录详情
  getById(id) {
    return request({
      url: `/recharge/${id}`,
      method: 'get'
    })
  },

  // 根据会员ID获取充值记录
  getByMemberId(memberId) {
    return request({
      url: `/recharge/member/${memberId}`,
      method: 'get'
    })
  },

  // 创建充值记录
  create(data) {
    return request({
      url: '/recharge',
      method: 'post',
      data
    })
  },

  // 退款
  refund(id) {
    return request({
      url: `/recharge/${id}/refund`,
      method: 'post'
    })
  },

  // 获取收入统计
  getRevenueStats() {
    return request({
      url: '/recharge/revenue-stats',
      method: 'get'
    })
  },

  // 获取充值类型统计
  getTypeStats() {
    return request({
      url: '/recharge/type-stats',
      method: 'get'
    })
  },

  // 获取近期充值趋势
  getTrend(days = 30) {
    return request({
      url: '/recharge/trend',
      method: 'get',
      params: { days }
    })
  }
} 