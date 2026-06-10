<template>
  <div class="profile-page">
    <el-card class="profile-card">
      <!-- 头像区域 -->
      <div class="avatar-section">
        <div class="avatar-wrapper">
          <el-avatar :size="120" :src="form.avatar ? 'http://localhost:8080/recipesystem' + form.avatar : ''" class="profile-avatar">
            {{ form.name?.charAt(0) || form.username?.charAt(0) }}
          </el-avatar>
          <div class="upload-avatar-btn">
            <el-upload
              :show-file-list="false"
              :before-upload="beforeAvatarUpload"
              :http-request="uploadAvatar"
            >
              <el-button size="small" type="primary">更换头像</el-button>
            </el-upload>
          </div>
        </div>
        <h2 class="user-name">{{ form.name || form.username }}</h2>
        <p class="user-bio">{{ form.bio || '暂无个人简介' }}</p>
      </div>

      <!-- 表单区域 -->
      <el-form :model="form" class="profile-form">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" disabled />
        </el-form-item>

        <el-form-item label="昵称" prop="name">
          <el-input v-model="form.name" placeholder="请输入昵称" />
        </el-form-item>

        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入手机号" />
        </el-form-item>

        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" placeholder="请输入邮箱" />
        </el-form-item>

        <el-form-item label="个人简介" prop="bio">
          <el-input
            v-model="form.bio"
            type="textarea"
            :rows="3"
            placeholder="说说你自己..."
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="注册时间">
          <span class="form-value">{{ formatDate(form.createdAt) }}</span>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSave" :loading="saving">
            保存修改
          </el-button>
          <el-button @click="resetForm">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { userApi } from '@/api/user-api';
import { useUserStore } from '@/stores/user';
import { http } from '@/utils/request';

const userStore = useUserStore();

const saving = ref(false);

const form = reactive({
  id: 0,
  username: '',
  name: '',
  phone: '',
  email: '',
  avatar: '',
  bio: '',
  createdAt: ''
});

const originalForm = reactive({});

const loadUserProfile = async () => {
  try {
    const res: any = await userApi.getUserInfo(userStore.user.id);
    if (res.code === 200) {
      Object.assign(form, res.data);
      Object.assign(originalForm, res.data);
    }
  } catch (error) {
    ElMessage.error('加载个人资料失败');
  }
};

const beforeAvatarUpload = (file: File) => {
  const isImage = file.type.startsWith('image/');
  const isLt5M = file.size / 1024 / 1024 < 5;
  if (!isImage) {
    ElMessage.error('只能上传图片文件！');
    return false;
  }
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过 5MB！');
    return false;
  }
  return true;
};

const uploadAvatar = async (options: any) => {
  const { file } = options;
  const formData = new FormData();
  formData.append('file', file);
  try {
    const res: any = await http({ url: '/common/upload', method: 'post', data: formData });
    if (res.code === 200) {
      form.avatar = res.data.url;
      ElMessage.success('头像上传成功');
    } else {
      ElMessage.error('上传失败');
    }
  } catch (error) {
    ElMessage.error('上传失败');
  }
};

const handleSave = async () => {
  saving.value = true;
  try {
    const res: any = await userApi.updateUserInfo(form);
    if (res.code === 200) {
      ElMessage.success('保存成功');
      userStore.updateUserInfo(form);
      Object.assign(originalForm, { ...form });
    } else {
      ElMessage.error(res.message || '保存失败');
    }
  } catch (error) {
    ElMessage.error('保存失败');
  } finally {
    saving.value = false;
  }
};

const resetForm = () => {
  Object.assign(form, { ...originalForm });
};

const formatDate = (date: string) => {
  if (!date) return '-';
  return new Date(date).toLocaleString('zh-CN');
};

onMounted(() => {
  loadUserProfile();
});
</script>

<style scoped>
.profile-page {
  padding: 20px;
  max-width: 600px;
  margin: 0 auto;
}

.profile-card {
  padding: 30px;
}

.avatar-section {
  text-align: center;
  margin-bottom: 30px;
  padding-bottom: 30px;
  border-bottom: 1px solid #ebeef5;
}

.avatar-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
}

.profile-avatar {
  border: 4px solid #f0f0f0;
}

.upload-avatar-btn {
  margin-top: 10px;
}

.user-name {
  margin: 20px 0 10px;
  font-size: 24px;
  font-weight: bold;
}

.user-bio {
  color: #909399;
  font-size: 14px;
}

.profile-form {
  max-width: 400px;
  margin: 0 auto;
}

.form-value {
  color: #606266;
  font-size: 14px;
}

.el-form-item__label {
  font-weight: 500;
}
</style>