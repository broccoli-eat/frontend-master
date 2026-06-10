import { http } from '@/utils/request'

export const adopterApi = {
    /**
     * 新增领养人
     */
    add: (data: any) => {
        return http({
            url: '/adopter/add',
            method: 'post',
            data: data
        })
    },
    /**
     * 分页查询领养人列表
     */
    list: (data: any, pagenum: number, pagesize: number) => {
        return http({
            url: `/adopter/list?pagenum=${pagenum}&pagesize=${pagesize}`,
            method: 'post',
            data: data
        })
    },
    /**
     * 修改领养人
     */
    update: (data: any) => {
        return http({
            url: '/adopter/update',
            method: 'post',
            data: data
        })
    },
    /**
     * 删除领养人
     */
    delete: (ids: string) => {
        return http({
            url: `/adopter/delete?ids=${ids}`,
            method: 'post'
        })
    },
    /**
     * 领养人登录
     */
    login: (param: any) => {
        return http({
            url: '/adopter/login',
            method: 'post',
            data: param
        })
    },
    /**
     * 领养人退出登录
     */
    loginout: () => {
        return http({
            url: '/adopter/loginout',
            method: 'post'
        })
    },
    /**
     * 检查用户名是否存在
     */
    checkUsername: (param: any) => {
        return http({
            url: '/adopter/checkUsername',
            method: 'post',
            data: param
        })
    }
}