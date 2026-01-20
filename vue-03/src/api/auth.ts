import { post, get } from '@/utils/request'
import type { ApiResponse } from '@/types/api'

/**
 * 用户认证相关API
 */

export interface LoginParams {
    username: string
    password: string
}

export interface LoginResult {
    token: string
    refresh?: string
    userInfo: UserInfo
}

export interface UserInfo {
    id: string
    username: string
    nickname: string
    avatar?: string
    roles: string[]
    permissions: string[]
}

// 用户登录
export const login = (data: LoginParams) => {
    return post<ApiResponse<LoginResult>>('/auth/login/', data)
}

// 用户登出
export const logout = () => {
    return post<ApiResponse<null>>('/auth/logout/')
}

// 获取用户信息
export const getUserInfo = () => {
    return get<ApiResponse<UserInfo>>('/auth/userInfo/')
}

// 刷新token
export const refreshToken = (refresh: string) => {
    return post<ApiResponse<{ token: string }>>('/auth/refresh/', { refresh })
}
