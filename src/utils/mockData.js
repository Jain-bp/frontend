// 模拟数据文件 - 用于开发环境测试

export const mockDeviceList = [
  // 设备列表为空，实际数据从后端获取
]

export const mockMemberAccessRecords = [
  // 会员进出记录为空，实际数据从后端获取
]

export const mockCallbackStats = {
  totalDevices: 0,
  configuredDevices: 0,
  todayCallbacks: 0,
  successRate: 0,
  totalCallbacks: 0,
  faceRecognitionCount: 0,
  testCallbackCount: 0
}

export const mockRecentLogs = [
  // 最近日志为空，实际数据从后端获取
]

// 模拟API响应
export const mockApiResponse = {
  success: (data) => ({
    code: 200,
    success: true,
    data: data,
    message: '操作成功'
  }),
  error: (message) => ({
    code: 500,
    success: false,
    data: null,
    message: message || '操作失败'
  })
}

// 模拟分页数据
export const mockPaginatedData = (data, page = 1, size = 10) => {
  const startIndex = (page - 1) * size
  const endIndex = startIndex + size
  const items = data.slice(startIndex, endIndex)
  
  return {
    records: items,
    total: data.length,
    pages: Math.ceil(data.length / size),
    current: page,
    size: size
  }
} 