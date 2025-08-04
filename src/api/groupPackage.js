import request from '@/utils/request'

// 团包套餐管理API

/**
 * 分页查询团包套餐
 */
export const getPage = (params) => {
  return request({
    url: '/group-package/page',
    method: 'get',
    params
  })
}

/**
 * 根据类型查询团包套餐
 */
export const getByType = (packageType) => {
  return request({
    url: `/group-package/type/${packageType}`,
    method: 'get'
  })
}

/**
 * 获取推荐团包套餐
 */
export const getRecommended = () => {
  return request({
    url: '/group-package/recommended',
    method: 'get'
  })
}

/**
 * 根据ID查询团包套餐
 */
export const getById = (id) => {
  return request({
    url: `/group-package/${id}`,
    method: 'get'
  })
}

/**
 * 创建团包套餐
 */
export const create = (data) => {
  return request({
    url: '/group-package',
    method: 'post',
    data
  })
}

/**
 * 更新团包套餐
 */
export const update = (id, data) => {
  return request({
    url: `/group-package/${id}`,
    method: 'put',
    data
  })
}

/**
 * 删除团包套餐
 */
export const remove = (id) => {
  return request({
    url: `/group-package/${id}`,
    method: 'delete'
  })
}

// 用户团包管理API

/**
 * 购买团包
 */
export const purchaseGroupPackage = (memberId, groupPackageId) => {
  return request({
    url: '/member-group-package/purchase',
    method: 'post',
    data: {
      memberId,
      groupPackageId
    }
  })
}

/**
 * 获取用户的团包列表
 */
export const getMemberGroupPackages = (memberId) => {
  return request({
    url: `/member-group-package/member/${memberId}`,
    method: 'get'
  })
}

/**
 * 生成分享链接
 */
export const generateShareUrl = (memberGroupPackageId, memberId) => {
  return request({
    url: '/member-group-package/share',
    method: 'post',
    data: {
      memberGroupPackageId,
      memberId
    }
  })
}

/**
 * 通过分享链接绑定团包
 */
export const bindGroupPackageByShare = (shareToken, memberId) => {
  return request({
    url: '/member-group-package/bind',
    method: 'post',
    data: {
      shareToken,
      memberId
    }
  })
}

/**
 * 获取团包详情
 */
export const getGroupPackageDetail = (memberGroupPackageId, memberId) => {
  return request({
    url: `/member-group-package/detail/${memberGroupPackageId}`,
    method: 'get',
    params: {
      memberId
    }
  })
}

/**
 * 获取团包成员列表
 */
export const getGroupPackageMembers = (memberGroupPackageId) => {
  return request({
    url: `/member-group-package/members/${memberGroupPackageId}`,
    method: 'get'
  })
}

/**
 * 使用团包
 */
export const useGroupPackage = (memberGroupPackageId, memberId, usageType, usageValue, description) => {
  return request({
    url: '/member-group-package/use',
    method: 'post',
    data: {
      memberGroupPackageId,
      memberId,
      usageType,
      usageValue,
      description
    }
  })
}

/**
 * 检查团包是否有效
 */
export const isGroupPackageValid = (memberGroupPackageId) => {
  return request({
    url: `/member-group-package/valid/${memberGroupPackageId}`,
    method: 'get'
  })
}

/**
 * 更新团包状态
 */
export const updateGroupPackageStatus = () => {
  return request({
    url: '/member-group-package/update-status',
    method: 'post'
  })
} 