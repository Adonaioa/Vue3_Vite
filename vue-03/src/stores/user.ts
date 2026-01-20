import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { UserInfo, LoginParams } from '@/api/auth'
import { getUserInfo, login as loginApi, logout as logoutApi, refreshToken as refreshApi } from '@/api/auth'

export const useUserStore = defineStore('user', () => {
    const token = ref(localStorage.getItem('token') || '')
    const refreshToken = ref(localStorage.getItem('refreshToken') || '')
    const userInfo = ref<UserInfo | null>(null)

    const isAuthenticated = computed(() => !!token.value)

    // 设置token
    const setToken = (newToken: string, newRefresh?: string) => {
        token.value = newToken
        localStorage.setItem('token', newToken)

        if (newRefresh) {
            refreshToken.value = newRefresh
            localStorage.setItem('refreshToken', newRefresh)
        }
    }

    // 清除token
    const clearToken = () => {
        token.value = ''
        refreshToken.value = ''
        localStorage.removeItem('token')
        localStorage.removeItem('refreshToken')
    }

    // 设置用户信息
    const setUserInfo = (info: UserInfo) => {
        userInfo.value = info
    }

    // 登录
    const login = async (payload: LoginParams) => {
        const response = await loginApi(payload)
        const data = (response as any).data || response

        setToken(data.token, data.refresh)
        if (data.userInfo) {
            setUserInfo(data.userInfo)
        }
        return data
    }

    // 获取用户信息
    const fetchUserInfo = async () => {
        try {
            const response = await getUserInfo()
            const data = (response as any).data || response
            setUserInfo(data)
            return data
        } catch (error) {
            console.error('获取用户信息失败:', error)
        }
    }

    // 刷新token
    const refreshAccessToken = async () => {
        if (!refreshToken.value) return null
        const response = await refreshApi(refreshToken.value)
        const data = (response as any).data || response
        if (data?.token) {
            setToken(data.token)
        }
        return data
    }

    // 登出
    const logout = async () => {
        try {
            await logoutApi()
        } catch (error) {
            console.error('退出登录失败:', error)
        }
        clearToken()
        userInfo.value = null
    }

    return {
        token,
        refreshToken,
        userInfo,
        isAuthenticated,
        setToken,
        clearToken,
        setUserInfo,
        login,
        fetchUserInfo,
        refreshAccessToken,
        logout
    }
})
