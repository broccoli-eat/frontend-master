<template>
  <div class="recipe-form">
    <el-card>
      <template #header>
        <div class="card-header">
          <el-icon><Edit /></el-icon>
          <span>{{ isEdit ? '编辑菜谱' : '发布新菜谱' }}</span>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
        class="recipe-form-body"
      >
        <el-form-item label="菜谱标题" prop="title">
          <el-input v-model="form.title" placeholder="例如：奶奶的老火靓汤" maxlength="100" show-word-limit />
        </el-form-item>

        <el-form-item label="菜谱分类" prop="categoryId">
          <el-select v-model="form.categoryId" placeholder="请选择分类">
            <el-option
              v-for="cat in categories"
              :key="cat.id"
              :label="cat.name"
              :value="cat.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="封面图片" prop="coverImage">
          <el-upload
            class="cover-uploader"
            :show-file-list="false"
            :before-upload="beforeCoverUpload"
            :http-request="uploadCover"
          >
            <img v-if="form.coverImage" :src="'http://localhost:8080/recipesystem' + form.coverImage" class="cover-image" />
            <el-icon v-else class="cover-uploader-icon"><Plus /></el-icon>
          </el-upload>
          <div class="upload-tip">支持 JPG/PNG，建议尺寸 800x600</div>
        </el-form-item>

        <el-form-item label="烹饪时长">
          <el-input-number v-model="form.cookingTime" :min="1" :max="999" placeholder="分钟" />
          <span class="unit">分钟</span>
        </el-form-item>

        <el-form-item label="家传故事">
          <el-input
            v-model="form.story"
            type="textarea"
            :rows="4"
            placeholder="分享这道菜背后的故事..."
            maxlength="1000"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="食材清单">
          <div class="ingredients-editor">
            <div v-for="(item, index) in ingredientsList" :key="index" class="ingredient-row">
              <el-input v-model="item.name" placeholder="食材名称" />
              <el-input v-model="item.amount" placeholder="用量" />
              <el-button type="danger" @click="removeIngredient(index)" :icon="Delete" circle />
            </div>
            <el-button type="primary" plain @click="addIngredient">添加食材</el-button>
          </div>
        </el-form-item>

        <el-form-item label="烹饪步骤">
          <div class="steps-editor">
            <div v-for="(step, index) in stepsList" :key="index" class="step-row">
              <span class="step-number">{{ index + 1 }}</span>
              <el-input
                v-model="step.desc"
                type="textarea"
                :rows="2"
                :placeholder="`第${index + 1}步...`"
              />
              <el-button type="danger" @click="removeStep(index)" :icon="Delete" circle />
            </div>
            <el-button type="primary" plain @click="addStep">添加步骤</el-button>
          </div>
        </el-form-item>

        <el-form-item label="视频上传">
          <el-upload
            class="video-uploader"
            :show-file-list="false"
            :before-upload="beforeVideoUpload"
            :http-request="uploadVideo"
            accept="video/*"
          >
            <video v-if="form.videoUrl" :src="'http://localhost:8080/recipesystem' + form.videoUrl" controls class="video-preview" />
            <div v-else class="video-placeholder">
              <el-icon :size="40"><VideoPlay /></el-icon>
              <span>点击上传视频</span>
            </div>
          </el-upload>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="submitting">
            {{ isEdit ? '保存修改' : '发布菜谱' }}
          </el-button>
          <el-button @click="goBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, FormInstance, FormRules } from 'element-plus';
import { Plus, Delete, Edit, VideoPlay } from '@element-plus/icons-vue';
import { recipeApi } from '@/api/recipe-api';
import { useUserStore } from '@/stores/user';
import { useAdminStore } from '@/stores/admin';
import { http } from '@/utils/request';

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();
const adminStore = useAdminStore();

const formRef = ref<FormInstance>();
const submitting = ref(false);
const categories = ref<any[]>([]);
const ingredientsList = ref<{ name: string; amount: string }[]>([{ name: '', amount: '' }]);
const stepsList = ref<{ desc: string }[]>([{ desc: '' }]);

const form = ref({
  title: '',
  categoryId: null as number | null,
  coverImage: '',
  cookingTime: 30,
  story: '',
  ingredients: '',
  steps: '',
  videoUrl: ''
});

const isEdit = computed(() => !!route.params.id);

const rules: FormRules = {
  title: [{ required: true, message: '请输入菜谱标题', trigger: 'blur' }],
  categoryId: [{ required: true, message: '请选择菜谱分类', trigger: 'change' }],
  coverImage: [{ required: true, message: '请上传封面图片', trigger: 'change' }]
};

const loadCategories = async () => {
  try {
    const res: any = await recipeApi.getCategories();
    if (res.code === 200) {
      categories.value = res.data || [];
    }
  } catch (error) {
    console.error('加载分类失败', error);
  }
};

const loadRecipeDetail = async () => {
  if (!route.params.id) return;
  try {
    const res: any = await recipeApi.getDetail(route.params.id as any);
    if (res.code === 200) {
      const data = res.data;
      form.value = {
        title: data.title,
        categoryId: data.categoryId,
        coverImage: data.coverImage,
        cookingTime: data.cookingTime || 30,
        story: data.story || '',
        ingredients: data.ingredients || '',
        steps: data.steps || '',
        videoUrl: data.videoUrl || ''
      };
      if (data.ingredients) {
        try {
          ingredientsList.value = JSON.parse(data.ingredients);
        } catch {}
      }
      if (data.steps) {
        try {
          stepsList.value = JSON.parse(data.steps);
        } catch {}
      }
    }
  } catch (error) {
    ElMessage.error('加载菜谱详情失败');
  }
};

const addIngredient = () => {
  ingredientsList.value.push({ name: '', amount: '' });
};

const removeIngredient = (index: number) => {
  ingredientsList.value.splice(index, 1);
  if (ingredientsList.value.length === 0) {
    addIngredient();
  }
};

const addStep = () => {
  stepsList.value.push({ desc: '' });
};

const removeStep = (index: number) => {
  stepsList.value.splice(index, 1);
  if (stepsList.value.length === 0) {
    addStep();
  }
};

const beforeCoverUpload = (file: File) => {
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

const uploadCover = async (options: any) => {
  const { file } = options;
  const formData = new FormData();
  formData.append('file', file);
  try {
    const res: any = await http({ url: '/common/upload', method: 'post', data: formData });
    if (res.code === 200) {
      // 修复：取 res.data.url 而不是整个 res.data
      form.value.coverImage = res.data.url;
      ElMessage.success('封面上传成功');
    } else {
      ElMessage.error('上传失败');
    }
  } catch (error) {
    ElMessage.error('上传失败');
  }
};

const beforeVideoUpload = (file: File) => {
  const isVideo = file.type.startsWith('video/');
  const isLt50M = file.size / 1024 / 1024 < 50;
  if (!isVideo) {
    ElMessage.error('只能上传视频文件！');
    return false;
  }
  if (!isLt50M) {
    ElMessage.error('视频大小不能超过 50MB！');
    return false;
  }
  return true;
};

const uploadVideo = async (options: any) => {
  const { file } = options;
  const formData = new FormData();
  formData.append('file', file);
  try {
    const res: any = await http({ url: '/common/upload', method: 'post', data: formData });
    if (res.code === 200) {
      // 修复：取 res.data.url 而不是整个 res.data
      form.value.videoUrl = res.data.url;
      ElMessage.success('视频上传成功');
    } else {
      ElMessage.error('上传失败');
    }
  } catch (error) {
    ElMessage.error('上传失败');
  }
};

const handleSubmit = async () => {
  if (!formRef.value) return;
  await formRef.value.validate(async (valid) => {
    if (!valid) return;

    submitting.value = true;
    try {
      form.value.ingredients = JSON.stringify(ingredientsList.value.filter(i => i.name.trim()));
      form.value.steps = JSON.stringify(stepsList.value.filter(s => s.desc.trim()).map((s, i) => ({ step: i + 1, desc: s.desc })));
      // 获取当前登录用户（优先用户，其次管理员）
      const currentUser = userStore.user || adminStore.admin;
      form.value.authorId = currentUser?.id || 1;
      form.value.authorName = currentUser?.name || currentUser?.username || '管理员';

      const api = isEdit.value ? recipeApi.update : recipeApi.add;
      const res: any = await api(form.value);

      if (res.code === 200) {
        ElMessage.success(isEdit.value ? '修改成功' : '发布成功');
        router.push('/my-recipes');
      } else {
        ElMessage.error(res.message || '操作失败');
      }
    } catch (error) {
      ElMessage.error('操作失败');
    } finally {
      submitting.value = false;
    }
  });
};

const goBack = () => {
  router.back();
};

onMounted(() => {
  loadCategories();
  if (isEdit.value) {
    loadRecipeDetail();
  }
});
</script>

<style scoped>
.recipe-form {
  padding: 20px;
  max-width: 900px;
  margin: 0 auto;
}
.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: bold;
  font-size: 18px;
}
.recipe-form-body {
  max-width: 700px;
}
.cover-uploader {
  border: 1px dashed #d9d9d9;
  border-radius: 8px;
  width: 300px;
  height: 200px;
  cursor: pointer;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}
.cover-uploader:hover {
  border-color: #409eff;
}
.cover-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.cover-uploader-icon {
  font-size: 28px;
  color: #8c939d;
}
.upload-tip {
  margin-top: 8px;
  color: #909399;
  font-size: 12px;
}
.unit {
  margin-left: 10px;
  color: #606266;
}
.ingredients-editor,
.steps-editor {
  width: 100%;
}
.ingredient-row,
.step-row {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
  align-items: flex-start;
}
.ingredient-row .el-input {
  flex: 1;
}
.step-number {
  flex-shrink: 0;
  width: 30px;
  height: 30px;
  background: #409eff;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  margin-top: 5px;
}
.step-row .el-textarea {
  flex: 1;
}
.video-uploader {
  width: 100%;
  max-width: 400px;
  border: 1px dashed #d9d9d9;
  border-radius: 8px;
  cursor: pointer;
}
.video-preview {
  width: 100%;
  max-height: 300px;
  border-radius: 8px;
}
.video-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 150px;
  color: #909399;
}
</style>