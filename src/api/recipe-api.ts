// src/api/recipe-api.ts
import { http } from '@/utils/request'

export const recipeApi = {
    /**
     * 发布菜谱
     */
    add: (data: any) => {
        return http({
            url: '/recipe/add',
            method: 'post',
            data: data
        })
    },
    /**
     * 分页查询菜谱列表
     * @param data 包含 keyword, categoryId, sortBy, tags
     * @param pagenum 页码
     * @param pagesize 每页条数
     */
    list: (data: any, pagenum: number, pagesize: number) => {
        return http({
            url: `/recipe/list?pagenum=${pagenum}&pagesize=${pagesize}`,
            method: 'post',
            data: data
        })
    },
    /**
     * 获取菜谱详情
     */
    getDetail: (recipeId: number) => {
        return http({
            url: `/recipe/detail/${recipeId}`,
            method: 'get'
        })
    },
    /**
     * 修改菜谱
     */
    update: (data: any) => {
        return http({
            url: '/recipe/update',
            method: 'post',
            data: data
        })
    },
    /**
     * 删除菜谱
     */
    delete: (ids: string) => {
        return http({
            url: `/recipe/delete?ids=${ids}`,
            method: 'post'
        })
    },
    /**
     * 获取用户发布的菜谱列表
     */
    getMyRecipes: (userId: number, pagenum: number, pagesize: number) => {
        return http({
            url: `/recipe/my-recipes?userId=${userId}&pagenum=${pagenum}&pagesize=${pagesize}`,
            method: 'get'
        })
    },
    /**
     * 获取用户收藏的菜谱列表
     */
    getFavoriteRecipes: (userId: number, pagenum: number, pagesize: number) => {
        return http({
            url: `/recipe/favorites?userId=${userId}&pagenum=${pagenum}&pagesize=${pagesize}`,
            method: 'get'
        })
    },
    /**
     * 收藏菜谱
     */
    favorite: (recipeId: number, userId: number) => {
        return http({
            url: `/recipe/favorite/${recipeId}?userId=${userId}`,
            method: 'post'
        })
    },
    /**
     * 取消收藏
     */
    unfavorite: (recipeId: number, userId: number) => {
        return http({
            url: `/recipe/unfavorite/${recipeId}?userId=${userId}`,
            method: 'post'
        })
    },
    /**
     * 点赞菜谱
     */
    like: (recipeId: number, userId: number) => {
        return http({
            url: `/recipe/like/${recipeId}?userId=${userId}`,
            method: 'post'
        })
    },
    /**
     * 取消点赞
     */
    unlike: (recipeId: number, userId: number) => {
        return http({
            url: `/recipe/unlike/${recipeId}?userId=${userId}`,
            method: 'post'
        })
    },
    /**
     * 获取菜谱分类列表
     */
    getCategories: () => {
        return http({
            url: '/recipe/categories',
            method: 'get'
        })
    },
    /**
     * 获取热门菜谱
     */
    getHotRecipes: (limit: number) => {
        return http({
            url: `/recipe/hot?limit=${limit}`,
            method: 'get'
        })
    },
    /**
     * 获取推荐菜谱
     */
    getRecommendations: (userId: number, limit: number) => {
        return http({
            url: `/recipe/recommend?userId=${userId}&limit=${limit}`,
            method: 'get'
        })
    },
    /**
     * 管理员：获取所有菜谱（包含待审核）
     */
    getAllRecipes: (pagenum: number, pagesize: number, status?: string) => {
        return http({
            url: `/recipe/admin/list?pagenum=${pagenum}&pagesize=${pagesize}${status ? '&status=' + status : ''}`,
            method: 'get'
        })
    },
    /**
     * 管理员：审核菜谱
     */
    auditRecipe: (recipeId: number, status: string, reason?: string) => {
        return http({
            url: `/recipe/audit/${recipeId}`,
            method: 'post',
            data: { status, reason }
        })
    }
}