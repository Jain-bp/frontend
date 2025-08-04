import request from '@/utils/request'

// 充值套餐API
export const rechargePackageApi = {
  // 分页查询充值套餐
  getPage(params) {
    return request({
      url: '/recharge-package/page',
      method: 'get',
      params
    })
  },

  // 根据ID获取套餐详情
  getById(id) {
    return request({
      url: `/recharge-package/${id}`,
      method: 'get'
    })
  },

  // 创建充值套餐
  create(data) {
    return request({
      url: '/recharge-package',
      method: 'post',
      data
    })
  },

  // 更新充值套餐
  update(id, data) {
    return request({
      url: `/recharge-package/${id}`,
      method: 'put',
      data
    })
  },

  // 删除充值套餐
  delete(id) {
    return request({
      url: `/recharge-package/${id}`,
      method: 'delete'
    })
  },

  // 启用/禁用套餐
  toggleStatus(id, status) {
    return request({
      url: `/recharge-package/${id}/status`,
      method: 'put',
      params: { status }
    })
  },

  // 获取小程序端套餐列表
  getMiniprogramPackages(type) {
    return request({
      url: '/recharge-package/miniprogram',
      method: 'get',
      params: type ? { type } : {}
    })
  },

  // 获取推荐套餐
  getRecommended(platform = 'MINIPROGRAM') {
    return request({
      url: '/recharge-package/recommended',
      method: 'get',
      params: { platform }
    })
  },

  // 获取热门套餐
  getPopular(platform = 'MINIPROGRAM') {
    return request({
      url: '/recharge-package/popular',
      method: 'get',
      params: { platform }
    })
  },

  // 验证套餐有效性
  validatePackage(id) {
    return request({
      url: `/recharge-package/${id}/validate`,
      method: 'get'
    })
  }
} 