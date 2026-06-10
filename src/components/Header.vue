<template>
  <div class="header">
    <div class="header-menu">
      <div class="header-logo">
        <div class="logo-icon">🍲</div>
        <div class="header-title">粤菜记忆系统</div>
      </div>
      <div class="header-rinfo">
        <div class="user-info">
          <el-dropdown @command="handleCommand">
            <span class="user-dropdown">
              <el-avatar :size="36" :icon="UserFilled" />
              <div class="user-details">
                <span class="username">{{ currentUser.username || currentUser.name }}</span>
                <span class="role-tag" :class="isAdminLoggedIn ? 'admin' : 'user'">
                  {{ isAdminLoggedIn ? '管理员' : '用户' }}
                </span>
              </div>
              <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <!-- 普通用户显示完整菜单 -->
                <template v-if="!isAdminLoggedIn">
                  <el-dropdown-item command="profile">
                    <el-icon><User /></el-icon> 个人资料
                  </el-dropdown-item>
                  <el-dropdown-item command="my-recipes">
                    <el-icon><Document /></el-icon> 我的菜谱
                  </el-dropdown-item>
                  <el-dropdown-item command="favorites">
                    <el-icon><Star /></el-icon> 我的收藏
                  </el-dropdown-item>
                </template>
                <!-- 管理员只显示退出登录 -->
                <el-dropdown-item divided command="logout">
                  <el-icon><SwitchButton /></el-icon> 退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { adminApi } from '../api/admin-api'
import { userApi } from '../api/user-api'
import { useAdminStore } from '@/stores/admin'
import { useUserStore } from '@/stores/user'
import { storeToRefs } from 'pinia'
import { ElMessage } from 'element-plus'
import { 
  User, UserFilled, Document, Star, 
  ArrowDown, SwitchButton 
} from '@element-plus/icons-vue'

const router = useRouter()
const adminStore = useAdminStore()
const userStore = useUserStore()
const { admin, isLoggedIn: isAdminLoggedIn } = storeToRefs(adminStore)
const { user, isLoggedIn: isUserLoggedIn } = storeToRefs(userStore)

// 计算当前用户信息
const currentUser = computed(() => {
  if (isUserLoggedIn.value) {
    return user.value
  }
  return admin.value
})

// 加载用户信息
onMounted(() => {
  userStore.loadUserFromStorage()
})

// 处理下拉菜单命令
const handleCommand = (command) => {
  switch (command) {
    case 'profile':
      router.push('/profile')
      break
    case 'my-recipes':
      router.push('/my-recipes')
      break
    case 'favorites':
      router.push('/favorite-recipes')
      break
    case 'logout':
      logout()
      break
  }
}

// 退出登录
async function logout() {
  try {
    if (isUserLoggedIn.value) {
      await userApi.logout()
    }
    ElMessage.success('已退出登录')
  } catch (error) {
    console.error('退出登录失败:', error)
  } finally {
    adminStore.logout()
    userStore.logout()
    window.location.href = '/login'
  }
}
</script>

<style lang="less" scoped>
.header {
  width: 100%;
  height: 90px;
  padding: 0 20px;
  position: fixed;
  z-index: 11;
  left: 0;
  top: 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.header-menu {
  position: relative;
  list-style: none;
  height: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-logo {
  display: flex;
  align-items: center;
  height: 100%;
  gap: 12px;
  
  .logo-icon {
    font-size: 42px;
  }
}

.header-title {
  color: #ffffff;
  font-size: 24px;
  font-weight: bold;
  letter-spacing: 2px;
}

.header-rinfo {
  .user-info {
    display: flex;
    align-items: center;
  }
  
  .user-dropdown {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 16px;
    background: rgba(255, 255, 255, 0.15);
    border-radius: 24px;
    cursor: pointer;
    transition: all 0.3s;
    
    &:hover {
      background: rgba(255, 255, 255, 0.25);
    }
    
    .user-details {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      
      .username {
        color: #ffffff;
        font-size: 14px;
        font-weight: 600;
      }
      
      .role-tag {
        font-size: 10px;
        padding: 2px 8px;
        border-radius: 10px;
        margin-top: 2px;
        
        &.admin {
          background: #ff6b6b;
          color: #fff;
        }
        
        &.user {
          background: #67c23a;
          color: #fff;
        }
      }
    }
    
    .el-icon--right {
      color: #ffffff;
      margin-left: 4px;
    }
  }
}

:deep(.el-dropdown-menu__item) {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>