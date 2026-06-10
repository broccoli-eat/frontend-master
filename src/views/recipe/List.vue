<!-- src/views/recipe/List.vue -->
<template>
  <div class="recipe-list">
    <!-- 搜索和筛选区域 -->
    <el-card class="search-card">
      <div class="search-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索菜谱名称..."
          class="search-input"
          @keyup.enter="handleSearch"
          clearable
        >
          <template #append>
            <el-button @click="handleSearch" :icon="Search"></el-button>
          </template>
        </el-input>
        
        <el-select
          v-model="selectedCategory"
          placeholder="选择分类"
          class="category-select"
          clearable
        >
          <el-option label="全部分类" :value="0"></el-option>
          <el-option
            v-for="category in categories"
            :key="category.id"
            :label="category.name"
            :value="category.id"
          ></el-option>
        </el-select>
        
        <el-select v-model="sortBy" placeholder="排序方式" class="sort-select">
          <el-option label="最新发布" value="latest"></el-option>
          <el-option label="最多点赞" value="likes"></el-option>
          <el-option label="最多浏览" value="views"></el-option>
        </el-select>
      </div>
      

    </el-card>
    
    <!-- 菜谱网格 -->
    <div class="recipe-grid">
      <el-card
        v-for="recipe in recipeList"
        :key="recipe.id"
        class="recipe-card"
        @click="goToDetail(recipe.id)"
      >
        <div class="recipe-cover">
          <img :src="'http://localhost:8080/recipesystem' + recipe.coverImage" alt="菜谱封面" />
          <div v-if="recipe.status === 'pending'" class="status-badge">审核中</div>
          <div v-if="recipe.isHot" class="hot-badge">🔥 热门</div>
        </div>
        <div class="recipe-info">
          <h3 class="recipe-title">{{ recipe.title }}</h3>
          <p class="recipe-category">
            <el-icon><Collection /></el-icon>
            {{ getCategoryName(recipe.categoryId) }}
          </p>
          <div class="recipe-meta">
            <span class="author">
              <el-icon><User /></el-icon>
              {{ recipe.authorName }}
            </span>
            <span class="like-count">
              <el-icon class="like-icon"><Star /></el-icon>
              {{ recipe.likeCount || 0 }}
            </span>
          </div>
          <div class="recipe-stats">
            <span><el-icon><View /></el-icon> {{ recipe.viewCount || 0 }}</span>
            <span><el-icon><ChatDotRound /></el-icon> {{ recipe.commentCount || 0 }}</span>
          </div>
        </div>
      </el-card>
    </div>
    
    <!-- 空状态 -->
    <el-empty v-if="recipeList.length === 0 && !loading" description="暂无菜谱" />
    
    <!-- 分页 -->
    <el-pagination
      v-if="total > 0"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      :current-page="pageNum"
      :page-sizes="[8, 12, 24, 36]"
      :page-size="pageSize"
      :total="total"
      layout="total, sizes, prev, pager, next, jumper"
      class="pagination"
    >
    </el-pagination>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { recipeApi } from '@/api/recipe-api'
import { Search, Collection, User, View, ChatDotRound } from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()

// 搜索关键词
const searchKeyword = ref('')
// 选中的分类
const selectedCategory = ref(0)
// 排序方式
const sortBy = ref('latest')


// 菜谱列表
const recipeList = ref([])
// 分类列表
const categories = ref([])
// 分页参数
const pageNum = ref(1)
const pageSize = ref(12)
const total = ref(0)
const loading = ref(false)

// 获取分类列表
const loadCategories = async () => {
  try {
    const res = await recipeApi.getCategories()
    categories.value = res.data
  } catch (error) {
    console.error('获取分类失败:', error)
  }
}

// 获取菜谱列表
const loadRecipeList = async () => {
  loading.value = true
  try {
    const data: any = {
      title: searchKeyword.value,
      categoryId: selectedCategory.value || null,
      sortBy: sortBy.value
    }
    const res = await recipeApi.list(data, pageNum.value, pageSize.value)
    recipeList.value = res.data.list || []
    total.value = res.data.total || 0
  } catch (error) {
    console.error('获取菜谱列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pageNum.value = 1
  loadRecipeList()
}



// 分页大小改变
const handleSizeChange = (val: number) => {
  pageSize.value = val
  loadRecipeList()
}

// 当前页改变
const handleCurrentChange = (val: number) => {
  pageNum.value = val
  loadRecipeList()
}

// 获取分类名称
const getCategoryName = (categoryId: number) => {
  const category = categories.value.find(c => c.id === categoryId)
  return category ? category.name : '未分类'
}

// 跳转到详情页
const goToDetail = (recipeId: number) => {
  router.push(`/recipe/detail/${recipeId}`)
}

// 监听路由参数变化
watch(() => route.query, (query) => {
  if (query.keyword) {
    searchKeyword.value = query.keyword as string
  }
  if (query.category) {
    selectedCategory.value = Number(query.category)
  }
  loadRecipeList()
}, { immediate: true })

onMounted(() => {
  loadCategories()
  loadRecipeList()
})
</script>

<style lang="less" scoped>
.recipe-list {
  padding: 20px;
}

.search-card {
  margin-bottom: 20px;
  
  .search-bar {
    display: flex;
    gap: 16px;
    margin-bottom: 15px;
    
    .search-input {
      width: 300px;
    }
    
    .category-select {
      width: 150px;
    }
    
    .sort-select {
      width: 130px;
    }
  }
  
  .hot-tags {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    
    .tags-label {
      font-size: 14px;
      color: #666;
    }
    
    .hot-tag {
      cursor: pointer;
    }
  }
}

.recipe-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.recipe-card {
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 12px;
  overflow: hidden;
  
  &:hover {
    transform: translateY(-8px);
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.12);
  }
}

.recipe-cover {
  position: relative;
  height: 180px;
  overflow: hidden;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.3s;
  }
  
  &:hover img {
    transform: scale(1.05);
  }
  
  .status-badge {
    position: absolute;
    top: 10px;
    right: 10px;
    background: #f5a623;
    color: #fff;
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 12px;
  }
  
  .hot-badge {
    position: absolute;
    top: 10px;
    left: 10px;
    background: linear-gradient(135deg, #ff6b6b, #ee5a24);
    color: #fff;
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 12px;
  }
}

.recipe-info {
  padding: 15px;
  
  .recipe-title {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 8px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  
  .recipe-category {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 12px;
    color: #667eea;
    margin-bottom: 10px;
  }
  
  .recipe-meta {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
    
    .author {
      font-size: 12px;
      color: #666;
      display: flex;
      align-items: center;
      gap: 4px;
    }
    
    .like-count {
      font-size: 12px;
      color: #ff6b6b;
      display: flex;
      align-items: center;
      gap: 4px;
      
      .like-icon {
        font-size: 14px;
      }
    }
  }
  
  .recipe-stats {
    display: flex;
    gap: 15px;
    font-size: 12px;
    color: #999;
    
    span {
      display: flex;
      align-items: center;
      gap: 4px;
    }
  }
}

.pagination {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}
</style>