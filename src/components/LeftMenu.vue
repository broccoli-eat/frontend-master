<template>
  <el-menu
    :default-active="activeIndex"
    class="el-menu-vertical-demo"
    background-color="#545c64"
    text-color="#fff"
    active-text-color="#ffd04b"
    router
  >
    <el-menu-item index="/welcome">
      <el-icon><House /></el-icon>
      <span>首页</span>
    </el-menu-item>
    
    <!-- 菜谱管理菜单 -->
    <el-sub-menu index="2">
      <template #title>
        <el-icon><KnifeFork /></el-icon>
        <span>菜谱管理</span>
      </template>
      <el-menu-item index="/recipe">菜谱列表</el-menu-item>
      <!-- 只有普通用户可以发布菜谱，管理员只能审核 -->
      <el-menu-item v-if="!isAdminLoggedIn" index="/add-recipe">发布菜谱</el-menu-item>
    </el-sub-menu>
    
    <!-- 我的菜谱本 - 普通用户可见 -->
    <el-sub-menu v-if="isUserLoggedIn" index="3">
      <template #title>
        <el-icon><Collection /></el-icon>
        <span>我的菜谱本</span>
      </template>
      <el-menu-item index="/my-recipes">
        <el-icon><Document /></el-icon>
        我发布的菜谱
      </el-menu-item>
      <el-menu-item index="/favorite-recipes">
        <el-icon><Star /></el-icon>
        我的收藏
      </el-menu-item>
      <el-menu-item index="/profile">
        <el-icon><User /></el-icon>
        个人资料
      </el-menu-item>
    </el-sub-menu>
    
    <!-- 系统管理 - 仅管理员可见 -->
    <el-sub-menu v-if="isAdminLoggedIn" index="1">
      <template #title>
        <el-icon><Setting /></el-icon>
        <span>系统管理</span>
      </template>
      <el-menu-item index="/user">用户管理</el-menu-item>
      <el-menu-item index="/review-audit">
        <el-badge :value="pendingCount" :hidden="pendingCount === 0" :max="99">
          评论审核
        </el-badge>
      </el-menu-item>
      <el-menu-item index="/recipe-audit">
        菜谱审核
      </el-menu-item>
    </el-sub-menu>
  </el-menu>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useAdminStore } from '../stores/admin'
import { useUserStore } from '../stores/user'
import {
  House,
  Setting,
  KnifeFork,
  Collection,
  Document,
  Star,
  User
} from '@element-plus/icons-vue'

const route = useRoute()
const activeIndex = ref('/welcome')

// 获取管理员和用户的store
const adminStore = useAdminStore()
const userStore = useUserStore()

// 获取登录状态
const { isLoggedIn: isAdminLoggedIn } = storeToRefs(adminStore)
const { isLoggedIn: isUserLoggedIn } = storeToRefs(userStore)

// 待审核数量（模拟）
const pendingCount = ref(0)

watch(
  () => route.path,
  (newPath) => {
    activeIndex.value = newPath
  },
  { immediate: true }
)

// 页面加载时获取待审核数量
onMounted(() => {
  // 实际项目中应该调用接口获取待审核数量
  // 这里简化处理
})
</script>

<style scoped>
.el-menu-vertical-demo {
  height: 100vh;
}

.el-badge {
  line-height: 1;
}
</style>