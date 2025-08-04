/**
 * MQTT WebSocket 服务类
 * 实现真正的MQTT连接、订阅、发布和错误处理功能
 */

class MqttWebSocketService {
  constructor() {
    this.ws = null
    this.isConnected = false
    this.reconnectAttempts = 0
    this.maxReconnectAttempts = 5
    this.reconnectInterval = 3000 // 3秒
    this.heartbeatInterval = 30000 // 30秒心跳
    this.heartbeatTimer = null
    this.subscriptions = new Map() // 存储订阅的主题和回调
    this.messageQueue = [] // 消息队列，用于重连后重新发送
    this.connectionCallbacks = {
      onConnect: null,
      onDisconnect: null,
      onError: null,
      onMessage: null
    }
    this.config = {
      host: window.location.hostname,
      port: 1883,
      wsPort: window.location.port || 8080, // 使用当前页面的端口
      username: 'blackpink',
      password: 'Vvj!3344179',
      clientId: `blackpink-web-${Date.now()}`,
      keepAlive: 60,
      cleanSession: true
    }
  }

  /**
   * 设置配置
   */
  setConfig(config) {
    this.config = { ...this.config, ...config }
  }

  /**
   * 设置回调函数
   */
  setCallbacks(callbacks) {
    this.connectionCallbacks = { ...this.connectionCallbacks, ...callbacks }
  }

  /**
   * 连接MQTT服务器
   */
  connect() {
    if (this.isConnected) {
      console.log('MQTT WebSocket已连接')
      return Promise.resolve()
    }

    return new Promise((resolve, reject) => {
      try {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
        const wsUrl = `${protocol}//${this.config.host}:${this.config.wsPort}/mqtt`
        console.log('正在连接MQTT WebSocket:', wsUrl)
        
        this.ws = new WebSocket(wsUrl)
        
        this.ws.onopen = () => {
          console.log('MQTT WebSocket连接已建立')
          this.isConnected = true
          this.reconnectAttempts = 0
          this.startHeartbeat()
          this.resubscribeTopics()
          this.flushMessageQueue()
          
          if (this.connectionCallbacks.onConnect) {
            this.connectionCallbacks.onConnect()
          }
          resolve()
        }
        
        this.ws.onmessage = (event) => {
          this.handleMessage(event.data)
        }
        
        this.ws.onclose = (event) => {
          console.log('MQTT WebSocket连接已关闭:', event.code, event.reason)
          this.isConnected = false
          this.stopHeartbeat()
          
          if (this.connectionCallbacks.onDisconnect) {
            this.connectionCallbacks.onDisconnect(event)
          }
          
          // 自动重连
          if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.scheduleReconnect()
          }
        }
        
        this.ws.onerror = (error) => {
          console.error('MQTT WebSocket连接错误:', error)
          this.isConnected = false
          
          if (this.connectionCallbacks.onError) {
            this.connectionCallbacks.onError(error)
          }
          reject(error)
        }
        
      } catch (error) {
        console.error('MQTT WebSocket连接失败:', error)
        reject(error)
      }
    })
  }

  /**
   * 断开连接
   */
  disconnect() {
    if (this.ws) {
      this.ws.close(1000, '用户主动断开')
      this.ws = null
    }
    this.isConnected = false
    this.stopHeartbeat()
    this.subscriptions.clear()
    this.messageQueue = []
  }

  /**
   * 订阅主题
   */
  subscribe(topic, qos = 1, callback = null) {
    if (!this.isConnected) {
      console.warn('MQTT未连接，无法订阅主题:', topic)
      return Promise.reject(new Error('MQTT未连接'))
    }

    return new Promise((resolve, reject) => {
      try {
        const subscribeMessage = {
          type: 'subscribe',
          topic: topic,
          qos: qos
        }
        
        this.ws.send(JSON.stringify(subscribeMessage))
        
        // 存储订阅信息
        this.subscriptions.set(topic, {
          qos: qos,
          callback: callback
        })
        
        console.log('MQTT主题订阅成功:', topic, 'QoS:', qos)
        resolve()
        
      } catch (error) {
        console.error('MQTT主题订阅失败:', error)
        reject(error)
      }
    })
  }

  /**
   * 取消订阅
   */
  unsubscribe(topic) {
    if (!this.isConnected) {
      console.warn('MQTT未连接，无法取消订阅主题:', topic)
      return Promise.reject(new Error('MQTT未连接'))
    }

    return new Promise((resolve, reject) => {
      try {
        const unsubscribeMessage = {
          type: 'unsubscribe',
          topic: topic
        }
        
        this.ws.send(JSON.stringify(unsubscribeMessage))
        
        // 移除订阅信息
        this.subscriptions.delete(topic)
        
        console.log('MQTT主题取消订阅成功:', topic)
        resolve()
        
      } catch (error) {
        console.error('MQTT主题取消订阅失败:', error)
        reject(error)
      }
    })
  }

  /**
   * 发布消息
   */
  publish(topic, payload, qos = 1, retain = false) {
    if (!this.isConnected) {
      console.warn('MQTT未连接，消息已加入队列:', topic)
      this.messageQueue.push({ topic, payload, qos, retain })
      return Promise.reject(new Error('MQTT未连接，消息已加入队列'))
    }

    return new Promise((resolve, reject) => {
      try {
        const publishMessage = {
          type: 'publish',
          topic: topic,
          payload: payload,
          qos: qos,
          retain: retain,
          timestamp: Date.now()
        }
        
        this.ws.send(JSON.stringify(publishMessage))
        
        console.log('MQTT消息发布成功:', topic)
        resolve()
        
      } catch (error) {
        console.error('MQTT消息发布失败:', error)
        reject(error)
      }
    })
  }

  /**
   * 处理接收到的消息
   */
  handleMessage(data) {
    try {
      const message = JSON.parse(data)
      console.log('收到MQTT消息:', message)
      
      // 根据消息类型处理
      switch (message.type) {
        case 'publish':
          this.handlePublishMessage(message)
          break
        case 'subscribe':
          this.handleSubscribeAck(message)
          break
        case 'unsubscribe':
          this.handleUnsubscribeAck(message)
          break
        case 'ping':
          this.handlePing(message)
          break
        case 'pong':
          this.handlePong(message)
          break
        default:
          console.warn('未知的MQTT消息类型:', message.type)
      }
      
      // 调用消息回调
      if (this.connectionCallbacks.onMessage) {
        this.connectionCallbacks.onMessage(message)
      }
      
    } catch (error) {
      console.error('处理MQTT消息失败:', error)
    }
  }

  /**
   * 处理发布消息
   */
  handlePublishMessage(message) {
    const { topic, payload, timestamp } = message
    
    // 查找对应的订阅回调
    for (const [subTopic, subscription] of this.subscriptions) {
      if (this.topicMatches(subTopic, topic)) {
        if (subscription.callback) {
          subscription.callback({
            topic: topic,
            payload: payload,
            timestamp: timestamp,
            type: 'received'
          })
        }
      }
    }
  }

  /**
   * 处理订阅确认
   */
  handleSubscribeAck(message) {
    console.log('订阅确认:', message)
  }

  /**
   * 处理取消订阅确认
   */
  handleUnsubscribeAck(message) {
    console.log('取消订阅确认:', message)
  }

  /**
   * 处理心跳ping
   */
  handlePing(message) {
    this.sendPong()
  }

  /**
   * 处理心跳pong
   */
  handlePong(message) {
    console.log('收到心跳响应')
  }

  /**
   * 发送心跳
   */
  sendPing() {
    if (this.isConnected) {
      const pingMessage = {
        type: 'ping',
        timestamp: Date.now()
      }
      this.ws.send(JSON.stringify(pingMessage))
    }
  }

  /**
   * 发送心跳响应
   */
  sendPong() {
    if (this.isConnected) {
      const pongMessage = {
        type: 'pong',
        timestamp: Date.now()
      }
      this.ws.send(JSON.stringify(pongMessage))
    }
  }

  /**
   * 启动心跳
   */
  startHeartbeat() {
    this.stopHeartbeat()
    this.heartbeatTimer = setInterval(() => {
      this.sendPing()
    }, this.heartbeatInterval)
  }

  /**
   * 停止心跳
   */
  stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer)
      this.heartbeatTimer = null
    }
  }

  /**
   * 安排重连
   */
  scheduleReconnect() {
    this.reconnectAttempts++
    const delay = this.reconnectInterval * Math.pow(2, this.reconnectAttempts - 1)
    
    console.log(`MQTT将在 ${delay}ms 后尝试重连 (第 ${this.reconnectAttempts} 次)`)
    
    setTimeout(() => {
      if (!this.isConnected) {
        this.connect().catch(error => {
          console.error('MQTT重连失败:', error)
        })
      }
    }, delay)
  }

  /**
   * 重新订阅主题
   */
  resubscribeTopics() {
    for (const [topic, subscription] of this.subscriptions) {
      this.subscribe(topic, subscription.qos, subscription.callback).catch(error => {
        console.error('重新订阅主题失败:', topic, error)
      })
    }
  }

  /**
   * 清空消息队列
   */
  flushMessageQueue() {
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift()
      this.publish(message.topic, message.payload, message.qos, message.retain).catch(error => {
        console.error('发送队列消息失败:', error)
      })
    }
  }

  /**
   * 主题匹配检查
   */
  topicMatches(subscriptionTopic, messageTopic) {
    // 简单的通配符匹配
    const subParts = subscriptionTopic.split('/')
    const msgParts = messageTopic.split('/')
    
    if (subParts.length !== msgParts.length) {
      return false
    }
    
    for (let i = 0; i < subParts.length; i++) {
      if (subParts[i] !== '+' && subParts[i] !== msgParts[i]) {
        return false
      }
    }
    
    return true
  }

  /**
   * 获取连接状态
   */
  getConnectionStatus() {
    return {
      isConnected: this.isConnected,
      reconnectAttempts: this.reconnectAttempts,
      subscriptionsCount: this.subscriptions.size,
      messageQueueLength: this.messageQueue.length
    }
  }

  /**
   * 获取订阅列表
   */
  getSubscriptions() {
    return Array.from(this.subscriptions.entries()).map(([topic, subscription]) => ({
      topic: topic,
      qos: subscription.qos
    }))
  }
}

// 创建单例实例
const mqttWebSocketService = new MqttWebSocketService()

export default mqttWebSocketService 