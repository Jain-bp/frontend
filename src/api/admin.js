import request from '@/utils/request'

/**
 * 分页查询管理员列表
 */
export function getAdminPage(params) {
  return request({
    url: '/admin/page',
    method: 'get',
    params
  })
}

/**
 * 根据ID查询管理员详情
 */
export function getAdminById(id) {
  return request({
    url: `/admin/${id}`,
    method: 'get'
  })
}

/**
 * 创建管理员
 */
export function createAdmin(data) {
  return request({
    url: '/admin',
    method: 'post',
    data
  })
}

/**
 * 更新管理员信息
 */
export function updateAdmin(id, data) {
  return request({
    url: `/admin/${id}`,
    method: 'put',
    data
  })
}

/**
 * 删除管理员
 */
export function deleteAdmin(id) {
  return request({
    url: `/admin/${id}`,
    method: 'delete'
  })
}

/**
 * 批量删除管理员
 */
export function batchDeleteAdmin(ids) {
  return request({
    url: '/admin/batch',
    method: 'delete',
    data: { ids }
  })
}

/**
 * 重置密码
 */
export function resetPassword(id, newPassword) {
  return request({
    url: `/admin/${id}/reset-password`,
    method: 'post',
    data: { newPassword }
  })
}

/**
 * 启用/禁用管理员
 */
export function toggleAdminStatus(id) {
  return request({
    url: `/admin/${id}/toggle-status`,
    method: 'post'
  })
}

/**
 * 统计管理员数量
 */
export function countAdmins(status) {
  return request({
    url: '/admin/count',
    method: 'get',
    params: { status }
  })
} 