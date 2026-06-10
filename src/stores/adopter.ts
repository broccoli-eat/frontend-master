import { ref, computed, reactive } from 'vue'
import { defineStore } from 'pinia'
import { getLocalStorage,saveLocalStorage,clearLocalStorage } from '@/utils/utils';
import LocalStorageKeyConst from '@/utils/constants';

export const useAdopterStore = defineStore('adopter', () => {
  const token = ref('');
  const adopter = reactive({
      id:'',
      username:'',
      name:'',
      tel:'',
      address:'',
      email:''
  })
  
  const getToken = computed(() => {
    if(token.value){
        return token.value;
     }
     return getLocalStorage(LocalStorageKeyConst.ADOPTER_TOKEN)
  })

  const isLoggedIn = computed(() => {
    return !!getToken.value;
  })

  /**
   * 设置领养人登录信息
   * 该函数用于在用户登录成功后，将服务器返回的领养人信息和token保存到本地状态和本地存储中
   * 
   * @param {any} data - 登录成功后服务器返回的数据对象
   */
  function setAdopterLoginInfo(data : any) {
    // 更新领养人基本信息到响应式对象
    adopter.id = data.id;
    adopter.username = data.username;
    adopter.name = data.name;
    adopter.tel = data.tel;
    adopter.address = data.address || '';
    adopter.email = data.email || '';
    
    // 更新token到响应式引用
    token.value = data.token;
    
    // 在控制台输出保存的token信息（用于调试）
    console.log("save adopter token", token.value);
    
    // 将token保存到本地存储，以便页面刷新后仍能保持登录状态
    saveLocalStorage(LocalStorageKeyConst.ADOPTER_TOKEN, data.token);
    // 保存领养人信息到本地存储
    saveLocalStorage(LocalStorageKeyConst.ADOPTER_INFO, JSON.stringify({
      id: data.id,
      username: data.username,
      name: data.name,
      tel: data.tel,
      address: data.address || '',
      email: data.email || ''
    }));
  }

  /**
   * 从本地存储加载领养人信息
   * 该函数用于页面刷新后从本地存储中恢复领养人登录状态
   */
  function loadAdopterFromStorage() {
    const adopterInfoStr = getLocalStorage(LocalStorageKeyConst.ADOPTER_INFO);
    if (adopterInfoStr) {
      try {
        const adopterInfo = JSON.parse(adopterInfoStr);
        adopter.id = adopterInfo.id;
        adopter.username = adopterInfo.username;
        adopter.name = adopterInfo.name;
        adopter.tel = adopterInfo.tel;
        adopter.address = adopterInfo.address || '';
        adopter.email = adopterInfo.email || '';
        token.value = getLocalStorage(LocalStorageKeyConst.ADOPTER_TOKEN);
      } catch (e) {
        console.error('Failed to parse adopter info from localStorage:', e);
        clearAdopterInfo();
      }
    }
  }

  /**
   * 领养人退出登录
   * 该函数用于清除领养人登录状态，包括清空内存中的token和领养人信息，以及清除本地存储的登录凭证
   */
  function loginOut() {
    // 清空内存中的token，确保后续请求无法使用已失效的认证信息
    token.value = '';
    
    // 清空领养人基本信息，确保界面显示正确的未登录状态
    clearAdopterInfo();
  }

  /**
   * 清除领养人信息
   */
  function clearAdopterInfo() {
    adopter.id = "";
    adopter.username = "";
    adopter.name = "";
    adopter.tel = "";
    adopter.address = "";
    adopter.email = "";
    
    // 清除本地存储中的领养人相关数据
    localStorage.removeItem(LocalStorageKeyConst.ADOPTER_TOKEN);
    localStorage.removeItem(LocalStorageKeyConst.ADOPTER_INFO);
  }

  return { 
    token, 
    adopter, 
    getToken, 
    isLoggedIn,
    setAdopterLoginInfo, 
    loadAdopterFromStorage,
    loginOut,
    clearAdopterInfo 
  }
})