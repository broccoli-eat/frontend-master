<template>
  <div class="my-recipes">
    <el-card class="header-card">
      <div class="header-content">
        <h2>我的菜谱</h2>
        <el-button type="primary" @click="goToAdd">发布新菜谱</el-button>
      </div>
    </el-card>

    <el-card class="table-card">
      <el-table :data="recipeList" stripe style="width: 100%">
        <el-table-column prop="title" label="菜谱标题" min-width="180">
          <template #default="scope">
            <div class="recipe-title-cell">
              <el-image :src="'http://localhost:8080/recipesystem' + scope.row.coverImage" class="recipe-thumb" />
              <span>{{ scope.row.title }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="categoryName" label="分类" width="120" />
        <el-table-column prop="likeCount" label="点赞" width="80" />
        <el-table-column prop="favoriteCount" label="收藏" width="80" />
        <el-table-column prop="viewCount" label="浏览" width="80" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag v-if="scope.row.status === 'approved'" type="success">已通过</el-tag>
            <el-tag v-else-if="scope.row.status === 'pending'" type="warning">待审核</el-tag>
            <el-tag v-else-if="scope.row.status === 'rejected'" type="danger">已驳回</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="发布时间" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button link type="primary" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(scope.row.id)">删除</el-button>
            <el-button link type="info" @click="handleViewDetail(scope.row.id)">查看</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
          :current-page="pageNum"
          :page-sizes="[5, 10, 20, 50]"
          :page-size="pageSize"
          :total="total"
          layout="total, sizes, prev, pager, next"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useRouter } from 'vue-router';
import { recipeApi } from '@/api/recipe-api';
import { useUserStore } from '@/stores/user';

const router = useRouter();
const userStore = useUserStore();

const recipeList = ref<any[]>([]);
const pageNum = ref(1);
const pageSize = ref(10);
const total = ref(0);

const loadMyRecipes = async () => {
  try {
    const res: any = await recipeApi.getMyRecipes(userStore.user?.id, pageNum.value, pageSize.value);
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
  loadMyRecipes();
};

const handleSizeChange = (size: number) => {
  pageSize.value = size;
  loadMyRecipes();
};

const goToAdd = () => {
  router.push('/add-recipe');
};

const handleEdit = (row: any) => {
  router.push(`/recipe/edit/${row.id}`);
};

const handleDelete = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定删除这道菜谱吗？', '提示', { type: 'warning' });
    await recipeApi.delete(id.toString());
    ElMessage.success('删除成功');
    loadMyRecipes();
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败');
    }
  }
};

const handleViewDetail = (id: number) => {
  router.push(`/recipe/detail/${id}`);
};

const formatDate = (date: string) => {
  if (!date) return '-';
  return new Date(date).toLocaleString('zh-CN');
};

onMounted(() => {
  loadMyRecipes();
});
</script>

<style scoped>
.my-recipes {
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
.recipe-title-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}
.recipe-thumb {
  width: 50px;
  height: 50px;
  border-radius: 4px;
  object-fit: cover;
}
.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>