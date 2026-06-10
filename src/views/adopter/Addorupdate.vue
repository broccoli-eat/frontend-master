<template>
  <el-dialog
    v-model="dialogVisible"
    :title="title"
    width="600px"
    :before-close="handleClose"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="100px"
    >
      <!-- 添加用户名和密码字段 -->
      <el-form-item label="用户名" prop="username">
        <el-input v-model="form.username" placeholder="请输入用户名" />
      </el-form-item>
      <el-form-item label="密码" prop="userpwd">
        <el-input v-model="form.userpwd" placeholder="请输入密码" show-password />
      </el-form-item>
      
      <el-form-item label="领养人姓名" prop="name">
        <el-input v-model="form.name" placeholder="请输入领养人姓名" />
      </el-form-item>
      <el-form-item label="领养人电话" prop="phone">
        <el-input v-model="form.phone" placeholder="请输入领养人电话" />
      </el-form-item>
      <el-form-item label="领养人地址">
        <el-input v-model="form.address" placeholder="请输入领养人地址" />
      </el-form-item>
      <el-form-item label="领养人邮箱">
        <el-input v-model="form.email" placeholder="请输入领养人邮箱" />
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="onSubmit">确定</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { adopterApi } from '@/api/adopter-api'

const dialogVisible = ref(false)
const title = ref('')
const formRef = ref()

const form = reactive({
  id: null,
  username: '',  // 添加用户名字段
  userpwd: '',   // 添加密码字段
  name: '',
  phone: '',
  address: '',
  email: ''
})

const rules = reactive({
  username: [    // 添加用户名验证规则
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  userpwd: [     // 添加密码验证规则
    { required: true, message: '请输入密码', trigger: 'blur' }
  ],
  name: [
    { required: true, message: '请输入领养人姓名', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入领养人电话', trigger: 'blur' }
  ]
})

const emit = defineEmits(['refresh'])

const showModal = (row) => {
  if (row) {
    title.value = '修改领养人'
    Object.assign(form, row)
  } else {
    title.value = '新增领养人'
    Object.keys(form).forEach(key => {
      if (key !== 'id') {
        form[key] = ''
      }
    })
    form.id = null
  }
  dialogVisible.value = true
}

const handleClose = () => {
  dialogVisible.value = false
  formRef.value?.resetFields()
}

const onSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (form.id) {
          await adopterApi.update(form)
          ElMessage.success('修改成功')
        } else {
          await adopterApi.add(form)
          ElMessage.success('新增成功')
        }
        handleClose()
        emit('refresh')
      } catch (e) {
        ElMessage.error(e.toString())
      }
    }
  })
}

defineExpose({
  showModal
})
</script>