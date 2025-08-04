import { useAuthStore } from '@/stores/auth'

/**
 * 权限配置
 */
const ROLE_PERMISSIONS = {
  SUPER_ADMIN: [
    'admin:create', 'admin:update', 'admin:delete', 'admin:view', 
    'admin:reset-password', 'admin:toggle-status',
    'member:*', 'recharge:*', 'statistics:*', 'fitness:*',
    'device:*'
  ],
  ADMIN: [
    'admin:view', 'admin:update',
    'member:*', 'recharge:*', 'statistics:view', 'fitness:*',
    'device:*'
  ],
  STAFF: [
    'member:view', 'member:create', 'member:update',
    'recharge:view', 'recharge:create', 'fitness:view',
    'device:view'
  ]
}

/**
 * 检查用户是否有指定权限
 * @param {string} permission 权限代码
 * @returns {boolean} 是否有权限
 */
export function hasPermission(permission) {
  const authStore = useAuthStore()
  const userRole = authStore.userInfo?.role
  
  if (!userRole) {
    return false
  }
  
  const permissions = ROLE_PERMISSIONS[userRole] || []
  
  // 检查通配符权限
  const [module, action] = permission.split(':')
  if (permissions.includes(`${module}:*`)) {
    return true
  }
  
  return permissions.includes(permission)
}

/**
 * 检查用户是否有任一权限
 * @param {string[]} permissions 权限列表
 * @returns {boolean} 是否有任一权限
 */
export function hasAnyPermission(permissions) {
  return permissions.some(permission => hasPermission(permission))
}

/**
 * 检查用户是否有所有权限
 * @param {string[]} permissions 权限列表
 * @returns {boolean} 是否有所有权限
 */
export function hasAllPermissions(permissions) {
  return permissions.every(permission => hasPermission(permission))
}

/**
 * 检查是否可以管理指定角色的用户
 * @param {string} targetRole 目标角色
 * @returns {boolean} 是否可以管理
 */
export function canManageRole(targetRole) {
  const authStore = useAuthStore()
  const operatorRole = authStore.userInfo?.role
  
  // 超级管理员可以管理所有角色
  if (operatorRole === 'SUPER_ADMIN') {
    return true
  }
  
  // 管理员不能管理超级管理员和其他管理员
  if (operatorRole === 'ADMIN') {
    return targetRole === 'STAFF'
  }
  
  // 员工不能管理任何人
  return false
}

/**
 * 获取用户可以创建的角色列表
 * @returns {Array} 角色列表
 */
export function getCreatableRoles() {
  const authStore = useAuthStore()
  const userRole = authStore.userInfo?.role
  
  const roleOptions = [
    { label: '超级管理员', value: 'SUPER_ADMIN' },
    { label: '管理员', value: 'ADMIN' },
    { label: '员工', value: 'STAFF' }
  ]
  
  if (userRole === 'SUPER_ADMIN') {
    return roleOptions
  } else if (userRole === 'ADMIN') {
    return roleOptions.filter(role => role.value === 'STAFF')
  } else {
    return []
  }
}

/**
 * 权限指令 - 用于v-permission
 */
export const permissionDirective = {
  mounted(el, binding) {
    const { value } = binding
    
    if (value) {
      const hasAuth = Array.isArray(value) 
        ? hasAnyPermission(value) 
        : hasPermission(value)
      
      if (!hasAuth) {
        el.style.display = 'none'
      }
    }
  },
  
  updated(el, binding) {
    const { value } = binding
    
    if (value) {
      const hasAuth = Array.isArray(value) 
        ? hasAnyPermission(value) 
        : hasPermission(value)
      
      el.style.display = hasAuth ? '' : 'none'
    }
  }
} 