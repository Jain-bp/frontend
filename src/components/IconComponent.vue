<template>
  <el-icon :size="size" :color="color">
    <User v-if="name === 'User'" />
    <Money v-else-if="name === 'Money'" />
    <TrendCharts v-else-if="name === 'TrendCharts'" />
    <Star v-else-if="name === 'Star'" />
    <Odometer v-else-if="name === 'Odometer'" />
    <UserFilled v-else-if="name === 'UserFilled'" />
    <CreditCard v-else-if="name === 'CreditCard'" />
    <Tickets v-else-if="name === 'Tickets'" />
    <Apple v-else-if="name === 'Apple'" />
    <Monitor v-else-if="name === 'Monitor'" />
    <Avatar v-else-if="name === 'Avatar'" />
    <Plus v-else-if="name === 'Plus'" />
    <Search v-else-if="name === 'Search'" />
    <Refresh v-else-if="name === 'Refresh'" />
    <Edit v-else-if="name === 'Edit'" />
    <Delete v-else-if="name === 'Delete'" />
    <Connection v-else-if="name === 'Connection'" />
    <Upload v-else-if="name === 'Upload'" />
    <Camera v-else-if="name === 'Camera'" />
    <component v-else :is="name" />
  </el-icon>
</template>

<script setup>
import {
  User, Money, TrendCharts, Star, Odometer, UserFilled,
  CreditCard, Tickets, Apple, Monitor, Avatar, Plus,
  Search, Refresh, Edit, Delete, Connection, Upload, Camera
} from '@element-plus/icons-vue'

defineProps({
  name: {
    type: String,
    required: true
  },
  size: {
    type: [String, Number],
    default: 16
  },
  color: {
    type: String,
    default: ''
  }
})
</script> 