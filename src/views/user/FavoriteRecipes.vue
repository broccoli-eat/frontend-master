<template>
  <div class="favorite-recipes">
    <el-card class="header-card">
      <div class="header-content">
        <h2>我的收藏</h2>
        <span class="total-count">共收藏 {{ total }} 道菜谱</span>
      </div>
    </el-card>

    <div class="recipe-grid" v-if="recipeList.length > 0">
      <el-card
        v-for="recipe in recipeList"
        :key="recipe.id"
        class="recipe-card"
        @click="goToDetail(recipe.id)"
      >
        <div class="recipe-cover">
          <el-image :src="'http://localhost:8080/recipesystem' + recipe.coverImage" fit="cover" />
          <div class="recipe-actions">
            <el-button
              type="danger"
              circle
              @click.stop="handleUnfavorite(recipe.id)"
              title="取消收藏"
            >
              <el-icon><Star /></el-icon>
            </el-button>
          </div>
        </div>
        <div class="recipe-info">
          <h3 class="recipe-title">{{ recipe.title }}</h3>
          <p class="recipe-category">
            <el-icon><Collection /></el-icon>
            {{ recipe.categoryName }}
          </p>
          <div class="recipe-author">
            <el-icon><User /></el-icon>
            {{ recipe.authorName }}
          </div>
          <div class="recipe-stats">
            <span><el-icon><View /></el-icon> {{ recipe.viewCount || 0 }}</span>
            <span><el-icon><Pointer /></el-icon> {{ recipe.likeCount || 0 }}</span>
          </div>
        </div>
      </el-card>
    </div>

    <el-empty v-else description="暂无收藏的菜谱" />

    <div class="pagination-wrapper" v-if="total > 0">
      <el-pagination
        @current-change="handlePageChange"
        @size-change="handleSizeChange"
        :current-page="pageNum"
        :page-sizes="[8, 12, 24]"
        :page-size="pageSize"
        :total="total"
        layout="total, sizes, prev, pager, next"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { useRouter } from 'vue-router';
import { recipeApi } from '@/api/recipe-api';
import { useUserStore } from '@/stores/user';
import { Star, Collection, User, View, Pointer } from '@element-plus/icons-vue';

const router = useRouter();
const userStore = useUserStore();

const recipeList = ref<any[]>([]);
const pageNum = ref(1);
const pageSize = ref(12);
const total = ref(0);

const loadFavorites = async () => {
  try {
    const res: any = await recipeApi.getFavoriteRecipes(userStore.user?.id, pageNum.value, pageSize.value);
    if (res.code === 200) {
      recipeList.value = res.data.list || [];
      total.value = res.data.total || 0;
    }
  } catch (error) {
    console.error('加载失败', error);
  }
};

const handlePageChange = (page: number) => {
  pageNum.value = page;
  loadFavorites();
};

const handleSizeChange = (size: number) => {
  pageSize.value = size;
  loadFavorites();
};

const goToDetail = (id: number) => {
  router.push(`/recipe/detail/${id}`);
};

const handleUnfavorite = async (id: number) => {
  try {
    await recipeApi.unfavorite(id, userStore.user?.id);
    ElMessage.success('已取消收藏');
    loadFavorites();
  } catch (error) {
    ElMessage.error('取消收藏失败');
  }
};

onMounted(() => {
  loadFavorites();
});
</script>

<style scoped>
.favorite-recipes {
  padding: 20px;
}
.header-card {
  margin-bottom: 20px;
}
.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.total-count {
  color: #909399;
}
.recipe-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}
.recipe-card {
  cursor: pointer;
  transition: transform 0.3s, box-shadow 0.3s;
}
.recipe-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}
.recipe-cover {
  position: relative;
  height: 180px;
  border-radius: 8px;
  overflow: hidden;
}
.recipe-cover .el-image {
  width: 100%;
  height: 100%;
}
.recipe-actions {
  position: absolute;
  top: 10px;
  right: 10px;
}
.recipe-info {
  padding: 12px 0;
}
.recipe-title {
  margin: 0 0 8px;
  font-size: 16px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.recipe-category,
.recipe-author {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #909399;
  font-size: 13px;
  margin-bottom: 4px;
}
.recipe-stats {
  display: flex;
  gap: 16px;
  margin-top: 8px;
  color: #606266;
  font-size: 13px;
}
.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}
</style>