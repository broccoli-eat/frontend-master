<template>
  <div class="recipe-audit">
    <el-card class="header-card">
      <div class="header-content">
        <h2>菜谱审核</h2>
        <el-radio-group v-model="statusFilter">
          <el-radio-button label="pending">待审核</el-radio-button>
          <el-radio-button label="approved">已通过</el-radio-button>
          <el-radio-button label="rejected">已驳回</el-radio-button>
        </el-radio-group>
      </div>
    </el-card>

    <el-card class="table-card">
      <el-table :data="recipeList" stripe style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="封面" width="100">
          <template #default="scope">
            <el-image :src="'http://localhost:8080/recipesystem' + scope.row.coverImage" class="cover-thumb" />
          </template>
        </el-table-column>
        <el-table-column prop="title" label="菜谱名称" min-width="180" />
        <el-table-column prop="categoryName" label="分类" width="120" />
        <el-table-column prop="authorName" label="作者" width="120" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag v-if="scope.row.status === 'pending'" type="warning">待审核</el-tag>
            <el-tag v-else-if="scope.row.status === 'approved'" type="success">已通过</el-tag>
            <el-tag v-else-if="scope.row.status === 'rejected'" type="danger">已驳回</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="提交时间" width="170">
          <template #default="scope">
            {{ formatDate(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="scope">
            <template v-if="scope.row.status === 'pending'">
              <el-button size="small" type="success" @click="handleApprove(scope.row.id)">通过</el-button>
              <el-button size="small" type="danger" @click="handleReject(scope.row)">驳回</el-button>
            </template>
            <el-button size="small" type="primary" @click="viewDetail(scope.row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
          :current-page="pageNum"
          :page-sizes="[10, 20, 50]"
          :page-size="pageSize"
          :total="total"
          layout="total, sizes, prev, pager, next"
        />
      </div>
    </el-card>

    <el-dialog v-model="detailDialogVisible" title="菜谱详情" width="800px">
      <div class="recipe-detail-content" v-if="currentRecipe">
        <div class="detail-header">
          <el-image :src="'http://localhost:8080/recipesystem' + currentRecipe.coverImage" class="detail-cover" />
          <div class="detail-info">
            <h3>{{ currentRecipe.title }}</h3>
            <div class="info-row">
              <el-tag type="primary">{{ currentRecipe.categoryName }}</el-tag>
              <span>作者：{{ currentRecipe.authorName }}</span>
            </div>
            <div class="info-row" v-if="currentRecipe.cookingTime">
              <el-icon><Clock /></el-icon>
              <span>{{ currentRecipe.cookingTime }}分钟</span>
            </div>
          </div>
        </div>

        <div class="detail-section" v-if="currentRecipe.story">
          <h4>家的味道</h4>
          <p>{{ currentRecipe.story }}</p>
        </div>

        <div class="detail-section">
          <h4>食材清单</h4>
          <ul class="ingredients-list" v-if="parsedIngredients.length > 0">
            <li v-for="(item, index) in parsedIngredients" :key="index">
              {{ item.name }} - {{ item.amount }}
            </li>
          </ul>
          <el-empty v-else description="暂无食材信息" :image-size="60" />
        </div>

        <div class="detail-section">
          <h4>烹饪步骤</h4>
          <ol class="steps-list" v-if="parsedSteps.length > 0">
            <li v-for="(step, index) in parsedSteps" :key="index">
              <span class="step-num">{{ index + 1 }}</span>
              {{ step.desc }}
            </li>
          </ol>
          <el-empty v-else description="暂无步骤信息" :image-size="60" />
        </div>
      </div>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="rejectDialogVisible" title="驳回菜谱" width="500px">
      <el-form :model="rejectForm" label-width="80px">
        <el-form-item label="驳回原因">
          <el-input
            v-model="rejectForm.reason"
            type="textarea"
            :rows="3"
            placeholder="请输入驳回原因"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rejectDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmReject">确认驳回</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Clock } from '@element-plus/icons-vue';
import { recipeApi } from '@/api/recipe-api';

const loading = ref(false);
const recipeList = ref<any[]>([]);
const pageNum = ref(1);
const pageSize = ref(20);
const total = ref(0);
const statusFilter = ref('pending');

const detailDialogVisible = ref(false);
const currentRecipe = ref<any>(null);

const rejectDialogVisible = ref(false);
const rejectForm = ref({
  recipeId: null as number | null,
  reason: ''
});

const parsedIngredients = computed(() => {
  if (!currentRecipe.value?.ingredients) return [];
  try {
    return JSON.parse(currentRecipe.value.ingredients);
  } catch {
    return [];
  }
});

const parsedSteps = computed(() => {
  if (!currentRecipe.value?.steps) return [];
  try {
    return JSON.parse(currentRecipe.value.steps);
  } catch {
    return [];
  }
});

const loadRecipes = async () => {
  loading.value = true;
  try {
    const res: any = await recipeApi.getAllRecipes(pageNum.value, pageSize.value, statusFilter.value);
    if (res.code === 200) {
      recipeList.value = res.data.list || [];
      total.value = res.data.total || 0;
    }
  } catch (error) {
    console.error('加载失败', error);
  } finally {
    loading.value = false;
  }
};

watch(statusFilter, () => {
  pageNum.value = 1;
  loadRecipes();
});

const handlePageChange = (page: number) => {
  pageNum.value = page;
  loadRecipes();
};

const handleSizeChange = (size: number) => {
  pageSize.value = size;
  loadRecipes();
};

const viewDetail = async (recipe: any) => {
  try {
    const res: any = await recipeApi.getDetail(recipe.id);
    if (res.code === 200) {
      currentRecipe.value = res.data;
      detailDialogVisible.value = true;
    }
  } catch (error) {
    ElMessage.error('加载详情失败');
  }
};

const handleApprove = async (id: number) => {
  try {
    await ElMessageBox.confirm('确认通过该菜谱？', '提示', { type: 'success' });
    await recipeApi.auditRecipe(id, 'approved');
    ElMessage.success('审核通过');
    loadRecipes();
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败');
    }
  }
};

const handleReject = (recipe: any) => {
  rejectForm.value.recipeId = recipe.id;
  rejectForm.value.reason = '';
  rejectDialogVisible.value = true;
};

const confirmReject = async () => {
  if (!rejectForm.value.reason.trim()) {
    ElMessage.warning('请输入驳回原因');
    return;
  }
  try {
    await recipeApi.auditRecipe(rejectForm.value.recipeId, 'rejected', rejectForm.value.reason);
    ElMessage.success('已驳回');
    rejectDialogVisible.value = false;
    loadRecipes();
  } catch (error) {
    ElMessage.error('操作失败');
  }
};

const formatDate = (date: string) => {
  if (!date) return '-';
  return new Date(date).toLocaleString('zh-CN');
};

onMounted(() => {
  loadRecipes();
});
</script>

<style scoped>
.recipe-audit {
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
.header-content h2 {
  margin: 0;
}
.cover-thumb {
  width: 60px;
  height: 60px;
  border-radius: 4px;
  object-fit: cover;
}
.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
.detail-header {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #ebeef5;
}
.detail-cover {
  width: 200px;
  height: 150px;
  border-radius: 8px;
  object-fit: cover;
}
.detail-info {
  flex: 1;
}
.detail-info h3 {
  margin: 0 0 10px;
  font-size: 20px;
}
.info-row {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 8px;
  color: #606266;
}
.detail-section {
  margin-bottom: 20px;
}
.detail-section h4 {
  margin: 0 0 10px;
  font-size: 16px;
  color: #303133;
}
.ingredients-list {
  margin: 0;
  padding-left: 20px;
}
.ingredients-list li {
  margin-bottom: 5px;
}
.steps-list {
  margin: 0;
  padding-left: 20px;
}
.steps-list li {
  margin-bottom: 10px;
  display: flex;
  gap: 10px;
}
.step-num {
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  background: #409eff;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
}
</style>