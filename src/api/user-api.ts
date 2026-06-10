// src/api/user-api.ts
import { http } from '@/utils/request'

export const userApi = {
    /**
     * 用户注册
     */
    register: (data: any) => {
        return http({
            url: '/user/register',
            method: 'post',
            data: data
        })
    },
    /**
     * 用户登录
     */
    login: (data: any) => {
        return http({
            url: '/user/login',
            method: 'post',
            data: data
        })
    },
    /**
     * 用户退出登录
     */
    logout: () => {
        return http({
            url: '/user/logout',
            method: 'post'
        })
    },
    /**
     * 获取用户信息
     */
    getUserInfo: (userId: number) => {
        return http({
            url: `/user/info/${userId}`,
            method: 'get'
        })
    },
    /**
     * 更新用户信息
     */
    updateUserInfo: (data: any) => {
        return http({
            url: '/user/update',
            method: 'post',
            data: data
        })
    },
    /**
     * 分页查询用户列表（管理员）
     */
    list: (data: any, pagenum: number, pagesize: number) => {
        return http({
            url: `/user/list?pagenum=${pagenum}&pagesize=${pagesize}`,
            method: 'post',
            data: data
        })
    },
    /**
     * 冻结/解冻用户
     */
    freezeUser: (userId: number, status: number) => {
        return http({
            url: `/user/freeze/${userId}?status=${status}`,
            method: 'post'
        })
    },
    /**
     * 重置用户密码
     */
    resetPassword: (userId: number) => {
        return http({
            url: `/user/reset-password/${userId}`,
            method: 'post'
        })
    }
}
