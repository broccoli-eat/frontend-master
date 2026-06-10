<template>
  <div class="recipe-detail" v-if="recipe">
    <el-card class="header-section">
      <div class="recipe-header">
        <div class="cover-wrapper">
          <el-image :src="'http://localhost:8080/recipesystem' + recipe.coverImage" fit="cover" class="cover-image" />
        </div>
        <div class="recipe-meta">
          <h1 class="recipe-title">{{ recipe.title }}</h1>
          <div class="author-info">
            <span class="author-name">{{ recipe.authorName }}</span>
            <span class="publish-time">发布于 {{ formatDate(recipe.createTime) }}</span>
          </div>
          <div class="stats-row">
            <span class="stat-item">
              <el-icon><View /></el-icon>
              {{ recipe.viewCount }} 浏览
            </span>
            <span class="stat-item" @click="handleLike">
              <el-icon :class="{ 'liked': isLiked }"><Pointer /></el-icon>
              {{ recipe.likeCount }} 点赞
            </span>
            <span class="stat-item">
              <el-icon><Star /></el-icon>
              {{ recipe.favoriteCount }} 收藏
            </span>
          </div>
          <div class="category-tag">
            <el-tag type="primary">{{ recipe.categoryName }}</el-tag>
            <el-tag v-if="recipe.cookingTime" type="info">
              <el-icon><Clock /></el-icon>
              {{ recipe.cookingTime }}分钟
            </el-tag>
          </div>
          <div class="action-buttons">
            <!-- 普通用户可以收藏 -->
            <el-button v-if="!isAdminLoggedIn" type="primary" @click="handleFavorite">
              <el-icon><Star /></el-icon>
              {{ isFavorited ? '取消收藏' : '收藏' }}
            </el-button>
            <el-button v-if="isAuthor" type="warning" @click="handleEdit">编辑</el-button>
          </div>
        </div>
      </div>
    </el-card>

    <div class="content-wrapper">
      <el-card class="story-section" v-if="recipe.story">
        <template #header>
          <div class="card-header">
            <el-icon><ChatLineSquare /></el-icon>
            <span>家的味道</span>
          </div>
        </template>
        <div class="story-content">{{ recipe.story }}</div>
      </el-card>

      <el-card class="ingredients-section">
        <template #header>
          <div class="card-header">
            <el-icon><ShoppingCart /></el-icon>
            <span>食材准备</span>
          </div>
        </template>
        <div class="ingredients-list" v-if="parsedIngredients.length > 0">
          <div v-for="(item, index) in parsedIngredients" :key="index" class="ingredient-item">
            <span class="ingredient-name">{{ item.name }}</span>
            <span class="ingredient-amount">{{ item.amount }}</span>
          </div>
        </div>
        <el-empty v-else description="暂无食材信息" />
      </el-card>

      <el-card class="steps-section">
        <template #header>
          <div class="card-header">
            <el-icon><Dish /></el-icon>
            <span>烹饪步骤</span>
          </div>
        </template>
        <div class="steps-list" v-if="parsedSteps.length > 0">
          <div v-for="(step, index) in parsedSteps" :key="index" class="step-item">
            <div class="step-number">{{ index + 1 }}</div>
            <div class="step-content">{{ step.desc }}</div>
          </div>
        </div>
        <el-empty v-else description="暂无步骤信息" />
      </el-card>

      <el-card class="video-section" v-if="recipe.videoUrl">
        <template #header>
          <div class="card-header">
            <el-icon><VideoPlay /></el-icon>
            <span>视频教程</span>
          </div>
        </template>
        <video :src="'http://localhost:8080/recipesystem' + recipe.videoUrl" controls class="recipe-video" />
      </el-card>
    </div>

    <!-- 普通用户可以看到评论区 -->
    <el-card v-if="!isAdminLoggedIn" class="comments-section">
      <template #header>
        <div class="card-header">
          <el-icon><ChatDotRound /></el-icon>
          <span>评论 ({{ totalComments }})</span>
        </div>
      </template>
      <div class="comment-input">
        <el-input
          v-model="commentContent"
          type="textarea"
          :rows="3"
          placeholder="说说你对这道菜的看法..."
        />
        <el-button type="primary" @click="submitComment" :disabled="!commentContent.trim()">发表评论</el-button>
      </div>
      <div class="comments-list">
        <div v-for="comment in comments" :key="comment.id" class="comment-item">
          <div class="comment-avatar">
            <el-avatar :src="comment.userAvatar" :size="40">
              {{ comment.userName?.charAt(0) }}
            </el-avatar>
          </div>
          <div class="comment-body">
            <div class="comment-header">
              <span class="comment-author">{{ comment.userName }}</span>
              <span class="comment-time">{{ formatDate(comment.createTime) }}</span>
            </div>
            <div class="comment-content">{{ comment.content }}</div>
          </div>
        </div>
      </div>
      <div class="pagination-wrapper" v-if="totalComments > 0">
        <el-pagination
          @current-change="handleCommentPageChange"
          :current-page="commentPage"
          :page-size="commentPageSize"
          :total="totalComments"
          layout="prev, pager, next"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { recipeApi } from '@/api/recipe-api';
import { commentApi } from '@/api/comment-api';
import { useUserStore } from '@/stores/user';
import { useAdminStore } from '@/stores/admin';
import { storeToRefs } from 'pinia';
import { View, Pointer, Star, Clock, ChatLineSquare, ShoppingCart, Dish, VideoPlay, ChatDotRound } from '@element-plus/icons-vue';

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();
const adminStore = useAdminStore();
const { isLoggedIn: isAdminLoggedIn } = storeToRefs(adminStore);

const recipe = ref<any>(null);
const comments = ref<any[]>([]);
const commentContent = ref('');
const commentPage = ref(1);
const commentPageSize = ref(10);
const totalComments = ref(0);
const isLiked = ref(false);
const isFavorited = ref(false);

const parsedIngredients = computed(() => {
  if (!recipe.value?.ingredients) return [];
  try {
    return JSON.parse(recipe.value.ingredients);
  } catch {
    return [];
  }
});

const parsedSteps = computed(() => {
  if (!recipe.value?.steps) return [];
  try {
    return JSON.parse(recipe.value.steps);
  } catch {
    return [];
  }
});

const isAuthor = computed(() => {
  return userStore.user?.id === recipe.value?.authorId;
});

const loadRecipeDetail = async () => {
  try {
    const res: any = await recipeApi.getDetail(route.params.id as any);
    if (res.code === 200) {
      recipe.value = res.data;
    }
  } catch (error) {
    ElMessage.error('加载菜谱详情失败');
  }
};

const loadComments = async () => {
  try {
    const res: any = await commentApi.getComments(route.params.id as any, commentPage.value, commentPageSize.value);
    if (res.code === 200) {
      comments.value = res.data.list || [];
      totalComments.value = res.data.total || 0;
    }
  } catch (error) {
    console.error('加载评论失败', error);
  }
};

const submitComment = async () => {
  if (!commentContent.value.trim()) return;
  
  // 检查用户是否登录
  if (!userStore.user || userStore.user.id === 0) {
    ElMessage.error('请先登录');
    return;
  }
  
  try {
    await commentApi.add({
      recipeId: Number(route.params.id),
      userId: userStore.user.id,
      content: commentContent.value
    });
    ElMessage.success('评论提交成功，等待审核');
    commentContent.value = '';
  } catch (error) {
    ElMessage.error('评论提交失败');
  }
};

const handleLike = async () => {
  try {
    if (isLiked.value) {
      await recipeApi.unlike(route.params.id as any, userStore.user?.id);
      recipe.value.likeCount--;
    } else {
      await recipeApi.like(route.params.id as any, userStore.user?.id);
      recipe.value.likeCount++;
    }
    isLiked.value = !isLiked.value;
  } catch (error) {
    ElMessage.error('操作失败');
  }
};

const handleFavorite = async () => {
  try {
    if (isFavorited.value) {
      await recipeApi.unfavorite(route.params.id as any, userStore.user?.id);
      recipe.value.favoriteCount--;
    } else {
      await recipeApi.favorite(route.params.id as any, userStore.user?.id);
      recipe.value.favoriteCount++;
    }
    isFavorited.value = !isFavorited.value;
    ElMessage.success(isFavorited.value ? '收藏成功' : '已取消收藏');
  } catch (error) {
    ElMessage.error('操作失败');
  }
};

const handleEdit = () => {
  router.push(`/recipe/edit/${recipe.value.id}`);
};

const handleCommentPageChange = (page: number) => {
  commentPage.value = page;
  loadComments();
};

const formatDate = (date: string) => {
  if (!date) return '-';
  return new Date(date).toLocaleString('zh-CN');
};

onMounted(() => {
  loadRecipeDetail();
  loadComments();
});
</script>

<style scoped>
.recipe-detail {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}
.header-section {
  margin-bottom: 20px;
}
.recipe-header {
  display: flex;
  gap: 30px;
}
.cover-wrapper {
  flex-shrink: 0;
  width: 400px;
  height: 300px;
  border-radius: 8px;
  overflow: hidden;
}
.cover-image {
  width: 100%;
  height: 100%;
}
.recipe-meta {
  flex: 1;
}
.recipe-title {
  font-size: 28px;
  margin: 0 0 15px;
}
.author-info {
  margin-bottom: 15px;
  color: #606266;
}
.author-name {
  margin-right: 15px;
  font-weight: bold;
}
.stats-row {
  display: flex;
  gap: 20px;
  margin-bottom: 15px;
}
.stat-item {
  display: flex;
  align-items: center;
  gap: 5px;
  color: #909399;
}
.stat-item .liked {
  color: #f56c6c;
}
.category-tag {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}
.action-buttons {
  display: flex;
  gap: 10px;
}
.content-wrapper {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}
.story-section {
  grid-column: 1 / -1;
}
.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: bold;
}
.story-content {
  font-size: 16px;
  line-height: 1.8;
  color: #303133;
}
.ingredients-list,
.steps-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.ingredient-item {
  display: flex;
  justify-content: space-between;
  padding: 10px 15px;
  background: #f5f7fa;
  border-radius: 4px;
}
.ingredient-name {
  font-weight: bold;
}
.ingredient-amount {
  color: #909399;
}
.step-item {
  display: flex;
  gap: 15px;
  padding: 15px 0;
  border-bottom: 1px solid #ebeef5;
}
.step-item:last-child {
  border-bottom: none;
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
}
.step-content {
  flex: 1;
  line-height: 1.8;
}
.recipe-video {
  width: 100%;
  border-radius: 8px;
}
.comments-section {
  margin-top: 20px;
}
.comment-input {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}
.comment-input .el-textarea {
  flex: 1;
}
.comments-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.comment-item {
  display: flex;
  gap: 15px;
}
.comment-body {
  flex: 1;
}
.comment-header {
  display: flex;
  gap: 10px;
  margin-bottom: 5px;
}
.comment-author {
  font-weight: bold;
}
.comment-time {
  color: #909399;
  font-size: 13px;
}
.comment-content {
  line-height: 1.6;
}
.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}
@media (max-width: 768px) {
  .recipe-header {
    flex-direction: column;
  }
  .cover-wrapper {
    width: 100%;
    height: auto;
    aspect-ratio: 4/3;
  }
  .content-wrapper {
    grid-template-columns: 1fr;
  }
}
</style>