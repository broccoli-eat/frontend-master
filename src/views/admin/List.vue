<template>
  <div class="list-container">
    <el-form :inline="true" :model="queryForm" @selection-change="handleSelectionChange" v-model="queryForm.name"  class="input" clearable="clearable">
      <el-form-item label="姓名：">
        <el-input v-model="queryForm.name" placeholder="请输入姓名"/>
      </el-form-item>
      <el-form-item label="电话：">
        <el-input v-model="queryForm.tel" placeholder="请输入电话"/>
      </el-form-item>
      <el-form-item label="用户名：">
        <el-input v-model="queryForm.username" placeholder="请输入用户名"/>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="onSearch">查询</el-button>
        <el-button type="primary" @click="add()">新增</el-button>
        <el-button type="danger" @click="confirmDelete()">批量删除</el-button>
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
            type="selection" 
            header-align="center" 
            align="center" 
            width="50" />
        <el-table-column prop="username" header-align="center" align="center" label="用户名" />
        <el-table-column prop="name" header-align="center" align="center" label="姓名" />
        <el-table-column prop="sex" header-align="center" align="center" label="性别" />
        <el-table-column prop="tel" header-align="center" align="center" label="电话" />
        <!-- 头像列已注释 -->
        <!-- <el-table-column header-align="center" align="center" label="头像">
  <template #default="scope">
      <el-avatar :size="50" :src="getFileUrl(scope.row.headurl)"></el-avatar>
  </template>
</el-table-column> -->
        <el-table-column header-align="center" align="center" width="150" label="操作">
            <template #default="scope">
                
               <el-button type="text" @click="confirmResetPwd(scope.row)">
                        重置密码
                    </el-button>
                    <el-button type="text" @click="update(scope.row)">
                        修改
                    </el-button>
                    <el-button type="text"  @click="confirmDelete(scope.row.id)">
                        删除
                    </el-button>
                </template>
            </el-table-column>
        </el-table>
        
        <!--分页组件-->
        <el-pagination @current-change="handleCurrentChange" :current-page="queryForm.pagenum" 
            :page-size="queryForm.PAGE_SIZE" background layout="total, prev, pager, next, jumper" :total="total"
            style="float:right;margin:10px 20px 20px 0;">
        </el-pagination>
        <!-- 添加删除组件 -->
        <AddorUpdate ref="operateRef" @refresh="getlist" />

    </div>
</template>

<script setup>
//导入需要的功能或数据
import { reactive, ref, onMounted } from 'vue';
import { userApi } from '@/api/user-api';
import { ElMessage, ElMessageBox } from 'element-plus';
import Constants from '@/utils/constants';
import AddorUpdate from './Addorupdate.vue';
 // import { getFileUrl } from '@/utils/utils';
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
    tel: '',
    pagenum: 1,
    pagesize: Constants.PAGE_SIZE,
};
//查询表单
const queryForm = reactive({ ...queryFormState });





//调用后台接口查询列表数据
async function getlist() {
    try {
        //先将加载状态设置为 true  页面变成加载中状态
        listLoading.value = true;
        //调用后台查询管理员列表接口
        let responseModel = await userApi.list(queryForm, queryForm.pagenum, queryForm.pagesize);
        //定义 list 变量接收 后台返回的管理员 list数据
        const list = responseModel.data.list;
        //设置记录总条数
        total.value = responseModel.data.total;
        //设置列表数据
        datalist.value = list;
    } catch (e) {
        // ElMessage.error(e.toString());
    } finally {
        //将加载状态设置为 false  将页面的加载中隐藏
        listLoading.value = false;
    }
}

// 点击查询
function onSearch() {
    //设置当前页码为1
    queryForm.pageNum = 1;
    //调用后台接口查询列表数据
    getlist();
}

//点击分页查询
function handleCurrentChange(val) {
     //设置当前页码为点击的页码
    queryForm.pagenum = val;
    //调用后台接口查询列表数据
    getlist();
}

//组件渲染完成后立即调用一次查询列表
onMounted(getlist);



// 定义引用新增修改组件的响应式变量
const operateRef = ref();
//新增
function add() {
    //调用组件的 showModal 方法
    operateRef.value.showModal();
}
//修改
function update(row) {
    //调用组件的 showModal 方法
    operateRef.value.showModal(row);
}

//重置密码
function confirmResetPwd(row) {
    ElMessageBox.confirm('确定要重置密码吗？', '重置密码', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
    }).then(() => {
        resetPwd(row.id)
    })
}
//调用接口重置密码
async function resetPwd(id) {
    try {
        //先将加载状态设置为 true  页面变成加载中状态
        listLoading.value = true;
        //调用后台接口重置密码
        await userApi.resetPassword(id);
        //提示成功
        ElMessage.success('重置密码成功');
    }catch (e) {
        ElMessage.error(e.toString());
    }finally {
        //设置加载状态为 false  关于页面加载中状态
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
    })
}

async function del(id) {
    try {
        //先将加载状态设置为 true  页面变成加载中状态
        listLoading.value = true;
        //得到需要删除的id数组
        let ids = id ? [id] : multipleSelection.value.map(item => item.id);
        if (ids.length == 0) {
            ElMessage.warning('请选择需要删除的记录');
        } else {
            //调用后台接口删除
            await userApi.freezeUser(ids[0], 1);
            ElMessage.success('删除成功');
            //调用后台接口查询列表数据
            getlist();
        }

    } catch (e) {

    } finally {
        //设置加载状态为 false  关于页面加载中状态
        listLoading.value = false;
    }
}

 

</script>