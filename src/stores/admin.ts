import { ref, computed, reactive } from 'vue'
import { defineStore } from 'pinia'
import { getLocalStorage,saveLocalStorage,clearLocalStorage } from '@/utils/utils';
import LocalStorageKeyConst from '@/utils/constants';
export const useAdminStore = defineStore('admin', () => {
  const token = ref('');
  const admin = reactive({
      id:'',
      username:'',
      name:'',
      tel:''
  })
   
  const getToken = computed(() => {
    if(token.value){
        return token.value;
     }
     return getLocalStorage(LocalStorageKeyConst.USER_TOKEN)
  })

  // 添加管理员登录状态判断
  const isLoggedIn = computed(() => {
    return !!getToken.value;
  })


  /**
   * 设置管理员登录信息
   * 该函数用于在用户登录成功后，将服务器返回的管理员信息和token保存到本地状态和本地存储中
   * 
   * @param {any} data - 登录成功后服务器返回的数据对象
   * @param {string} data.id - 管理员ID
   * @param {string} data.username - 管理员用户名
   * @param {string} data.name - 管理员姓名
   * @param {string} data.tel - 管理员电话
   * @param {string} data.token - 登录认证token
   * 
   * @example
   * // 使用示例
   * setAdminLoginInfo({
   *   id: '1',
   *   username: 'admin',
   *   name: '管理员',
   *   tel: '13800138000',
   *   token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
   * });
   */
  function setAdminLoginInfo(data : any){
    // 更新管理员基本信息到响应式对象
    admin.id = data.id;
    admin.username = data.username;
    admin.name = data.name;
    admin.tel = data.tel;
    
    // 更新token到响应式引用
    token.value = data.token;
    
    // 在控制台输出保存的token信息（用于调试）
    console.log("save token",token.value);
    
    // 将token保存到本地存储，以便页面刷新后仍能保持登录状态
    saveLocalStorage(LocalStorageKeyConst.USER_TOKEN,data.token);
  }

  /**
   * 管理员退出登录
   * 该函数用于清除管理员登录状态，包括清空内存中的token和管理员信息，以及清除本地存储的登录凭证
   * 通常在用户主动退出登录或会话过期时调用
   * 
   * @example
   * // 使用示例
   * const adminStore = useAdminStore();
   * adminStore.loginOut();
   * 
   * @see setAdminLoginInfo - 对应的登录信息设置函数
   * @see clearLocalStorage - 清除本地存储的工具函数
   */
  function logout(){
    // 清空内存中的token，确保后续请求无法使用已失效的认证信息
    token.value = '';
    
    // 清空管理员基本信息，确保界面显示正确的未登录状态
    admin.id = "";
    admin.username = "";
    admin.name = "";
    admin.tel =  "";
    
    // 清除本地存储中的所有登录相关数据，包括token等认证信息
    // 这确保了即使页面刷新后，用户也需要重新登录
    clearLocalStorage();
  }

 
  return { token, admin, getToken, isLoggedIn, setAdminLoginInfo, logout }
})