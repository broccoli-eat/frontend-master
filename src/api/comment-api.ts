// src/api/comment-api.ts
import { http } from '@/utils/request'

export const commentApi = {
    /**
     * 添加评论
     */
    add: (data: any) => {
        return http({
            url: '/comment/add',
            method: 'post',
            data: data
        })
    },
    /**
     * 获取菜谱评论列表
     */
    getComments: (recipeId: number, pagenum: number, pagesize: number) => {
        return http({
            url: `/comment/list?recipeId=${recipeId}&pagenum=${pagenum}&pagesize=${pagesize}`,
            method: 'get'
        })
    },
    /**
     * 删除评论
     */
    delete: (commentId: number) => {
        return http({
            url: `/comment/delete/${commentId}`,
            method: 'post'
        })
    },
    /**
     * 获取待审核评论列表（管理员）
     */
    getPendingComments: (pagenum: number, pagesize: number) => {
        return http({
            url: `/comment/pending?pagenum=${pagenum}&pagesize=${pagesize}`,
            method: 'get'
        })
    },
    /**
     * 审核通过评论
     */
    approve: (commentId: number) => {
        return http({
            url: `/comment/approve/${commentId}`,
            method: 'post'
        })
    },
    /**
     * 批量审核通过
     */
    batchApprove: (commentIds: string) => {
        return http({
            url: `/comment/batch-approve?ids=${commentIds}`,
            method: 'post'
        })
    },
    /**
     * 驳回评论
     */
    reject: (commentId: number, reason: string) => {
        return http({
            url: `/comment/reject/${commentId}`,
            method: 'post',
            data: { reason }
        })
    }
}
