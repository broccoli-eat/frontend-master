// src/api/admin-api.ts
import { http } from '@/utils/request'

export const adminApi = {
    /**
     * 管理员登录
     */
    login: (data: any) => {
        return http({
            url: '/admin/login',
            method: 'post',
            data: data
        })
    },
    /**
     * 管理员注册
     */
    register: (data: any) => {
        return http({
            url: '/admin/register',
            method: 'post',
            data: data
        })
    },
    /**
     * 获取管理员列表
     */
    list: (data: any, pagenum: number, pagesize: number) => {
        return http({
            url: `/admin/list?pagenum=${pagenum}&pagesize=${pagesize}`,
            method: 'post',
            data: data
        })
    },
    /**
     * 添加管理员
     */
    add: (data: any) => {
        return http({
            url: '/admin/add',
            method: 'post',
            data: data
        })
    },
    /**
     * 更新管理员
     */
    update: (data: any) => {
        return http({
            url: '/admin/update',
            method: 'post',
            data: data
        })
    },
    /**
     * 删除管理员
     */
    delete: (ids: string) => {
        return http({
            url: `/admin/delete?ids=${ids}`,
            method: 'post'
        })
    },
    /**
     * 管理员退出登录
     */
    logout: () => {
        return http({
            url: '/admin/logout',
            method: 'post'
        })
    }
}