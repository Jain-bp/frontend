/**
 * MQTT消息历史记录管理服务
 * 用于存储和管理MQTT消息历史
 */

class MessageHistoryService {
  constructor() {
    this.maxHistorySize = 1000 // 最大历史记录数
    this.messages = [] // 消息历史
    this.filters = {
      topic: '',
      type: '',
      startTime: null,
      endTime: null
    }
    this.storageKey = 'mqtt_message_history'
    this.loadFromStorage()
  }

  /**
   * 添加消息到历史记录
   */
  addMessage(message) {
    const historyMessage = {
      id: this.generateId(),
      topic: message.topic,
      payload: message.payload,
      type: message.type || 'received',
      timestamp: message.timestamp || Date.now(),
      qos: message.qos || 0,
      retain: message.retain || false,
      direction: message.direction || 'in', // in: 接收, out: 发送
      size: this.getMessageSize(message.payload)
    }

    // 添加到开头
    this.messages.unshift(historyMessage)

    // 限制历史记录大小
    if (this.messages.length > this.maxHistorySize) {
      this.messages = this.messages.slice(0, this.maxHistorySize)
    }

    // 保存到本地存储
    this.saveToStorage()

    return historyMessage
  }

  /**
   * 获取消息历史
   */
  getMessages(filters = {}, page = 1, pageSize = 50) {
    let filteredMessages = [...this.messages]

    // 应用过滤器
    if (filters.topic) {
      filteredMessages = filteredMessages.filter(msg => 
        msg.topic.toLowerCase().includes(filters.topic.toLowerCase())
      )
    }

    if (filters.type) {
      filteredMessages = filteredMessages.filter(msg => 
        msg.type === filters.type
      )
    }

    if (filters.direction) {
      filteredMessages = filteredMessages.filter(msg => 
        msg.direction === filters.direction
      )
    }

    if (filters.startTime) {
      filteredMessages = filteredMessages.filter(msg => 
        msg.timestamp >= filters.startTime
      )
    }

    if (filters.endTime) {
      filteredMessages = filteredMessages.filter(msg => 
        msg.timestamp <= filters.endTime
      )
    }

    // 分页
    const startIndex = (page - 1) * pageSize
    const endIndex = startIndex + pageSize
    const paginatedMessages = filteredMessages.slice(startIndex, endIndex)

    return {
      messages: paginatedMessages,
      total: filteredMessages.length,
      page: page,
      pageSize: pageSize,
      totalPages: Math.ceil(filteredMessages.length / pageSize)
    }
  }

  /**
   * 清空消息历史
   */
  clearHistory() {
    this.messages = []
    this.saveToStorage()
  }

  /**
   * 删除指定消息
   */
  deleteMessage(messageId) {
    const index = this.messages.findIndex(msg => msg.id === messageId)
    if (index !== -1) {
      this.messages.splice(index, 1)
      this.saveToStorage()
      return true
    }
    return false
  }

  /**
   * 删除指定主题的消息
   */
  deleteMessagesByTopic(topic) {
    const originalLength = this.messages.length
    this.messages = this.messages.filter(msg => msg.topic !== topic)
    const deletedCount = originalLength - this.messages.length
    
    if (deletedCount > 0) {
      this.saveToStorage()
    }
    
    return deletedCount
  }

  /**
   * 导出消息历史
   */
  exportHistory(format = 'json') {
    switch (format.toLowerCase()) {
      case 'json':
        return JSON.stringify(this.messages, null, 2)
      
      case 'csv':
        return this.exportToCSV()
      
      case 'txt':
        return this.exportToTXT()
      
      default:
        throw new Error('不支持的导出格式: ' + format)
    }
  }

  /**
   * 导出为CSV格式
   */
  exportToCSV() {
    const headers = ['时间', '主题', '类型', '方向', '大小', '内容']
    const rows = this.messages.map(msg => [
      new Date(msg.timestamp).toLocaleString(),
      msg.topic,
      msg.type,
      msg.direction,
      msg.size + ' bytes',
      typeof msg.payload === 'string' ? msg.payload : JSON.stringify(msg.payload)
    ])

    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n')

    return csvContent
  }

  /**
   * 导出为TXT格式
   */
  exportToTXT() {
    return this.messages.map(msg => {
      const timestamp = new Date(msg.timestamp).toLocaleString()
      const payload = typeof msg.payload === 'string' ? msg.payload : JSON.stringify(msg.payload, null, 2)
      
      return `[${timestamp}] ${msg.direction.toUpperCase()} ${msg.type} ${msg.topic}
大小: ${msg.size} bytes
内容: ${payload}
${'-'.repeat(50)}`
    }).join('\n\n')
  }

  /**
   * 获取统计信息
   */
  getStatistics() {
    const totalMessages = this.messages.length
    const receivedMessages = this.messages.filter(msg => msg.direction === 'in').length
    const sentMessages = this.messages.filter(msg => msg.direction === 'out').length
    
    const topics = [...new Set(this.messages.map(msg => msg.topic))]
    const totalSize = this.messages.reduce((sum, msg) => sum + msg.size, 0)
    
    const typeStats = {}
    this.messages.forEach(msg => {
      typeStats[msg.type] = (typeStats[msg.type] || 0) + 1
    })

    const recentActivity = this.messages
      .filter(msg => msg.timestamp > Date.now() - 24 * 60 * 60 * 1000) // 最近24小时
      .length

    return {
      totalMessages,
      receivedMessages,
      sentMessages,
      uniqueTopics: topics.length,
      totalSize,
      typeStats,
      recentActivity,
      averageMessageSize: totalMessages > 0 ? Math.round(totalSize / totalMessages) : 0
    }
  }

  /**
   * 搜索消息
   */
  searchMessages(query) {
    if (!query) return this.messages

    const lowerQuery = query.toLowerCase()
    return this.messages.filter(msg => {
      return msg.topic.toLowerCase().includes(lowerQuery) ||
             (typeof msg.payload === 'string' && msg.payload.toLowerCase().includes(lowerQuery)) ||
             msg.type.toLowerCase().includes(lowerQuery)
    })
  }

  /**
   * 获取主题列表
   */
  getTopics() {
    const topicMap = new Map()
    
    this.messages.forEach(msg => {
      if (topicMap.has(msg.topic)) {
        topicMap.get(msg.topic).count++
      } else {
        topicMap.set(msg.topic, {
          topic: msg.topic,
          count: 1,
          lastMessage: msg.timestamp
        })
      }
    })

    return Array.from(topicMap.values()).sort((a, b) => b.count - a.count)
  }

  /**
   * 设置最大历史记录大小
   */
  setMaxHistorySize(size) {
    this.maxHistorySize = size
    
    // 如果当前历史记录超过新的大小限制，则截断
    if (this.messages.length > this.maxHistorySize) {
      this.messages = this.messages.slice(0, this.maxHistorySize)
      this.saveToStorage()
    }
  }

  /**
   * 保存到本地存储
   */
  saveToStorage() {
    try {
      const data = {
        messages: this.messages,
        maxHistorySize: this.maxHistorySize,
        lastUpdated: Date.now()
      }
      localStorage.setItem(this.storageKey, JSON.stringify(data))
    } catch (error) {
      console.error('保存消息历史到本地存储失败:', error)
    }
  }

  /**
   * 从本地存储加载
   */
  loadFromStorage() {
    try {
      const data = localStorage.getItem(this.storageKey)
      if (data) {
        const parsed = JSON.parse(data)
        this.messages = parsed.messages || []
        this.maxHistorySize = parsed.maxHistorySize || 1000
        
        // 清理过期的消息（超过7天）
        const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
        this.messages = this.messages.filter(msg => msg.timestamp > sevenDaysAgo)
      }
    } catch (error) {
      console.error('从本地存储加载消息历史失败:', error)
      this.messages = []
    }
  }

  /**
   * 生成唯一ID
   */
  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  }

  /**
   * 计算消息大小
   */
  getMessageSize(payload) {
    if (typeof payload === 'string') {
      return new Blob([payload]).size
    } else if (typeof payload === 'object') {
      return new Blob([JSON.stringify(payload)]).size
    }
    return 0
  }

  /**
   * 清理过期消息
   */
  cleanupExpiredMessages(maxAge = 7 * 24 * 60 * 60 * 1000) { // 默认7天
    const cutoffTime = Date.now() - maxAge
    const originalLength = this.messages.length
    this.messages = this.messages.filter(msg => msg.timestamp > cutoffTime)
    const deletedCount = originalLength - this.messages.length
    
    if (deletedCount > 0) {
      this.saveToStorage()
      console.log(`清理了 ${deletedCount} 条过期消息`)
    }
    
    return deletedCount
  }
}

// 创建单例实例
const messageHistoryService = new MessageHistoryService()

export default messageHistoryService 