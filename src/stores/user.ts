// src/stores/user.ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { setLocalStorage, getLocalStorage, removeLocalStorage } from '@/utils/utils'
import Constants from '@/utils/constants'

export const useUserStore = defineStore('user', () => {
    // 用户信息
    const user = ref({
        id: 0,
        username: '',
        name: '',
        phone: '',
        email: '',
        avatar: '',
        bio: '',
        createdAt: ''
    })
    
    // 用户token
    const token = ref('')
    
    // 是否登录
    const isLoggedIn = computed(() => {
        return token.value !== '' && token.value !== null && token.value !== undefined
    })
    
    // 设置用户登录信息
    const setUserLoginInfo = (data: any) => {
        if (data.token) {
            token.value = data.token
            setLocalStorage(Constants.USER_TOKEN_KEY, data.token)
        }
        if (data.user) {
            user.value = data.user
            setLocalStorage(Constants.USER_INFO, JSON.stringify(data.user))
        } else if (data.id) {
            user.value = data
            setLocalStorage(Constants.USER_INFO, JSON.stringify(data))
        }
    }
    
    // 从localStorage加载用户信息
    const loadUserFromStorage = () => {
        const savedToken = getLocalStorage(Constants.USER_TOKEN_KEY)
        const savedUser = getLocalStorage(Constants.USER_INFO)
        
        if (savedToken) {
            token.value = savedToken
        }
        if (savedUser) {
            try {
                user.value = JSON.parse(savedUser)
            } catch (e) {
                console.error('Failed to parse user info:', e)
            }
        }
    }
    
    // 更新用户信息
    const updateUserInfo = (data: any) => {
        user.value = { ...user.value, ...data }
        setLocalStorage(Constants.USER_INFO, JSON.stringify(user.value))
    }
    
    // 退出登录
    const logout = () => {
        token.value = ''
        user.value = {
            id: 0,
            username: '',
            name: '',
            phone: '',
            email: '',
            avatar: '',
            bio: '',
            createdAt: ''
        }
        removeLocalStorage(Constants.USER_TOKEN_KEY)
        removeLocalStorage(Constants.USER_INFO)
    }
    
    return {
        user,
        token,
        isLoggedIn,
        setUserLoginInfo,
        loadUserFromStorage,
        updateUserInfo,
        logout
    }
})
