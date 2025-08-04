<template>
  <div class="access-control-device">
    <!-- 页面头部 -->
    <div class="page-header">
      <h2>闸机设备管理</h2>
      <div class="header-actions">
        <el-button 
          type="success" 
          :icon="Refresh" 
          @click="refreshDeviceStatus"
          :loading="statusLoading"
        >
          刷新状态
        </el-button>
        <el-button 
          type="primary" 
          :icon="Plus" 
          @click="handleAdd"
          class="add-btn"
        >
          添加设备
        </el-button>
      </div>
    </div>

    <!-- 搜索区域 -->
    <el-card class="search-card">
      <el-form :model="searchForm" :inline="true">
        <el-form-item label="设备名称">
          <el-input 
            v-model="searchForm.deviceName" 
            placeholder="请输入设备名称"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="设备IP">
          <el-input 
            v-model="searchForm.deviceIp" 
            placeholder="请输入设备IP"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select 
            v-model="searchForm.status" 
            placeholder="请选择状态"
            clearable
            style="width: 120px"
          >
            <el-option label="在线" :value="1" />
            <el-option label="离线" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
          <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 设备列表 -->
    <el-card class="table-card">
      <el-table 
        :data="deviceList" 
        v-loading="loading"
        stripe
        style="width: 100%"
        :default-sort="{ prop: 'status', order: 'ascending' }"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="deviceName" label="设备名称" min-width="120" />
        <el-table-column prop="deviceIp" label="设备IP" width="140" />
        <el-table-column prop="devicePort" label="端口" width="80" />
        <el-table-column label="实时状态" width="100">
          <template #default="scope">
            <el-tag 
              :type="scope.row.status === 1 ? 'success' : 'danger'"
              size="small"
              effect="dark"
            >
              {{ scope.row.status === 1 ? '在线' : '离线' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="deviceKey" label="设备序列号" width="180">
          <template #default="scope">
            <span v-if="scope.row.serialNumber">{{ scope.row.serialNumber }}</span>
            <span v-else-if="scope.row.deviceKey">{{ scope.row.deviceKey }}</span>
            <el-text v-else type="info">-</el-text>
          </template>
        </el-table-column>
        <el-table-column prop="location" label="位置" min-width="120" />
        <el-table-column label="启用状态" width="100">
          <template #default="scope">
            <el-switch 
              v-model="scope.row.enabled"
              :active-value="1"
              :inactive-value="0"
              @change="handleToggleEnabled(scope.row)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="lastHeartbeat" label="最后心跳" width="180">
          <template #default="scope">
            {{ formatDateTime(scope.row.lastHeartbeat) }}
          </template>
        </el-table-column>
        <el-table-column label="回调状态" width="120">
          <template #default="scope">
            <el-tag 
              :type="scope.row.callbackStatus === 1 ? 'success' : 'warning'"
              size="small"
            >
              {{ scope.row.callbackStatus === 1 ? '已配置' : '未配置' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="500" fixed="right">
          <template #default="scope">
            <el-button-group>
              <el-button 
                type="primary" 
                size="small" 
                :icon="Connection"
                @click="handleTestConnection(scope.row)"
                :loading="scope.row.testing"
              >
                测试连接
              </el-button>
              <el-button 
                type="success" 
                size="small" 
                :icon="Unlock"
                @click="handleOpenDoor(scope.row)"
                :disabled="scope.row.status !== 1"
              >
                远程开门
              </el-button>
              <el-button 
                type="info" 
                size="small" 
                :icon="Setting"
                @click="handleConfigCallback(scope.row)"
                :loading="scope.row.callbackConfiguring"
              >
                回调配置
              </el-button>
            </el-button-group>
            <el-button-group style="margin-left: 8px;">
              <el-button 
                type="warning" 
                size="small" 
                :icon="RefreshRight"
                @click="handleRestart(scope.row)"
                :disabled="scope.row.status !== 1"
              >
                重启设备
              </el-button>
              <el-button 
                type="warning" 
                size="small" 
                :icon="Edit"
                @click="handleEdit(scope.row)"
              >
                编辑
              </el-button>
              <el-button 
                type="danger" 
                size="small" 
                :icon="Delete"
                @click="handleDelete(scope.row)"
              >
                删除
              </el-button>
            </el-button-group>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 添加/编辑设备对话框 -->
    <el-dialog 
      :title="isEdit ? '编辑设备' : '添加设备'"
      v-model="dialogVisible"
      width="900px"
      @close="handleDialogClose"
    >
      <el-tabs v-model="activeTab" type="card">
        <!-- 基本信息Tab -->
        <el-tab-pane label="基本信息" name="basic">
          <el-form 
            :model="deviceForm" 
            :rules="deviceRules" 
            ref="deviceFormRef"
            label-width="120px"
          >
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="设备名称" prop="deviceName">
                  <el-input v-model="deviceForm.deviceName" placeholder="请输入设备名称" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="设备IP" prop="deviceIp">
                  <el-input v-model="deviceForm.deviceIp" placeholder="请输入设备IP地址" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="设备端口" prop="devicePort">
                  <el-input-number 
                    v-model="deviceForm.devicePort" 
                    :min="1" 
                    :max="65535"
                    placeholder="请输入端口号"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="设备密码" prop="devicePassword">
                  <el-input 
                    v-model="deviceForm.devicePassword" 
                    type="password" 
                    placeholder="请输入设备密码"
                    show-password
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="设备类型" prop="deviceType">
                  <el-select v-model="deviceForm.deviceType" placeholder="请选择设备类型" style="width: 100%">
                    <el-option label="闸机设备" value="ACCESS_CONTROL" />
                    <el-option label="人脸识别设备" value="FACE_RECOGNITION" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="设备位置" prop="location">
                  <el-input v-model="deviceForm.location" placeholder="请输入设备位置" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="序列号">
                  <el-input 
                    v-model="deviceForm.serialNumber" 
                    placeholder="请输入设备序列号"
                    style="width: 100%"
                  >
                    <template #append>
                      <el-button 
                        @click="handleGetSerial" 
                        :loading="serialLoading"
                        :disabled="!deviceForm.deviceIp || !deviceForm.devicePort || !deviceForm.devicePassword"
                        type="primary"
                        size="small"
                        style="width: 100px; font-weight: bold; color: #ffffff;"
                      >
                        获取序列号
                      </el-button>
                    </template>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="是否启用">
                  <el-switch 
                    v-model="deviceForm.enabled"
                    :active-value="1"
                    :inactive-value="0"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="备注">
              <el-input 
                v-model="deviceForm.remark" 
                type="textarea" 
                :rows="3"
                placeholder="请输入备注信息"
              />
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- 设备配置Tab -->
        <el-tab-pane label="设备配置" name="config" v-if="isEdit">
          <div class="config-actions" style="margin-bottom: 20px;">
            <el-button 
              type="primary" 
              :icon="Download" 
              @click="handleGetDeviceConfig"
              :loading="configLoading"
              :disabled="!canLoadConfig"
            >
              获取设备配置
            </el-button>
            <el-button 
              type="success" 
              :icon="Upload" 
              @click="handleSaveDeviceConfig"
              :loading="configSaving"
              :disabled="!deviceConfig || !canLoadConfig"
            >
              保存配置到设备
            </el-button>
            <el-button 
              type="warning" 
              :icon="RefreshRight" 
              @click="handleResetDeviceConfig"
              :loading="configResetting"
              :disabled="!canLoadConfig"
            >
              重置为默认配置
            </el-button>
            <el-text type="info" size="small">
              注意：需要先填写设备IP、端口和密码，并确保设备在线
            </el-text>
          </div>

          <div v-if="deviceConfig" class="device-config-form">
            <el-tabs v-model="activeConfigTab" type="border-card">
              <!-- 语音配置 -->
              <el-tab-pane label="语音配置" name="voice">
                <el-form label-width="180px">
                  <el-form-item label="语音播报总开关">
                    <el-radio-group v-model="deviceConfig.ttsEnable">
                      <el-radio :value="1">关闭</el-radio>
                      <el-radio :value="2">打开</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  
                  <el-form-item label="验证成功播报类型">
                    <el-radio-group v-model="deviceConfig.ttsModType">
                      <el-radio :value="1">播报名字</el-radio>
                      <el-radio :value="2">不播报</el-radio>
                      <el-radio :value="100">自定义</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  
                  <el-form-item 
                    label="验证成功自定义内容" 
                    v-if="deviceConfig.ttsModType === 100"
                  >
                    <el-input 
                      v-model="deviceConfig.ttsModContent" 
                      placeholder="如：{name}欢迎光临"
                      maxlength="60"
                    />
                    <div style="font-size: 12px; color: #909399; margin-top: 5px;">
                      支持标签：{name}姓名、{tag}人员备注
                    </div>
                  </el-form-item>
                  
                  <el-form-item label="陌生人播报类型">
                    <el-radio-group v-model="deviceConfig.ttsModStrangerType">
                      <el-radio :value="1">人员未注册，请联系管理员</el-radio>
                      <el-radio :value="2">不播报</el-radio>
                      <el-radio :value="100">自定义</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  
                  <el-form-item 
                    label="陌生人自定义内容" 
                    v-if="deviceConfig.ttsModStrangerType === 100"
                  >
                    <el-input 
                      v-model="deviceConfig.ttsModStrangerContent" 
                      placeholder="如：注意陌生人"
                      maxlength="60"
                    />
                  </el-form-item>
                  
                  <el-form-item label="权限不足播报类型">
                    <el-radio-group v-model="deviceConfig.recNoPerTtsModeType">
                      <el-radio :value="1">未在通行时间</el-radio>
                      <el-radio :value="2">不播报</el-radio>
                      <el-radio :value="100">自定义</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  
                  <el-form-item 
                    label="权限不足自定义内容" 
                    v-if="deviceConfig.recNoPerTtsModeType === 100"
                  >
                    <el-input 
                      v-model="deviceConfig.recNoPerTtsModeContent" 
                      placeholder="如：{name}无权通行"
                      maxlength="60"
                    />
                    <div style="font-size: 12px; color: #909399; margin-top: 5px;">
                      支持标签：{name}姓名、{tag}人员备注
                    </div>
                  </el-form-item>
                </el-form>
              </el-tab-pane>

              <!-- 显示配置 -->
              <el-tab-pane label="显示配置" name="display">
                <el-form label-width="200px">
                  <el-divider content-position="left">验证成功显示</el-divider>
                  <el-form-item label="首行文本提示模式">
                    <el-radio-group v-model="deviceConfig.displayModType">
                      <el-radio :value="1">姓名</el-radio>
                      <el-radio :value="2">不显示</el-radio>
                      <el-radio :value="3">显示工号</el-radio>
                      <el-radio :value="100">自定义</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  
                  <el-form-item 
                    label="首行自定义内容" 
                    v-if="deviceConfig.displayModType === 100"
                  >
                    <el-input 
                      v-model="deviceConfig.displayModContent" 
                      placeholder="如：{name}，签到成功！"
                      maxlength="60"
                    />
                  </el-form-item>
                  
                  <el-form-item label="次行文本提示模式">
                    <el-radio-group v-model="deviceConfig.recSucDisplayText2Type">
                      <el-radio :value="1">验证成功</el-radio>
                      <el-radio :value="2">不显示</el-radio>
                      <el-radio :value="100">自定义</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  
                  <el-form-item 
                    label="次行自定义内容" 
                    v-if="deviceConfig.recSucDisplayText2Type === 100"
                  >
                    <el-input 
                      v-model="deviceConfig.recSucDisplayText2Content" 
                      placeholder="自定义次行显示内容"
                      maxlength="60"
                    />
                  </el-form-item>

                  <el-divider content-position="left">陌生人显示</el-divider>
                  <el-form-item label="首行文本提示模式">
                    <el-radio-group v-model="deviceConfig.displayModStrangerType">
                      <el-radio :value="1">人员未注册</el-radio>
                      <el-radio :value="2">不显示</el-radio>
                      <el-radio :value="100">自定义</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  
                  <el-form-item 
                    label="首行自定义内容" 
                    v-if="deviceConfig.displayModStrangerType === 100"
                  >
                    <el-input 
                      v-model="deviceConfig.displayModStrangerContent" 
                      placeholder="如：注意陌生人！"
                      maxlength="60"
                    />
                  </el-form-item>
                  
                  <el-form-item label="次行文本提示模式">
                    <el-radio-group v-model="deviceConfig.displayModStranger2Type">
                      <el-radio :value="1">请联系管理员</el-radio>
                      <el-radio :value="2">不显示</el-radio>
                      <el-radio :value="100">自定义</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  
                  <el-form-item 
                    label="次行自定义内容" 
                    v-if="deviceConfig.displayModStranger2Type === 100"
                  >
                    <el-input 
                      v-model="deviceConfig.displayModStranger2Content" 
                      placeholder="如：请联系管理员！"
                      maxlength="60"
                    />
                  </el-form-item>

                  <el-divider content-position="left">权限不足显示</el-divider>
                  <el-form-item label="首行文本提示模式">
                    <el-radio-group v-model="deviceConfig.recNoPerDisplayText1Type">
                      <el-radio :value="1">姓名</el-radio>
                      <el-radio :value="2">不显示</el-radio>
                      <el-radio :value="3">工号</el-radio>
                      <el-radio :value="100">自定义</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  
                  <el-form-item 
                    label="首行自定义内容" 
                    v-if="deviceConfig.recNoPerDisplayText1Type === 100"
                  >
                    <el-input 
                      v-model="deviceConfig.recNoPerDisplayText1Content" 
                      placeholder="如：{name}，无权通行！"
                      maxlength="60"
                    />
                    <div style="font-size: 12px; color: #909399; margin-top: 5px;">
                      支持标签：{name}姓名、{tag}人员备注、{id}人员编号
                    </div>
                  </el-form-item>
                  
                  <el-form-item label="次行文本提示模式">
                    <el-radio-group v-model="deviceConfig.recNoPerDisplayText2Type">
                      <el-radio :value="1">未在通行时间</el-radio>
                      <el-radio :value="2">不显示</el-radio>
                      <el-radio :value="100">自定义</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  
                  <el-form-item 
                    label="次行自定义内容" 
                    v-if="deviceConfig.recNoPerDisplayText2Type === 100"
                  >
                    <el-input 
                      v-model="deviceConfig.recNoPerDisplayText2Content" 
                      placeholder="如：未在通行时间！"
                      maxlength="60"
                    />
                  </el-form-item>
                </el-form>
              </el-tab-pane>

              <!-- 识别配置 -->
              <el-tab-pane label="识别配置" name="recognition">
                <el-form label-width="160px">
                  <el-form-item label="人像比对开关">
                    <el-radio-group v-model="deviceConfig.isRecognitionOpen">
                      <el-radio :value="1">关闭</el-radio>
                      <el-radio :value="2">打开</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  
                  <el-form-item label="人像检测类型">
                    <el-radio-group v-model="deviceConfig.multiplayerDetection">
                      <el-radio :value="1">多人识别</el-radio>
                      <el-radio :value="2">单人识别</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  
                  <el-form-item label="活体检测开关">
                    <el-radio-group v-model="deviceConfig.recRank">
                      <el-radio :value="1">关闭</el-radio>
                      <el-radio :value="3">打开</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  
                  <el-form-item label="照片相似度比对">
                    <el-radio-group v-model="deviceConfig.isSimilarEnable">
                      <el-radio :value="1">关闭</el-radio>
                      <el-radio :value="2">开启</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  
                  <el-form-item label="识别距离(cm)">
                    <el-input-number 
                      v-model="deviceConfig.identifyDistance" 
                      :min="30" 
                      :max="200" 
                      :step="10"
                      style="width: 150px"
                    />
                    <span style="margin-left: 10px; color: #909399;">范围：30-200cm，步进10</span>
                  </el-form-item>
                  
                  <el-form-item label="1:1 阈值">
                    <el-input-number 
                      v-model="deviceConfig.recDoubleValue" 
                      :min="0" 
                      :max="100"
                      style="width: 150px"
                    />
                    <span style="margin-left: 10px; color: #909399;">分数越高，识别准确率越高</span>
                  </el-form-item>
                  
                  <el-form-item label="1:N 阈值">
                    <el-input-number 
                      v-model="deviceConfig.identifyScores" 
                      :min="0" 
                      :max="100"
                      style="width: 150px"
                    />
                    <span style="margin-left: 10px; color: #909399;">分数越高，识别准确率越高</span>
                  </el-form-item>
                  
                  <el-form-item label="记录去重(秒)">
                    <el-input-number 
                      v-model="deviceConfig.saveIdentifyTime" 
                      :min="0" 
                      :max="86400"
                      style="width: 150px"
                    />
                  </el-form-item>
                  
                  <el-form-item label="陌生人提醒开关">
                    <el-radio-group v-model="deviceConfig.recStrangerType">
                      <el-radio :value="1">关闭</el-radio>
                      <el-radio :value="2">打开</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  
                  <el-form-item label="陌生人判定次数">
                    <el-input-number 
                      v-model="deviceConfig.recStrangerTimesThreshold" 
                      :min="1" 
                      :max="20"
                      style="width: 150px"
                    />
                    <span style="margin-left: 10px; color: #909399;">连续比对N次都未达到分数阈值</span>
                  </el-form-item>
                </el-form>
              </el-tab-pane>

              <!-- 屏幕显示配置 -->
              <el-tab-pane label="屏幕显示" name="screen">
                <el-form label-width="160px">
                  <el-form-item label="公司名称">
                    <el-input 
                      v-model="deviceConfig.companyName" 
                      placeholder="人像识别系统"
                      maxlength="60"
                    />
                  </el-form-item>
                  
                  <el-form-item label="设备名称">
                    <el-input 
                      v-model="deviceConfig.deviceName" 
                      placeholder="请输入设备名称"
                      maxlength="60"
                    />
                  </el-form-item>
                  
                  <el-form-item label="进入屏保时间(秒)">
                    <el-input-number 
                      v-model="deviceConfig.screenSaverTime" 
                      :min="60" 
                      :max="300"
                      style="width: 150px"
                    />
                  </el-form-item>
                  
                  <el-form-item label="是否显示IP">
                    <el-radio-group v-model="deviceConfig.showIp">
                      <el-radio :value="1">隐藏</el-radio>
                      <el-radio :value="2">显示</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  
                  <el-form-item label="是否显示设备序列号">
                    <el-radio-group v-model="deviceConfig.showDeviceKey">
                      <el-radio :value="1">隐藏</el-radio>
                      <el-radio :value="2">显示</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  
                  <el-form-item label="是否显示人数">
                    <el-radio-group v-model="deviceConfig.showPeopleNum">
                      <el-radio :value="1">隐藏</el-radio>
                      <el-radio :value="2">显示</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  
                  <el-form-item label="是否显示软件版本号">
                    <el-radio-group v-model="deviceConfig.showDeviceVersion">
                      <el-radio :value="1">隐藏</el-radio>
                      <el-radio :value="2">显示</el-radio>
                    </el-radio-group>
                  </el-form-item>
                </el-form>
              </el-tab-pane>

              <!-- 硬件设置 -->
              <el-tab-pane label="硬件设置" name="hardware">
                <el-form label-width="160px">
                  <el-form-item label="音量">
                    <el-slider 
                      v-model="deviceConfig.audioVolume" 
                      :min="0" 
                      :max="100"
                      show-input
                      style="width: 300px"
                    />
                  </el-form-item>
                  
                  <el-form-item label="设备防拆开关">
                    <el-radio-group v-model="deviceConfig.antiTamper">
                      <el-radio :value="1">关</el-radio>
                      <el-radio :value="2">开</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  
                  <el-form-item label="开门时长(ms)">
                    <el-input-number 
                      v-model="deviceConfig.delayTimeForCloseDoor" 
                      :min="100" 
                      :max="25500"
                      :step="100"
                      style="width: 150px"
                    />
                    <span style="margin-left: 10px; color: #909399;">继电器打开时长，非整百向下取整</span>
                  </el-form-item>
                  
                  <el-form-item label="继电器模式">
                    <el-radio-group v-model="deviceConfig.switchMode">
                      <el-radio :value="0">常闭</el-radio>
                      <el-radio :value="1">常开</el-radio>
                      <el-radio :value="2">正常模式</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  
                  <el-form-item label="继电器延后打开(ms)">
                    <el-input-number 
                      v-model="deviceConfig.delayTimeForOpenDoor" 
                      :min="0" 
                      :max="25500"
                      :step="100"
                      style="width: 150px"
                    />
                  </el-form-item>
                  
                  <el-form-item label="验证成功继电器输出">
                    <el-radio-group v-model="deviceConfig.isOpenRelay">
                      <el-radio :value="1">打开</el-radio>
                      <el-radio :value="2">关闭</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  
                  <el-form-item label="自动开门">
                    <el-radio-group v-model="deviceConfig.isOpenDoorAuto">
                      <el-radio :value="1">关闭</el-radio>
                      <el-radio :value="2">开启</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  
                  <el-form-item label="按钮开门">
                    <el-radio-group v-model="deviceConfig.isOpenDoorButton">
                      <el-radio :value="1">关闭</el-radio>
                      <el-radio :value="2">开启</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  
                  <el-form-item label="陌生人记录">
                    <el-radio-group v-model="deviceConfig.isOpenStrangerRecord">
                      <el-radio :value="1">关闭</el-radio>
                      <el-radio :value="2">开启</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  
                  <el-form-item label="密码等级">
                    <el-radio-group v-model="deviceConfig.passWordLevel">
                      <el-radio :value="1">简单</el-radio>
                      <el-radio :value="2">复杂</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  
                  <el-form-item label="WIFI开关">
                    <el-radio-group v-model="deviceConfig.wifiEnable">
                      <el-radio :value="1">关闭</el-radio>
                      <el-radio :value="2">开启</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  
                  <el-form-item label="WIFI名称" v-if="deviceConfig.wifiEnable === 2">
                    <el-input 
                      v-model="deviceConfig.wifiSSID" 
                      placeholder="请输入WIFI名称"
                      maxlength="32"
                    />
                  </el-form-item>
                  
                  <el-form-item label="WIFI密码" v-if="deviceConfig.wifiEnable === 2">
                    <el-input 
                      v-model="deviceConfig.wifiPassword" 
                      type="password"
                      placeholder="请输入WIFI密码"
                      maxlength="64"
                      show-password
                    />
                  </el-form-item>
                  
                  <el-form-item label="恢复出厂设置">
                    <el-radio-group v-model="deviceConfig.restoreFactoryEnable">
                      <el-radio :value="1">关闭</el-radio>
                      <el-radio :value="2">开启</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  
                  <el-form-item label="定时开关">
                    <el-radio-group v-model="deviceConfig.timingSwitchEnable">
                      <el-radio :value="1">关闭</el-radio>
                      <el-radio :value="2">开启</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  
                  <el-form-item label="定时开关时间" v-if="deviceConfig.timingSwitchEnable === 2">
                    <el-input 
                      v-model="deviceConfig.timingSwitchTime" 
                      placeholder="如：08:00-18:00"
                      maxlength="20"
                    />
                    <div style="font-size: 12px; color: #909399; margin-top: 5px;">
                      格式示例：08:00-18:00
                    </div>
                  </el-form-item>
                </el-form>
              </el-tab-pane>
            </el-tabs>
          </div>

          <div v-else class="no-config-tip">
            <el-empty description="请先获取设备配置">
              <el-button 
                type="primary" 
                @click="handleGetDeviceConfig"
                :loading="configLoading"
                :disabled="!canLoadConfig"
              >
                获取设备配置
              </el-button>
            </el-empty>
          </div>
        </el-tab-pane>
      </el-tabs>
      
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
          {{ isEdit ? '更新' : '添加' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- 回调配置对话框 -->
    <el-dialog
      v-model="callbackDialogVisible"
      title="设备回调配置"
      width="800px"
      @close="handleCallbackDialogClose"
    >
      <div class="callback-config-content">
        <el-form label-width="140px">
          <el-form-item label="设备信息">
            <span>{{ currentCallbackDevice?.deviceName }} ({{ currentCallbackDevice?.deviceIp }}:{{ currentCallbackDevice?.devicePort }})</span>
          </el-form-item>
          
          <!-- 回调地址查询结果显示 -->
          <el-form-item label="当前配置状态" v-if="currentCallbackStatus">
            <el-card class="callback-status-card">
              <div class="callback-status-item">
                <el-tag :type="currentCallbackStatus.identifyCallback ? 'success' : 'info'" size="small">
                  识别回调: {{ currentCallbackStatus.identifyCallback || '未配置' }}
                </el-tag>
              </div>
              <div class="callback-status-item">
                <el-tag :type="currentCallbackStatus.imgRegCallback ? 'success' : 'info'" size="small">
                  注册照片回调: {{ currentCallbackStatus.imgRegCallback || '未配置' }}
                </el-tag>
              </div>
              <div class="callback-status-item">
                <el-tag :type="currentCallbackStatus.heartBeatCallback ? 'success' : 'info'" size="small">
                  心跳回调: {{ currentCallbackStatus.heartBeatCallback || '未配置' }}
                </el-tag>
              </div>
            </el-card>
          </el-form-item>
          
          <el-divider content-position="left">回调配置</el-divider>
          
          <el-form-item label="回调服务地址">
            <el-input 
              v-model="callbackForm.baseUrl" 
              placeholder="如: http://localhost:8080"
            />
          </el-form-item>
          
          <!-- 识别回调配置 -->
          <el-form-item>
            <template #label>
              <el-checkbox v-model="callbackForm.enableIdentify">识别回调</el-checkbox>
            </template>
            <el-input 
              v-model="callbackForm.identifyPath" 
              placeholder="如: /api/device-identify/callback"
              :disabled="!callbackForm.enableIdentify"
            />
            <div class="callback-option" style="margin-top: 5px;">
              <el-checkbox v-model="callbackForm.identifyBase64Enable" :disabled="!callbackForm.enableIdentify">
                启用现场照base64编码
              </el-checkbox>
            </div>
          </el-form-item>
          
          <!-- 注册照片回调配置 -->
          <el-form-item>
            <template #label>
              <el-checkbox v-model="callbackForm.enableImgReg">注册照片回调</el-checkbox>
            </template>
            <el-input 
              v-model="callbackForm.imgRegPath" 
              placeholder="如: /api/device-image/register-callback"
              :disabled="!callbackForm.enableImgReg"
            />
            <div class="callback-option" style="margin-top: 5px;">
              <el-checkbox v-model="callbackForm.imgRegBase64Enable" :disabled="!callbackForm.enableImgReg">
                启用现场照base64编码
              </el-checkbox>
            </div>
          </el-form-item>
          
          <!-- 心跳回调配置 -->
          <el-form-item>
            <template #label>
              <el-checkbox v-model="callbackForm.enableHeartbeat">心跳回调</el-checkbox>
            </template>
            <el-input 
              v-model="callbackForm.heartbeatPath" 
              placeholder="如: /api/device/heartbeat"
              :disabled="!callbackForm.enableHeartbeat"
            />
            <div class="callback-option" style="margin-top: 5px;">
              <el-input-number 
                v-model="callbackForm.heartbeatInterval" 
                :min="1" 
                :max="3600"
                :disabled="!callbackForm.enableHeartbeat"
                style="width: 120px;"
              />
              <span style="margin-left: 8px;">秒 (心跳间隔，建议5秒以上)</span>
            </div>
          </el-form-item>
          
          <el-form-item v-if="callbackTestResult">
            <el-alert
              :title="callbackTestResult.success ? '测试成功' : '测试失败'"
              :type="callbackTestResult.success ? 'success' : 'error'"
              :description="callbackTestResult.message"
              show-icon
              :closable="false"
            />
          </el-form-item>
        </el-form>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="callbackDialogVisible = false">取消</el-button>
          <el-button 
            type="info" 
            @click="handleQueryCallback"
            :loading="callbackQuerying"
          >
            查询当前配置
          </el-button>
          <el-button 
            type="warning" 
            @click="handleTestCallback"
            :loading="callbackTesting"
          >
            测试配置
          </el-button>
          <el-button 
            type="primary" 
            @click="handleApplyCallback"
            :loading="callbackApplying"
          >
            应用配置
          </el-button>
        </span>
      </template>
    </el-dialog>

  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Refresh, Edit, Delete, Connection, Unlock, RefreshRight, Download, Upload, Setting } from '@element-plus/icons-vue'
import { accessControlAPI } from '@/api/accessControl'
import { devicePersonAPI } from '@/api/devicePerson'

// 响应式数据
const loading = ref(false)
const statusLoading = ref(false)
const deviceList = ref([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const submitLoading = ref(false)
const deviceFormRef = ref()
const serialLoading = ref(false)
const activeTab = ref('basic')
const activeConfigTab = ref('voice')
const configLoading = ref(false)
const configSaving = ref(false)
const configResetting = ref(false)
const deviceConfig = ref(null)

// 回调配置相关
const callbackDialogVisible = ref(false)
const currentCallbackDevice = ref(null)
const currentCallbackStatus = ref(null)
const callbackApplying = ref(false)
const callbackTesting = ref(false)
const callbackQuerying = ref(false)
const callbackTestResult = ref(null)

// 搜索表单
const searchForm = reactive({
  deviceName: '',
  deviceIp: '',
  status: null
})

// 设备表单
const deviceForm = reactive({
  id: null,
  deviceName: '',
  deviceIp: '',
  devicePort: 8090,
  devicePassword: '',
  deviceType: 'ACCESS_CONTROL',
  serialNumber: '',
  location: '',
  enabled: 1,
  remark: ''
})

// 表单验证规则
const deviceRules = {
  deviceName: [
    { required: true, message: '请输入设备名称', trigger: 'blur' }
  ],
  deviceIp: [
    { required: true, message: '请输入设备IP地址', trigger: 'blur' },
    { pattern: /^((2[0-4]\d|25[0-5]|[01]?\d\d?)\.){3}(2[0-4]\d|25[0-5]|[01]?\d\d?)$/, message: 'IP地址格式不正确', trigger: 'blur' }
  ],
  devicePort: [
    { required: true, message: '请输入端口号', trigger: 'blur' }
  ],
  devicePassword: [
    { required: true, message: '请输入设备密码', trigger: 'blur' }
  ],
  deviceType: [
    { required: true, message: '请选择设备类型', trigger: 'change' }
  ],
  location: [
    { required: true, message: '请输入设备位置', trigger: 'blur' }
  ]
}

// 回调配置表单
const callbackForm = reactive({
  baseUrl: 'http://localhost:8080',
  // 识别回调
  enableIdentify: false,
  identifyPath: '/api/member-entry-exit/device-identify/callback',
  identifyBase64Enable: false,
  // 注册照片回调
  enableImgReg: false,
  imgRegPath: '/api/device-image/register-callback',
  imgRegBase64Enable: false,
  // 心跳回调
  enableHeartbeat: false,
  heartbeatPath: '/api/device/heartbeat',
  heartbeatInterval: 60
})

// 计算属性
const fullCallbackUrl = computed(() => {
  return `${callbackForm.baseUrl}${callbackForm.identifyPath}`
})

// 获取设备列表
const getDeviceList = async (searchParams = {}) => {
  try {
    loading.value = true
    // 合并搜索参数
    const params = {
      ...searchParams,
      deviceName: searchForm.deviceName,
      deviceIp: searchForm.deviceIp,
      status: searchForm.status
    }
    
    // 过滤掉空值
    Object.keys(params).forEach(key => {
      if (params[key] === '' || params[key] === null || params[key] === undefined) {
        delete params[key]
      }
    })
    
    const response = await devicePersonAPI.getDeviceList(params)
    deviceList.value = (response.data || []).map(device => ({
      ...device,
      callbackStatus: device.callbackStatus || 0,
      lastCallbackTime: device.lastCallbackTime || null,
      callbackConfiguring: false
    }))
  } catch (error) {
    ElMessage.error(`获取设备列表失败: ${error.message || '网络错误'}`)
    deviceList.value = []
  } finally {
    loading.value = false
  }
}

// 刷新设备状态
const refreshDeviceStatus = async () => {
  try {
    statusLoading.value = true
    
    // 先获取设备列表
    await getDeviceList()
    
    // 然后逐个测试设备连接状态
    if (deviceList.value.length > 0) {
      const testPromises = deviceList.value.map(async (device) => {
        try {
          // 调用后端测试连接接口
          await accessControlAPI.testDeviceConnection(device.id)
        } catch (error) {
          console.warn(`设备 ${device.deviceName} 连接测试失败:`, error)
        }
      })
      
      // 等待所有测试完成
      await Promise.all(testPromises)
      
      // 重新获取设备列表以显示最新状态
      await getDeviceList()
    }
    
    ElMessage.success('设备状态刷新成功')
  } catch (error) {
    ElMessage.error('刷新设备状态失败')
  } finally {
    statusLoading.value = false
  }
}

// 搜索
const handleSearch = () => {
  getDeviceList()
}

// 重置搜索
const handleReset = () => {
  Object.assign(searchForm, {
    deviceName: '',
    deviceIp: '',
    status: null
  })
  getDeviceList()
}

// 添加设备
const handleAdd = () => {
  isEdit.value = false
  dialogVisible.value = true
  resetForm()
}

// 编辑设备
const handleEdit = (row) => {
  isEdit.value = true
  dialogVisible.value = true
  Object.assign(deviceForm, row)
}

// 删除设备
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(`确定要删除设备"${row.deviceName}"吗？`, '确认删除', {
      type: 'warning'
    })
    
    await accessControlAPI.deleteDevice(row.id)
    ElMessage.success('删除成功')
    await getDeviceList()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(`删除失败: ${error.message || '网络错误'}`)
    }
  }
}

// 测试设备连接
const handleTestConnection = async (row) => {
  try {
    row.testing = true
    console.log('开始测试设备连接，设备ID:', row.id)
    
    const response = await accessControlAPI.testDeviceConnection(row.id)
    console.log('测试连接响应:', response)
    
    if (response.code === 200 && response.data === true) {
      ElMessage.success('设备连接测试成功！设备状态已更新')
      
      // 立即更新当前行的状态
      row.status = 1 // 设置为在线
      row.lastHeartbeat = new Date().toISOString()
      
      // 重新获取设备列表以确保数据同步
      setTimeout(async () => {
        await getDeviceList()
        console.log('设备列表已刷新')
      }, 500)
    } else {
      ElMessage.error(`设备连接测试失败: ${response.message || '未知错误'}`)
      row.status = 0 // 设置为离线
      
      // 重新获取设备列表
      await getDeviceList()
    }
  } catch (error) {
    console.error('测试连接异常:', error)
    ElMessage.error(`测试连接失败: ${error.message || '网络错误'}`)
    row.status = 0 // 设置为离线
    
    // 重新获取设备列表
    await getDeviceList()
  } finally {
    row.testing = false
  }
}

// 远程开门
const handleOpenDoor = async (row) => {
  try {
    const response = await accessControlAPI.openDoor(row.deviceId || row.id, 1, '远程开门')
    if (response.code === 200) {
      ElMessage.success('开门指令发送成功！')
    } else {
      ElMessage.error(`开门指令发送失败: ${response.message || '未知错误'}`)
    }
  } catch (error) {
    ElMessage.error(`开门失败: ${error.message || '网络错误'}`)
  }
}

// 重启设备
const handleRestart = async (row) => {
  try {
    await ElMessageBox.confirm(`确定要重启设备"${row.deviceName}"吗？`, '确认重启', {
      type: 'warning'
    })
    
    const response = await accessControlAPI.restartDevice(row.deviceId || row.id)
    if (response.code === 200) {
      ElMessage.success('设备重启指令发送成功')
      // 更新设备状态为离线（因为重启中）
      row.status = 0
    } else {
      ElMessage.error(`设备重启失败: ${response.message || '未知错误'}`)
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(`重启失败: ${error.message || '网络错误'}`)
    }
  }
}

// 回调配置
const handleConfigCallback = (row) => {
  currentCallbackDevice.value = {
    ...row,
    callbackStatus: row.callbackStatus || 0,
    lastCallbackTime: row.lastCallbackTime || null
  }
  currentCallbackStatus.value = null
  callbackTestResult.value = null
  
  // 重置表单
  callbackForm.enableIdentify = false
  callbackForm.enableImgReg = false
  callbackForm.enableHeartbeat = false
  callbackForm.identifyBase64Enable = false
  callbackForm.imgRegBase64Enable = false
  callbackForm.heartbeatInterval = 60
  
  callbackDialogVisible.value = true
}

// 查询回调配置
const handleQueryCallback = async () => {
  try {
    callbackQuerying.value = true
    
    const response = await fetch(`http://${currentCallbackDevice.value.deviceIp}:${currentCallbackDevice.value.devicePort}/device/callback?pass=${encodeURIComponent(currentCallbackDevice.value.devicePassword)}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    })
    
    const result = await response.json()
    
    if (result.success && result.data) {
      currentCallbackStatus.value = result.data
      ElMessage.success('查询回调配置成功')
    } else {
      ElMessage.error(`查询失败: ${result.msg || '未知错误'}`)
    }
  } catch (error) {
    ElMessage.error(`查询失败: ${error.message || '网络错误'}`)
  } finally {
    callbackQuerying.value = false
  }
}

// 应用回调配置
const handleApplyCallback = async () => {
  try {
    callbackApplying.value = true
    let successCount = 0
    let totalCount = 0
    
    // 1. 识别回调配置
    if (callbackForm.enableIdentify) {
      totalCount++
      try {
        const identifyUrl = callbackForm.identifyPath ? `${callbackForm.baseUrl}${callbackForm.identifyPath}` : ''
        const formData = new URLSearchParams()
        formData.append('pass', currentCallbackDevice.value.devicePassword)
        formData.append('callbackUrl', identifyUrl)
        if (callbackForm.identifyBase64Enable) {
          formData.append('base64Enable', '2')
        }
        
        const response = await fetch(`http://${currentCallbackDevice.value.deviceIp}:${currentCallbackDevice.value.devicePort}/setIdentifyCallBack`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: formData
        })
        
        const result = await response.json()
        if (result.success) {
          successCount++
          ElMessage.success('识别回调配置成功')
        } else {
          ElMessage.error(`识别回调配置失败: ${result.msg || '未知错误'}`)
        }
      } catch (error) {
        ElMessage.error(`识别回调配置失败: ${error.message}`)
      }
    }
    
    // 2. 注册照片回调配置
    if (callbackForm.enableImgReg) {
      totalCount++
      try {
        const imgRegUrl = callbackForm.imgRegPath ? `${callbackForm.baseUrl}${callbackForm.imgRegPath}` : ''
        const formData = new URLSearchParams()
        formData.append('pass', currentCallbackDevice.value.devicePassword)
        formData.append('url', imgRegUrl)
        if (callbackForm.imgRegBase64Enable) {
          formData.append('base64Enable', '2')
        }
        
        const response = await fetch(`http://${currentCallbackDevice.value.deviceIp}:${currentCallbackDevice.value.devicePort}/setImgRegCallBack`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: formData
        })
        
        const result = await response.json()
        if (result.success) {
          successCount++
          ElMessage.success('注册照片回调配置成功')
        } else {
          ElMessage.error(`注册照片回调配置失败: ${result.msg || '未知错误'}`)
        }
      } catch (error) {
        ElMessage.error(`注册照片回调配置失败: ${error.message}`)
      }
    }
    
    // 3. 心跳回调配置
    if (callbackForm.enableHeartbeat) {
      totalCount++
      try {
        const heartbeatUrl = callbackForm.heartbeatPath ? `${callbackForm.baseUrl}${callbackForm.heartbeatPath}` : ''
        const formData = new URLSearchParams()
        formData.append('pass', currentCallbackDevice.value.devicePassword)
        formData.append('url', heartbeatUrl)
        formData.append('interval', callbackForm.heartbeatInterval.toString())
        
        const response = await fetch(`http://${currentCallbackDevice.value.deviceIp}:${currentCallbackDevice.value.devicePort}/setDeviceHeartBeat`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: formData
        })
        
        const result = await response.json()
        if (result.success) {
          successCount++
          ElMessage.success('心跳回调配置成功')
        } else {
          ElMessage.error(`心跳回调配置失败: ${result.msg || '未知错误'}`)
        }
      } catch (error) {
        ElMessage.error(`心跳回调配置失败: ${error.message}`)
      }
    }
    
    if (totalCount === 0) {
      ElMessage.warning('请至少选择一种回调类型')
      return
    }
    
    if (successCount === totalCount) {
      ElMessage.success(`所有回调配置成功 (${successCount}/${totalCount})`)
      // 更新设备状态
      currentCallbackDevice.value.callbackStatus = 1
      currentCallbackDevice.value.lastCallbackTime = new Date().toLocaleString()
      
      // 更新设备列表中的对应项
      const deviceIndex = deviceList.value.findIndex(d => d.id === currentCallbackDevice.value.id)
      if (deviceIndex !== -1) {
        deviceList.value[deviceIndex].callbackStatus = 1
        deviceList.value[deviceIndex].lastCallbackTime = currentCallbackDevice.value.lastCallbackTime
      }
    } else {
      ElMessage.warning(`部分回调配置成功 (${successCount}/${totalCount})`)
    }
    
  } catch (error) {
    ElMessage.error(`配置回调失败: ${error.message || '网络错误'}`)
  } finally {
    callbackApplying.value = false
  }
}

// 测试回调
const handleTestCallback = async () => {
  try {
    callbackTesting.value = true
    callbackTestResult.value = null
    
    let testData = {
      deviceKey: currentCallbackDevice.value.serialNumber,
      deviceIp: currentCallbackDevice.value.deviceIp,
      devicePort: currentCallbackDevice.value.devicePort,
      testType: 'face',
      personId: 'test_user'
    }
    
    const response = await accessControlAPI.testDeviceCallback(testData)
    
    callbackTestResult.value = {
      success: response.code === 200,
      message: response.message || (response.code === 200 ? '测试成功' : '测试失败'),
      data: response.data
    }
    
    if (response.code === 200) {
      ElMessage.success('回调测试成功')
    } else {
      ElMessage.error(`回调测试失败: ${response.message || '未知错误'}`)
    }
  } catch (error) {
    callbackTestResult.value = {
      success: false,
      message: error.message || '测试失败',
      data: null
    }
    ElMessage.error(`测试失败: ${error.message || '网络错误'}`)
  } finally {
    callbackTesting.value = false
  }
}

// 关闭回调配置对话框
const handleCallbackDialogClose = () => {
  callbackTestResult.value = null
  currentCallbackDevice.value = null
  currentCallbackStatus.value = null
}

// 切换启用状态
const handleToggleEnabled = async (row) => {
  const originalValue = row.enabled
  try {
    await accessControlAPI.updateDevice(row)
    ElMessage.success('状态更新成功')
  } catch (error) {
    ElMessage.error(`状态更新失败: ${error.message || '网络错误'}`)
    // 恢复原状态
    row.enabled = originalValue
  }
}

// 提交表单
const handleSubmit = async () => {
  try {
    await deviceFormRef.value.validate()
    
    submitLoading.value = true
    
    // 调试日志
    console.log('提交设备基本信息:', deviceForm)
    console.log('是否编辑模式:', isEdit.value)
    console.log('设备ID:', deviceForm.id)
    
    // 只保存基本信息到数据库，不涉及设备配置
    if (isEdit.value) {
      const response = await accessControlAPI.updateDevice(deviceForm)
      console.log('更新响应:', response)
      ElMessage.success('设备基本信息更新成功')
    } else {
      const response = await accessControlAPI.addDevice(deviceForm)
      console.log('添加响应:', response)
      ElMessage.success('设备基本信息添加成功')
    }
    
    dialogVisible.value = false
    await getDeviceList()
    
    // 提示用户设备配置需要单独设置
    if (isEdit.value && activeTab.value === 'config') {
      ElMessage.info('设备基本信息已保存，设备配置需要通过"设备配置"Tab中的按钮单独设置')
    }
    
  } catch (error) {
    console.error('提交失败:', error)
    ElMessage.error(`操作失败: ${error.message || '网络错误'}`)
  } finally {
    submitLoading.value = false
  }
}

// 关闭对话框
const handleDialogClose = () => {
  resetForm()
  deviceFormRef.value?.clearValidate()
  
  // 重置设备配置相关状态
  deviceConfig.value = null
  activeTab.value = 'basic'
  activeConfigTab.value = 'voice'
  configLoading.value = false
  configSaving.value = false
  configResetting.value = false
}

// 重置表单
const resetForm = () => {
  Object.assign(deviceForm, {
    id: null,
    deviceName: '',
    deviceIp: '',
    devicePort: 8090,
    devicePassword: '',
    deviceType: 'ACCESS_CONTROL',
    serialNumber: '',
    location: '',
    enabled: 1,
    remark: ''
  })
}

// 格式化日期时间
const formatDateTime = (dateTime) => {
  if (!dateTime) return '-'
  return new Date(dateTime).toLocaleString('zh-CN')
}

// 获取序列号
const handleGetSerial = async () => {
  try {
    serialLoading.value = true
    
    // 验证输入
    if (!deviceForm.deviceIp || !deviceForm.devicePort || !deviceForm.devicePassword) {
      ElMessage.error('请先填写设备IP、端口和密码')
      return
    }
    
    // 尝试通过后端API获取序列号
    const response = await accessControlAPI.getDeviceSerialNumber(
      deviceForm.deviceIp, 
      deviceForm.devicePort, 
      deviceForm.devicePassword
    )
    
    if (response.code === 200 && response.data) {
      deviceForm.serialNumber = response.data
      ElMessage.success(`获取设备序列号成功: ${response.data}`)
    } else {
      // 如果后端API失败，提供手动输入的提示
      ElMessage.warning(`自动获取序列号失败: ${response.message || '未知错误'}，请手动输入设备序列号`)
      console.error('获取序列号失败:', response.message)
    }
  } catch (error) {
    console.error('获取序列号异常:', error)
    ElMessage.warning('自动获取序列号失败，请手动输入设备序列号')
  } finally {
    serialLoading.value = false
  }
}

// 获取设备配置
const handleGetDeviceConfig = async () => {
  try {
    configLoading.value = true
    
    if (!deviceForm.deviceIp || !deviceForm.devicePort || !deviceForm.devicePassword) {
      ElMessage.error('请先填写设备IP、端口和密码')
      return
    }
    
    const response = await accessControlAPI.getDeviceConfig(
      deviceForm.deviceIp, 
      deviceForm.devicePort, 
      deviceForm.devicePassword
    )
    console.log('获取设备配置响应:', response)
    
    if (response.code === 200 && response.data) {
      deviceConfig.value = {
        ...getDefaultDeviceConfig(),
        ...response.data
      }
      ElMessage.success('设备配置获取成功')
    } else {
      // 如果获取失败，使用默认配置
      deviceConfig.value = getDefaultDeviceConfig()
      ElMessage.warning(`设备配置获取失败: ${response.message || '未知错误'}，已加载默认配置`)
    }
  } catch (error) {
    console.error('获取设备配置异常:', error)
    // 异常时也提供默认配置
    deviceConfig.value = getDefaultDeviceConfig()
    ElMessage.error('获取设备配置失败，已加载默认配置')
  } finally {
    configLoading.value = false
  }
}

// 保存设备配置
const handleSaveDeviceConfig = async () => {
  try {
    configSaving.value = true
    
    if (!deviceForm.deviceIp || !deviceForm.devicePort || !deviceForm.devicePassword) {
      ElMessage.error('请先填写设备IP、端口和密码')
      return
    }
    
    if (!deviceConfig.value) {
      ElMessage.error('请先获取设备配置')
      return
    }
    
    const response = await accessControlAPI.saveDeviceConfig(
      deviceForm.deviceIp, 
      deviceForm.devicePort, 
      deviceForm.devicePassword,
      deviceConfig.value
    )
    console.log('保存设备配置响应:', response)
    
    if (response.code === 200) {
      ElMessage.success('设备配置保存成功')
    } else {
      ElMessage.error(`设备配置保存失败: ${response.message || '未知错误'}`)
    }
  } catch (error) {
    console.error('保存设备配置异常:', error)
    ElMessage.error(`保存设备配置失败: ${error.message || '网络错误'}`)
  } finally {
    configSaving.value = false
  }
}

// 重置设备配置
const handleResetDeviceConfig = async () => {
  try {
    configResetting.value = true
    
    if (!deviceForm.deviceIp || !deviceForm.devicePort || !deviceForm.devicePassword) {
      ElMessage.error('请先填写设备IP、端口和密码')
      return
    }
    
    if (!deviceConfig.value) {
      ElMessage.error('请先获取设备配置')
      return
    }
    
    const response = await accessControlAPI.resetDeviceConfig(
      deviceForm.deviceIp, 
      deviceForm.devicePort, 
      deviceForm.devicePassword
    )
    console.log('重置设备配置响应:', response)
    
    if (response.code === 200) {
      deviceConfig.value = getDefaultDeviceConfig()
      ElMessage.success('设备配置重置成功')
    } else {
      ElMessage.error(`设备配置重置失败: ${response.message || '未知错误'}`)
    }
  } catch (error) {
    console.error('重置设备配置异常:', error)
    ElMessage.error(`重置设备配置失败: ${error.message || '网络错误'}`)
  } finally {
    configResetting.value = false
  }
}

// 获取默认设备配置
const getDefaultDeviceConfig = () => {
  return {
    // 语音相关配置
    ttsEnable: 2, // 语音播报总开关 1.关闭 2.打开
    ttsModType: 1, // 语音播报类型（验证成功）1.播报名字 2.不播报 100.自定义
    ttsModContent: '', // 语音播报自定义内容（验证成功）
    ttsModStrangerType: 1, // 语音播报类型（陌生人）1.人员未注册 2.不播报 100.自定义
    ttsModStrangerContent: '', // 语音播报自定义内容（陌生人）
    recNoPerTtsModeType: 1, // 语音播报类型（权限不足）1.未在通行时间 2.不播报 100.自定义
    recNoPerTtsModeContent: '', // 语音播报自定义内容（权限不足）
    touchTone: 2, // 触屏声音 1.关闭 2.开启
    
    // 验证结果显示
    displayModType: 1, // 首行文本提示模式（验证成功）1.姓名 2.不显示 3.显示工号 100.自定义
    displayModContent: '', // 首行文本提示自定义内容（验证成功）
    recSucDisplayText2Type: 1, // 次行文本提示模式（验证成功）1.验证成功 2.不显示 100.自定义
    recSucDisplayText2Content: '', // 次行文本提示自定义内容（验证成功）
    displayModStrangerType: 1, // 首行文本提示模式（陌生人）1.人员未注册 2.不显示 100.自定义
    displayModStrangerContent: '', // 首行文本提示自定义内容（陌生人）
    displayModStranger2Type: 1, // 次行文本提示模式（陌生人）1.请联系管理员 2.不显示 100.自定义
    displayModStranger2Content: '', // 次行文本提示自定义内容（陌生人）
    recNoPerDisplayText1Type: 1, // 首行文本提示模式（权限不足）1.姓名 2.不显示 3.工号 100.自定义
    recNoPerDisplayText1Content: '', // 首行文本提示自定义内容（权限不足）
    recNoPerDisplayText2Type: 1, // 次行文本提示模式（权限不足）1.未在通行时间 2.不显示 100.自定义
    recNoPerDisplayText2Content: '', // 次行文本提示自定义内容（权限不足）
    
    // 人脸识别相关配置
    isRecognitionOpen: 2, // 人像比对开关 1.关闭 2.打开
    multiplayerDetection: 1, // 人像检测类型 1.多人识别 2.单人识别
    recRank: 1, // 活体检测开关 1.关闭 3.打开
    isSimilarEnable: 1, // 照片相似度比对 1.关闭 2.开启
    identifyDistance: 80, // 识别距离(cm) 30-200
    recDoubleValue: 80, // 1:1 阈值 0-100
    identifyScores: 80, // 1:N 阈值 0-100
    saveIdentifyTime: 5, // 记录去重(秒) 0-86400
    recStrangerType: 1, // 陌生人提醒开关 1.关闭 2.打开
    recStrangerTimesThreshold: 3, // 陌生人判定次数 1-20
    
    // 屏幕显示配置
    companyName: '人像识别系统', // 公司名称
    deviceName: '', // 设备名称
    screenSaverTime: 180, // 进入屏保时间(秒) 60-300
    showIp: 2, // 是否显示IP 1.隐藏 2.显示
    showDeviceKey: 2, // 是否显示设备序列号 1.隐藏 2.显示
    showPeopleNum: 2, // 是否显示人数 1.隐藏 2.显示
    showDeviceVersion: 2, // 是否显示软件版本号 1.隐藏 2.显示
    
    // 硬件设置
    audioVolume: 80, // 音量 0-100
    antiTamper: 2, // 设备防拆开关 1.关 2.开
    delayTimeForCloseDoor: 3000, // 开门时长(ms) 100-25500
    switchMode: 2, // 继电器模式 0.常闭 1.常开 2.正常模式
    delayTimeForOpenDoor: 0, // 继电器延后打开(ms) 0-25500
    isOpenRelay: 1, // 验证成功继电器输出 1.打开 2.关闭
    
    // 其他配置
    applicationName: '人像识别系统', // 应用名称
    comModContent: '', // 通信模块内容
    comModType: 1, // 通信模块类型
    isOpenDoorAuto: 2, // 自动开门 1.关闭 2.开启
    isOpenDoorButton: 2, // 按钮开门 1.关闭 2.开启
    isOpenStrangerRecord: 2, // 陌生人记录 1.关闭 2.开启
    passWordLevel: 2, // 密码等级 1.简单 2.复杂
    restoreFactoryEnable: 1, // 恢复出厂设置 1.关闭 2.开启
    timingSwitchEnable: 1, // 定时开关 1.关闭 2.开启
    timingSwitchTime: '', // 定时开关时间
    wifiEnable: 1, // WIFI开关 1.关闭 2.开启
    wifiPassword: '', // WIFI密码
    wifiSSID: '' // WIFI名称
  }
}

// 计算属性
const canLoadConfig = computed(() => {
  return deviceForm.deviceIp && 
         deviceForm.devicePort && 
         deviceForm.devicePassword && 
         !configLoading.value && 
         !configSaving.value &&
         !configResetting.value
})

// 页面加载时获取数据
onMounted(() => {
  getDeviceList()
})
</script>

<style lang="scss" scoped>
.access-control-device {
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    
    h2 {
      margin: 0;
      color: var(--bp-text-primary);
    }
    
    .header-actions {
      display: flex;
      gap: 12px;
    }
    
    .add-btn {
      background: var(--bp-primary);
      border-color: var(--bp-primary);
    }
  }
  
  .search-card {
    margin-bottom: 20px;
    
    :deep(.el-card__body) {
      padding: 20px;
    }
  }
  
  .table-card {
    :deep(.el-card__body) {
      padding: 0;
    }
    
    .el-table {
      .el-button-group {
        .el-button {
          margin-right: 0;
        }
      }
    }
  }
  
  :deep(.el-dialog__body) {
    padding: 20px;
  }
  
  :deep(.el-tabs__content) {
    padding-top: 20px;
  }
}

// 深色主题下的表格样式修复
[data-theme="dark"] .access-control-device {
  background-color: var(--bp-bg-primary);
  color: var(--bp-text-primary);
  
  .search-card {
    background-color: var(--bp-bg-secondary);
    border-radius: 8px;
    border: 1px solid var(--bp-border);
    
    :deep(.el-card) {
      background-color: var(--bp-bg-secondary) !important;
      border: 1px solid var(--bp-border) !important;
      
      .el-card__body {
        background-color: var(--bp-bg-secondary) !important;
      }
    }
  }
  
  .table-card {
    background-color: var(--bp-bg-secondary);
    border-radius: 8px;
    border: 1px solid var(--bp-border);
    
    :deep(.el-card) {
      background-color: var(--bp-bg-secondary) !important;
      border: 1px solid var(--bp-border) !important;
      
      .el-card__body {
        background-color: var(--bp-bg-secondary) !important;
      }
    }
  }
  
  // 回调状态卡片样式
  .callback-status-card {
    :deep(.el-card__body) {
      padding: 12px;
    }
  }
  
  .callback-status-item {
    margin-bottom: 8px;
    
    &:last-child {
      margin-bottom: 0;
    }
    
    .el-tag {
      font-size: 12px;
      padding: 4px 8px;
      max-width: 100%;
      word-break: break-all;
    }
  }
  
  .callback-option {
    margin-top: 8px;
    color: var(--bp-text-secondary);
    font-size: 12px;
    
    .el-checkbox {
      margin-right: 0;
    }
  }
  
  // 表格表头样式修复
  :deep(.el-table) {
    background-color: var(--bp-bg-secondary) !important;
    
    .el-table__header-wrapper {
      background-color: var(--bp-bg-tertiary) !important;
      
      th {
        background-color: var(--bp-bg-tertiary) !important;
        color: var(--bp-text-primary) !important;
        border-bottom: 1px solid var(--bp-border) !important;
        font-weight: 600 !important;
      }
      
      .el-table__cell {
        background-color: var(--bp-bg-tertiary) !important;
        color: var(--bp-text-primary) !important;
        border-bottom: 1px solid var(--bp-border) !important;
      }
    }
    
    .el-table__body-wrapper {
      background-color: var(--bp-bg-secondary) !important;
      
      .el-table__row {
        background-color: var(--bp-bg-secondary) !important;
        
        td {
          background-color: var(--bp-bg-secondary) !important;
          color: var(--bp-text-primary) !important;
          border-bottom: 1px solid var(--bp-border) !important;
        }
        
        &:hover {
          background-color: var(--bp-bg-tertiary) !important;
          
          td {
            background-color: var(--bp-bg-tertiary) !important;
          }
        }
      }
      
      // 条纹表格样式
      .el-table__row--striped {
        background-color: var(--bp-dark-1) !important;
        
        td {
          background-color: var(--bp-dark-1) !important;
        }
        
        &:hover {
          background-color: var(--bp-bg-tertiary) !important;
          
          td {
            background-color: var(--bp-bg-tertiary) !important;
          }
        }
      }
    }
    
    .el-table__empty-block {
      background-color: var(--bp-bg-secondary) !important;
      color: var(--bp-text-secondary) !important;
    }
  }
}

// 浅色主题下的表格样式
[data-theme="light"] .access-control-device {
  background-color: var(--bp-bg-primary);
  color: var(--bp-text-primary);
  
  .search-card {
    background-color: var(--bp-bg-secondary);
    border-radius: 8px;
    border: 1px solid var(--bp-border);
    
    :deep(.el-card) {
      background-color: var(--bp-bg-secondary) !important;
      border: 1px solid var(--bp-border) !important;
      
      .el-card__body {
        background-color: var(--bp-bg-secondary) !important;
      }
    }
  }
  
  .table-card {
    background-color: var(--bp-bg-primary);
    border-radius: 8px;
    border: 1px solid var(--bp-border);
    
    :deep(.el-card) {
      background-color: var(--bp-bg-primary) !important;
      border: 1px solid var(--bp-border) !important;
      
      .el-card__body {
        background-color: var(--bp-bg-primary) !important;
      }
    }
  }
  
  // 表格表头样式
  :deep(.el-table) {
    background-color: var(--bp-bg-primary) !important;
    
    .el-table__header-wrapper {
      background-color: var(--bp-bg-secondary) !important;
      
      th {
        background-color: var(--bp-bg-secondary) !important;
        color: var(--bp-text-primary) !important;
        border-bottom: 1px solid var(--bp-border) !important;
        font-weight: 600 !important;
      }
      
      .el-table__cell {
        background-color: var(--bp-bg-secondary) !important;
        color: var(--bp-text-primary) !important;
        border-bottom: 1px solid var(--bp-border) !important;
      }
    }
    
    .el-table__body-wrapper {
      background-color: var(--bp-bg-primary) !important;
      
      .el-table__row {
        background-color: var(--bp-bg-primary) !important;
        
        td {
          background-color: var(--bp-bg-primary) !important;
          color: var(--bp-text-primary) !important;
          border-bottom: 1px solid var(--bp-border) !important;
        }
        
        &:hover {
          background-color: var(--bp-bg-secondary) !important;
          
          td {
            background-color: var(--bp-bg-secondary) !important;
          }
        }
      }
      
      // 条纹表格样式
      .el-table__row--striped {
        background-color: var(--bp-bg-secondary) !important;
        
        td {
          background-color: var(--bp-bg-secondary) !important;
        }
        
        &:hover {
          background-color: var(--bp-bg-tertiary) !important;
          
          td {
            background-color: var(--bp-bg-tertiary) !important;
          }
        }
      }
    }
    
    .el-table__empty-block {
      background-color: var(--bp-bg-primary) !important;
      color: var(--bp-text-secondary) !important;
    }
  }
}
</style> 