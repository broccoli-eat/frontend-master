<template>
    <div class="login-container">
        <div class="login-container-content">
            <div class="login-container-content-bg">
                <div class="login-container-content-top">
                    <div>
                        <span class="login-title">粤菜记忆系统</span>
                        <div class="login-subtitle">{{ isRegister ? '注册新账户' : '欢迎回来，请登录您的账户' }}</div>
                    </div>
                </div>

                <div class="login-container-content-main">
                    <el-form :model="form" ref="formRef" :rules="rules" size="large">
                        <!-- 角色选择 -->
                        <div class="role-selection">
                            <span class="role-label">角色：</span>
                            <el-radio v-model="selectedRole" label="user">用户</el-radio>
                            <el-radio v-model="selectedRole" label="admin">管理员</el-radio>
                        </div>
                        
                        <!-- 注册时的姓名字段 -->
                        <el-form-item v-if="isRegister" prop="name">
                            <el-input :prefix-icon="User" v-model="form.name" style="width: 368px;height: 40px;font-size: 16px;"
                                placeholder="姓名" />
                        </el-form-item>
                        
                        <el-form-item prop="username" height="80px;">
                            <el-input :prefix-icon="User" v-model="form.username" style="width: 368px;height: 40px;font-size: 16px;"
                                placeholder="用户名" />
                        </el-form-item>
                        
                        <el-form-item prop="userpwd">
                            <el-input :prefix-icon="Lock" v-model="form.userpwd" style="width: 368px;height: 40px;font-size: 16px;"
                                placeholder="密码" show-password 
                                type="password" />
                        </el-form-item>
                        
                        <!-- 注册时的确认密码字段 -->
                        <el-form-item v-if="isRegister" prop="confirmPassword">
                            <el-input :prefix-icon="Lock" v-model="form.confirmPassword" style="width: 368px;height: 40px;font-size: 16px;"
                                placeholder="确认密码" show-password 
                                type="password" />
                        </el-form-item>
                        
                        <!-- 注册时的联系信息字段 -->
                        <el-form-item v-if="isRegister" prop="tel">
                            <el-input :prefix-icon="Phone" v-model="form.tel" style="width: 368px;height: 40px;font-size: 16px;"
                                placeholder="联系电话" />
                        </el-form-item>
                        
                        <!-- 注册时的邮箱字段 -->
                        <el-form-item v-if="isRegister" prop="email">
                            <el-input :prefix-icon="Message" v-model="form.email" style="width: 368px;height: 40px;font-size: 16px;"
                                placeholder="邮箱" />
                        </el-form-item>

                        <el-form-item prop="captchaCode">
                            <div style="display: flex; justify-items: flex-start;">
                                <el-input style="width: 268px;height: 40px;font-size: 16px;" placeholder="验证码" v-model="form.captchaCode"
                                   />
                                <img class="captcha-img" :src="captchaImage" @click="getCaptcha" />
                            </div>
                        </el-form-item>

                        <el-form-item>
                            <el-button style="width: 368px;height: 40px;font-size: 16px;" type="primary"
                                :loading="btnLoading" @click="onSubmit">{{ isRegister ? '注 册' : '登 录' }}</el-button>
                        </el-form-item>
                        
                        <el-form-item>
                            <div style="text-align: center;">
                                <el-button type="text" @click="toggleMode">
                                    {{ isRegister ? '已有账户？去登录' : '没有账户？去注册' }}
                                </el-button>
                            </div>
                        </el-form-item>

                    </el-form>
                </div>
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
import { User, Lock, Phone, Message } from '@element-plus/icons-vue';
import { reactive, ref, onMounted, watch } from 'vue';
import { commonApi } from '@/api/common-api';
import { adminApi } from '@/api/admin-api';
import { userApi } from '@/api/user-api';
import { useRouter } from 'vue-router';
import { useAdminStore } from '@/stores/admin';
import { useUserStore } from '@/stores/user'; // 导入用户store
import { ElMessage } from 'element-plus';

//--------------------- 模式切换 ---------------------
const isRegister = ref(false);
// 角色选择
const selectedRole = ref('user'); // 默认选择用户

// 切换登录/注册模式
const toggleMode = () => {
    isRegister.value = !isRegister.value;
    resetForm();
};

// 处理角色切换
const handleRoleChange = () => {
    resetForm();
};

// 重置表单
const resetForm = () => {
    form.username = undefined;
    form.userpwd = undefined;
    form.captchaCode = undefined;
    form.captchaId = undefined;
    form.name = undefined;
    form.tel = undefined;
    form.email = undefined;
    form.confirmPassword = undefined;
    getCaptcha();
};

//--------------------- 验证码 ---------------------------------// 验证码
const captchaImage = ref('');
//提交按钮加载中显示状态
const btnLoading = ref(false);
const router = useRouter();
const adminStore = useAdminStore(); // 实例化管理员store
const userStore = useUserStore(); // 实例化用户store

//提交表单(登录或注册)
const onSubmit = () => {
    formRef.value
        .validate()
        .then(async () => {
            //显示按钮加载状态
            btnLoading.value = true;
            try {
                if (isRegister.value) {
                    // 注册逻辑
                    const registerData = {
                        username: form.username,
                        userpwd: form.userpwd,
                        name: form.name,
                        phone: form.tel,
                        email: form.email,
                        captchaId: form.captchaId,
                        captchaCode: form.captchaCode
                    };
                    
                    // 用户注册
                    const res = await userApi.register(registerData);
                    
                    ElMessage.success('注册成功！请登录');
                    toggleMode(); // 切换到登录模式
                } else {
                    // 登录逻辑
                    if (selectedRole.value === 'admin') {
                        // 管理员登录
                        const res = await adminApi.login(form);
                        adminStore.setAdminLoginInfo(res.data);
                    } else {
                        // 用户登录
                        const res = await userApi.login(form);
                        userStore.setUserLoginInfo(res.data);
                    }
                    //跳转到后台管理首页
                    router.push('/');
                }
            } catch (e: any) {
                // 修复：显示错误信息
                if (e.data && e.data.msg) {
                    ElMessage.error(e.data.msg);
                } else if (e.data && e.data.message) {
                    ElMessage.error(e.data.message);
                } else if (e.message) {
                    ElMessage.error(e.message);
                } else {
                    ElMessage.error('操作失败，请稍后重试');
                }
                
                // 重置验证码
                if (e.data && e.data.code !== 200) {
                    form.captchaCode = '' as any;
                    getCaptcha();
                }
            } finally {
                //隐藏按钮加载状态
                btnLoading.value = false;
            }
        })
        .catch(() => {
            // 表单验证失败时的提示
            ElMessage.error('请填写必要的信息');
        })
}

//获取验证码
async function getCaptcha() {
    try {
        let captchaResult = await commonApi.getCaptcha();
        captchaImage.value = captchaResult.data.captchaImage;
        form.captchaId = captchaResult.data.captchaId;
    } catch (e) {
        console.log(e);
    }
}

// --------------------- 表单验证 ---------------------
// 表单组件
const formRef = ref();

// 自定义验证规则 - 确认密码
const validateConfirmPassword = (rule: any, value: any, callback: any) => {
    if (isRegister.value && value !== form.userpwd) {
        callback(new Error('两次输入的密码不一致'));
    } else {
        callback();
    }
};

//验证规则
const rules = {
    username: [{ required: true, message: '请输入用户名', trigger: "blur" }],
    userpwd: [
        { required: true, message: '请输入密码', trigger: "blur" },
        { min: 8, message: '密码长度不能少于8位', trigger: "blur" },
        { pattern: /^(?=.*[a-zA-Z])(?=.*\d).+$/, message: '密码必须包含字母和数字', trigger: "blur" }
    ],
    captchaCode: [{ required: true, message: '请输入验证码', trigger: "blur" }],
    name: [{ required: isRegister.value, message: '请输入姓名', trigger: "blur" }],
    confirmPassword: [
        { required: isRegister.value, message: '请确认密码', trigger: "blur" },
        { validator: validateConfirmPassword, trigger: "blur" }
    ],
    tel: [{ required: isRegister.value, message: '请输入联系电话', trigger: "blur" }],
    email: [
        { required: isRegister.value, message: '请输入邮箱', trigger: "blur" },
        { type: 'email', message: '请输入有效的邮箱地址', trigger: "blur" }
    ]
};

// 监听模式变化，更新验证规则
watch(isRegister, (newVal) => {
    rules.name[0].required = newVal;
    rules.confirmPassword[0].required = newVal;
    rules.tel[0].required = newVal;
});

//表单
let form = reactive({
    username: undefined,
    userpwd: undefined,
    captchaId: undefined,
    captchaCode: undefined,
    name: undefined,
    tel: undefined,
    email: undefined,
    confirmPassword: undefined,
});

onMounted(getCaptcha);

</script>

<style lang="less">
@import '../styles/login.less';

.form-label {
    font-weight: 600;
    color: #2c3e50;
    font-size: 14px;
    display: block;
    margin-bottom: 8px;
}

.login-subtitle {
    font-size: 14px;
    color: #7f8c8d;
    text-align: center;
    margin-top: 8px;
    font-weight: 400;
}

.login-btn {
    width: 100%;
    margin-top: 10px;
}

.captcha-img {
    width: 100px;
    height: 40px;
    margin-left: 10px;
    cursor: pointer;
    border: 1px solid #dcdfe6;
    border-radius: 4px;
}

.role-selection {
    margin-bottom: 20px;
    text-align: center;
}

.role-label {
    font-size: 16px;
    margin-right: 20px;
    color: #606266;
}
</style>