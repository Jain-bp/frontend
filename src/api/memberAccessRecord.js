import request from '@/utils/request'

const memberAccessRecordAPI = {
  // 获取会员进出记录列表
  getMemberAccessRecords(params) {
    return request({
      url: '/member-access-record/list',
      method: 'get',
      params
    })
  },

  // 获取会员进出统计
  getMemberAccessStatistics(params) {
    return request({
      url: '/member-access-record/statistics',
      method: 'get',
      params
    })
  },

  // 获取今日进出记录
  getTodayAccessRecords(params) {
    return request({
      url: '/member-access-record/today',
      method: 'get',
      params
    })
  },

  // 获取会员计费记录
  getMemberBillingRecords(params) {
    return request({
      url: '/member-access-record/billing',
      method: 'get',
      params
    })
  }
}

export default memberAccessRecordAPI 