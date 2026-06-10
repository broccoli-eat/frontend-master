<template>
  <div class="list-container">
    <el-form :inline="true" :model="queryForm" class="input">
      <el-form-item label="宠物名称：">
        <el-input v-model="queryForm.name" placeholder="请输入宠物名称"/>
      </el-form-item>
      <el-form-item label="宠物类型：">
        <el-input v-model="queryForm.type" placeholder="请输入宠物类型"/>
      </el-form-item>
      <el-form-item label="品种：">
        <el-input v-model="queryForm.breed" placeholder="请输入品种"/>
      </el-form-item>
      <el-form-item label="领养状态：">
        <el-select v-model="queryForm.adopted" placeholder="请选择领养状态">
          <el-option label="全部" :value="''"></el-option>
          <el-option label="待领养" :value="false"></el-option>
          <el-option label="已领养" :value="true"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="onSearch">查询</el-button>
        <el-button type="primary" @click="add()">新增</el-button>
        <el-button v-if="!isAdopterLoggedIn" type="danger" @click="confirmDelete()">批量删除</el-button>
      </el-form-item>
    </el-form>
    <el-divider border-style="dashed" />
    <el-table 
        :data="datalist" 
        v-loading="listLoading" 
        border 
        :header-cell-style="{ 'background-color': '#f5f7fa' }"
        style="width: 100%;"
        @selection-change="handleSelectionChange">
        <el-table-column 
            v-if="!isAdopterLoggedIn"
            type="selection" 
            header-align="center" 
            align="center" 
            width="50" />
        <el-table-column prop="name" header-align="center" align="center" label="宠物名称" />
        <el-table-column prop="type" header-align="center" align="center" label="宠物类型" />
        <el-table-column prop="breed" header-align="center" align="center" label="品种" />
        <el-table-column prop="age" header-align="center" align="center" label="年龄(月)" />
        <el-table-column prop="gender" header-align="center" align="center" label="性别" />
        <!-- 图片列已注释 -->
        <!-- <el-table-column header-align="center" align="center" label="图片">
          <template #default="scope">
            <el-avatar :size="50" :src="getFileUrl(scope.row.imageUrl)"></el-avatar>
          </template>
        </el-table-column> -->
        <el-table-column header-align="center" align="center" label="领养状态">
          <template #default="scope">
            <el-tag :type="scope.row.adopted ? 'success' : 'warning'">
              {{ scope.row.adopted ? '已领养' : '待领养' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column header-align="center" align="center" width="150" label="操作">
            <template #default="scope">
                <!-- 管理员显示修改按钮 -->
                <el-button v-if="!isAdopterLoggedIn" type="text" @click="update(scope.row)">
                    修改
                </el-button>
                <!-- 领养人显示领养按钮（仅对未领养的宠物） -->
                <template v-if="isAdopterLoggedIn">
                    <el-button v-if="!scope.row.adopted" type="primary" text @click="adoptPet(scope.row)">
                        领养
                    </el-button>
                    <el-button v-else disabled type="success" text>
                        已领养
                    </el-button>
                </template>
                <!-- 管理员显示删除按钮 -->
                <el-button v-if="!isAdopterLoggedIn" type="text" @click="confirmDelete(scope.row.id)">
                    删除
                </el-button>
            </template>
        </el-table-column>
    </el-table>
    
    <!--分页组件-->
    <el-pagination @current-change="handleCurrentChange" :current-page="queryForm.pagenum" 
        :page-size="queryForm.pagesize" background layout="total, prev, pager, next, jumper" :total="total"
        style="float:right;margin:10px 20px 20px 0;">
    </el-pagination>
    <!-- 添加删除组件 -->
    <AddorUpdate ref="operateRef" @refresh="getlist" :isAdopter="isAdopterLoggedIn" />
  </div>
</template>

<script setup>
//导入需要的功能或数据
import { reactive, ref, onMounted, computed } from 'vue';
import { petApi } from '@/api/pet-api';
import { ElMessage, ElMessageBox } from 'element-plus';
import Constants from '@/utils/constants';
import AddorUpdate from './Addorupdate.vue';
// import { getFileUrl } from '@/utils/utils';
import { useAdopterStore } from '@/stores/adopter';
import { useAdminStore } from '@/stores/admin';
import { storeToRefs } from 'pinia';

// 获取状态管理
const adopterStore = useAdopterStore();
const adminStore = useAdminStore();
const { isLoggedIn: isAdopterLoggedIn } = storeToRefs(adopterStore);
const { getToken: adminToken } = storeToRefs(adminStore);

//定义相关变量
//列表加载状态
const listLoading = ref(false); 
//列表数据 
const datalist = ref([]);
//记录总条数
const total = ref(0);
//选择的记录
const multipleSelection = ref([])
//查询表单初始值
const queryFormState = {
    name: '',
    type: '',
    breed: '',
    adopted: '',
    pagenum: 1,
    pagesize: Constants.PAGE_SIZE,
};
//查询表单
const queryForm = reactive({ ...queryFormState });

//调用后台接口查询列表数据
async function getlist() {
    try {
        listLoading.value = true;
        let responseModel = await petApi.list(queryForm, queryForm.pagenum, queryForm.pagesize);
        const list = responseModel.data.list;
        total.value = responseModel.data.total;
        datalist.value = list;
    } catch (e) {
        ElMessage.error(e.toString());
    } finally {
        listLoading.value = false;
    }
}

// 点击查询
function onSearch() {
    queryForm.pagenum = 1;
    getlist();
}

//点击分页查询
function handleCurrentChange(val) {
    queryForm.pagenum = val;
    getlist();
}

//组件渲染完成后立即调用一次查询列表
onMounted(getlist);

// 定义引用新增修改组件的响应式变量
const operateRef = ref();
//新增
function add() {
    operateRef.value.showModal();
}
//修改
function update(row) {
    operateRef.value.showModal(row);
}

// 领养功能 - 为领养人添加
async function adoptPet(pet) {
    try {
        // 弹出确认对话框
        await ElMessageBox.confirm('确定要领养这只可爱的宠物吗？', '确认领养', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'info'
        });
        
        listLoading.value = true;
        
        // 准备更新数据，将宠物状态设置为已领养，并关联当前领养人ID
        const updateData = {
            id: pet.id,
            adopted: true,
            adopterId: adopterStore.adopter.id
        };
        
        // 调用更新接口
        await petApi.update(updateData);
        ElMessage.success('领养成功！');
        
        // 重新加载列表
        getlist();
    } catch (e) {
        // 如果用户取消领养，则不显示错误信息
        if (e !== 'cancel') {
            console.error('领养失败:', e);
            ElMessage.error('领养失败: ' + (e.message || e.toString()));
        }
    } finally {
        listLoading.value = false;
    }
}

//多选框 状态改变时调用本方法
function handleSelectionChange(val) {
    multipleSelection.value = val
}

// --------------------------- 删除 ---------------------------
function confirmDelete(id) {
    ElMessageBox.confirm('确定要删除吗？', '确定删除', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
    }).then(() => {
        del(id)
    }).catch(() => {
        // 用户取消删除操作
    })
}

async function del(id) {
    try {
        listLoading.value = true;
        let ids;
        
        // 修复：正确处理参数传递
        if (id !== undefined && id !== null) {
            // 单个删除：直接使用传入的ID
            ids = [id];
        } else {
            // 批量删除：使用选中的记录ID
            ids = multipleSelection.value.map(item => item.id);
        }
        
        if (ids.length === 0) {
            ElMessage.warning('请选择需要删除的记录');
            return;
        }
        
        // 修复：确保ID都是数字类型
        const idString = ids.map(id => Number(id)).join(',');
        await petApi.delete(idString);
        ElMessage.success('删除成功');
        getlist();
    } catch (e) {
        console.error('删除失败:', e);
        ElMessage.error('删除失败: ' + (e.message || e.toString()));
    } finally {
        listLoading.value = false;
    }
}
</script>