import request from '@/utils/request'

// 小程序配置相关API

// 轮播图管理
export function getBanners() {
  return request({
    url: '/miniprogram-config/banners',
    method: 'get'
  })
}

export function saveBanner(data) {
  return request({
    url: '/miniprogram-config/banner',
    method: data.id ? 'put' : 'post',
    data
  })
}

export function deleteBanner(id) {
  return request({
    url: `/miniprogram-config/banner/${id}`,
    method: 'delete'
  })
}

export function updateBannerStatus(id, enabled) {
  return request({
    url: `/miniprogram-config/banner/${id}/status`,
    method: 'put',
    data: { enabled }
  })
}

// 场馆信息管理
export function getGymInfo() {
  return request({
    url: '/miniprogram-config/gym-info',
    method: 'get'
  })
}

export function saveGymInfo(data) {
  return request({
    url: '/miniprogram-config/gym-info',
    method: 'put',
    data
  })
}

// 充值优惠管理
export function getRechargePromotions() {
  return request({
    url: '/miniprogram-config/recharge-promotions',
    method: 'get'
  })
}

export function saveRechargePromotion(data) {
  return request({
    url: '/miniprogram-config/recharge-promotion',
    method: data.id ? 'put' : 'post',
    data
  })
}

export function deleteRechargePromotion(id) {
  return request({
    url: `/miniprogram-config/recharge-promotion/${id}`,
    method: 'delete'
  })
}

export function updatePromotionStatus(id, enabled) {
  return request({
    url: `/miniprogram-config/recharge-promotion/${id}/status`,
    method: 'put',
    data: { enabled }
  })
}

// 会员卡管理
export function getMembershipCards() {
  return request({
    url: '/miniprogram-config/membership-cards',
    method: 'get'
  })
}

export function saveMembershipCard(data) {
  return request({
    url: '/miniprogram-config/membership-card',
    method: data.id ? 'put' : 'post',
    data
  })
}

export function deleteMembershipCard(id) {
  return request({
    url: `/miniprogram-config/membership-card/${id}`,
    method: 'delete'
  })
}

export function updateMembershipCardStatus(id, enabled) {
  return request({
    url: `/miniprogram-config/membership-card/${id}/status`,
    method: 'put',
    data: { enabled }
  })
}

export function updateMembershipCardRecommend(id, isRecommended) {
  return request({
    url: `/miniprogram-config/membership-card/${id}/recommend`,
    method: 'put',
    data: { isRecommended }
  })
}

// 私教卡管理
export function getPersonalTrainingCards() {
  return request({
    url: '/miniprogram-config/personal-training-cards',
    method: 'get'
  })
}

export function savePersonalTrainingCard(data) {
  return request({
    url: '/miniprogram-config/personal-training-card',
    method: data.id ? 'put' : 'post',
    data
  })
}

export function deletePersonalTrainingCard(id) {
  return request({
    url: `/miniprogram-config/personal-training-card/${id}`,
    method: 'delete'
  })
}

export function updatePersonalTrainingCardStatus(id, enabled) {
  return request({
    url: `/miniprogram-config/personal-training-card/${id}/status`,
    method: 'put',
    data: { enabled }
  })
}

// 教练信息管理
export function getTrainers() {
  return request({
    url: '/miniprogram-config/trainers',
    method: 'get'
  })
}

export function saveTrainer(data) {
  return request({
    url: '/miniprogram-config/trainer',
    method: data.id ? 'put' : 'post',
    data
  })
}

export function deleteTrainer(id) {
  return request({
    url: `/miniprogram-config/trainer/${id}`,
    method: 'delete'
  })
}

export function updateTrainerStatus(id, enabled) {
  return request({
    url: `/miniprogram-config/trainer/${id}/status`,
    method: 'put',
    data: { enabled }
  })
}

export function updateTrainerFeatured(id, isFeatured) {
  return request({
    url: `/miniprogram-config/trainer/${id}/featured`,
    method: 'put',
    data: { isFeatured }
  })
}

// 批量获取配置
export function getHomePageConfig() {
  return request({
    url: '/miniprogram-config/home-config',
    method: 'get'
  })
}

export function getRechargePageConfig() {
  return request({
    url: '/miniprogram-config/recharge-config',
    method: 'get'
  })
} 