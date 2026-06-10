<template>
    <!--新增或修改管理员信息表单-->
    <el-dialog :title="!form.id ? '新增' : '修改'" :close-on-click-modal="false" v-model="visible" :destroy-on-close="true"
        width="40%">
        <el-form :model="form" ref="formRef" :rules="rules" label-width="100px">
            <el-form-item label="用户名" prop="username">
                <el-input v-model="form.username" :readonly="ureadonly"  style="width:50%" clearable />
            </el-form-item>
            <el-form-item label="密码" prop="userpwd" v-show="!ureadonly">
                <el-input v-model="form.userpwd" type="password" style="width:50%" clearable />
            </el-form-item>
            <el-form-item label="姓名" prop="name">
                <el-input v-model="form.name" style="width:50%" clearable />
            </el-form-item>
            <el-form-item label="性别" prop="sex">
                <el-select v-model="form.sex" placeholder="请选择" style="width: 50%">
                    <el-option label="男" value="男"> </el-option>
                    <el-option label="女" value="女"> </el-option>
                </el-select>
            </el-form-item>
            <el-form-item label="电话" prop="tel">
                <el-input v-model="form.tel" style="width:50%" clearable />
            </el-form-item>
            <!-- 头像上传已注释 -->
            <!-- <!-- 头像上传已注释 -->
            <!-- <el-form-item label="头像" prop="headurl">
                <FileUpload accept="jpg,jpeg,png,gif" :maxUploadSize="1" buttonText="上传"
                    :defaultFileList="defaultFileList" @change="uploadFileChange" />
            </el-form-item> --> -->
        </el-form>
        <template #footer>
            <span class="dialog-footer">
                <el-button @click="visible = false">取消</el-button>
                <el-button type="primary" :loading="btnLoading" @click="onSubmit">确定</el-button>
            </span>
        </template>
    </el-dialog>
</template>

<script lang="ts" setup>
//导入文件
import { ElMessage, ElMessageBox } from 'element-plus';
import { reactive, ref } from 'vue';
import { adminApi } from '@/api/admin-api';
// import FileUpload from '@/components/FileUpload.vue';
// import { urls2Filelist } from '@/utils/utils';

// 定义公开父组件调用的方法
defineExpose({
    showModal,
});
// 头像相关已注释
// const defaultFileList = ref([]);
//定义发射给父组件的方法
const emit = defineEmits(['refresh']);
// 是否显示新增修改窗口
const visible = ref(false);
//保存按钮加载中显示状态
const btnLoading = ref(false);

//控制用户名控件只读
const ureadonly = ref(false);

//显示窗口
function showModal(row: any) {
    if (row) {
        ureadonly.value = true;
        rules.value = updaterules;
        Object.assign(form, row);
        // 头像相关已注释
        // let urls = form.headurl;
        // const tlist = urls2Filelist(urls);
        // defaultFileList.value = tlist;
    } else {
        ureadonly.value = false;
        rules.value = addrules;
        Object.assign(form, formDefault);
        // defaultFileList.value = [];
    }
    visible.value = true;
}
// 文件上传相关已注释
// function uploadFileChange(fileList: any) {
//     if (fileList && fileList.length > 0) {
//         form.headurl = fileList.map((o: { name: any; }) => o.name).toString()
//     } else {
//         form.headurl = '' as any;
//         defaultFileList.value = [];
//     }
// }
//关闭窗口
function onClose() {
    Object.assign(form, formDefault);
    visible.value = false;
}




// --------------------- 表单 ---------------------

// 表单组件
const formRef = ref();
//表单初始值
const formDefault = {
    id: undefined,
    username: undefined,
    userpwd: undefined,
    name: undefined,
    sex: undefined,
    tel: undefined,
    headurl: undefined,
};
//表单
let form = reactive({ ...formDefault });
//验证规则
const rules = ref({});

//验证用户名是否唯一
const checkUsername = async (rule: any, value: any, callback: any) => {
    try {
        const resp: any = await adminApi.checkUsername({ 'username': value });
        callback();
    } catch (e: any) {
        // 修复：添加空值检查，防止读取undefined属性
        let errorMessage = '用户名验证失败';
        if (e && e.data && e.data.message) {
            errorMessage = e.data.message;
        } else if (e && e.message) {
            errorMessage = e.message;
        }
        callback(new Error(errorMessage));
    }
};

//手机号格式验证
var checkPhone = (rule: any, value: any, callback: any) => {
    const phoneReg = /^1[34578]\d{9}$/;
    if (!value) {
        return callback(new Error('手机号不能为空'))
    }
    setTimeout(() => {
        if (!Number.isInteger(+value)) {
            callback(new Error('请输入数字值'))
        } else {
            if (phoneReg.test(value)) {
                callback()
            } else {
                callback(new Error('手机号格式不正确'))
            }
        }
    }, 100);
};


//新增时表单验证规则
const addrules = {
    username: [{ required: true, message: '请输入用户名', trigger: "blur" },
    { validator: checkUsername, trigger: 'blur' }
    ],
    userpwd: [{ required: true, message: '请输入密码', trigger: "blur" }],
    name: [{ required: true, message: '请输入姓名', trigger: "blur" }],
    sex: [{ required: true, message: '请选择性别', trigger: "blur" }],
    tel: [{ required: true, message: '请输入电话', trigger: "blur" },
    { validator: checkPhone, trigger: 'blur' }
    ]
};
//修改时表单验证规则
const updaterules = {
    username: [{ required: true, message: '请输入用户名', trigger: "blur" }],
    userpwd: [{ required: true, message: '请输入密码', trigger: "blur" }],
    name: [{ required: true, message: '请输入姓名', trigger: "blur" }],
    sex: [{ required: true, message: '请选择性别', trigger: "blur" }],
    tel: [{ required: true, message: '请输入电话', trigger: "blur" },
    { validator: checkPhone, trigger: 'blur' }
    ]
};
//保存表单
const onSubmit = () => {
    formRef.value
        .validate()
        .then(async () => {
            //显示按钮加载状态
            btnLoading.value = true;
            try {
                //如果存在id 就修改，没有id 就是新增
                if (form.id) {
                    //调用修改管理员接口修改管理员信息
                    await adminApi.update(form);
                } else {
                    //调用新增管理员接口修改管理员信息
                    await adminApi.add(form);
                }
                ElMessage.success(`${form.id ? '修改' : '添加'}成功`);
                //触发父组件中的 refresh 事件
                emit('refresh');
                //关闭窗口
                onClose();
            } catch (error: any) {
                ElMessage.error(error.toString());
            } finally {
                //隐藏按钮加载状态
                btnLoading.value = false;
            }
        })
        .catch((error: any) => {
            //ElMessage.error('表单验证错误，请仔细填写表单数据!');
        });
}
</script>