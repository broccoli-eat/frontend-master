<template>
  <div class="review-audit">
    <el-card class="header-card">
      <div class="header-content">
        <h2>评论审核</h2>
        <el-radio-group v-model="statusFilter">
          <el-radio-button label="pending">待审核</el-radio-button>
          <el-radio-button label="approved">已通过</el-radio-button>
          <el-radio-button label="rejected">已驳回</el-radio-button>
        </el-radio-group>
      </div>
    </el-card>

    <el-card class="table-card">
      <el-table :data="commentList" stripe style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="菜谱信息" min-width="200">
          <template #default="scope">
            <div class="recipe-info-cell">
              <el-image :src="'http://localhost:8080/recipesystem' + scope.row.recipeCover" class="recipe-thumb" />
              <div class="recipe-detail">
                <div class="recipe-title">{{ scope.row.recipeTitle }}</div>
                <div class="recipe-id">菜谱ID: {{ scope.row.recipeId }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="评论用户" width="150">
          <template #default="scope">
            <div class="user-info-cell">
              <el-avatar :src="scope.row.userAvatar" :size="32">
                {{ scope.row.userName?.charAt(0) }}
              </el-avatar>
              <span>{{ scope.row.userName }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="content" label="评论内容" min-width="250">
          <template #default="scope">
            <div class="comment-content">{{ scope.row.content }}</div>
          </template>
        </el-table-column>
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
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="scope">
            <template v-if="scope.row.status === 'pending'">
              <el-button type="success" @click="handleApprove(scope.row.id)">通过</el-button>
              <el-button type="danger" @click="handleReject(scope.row)">驳回</el-button>
            </template>
            <el-button v-else link type="info" disabled>已处理</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
          :current-page="pageNum"
          :page-sizes="[10, 20, 50, 100]"
          :page-size="pageSize"
          :total="total"
          layout="total, sizes, prev, pager, next"
        />
      </div>
    </el-card>

    <el-dialog v-model="rejectDialogVisible" title="驳回评论" width="500px">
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
import { ref, onMounted, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { commentApi } from '@/api/comment-api';

const loading = ref(false);
const commentList = ref<any[]>([]);
const pageNum = ref(1);
const pageSize = ref(20);
const total = ref(0);
const statusFilter = ref('pending');

const rejectDialogVisible = ref(false);
const rejectForm = ref({
  commentId: null as number | null,
  reason: ''
});

const loadComments = async () => {
  loading.value = true;
  try {
    let res: any;
    if (statusFilter.value === 'pending') {
      res = await commentApi.getPendingComments(pageNum.value, pageSize.value);
    } else {
      res = await commentApi.getComments(0, pageNum.value, pageSize.value);
      if (res.code === 200) {
        commentList.value = res.data.list.filter((c: any) => c.status === statusFilter.value);
        total.value = res.data.list.filter((c: any) => c.status === statusFilter.value).length;
        loading.value = false;
        return;
      }
    }
    if (res.code === 200) {
      commentList.value = res.data.list || [];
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
  loadComments();
});

const handlePageChange = (page: number) => {
  pageNum.value = page;
  loadComments();
};

const handleSizeChange = (size: number) => {
  pageSize.value = size;
  loadComments();
};

const handleApprove = async (id: number) => {
  try {
    await ElMessageBox.confirm('确认通过该评论？', '提示', { type: 'success' });
    await commentApi.approve(id);
    ElMessage.success('审核通过');
    loadComments();
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败');
    }
  }
};

const handleReject = (comment: any) => {
  rejectForm.value.commentId = comment.id;
  rejectForm.value.reason = '';
  rejectDialogVisible.value = true;
};

const confirmReject = async () => {
  if (!rejectForm.value.reason.trim()) {
    ElMessage.warning('请输入驳回原因');
    return;
  }
  try {
    await commentApi.reject(rejectForm.value.commentId, rejectForm.value.reason);
    ElMessage.success('已驳回');
    rejectDialogVisible.value = false;
    loadComments();
  } catch (error) {
    ElMessage.error('操作失败');
  }
};

const formatDate = (date: string) => {
  if (!date) return '-';
  return new Date(date).toLocaleString('zh-CN');
};

onMounted(() => {
  loadComments();
});
</script>

<style scoped>
.review-audit {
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
.recipe-info-cell {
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
.recipe-title {
  font-weight: bold;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.recipe-id {
  font-size: 12px;
  color: #909399;
}
.user-info-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}
.comment-content {
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>