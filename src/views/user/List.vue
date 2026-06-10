<template>
  <div class="user-list">
    <el-form :inline="true" :model="queryForm" class="query-form">
      <el-form-item label="用户名">
        <el-input v-model="queryForm.username" placeholder="请输入用户名" clearable />
      </el-form-item>
      <el-form-item label="昵称">
        <el-input v-model="queryForm.name" placeholder="请输入昵称" clearable />
      </el-form-item>
      <el-form-item label="状态">
        <el-select v-model="queryForm.status" placeholder="请选择状态" clearable>
          <el-option label="正常" value="1" />
          <el-option label="已冻结" value="0" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="onSearch">
          <el-icon><Search /></el-icon> 查询
        </el-button>
        <el-button @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
    
    <el-table :data="dataList" v-loading="loading" border stripe>
      <el-table-column prop="username" label="用户名" min-width="120" />
      <el-table-column prop="name" label="昵称" min-width="100" />
      <el-table-column prop="phone" label="手机号" width="120" />
      <el-table-column prop="email" label="邮箱" min-width="180" />
      <el-table-column prop="createdAt" label="注册时间" width="180">
        <template #default="scope">
          {{ formatTime(scope.row.createdAt) }}
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100">
        <template #default="scope">
          <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
            {{ scope.row.status === 1 ? '正常' : '已冻结' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="220" fixed="right">
        <template #default="scope">
          <el-button type="text" @click="viewDetails(scope.row)">详情</el-button>
          <el-button 
            type="text" 
            @click="toggleStatus(scope.row)"
            :type="scope.row.status === 1 ? 'warning' : 'success'"
          >
            {{ scope.row.status === 1 ? '冻结' : '解冻' }}
          </el-button>
          <el-button type="text" @click="resetPassword(scope.row)">
            <span style="color: #409eff;">重置密码</span>
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <el-pagination
      @current-change="handleCurrentChange"
      :current-page="queryForm.pageNum"
      :page-size="queryForm.pageSize"
      :total="total"
      background
      layout="total, prev, pager, next, jumper"
      style="margin-top: 20px;"
    />
    
    <!-- 用户详情对话框 -->
    <el-dialog v-model="detailVisible" title="用户详情" width="600px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="用户名">{{ currentUser.username }}</el-descriptions-item>
        <el-descriptions-item label="昵称">{{ currentUser.name }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ currentUser.phone }}</el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ currentUser.email }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="currentUser.status === 1 ? 'success' : 'danger'">
            {{ currentUser.status === 1 ? '正常' : '已冻结' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="注册时间">
          {{ formatTime(currentUser.createdAt) }}
        </el-descriptions-item>
        <el-descriptions-item label="个人简介" :span="2">
          {{ currentUser.bio || '暂无简介' }}
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import { userApi } from '@/api/user-api'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import Constants from '@/utils/constants'

const loading = ref(false)
const dataList = ref([])
const total = ref(0)
const detailVisible = ref(false)
const currentUser = ref<any>({})

const queryForm = reactive({
  username: '',
  name: '',
  status: '',
  pageNum: 1,
  pageSize: Constants.PAGE_SIZE
})

// 查询用户列表
const loadUsers = async () => {
  loading.value = true
  try {
    const res = await userApi.list(queryForm, queryForm.pageNum, queryForm.pageSize)
    dataList.value = res.data.list
    total.value = res.data.total
  } catch (error) {
    console.error('获取用户列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 搜索
const onSearch = () => {
  queryForm.pageNum = 1
  loadUsers()
}

// 重置查询
const resetQuery = () => {
  queryForm.username = ''
  queryForm.name = ''
  queryForm.status = ''
  queryForm.pageNum = 1
  loadUsers()
}

// 分页
const handleCurrentChange = (val: number) => {
  queryForm.pageNum = val
  loadUsers()
}

// 查看详情
const viewDetails = (row: any) => {
  currentUser.value = row
  detailVisible.value = true
}

// 切换用户状态
const toggleStatus = (row: any) => {
  const action = row.status === 1 ? '冻结' : '解冻'
  ElMessageBox.confirm(
    `确定要${action}用户「${row.username}」吗？`,
    '提示',
    { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }
  ).then(async () => {
    try {
      const newStatus = row.status === 1 ? 0 : 1
      await userApi.freezeUser(row.id, newStatus)
      ElMessage.success(`${action}成功`)
      loadUsers()
    } catch (error) {
      ElMessage.error(`${action}失败`)
    }
  }).catch(() => {})
}

// 重置密码
const resetPassword = (row: any) => {
  ElMessageBox.confirm(
    `确定要重置用户「${row.username}」的密码吗？`,
    '提示',
    { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }
  ).then(async () => {
    try {
      await userApi.resetPassword(row.id)
      ElMessage.success('密码已重置为默认密码')
    } catch (error) {
      ElMessage.error('重置密码失败')
    }
  }).catch(() => {})
}

// 格式化时间
const formatTime = (time: string) => {
  if (!time) return ''
  const date = new Date(time)
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString()
}

onMounted(() => {
  loadUsers()
})
</script>

<style lang="less" scoped>
.user-list {
  padding: 20px;
}

.query-form {
  margin-bottom: 20px;
}
</style>