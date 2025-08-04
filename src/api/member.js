import request from '@/utils/request'

// 会员管理API
export const memberApi = {
  // 分页查询会员列表
  getPage(params) {
    return request({
      url: '/member/page',
      method: 'get',
      params
    })
  },

  // 根据ID获取会员详情
  getById(id) {
    return request({
      url: `/member/${id}`,
      method: 'get'
    })
  },

  // 根据会员编号查找会员
  getByMemberNumber(memberNumber) {
    return request({
      url: `/member/member-number/${memberNumber}`,
      method: 'get'
    })
  },

  // 根据手机号查找会员
  getByPhone(phone) {
    return request({
      url: `/member/phone/${phone}`,
      method: 'get'
    })
  },

  // 新增会员
  create(data) {
    return request({
      url: '/member',
      method: 'post',
      data
    })
  },

  // 新增会员（支持人脸照片上传）
  createWithFace(data, faceImage) {
    const formData = new FormData()
    formData.append('name', data.name)
    formData.append('phone', data.phone)
    formData.append('gender', data.gender)
    if (data.idCard) formData.append('idCard', data.idCard)
    if (data.emergencyContact) formData.append('emergencyContact', data.emergencyContact)
    if (data.emergencyPhone) formData.append('emergencyPhone', data.emergencyPhone)
    if (faceImage) formData.append('faceImage', faceImage)

    return request({
      url: '/member/with-face',
      method: 'post',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },

  // 更新会员信息
  update(id, data) {
    return request({
      url: `/member/${id}`,
      method: 'put',
      data
    })
  },

  // 删除会员
  delete(id) {
    return request({
      url: `/member/${id}`,
      method: 'delete'
    })
  },

  // 批量删除会员
  deleteBatch(ids) {
    return request({
      url: '/member/batch',
      method: 'delete',
      data: ids
    })
  },

  // 更新会员状态
  updateStatus(id, status) {
    return request({
      url: `/member/${id}/status`,
      method: 'put',
      params: { status }
    })
  },

  // 会员充值
  recharge(id, data) {
    return request({
      url: `/member/${id}/recharge`,
      method: 'post',
      data
    })
  },

  // 会员签到
  checkin(id) {
    return request({
      url: `/member/${id}/checkin`,
      method: 'post'
    })
  },

  // 获取会员统计信息
  getStats() {
    return request({
      url: '/member/stats',
      method: 'get'
    })
  },

  // 获取即将过期的会员
  getExpiringMembers(days = 7) {
    return request({
      url: '/member/expiring',
      method: 'get',
      params: { days }
    })
  },

  // 导出会员数据
  exportMembers() {
    return request({
      url: '/member/export',
      method: 'get'
    })
  },

  // 绑定人脸信息
  bindFace(memberId, imageFile) {
    const formData = new FormData()
    formData.append('memberId', memberId)
    formData.append('image', imageFile)
    
    return request({
      url: '/member/bind-face',
      method: 'post',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },



  // 删除人脸信息
  deleteFace(memberId) {
    return request({
      url: `/member/${memberId}/face`,
      method: 'delete'
    })
  },

  // 检查是否已绑定人脸信息
  hasFace(memberId) {
    return request({
      url: `/member/${memberId}/has-face`,
      method: 'get'
    })
  },

  // 人脸识别
  faceRecognition(imageFile) {
    const formData = new FormData()
    formData.append('image', imageFile)
    
    return request({
      url: '/member/face-recognition',
      method: 'post',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },

  // 获取人脸Base64数据
  getFaceBase64(memberId) {
    return request({
      url: `/member/${memberId}/face-base64`,
      method: 'get'
    })
  },

  // 获取人脸缩略图
  getFaceThumbnail(memberId) {
    return request({
      url: `/member/${memberId}/face-thumbnail`,
      method: 'get'
    })
  },

  // 同步人脸到设备
  syncFaceToDevices(memberId) {
    return request({
      url: `/member/${memberId}/sync-face-to-devices`,
      method: 'post'
    })
  },

  // 从设备删除人脸
  deleteFaceFromDevices(memberId) {
    return request({
      url: `/member/${memberId}/face-from-devices`,
      method: 'delete'
    })
  }
}