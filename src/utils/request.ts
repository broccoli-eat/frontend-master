/*
 *  封装 ajax 请求
 */

import axios, { type AxiosRequestConfig } from 'axios';
import { saveLocalStorage, getLocalStorage,clearLocalStorage } from '@/utils/utils';
import Constants from '@/utils/constants';
import {ElMessage, ElMessageBox} from 'element-plus';
 
// token的名称  需要和服务端 配置的对应
const TOKEN_NAME = 'recipetoken';

// 创建axios对象
const request = axios.create({
    baseURL: 'http://localhost:8080/recipesystem',
});

// 退出系统
function logout() {
    // 清除所有token相关信息
    localStorage.removeItem(Constants.USER_TOKEN);
    localStorage.removeItem(Constants.ADOPTER_TOKEN);
    localStorage.removeItem(Constants.ADOPTER_INFO);
    location.href = '/';
}


// ================================= 请求拦截器 =================================

request.interceptors.request.use(
    (config) => {
        // 在发送请求之前消息头加入token
        const adminToken = getLocalStorage(Constants.USER_TOKEN);
        const userToken = getLocalStorage(Constants.USER_TOKEN_KEY);
        const adopterToken = getLocalStorage(Constants.ADOPTER_TOKEN);
        
        // 优先使用管理员token，然后是用户token，最后是领养人token
        const token = adminToken || userToken || adopterToken;
        
        if (token) {
            config.headers[TOKEN_NAME] = token;
        } else {
            delete config.headers[TOKEN_NAME];
        }
        return config;
    },
    (error: any) => {
        return Promise.reject(error);
    }
);

// ================================= 响应拦截器 =================================

// 添加响应拦截器
request.interceptors.response.use(
    (response) => {

 
        // 根据content-type ，判断是否为 json 数据
        let contentType = response.headers['content-type'] ? response.headers['content-type'] : response.headers['Content-Type'];
        if (contentType.indexOf('application/json') === -1) {
            return Promise.resolve(response);
        }

        // 如果返回的数据类型是 Blob
        if (response.data && response.data instanceof Blob) {
            return Promise.reject(response.data);
        }

        const res = response.data;
        if (res.code && res.code !== 200) {
            // `token` 过期或者账号已在别处登录
            if (res.code === 11012 || res.code == 11011) {
                ElMessage.closeAll();
                ElMessage.error('您没有登录，请重新登录');
                setTimeout(logout, 300);
                return Promise.reject(response);
            }
            // 长时间未操作系统，需要重新登录
            if (res.code === 30001) {
                ElMessageBox.confirm('您需要重新登陆', '确认退出登录', {
                    confirmButtonText: '重新登陆',
                    cancelButtonText: '取消',
                    type: 'warning'
                }).then(() => {
                    logout()
                })
                setTimeout(logout, 3000);
                return Promise.reject(response);
            }
            ElMessage.closeAll();
            if(res.message){
                ElMessage.error(res.message);
            }
            return Promise.reject(response);
        } else {
            return Promise.resolve(res);
        }
    },
    (error) => {
        // 对响应错误做点什么
        if (error.message.indexOf('timeout') !== -1) {
            ElMessage.closeAll();
            ElMessage.error('网络超时');
        } else if (error.message === 'Network Error') {
            ElMessage.closeAll();
            ElMessage.error('网络连接错误');
        } else if (error.message.indexOf('Request') !== -1) {
            ElMessage.closeAll();
            ElMessage.error('网络发生错误');
        }
        return Promise.reject(error);
    }
);




// =================================  通用请求，get， post  =================================
  
  /**
   * 通用请求封装
   * @param config
   */
  export const http = (config: AxiosRequestConfig<any>) => {
    return request.request(config);
  };
  
/**
 * get请求
 */
export const get = (url: string, params: any) => {
    return http({ url, method: 'get', params });
  };

  /**
   * post请求
   */
  export const post = (url: string, data: {}, config?: AxiosRequestConfig<any>) => {
    return http({
      data,
      url,
      method: 'post',
      ...config,
    });
  };