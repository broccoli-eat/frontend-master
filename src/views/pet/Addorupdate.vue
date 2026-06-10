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
      <!-- 领养人和管理员都可以看到的字段 -->
      <el-form-item label="宠物名称" prop="name">
        <el-input v-model="form.name" placeholder="请输入宠物名称" />
      </el-form-item>
      <el-form-item label="宠物类型" prop="type">
        <el-select v-model="form.type" placeholder="请选择宠物类型">
          <el-option label="猫" value="猫" />
          <el-option label="狗" value="狗" />
          <el-option label="兔子" value="兔子" />
          <el-option label="仓鼠" value="仓鼠" />
          <el-option label="鸟类" value="鸟类" />
          <el-option label="其他" value="其他" />
        </el-select>
      </el-form-item>
      <el-form-item label="品种">
        <el-input v-model="form.breed" placeholder="请输入品种" />
      </el-form-item>
      <el-form-item label="年龄" prop="age">
        <el-input v-model.number="form.age" placeholder="请输入年龄" />
      </el-form-item>
      <el-form-item label="性别" prop="gender">
        <el-select v-model="form.gender" placeholder="请选择性别">
          <el-option label="公" value="公" />
          <el-option label="母" value="母" />
        </el-select>
      </el-form-item>
      <!-- 图片上传已注释 -->
      <!-- <!-- 图片上传已注释 -->
      <!-- <el-form-item label="图片">
        <FileUpload v-model="form.imageUrl" />
      </el-form-item> --> -->
      
      <!-- 只有管理员可以看到领养状态和领养人选择 -->
      <el-form-item v-if="!props.isAdopter" label="领养状态">
        <el-switch
          v-model="form.adopted"
          active-text="已领养"
          inactive-text="待领养"
        />
      </el-form-item>
      <el-form-item v-if="form.adopted && !props.isAdopter" label="领养人" prop="adopterId">
        <el-select v-model="form.adopterId" placeholder="请选择领养人" style="width: 100%">
          <el-option
            v-for="adopter in adopterList"
            :key="adopter.id"
            :label="`${adopter.name} - ${adopter.phone}`"
            :value="adopter.id"
          />
        </el-select>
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
import { ref, reactive, onMounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { petApi } from '@/api/pet-api'
import { adopterApi } from '@/api/adopter-api'
// // import FileUpload from '@/components/FileUpload.vue'

const props = defineProps({
  isAdopter: {
    type: Boolean,
    default: false
  }
})

const dialogVisible = ref(false)
const title = ref('')
const formRef = ref()
const adopterList = ref([])
const isUpdating = ref(false)

const form = reactive({
  id: null,
  name: '',
  type: '',
  breed: '',
  age: null,
  gender: '',
  imageUrl: '',
  adopted: false,
  adopterId: null
})

// 统一的验证规则，领养人和管理员共用
const rules = reactive({
  name: [
    { required: true, message: '请输入宠物名称', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择宠物类型', trigger: 'change' }
  ],
  age: [
    { required: true, message: '请输入年龄', trigger: 'blur' },
    { type: 'number', message: '年龄必须为数字' }
  ],
  gender: [
    { required: true, message: '请选择性别', trigger: 'change' }
  ]
})

// 只对管理员添加adopterId的验证规则
if (!props.isAdopter) {
  Object.assign(rules, {
    adopterId: [
      { required: true, message: '请选择领养人', trigger: 'change' }
    ]
  })
}

const emit = defineEmits(['refresh'])

// 监听领养状态变化
watch(() => form.adopted, (newVal) => {
  if (!newVal) {
    form.adopterId = null
  }
})

// 获取领养人列表
const getAdopterList = async () => {
  try {
    const response = await adopterApi.list({}, 1, 1000)
    adopterList.value = response.data.list
  } catch (e) {
    console.error('获取领养人列表失败:', e)
  }
}

const showModal = (row) => {
  isUpdating.value = !!row
  
  if (row) {
    title.value = '修改宠物'
    Object.assign(form, row)
    // 确保adopted是布尔值
    form.adopted = !!row.adopted
  } else {
    title.value = '新增宠物'
    Object.keys(form).forEach(key => {
      if (key !== 'id') {
        form[key] = key === 'adopted' ? false : ''
      }
    })
    form.id = null
    form.imageUrl = 'nopic.png'
  }
  dialogVisible.value = true
}

const handleClose = () => {
  dialogVisible.value = false
  formRef.value?.resetFields()
}

const onSubmit = async () => {
  if (!formRef.value) return
  
  // 动态验证规则
  const dynamicRules = { ...rules }
  if (!form.adopted && !props.isAdopter) {
    delete dynamicRules.adopterId
  }
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        // 领养人提交的表单始终保持待领养状态
        const submitForm = props.isAdopter 
          ? { ...form, adopted: false, adopterId: null }
          : form
          
        if (form.id) {
          await petApi.update(submitForm)
          ElMessage.success('修改成功')
        } else {
          await petApi.add(submitForm)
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

onMounted(() => {
  getAdopterList()
})

defineExpose({
  showModal
})
</script>