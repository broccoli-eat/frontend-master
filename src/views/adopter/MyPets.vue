<template>
  <div class="list-container">
    <h2>我的宠物</h2>
    <el-divider border-style="dashed" />
    <el-table
        :data="datalist"
        v-loading="listLoading"
        border
        :header-cell-style="{ 'background-color': '#f5f7fa' }"
        style="width: 100%;">
        <el-table-column prop="name" header-align="center" align="center" label="宠物名称" />
        <el-table-column prop="type" header-align="center" align="center" label="宠物类型" />
        <el-table-column prop="breed" header-align="center" align="center" label="宠物品种" />
        <el-table-column prop="age" header-align="center" align="center" label="宠物年龄" />
        <el-table-column header-align="center" align="center" width="150" label="操作">
            <template #default="scope">
                <el-button type="primary" text @click="viewPet(scope.row)">
                    查看详情
                </el-button>
            </template>
        </el-table-column>
    </el-table>
    
    <!--分页组件-->
    <el-pagination @current-change="handleCurrentChange" :current-page="queryForm.pagenum"
        :page-size="queryForm.pagesize" background layout="total, prev, pager, next, jumper" :total="total"
        style="float:right;margin:10px 20px 20px 0;">
    </el-pagination>

    <!-- 宠物详情弹窗 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="宠物详情"
      width="500px"
      :close-on-click-modal="false">
      <div class="pet-detail" v-if="currentPet">
        <el-row :gutter="20">
          <el-col :span="12">
            <div class="detail-item">
              <label>宠物名称：</label>
              <span>{{ currentPet.name }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="detail-item">
              <label>宠物类型：</label>
              <span>{{ currentPet.type }}</span>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <div class="detail-item">
              <label>宠物品种：</label>
              <span>{{ currentPet.breed }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="detail-item">
              <label>宠物年龄：</label>
              <span>{{ currentPet.age }} 个月</span>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <div class="detail-item">
              <label>宠物性别：</label>
              <span>{{ currentPet.gender }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="detail-item">
              <label>领养状态：</label>
              <el-tag :type="currentPet.adopted ? 'success' : 'warning'">
                {{ currentPet.adopted ? '已领养' : '待领养' }}
              </el-tag>
            </div>
          </el-col>
        </el-row>
        <div class="detail-item" v-if="currentPet.imageUrl">
          <label>宠物图片：</label>
          <div class="pet-image">
            <img :src="getFileUrl(currentPet.imageUrl)" :alt="currentPet.name" />
          </div>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
//导入需要的功能或数据
import { reactive, ref, onMounted } from 'vue';
import { useAdopterStore } from '@/stores/adopter';
import { petApi } from '@/api/pet-api';
import { ElMessage } from 'element-plus';
import Constants from '@/utils/constants';
import { getFileUrl } from '@/utils/utils';

//定义相关变量
//列表加载状态
const listLoading = ref(false);  
//列表数据
const datalist = ref([]);
//记录总条数
const total = ref(0);
//查询表单
const queryForm = reactive({
    pagenum: 1,
    pagesize: Constants.PAGE_SIZE,
});
//详情弹窗显示状态
const detailDialogVisible = ref(false);
//当前选中的宠物
const currentPet = ref(null);

//获取领养人store
const adopterStore = useAdopterStore();

//调用后台接口查询我的宠物列表数据
async function getMyPets() {
    try {
        listLoading.value = true;
        
        // 获取当前领养人的ID
        const adopterId = adopterStore.adopter.id;
        if (!adopterId) {
            ElMessage.warning('请先登录');
            return;
        }
        
        // 调用API获取我的宠物列表
        let responseModel = await petApi.getMyPets(adopterId, queryForm.pagenum, queryForm.pagesize);
        datalist.value = responseModel.data.list;
        total.value = responseModel.data.total;
        
    } catch (e) {
        ElMessage.error(e.toString());
    } finally {
        listLoading.value = false;
    }
}

//点击查看详情
function viewPet(row) {
    currentPet.value = row;
    detailDialogVisible.value = true;
}

//点击分页查询
function handleCurrentChange(val) {
    queryForm.pagenum = val;
    getMyPets();
}

//组件渲染完成后立即调用一次查询列表
onMounted(getMyPets);
</script>

<style scoped>
.list-container {
  padding: 20px;
}

h2 {
  margin: 0 0 20px 0;
  color: #333;
}

.pet-detail {
  padding: 20px 0;
}

.detail-item {
  margin-bottom: 15px;
  line-height: 1.5;
}

.detail-item label {
  font-weight: bold;
  color: #606266;
  margin-right: 8px;
}

.pet-image {
  margin-top: 10px;
  text-align: center;
}

.pet-image img {
  max-width: 200px;
  max-height: 200px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
</style>