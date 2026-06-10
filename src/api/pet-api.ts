import { http } from '@/utils/request'

export const petApi = {
    /**
     * 新增宠物
     */
    add: (data: any) => {
        return http({
            url: '/pet/add',
            method: 'post',
            data: data
        })
    },
    /**
     * 分页查询宠物列表
     */
    list: (data: any, pagenum: number, pagesize: number) => {
        return http({
            url: `/pet/list?pagenum=${pagenum}&pagesize=${pagesize}`,
            method: 'post',
            data: data
        })
    },
    /**
     * 修改宠物
     */
    update: (data: any) => {
        return http({
            url: '/pet/update',
            method: 'post',
            data: data
        })
    },
    /**
     * 删除宠物
     */
    delete: (ids: string) => {
        return http({
            url: `/pet/delete?ids=${ids}`,
            method: 'post'
        })
    },
    /**
     * 获取领养人的宠物列表
     */
    getMyPets: (adopterId: number, pagenum: number, pagesize: number) => {
        return http({
            url: `/pet/my-pets?adopterId=${adopterId}&pagenum=${pagenum}&pagesize=${pagesize}`,
            method: 'get'
        })
    }
}