import { get, post, put, del } from '@/utils/request'
import type { ApiResponse, PageData } from '@/types/api'

export interface Employee {
    id?: string | number
    work_id: string
    workId?: string
    name: string
    department: string
    category: string
    phone: string
    enabled?: boolean
    remark?: string
}

export interface UserProfilePayload {
    phone?: string
    department?: string
    position?: string
    avatar?: string
}

export interface UserDetail {
    id: number
    username: string
    email: string
    first_name: string
    last_name: string
    is_active: boolean
    date_joined: string
    profile?: UserProfilePayload
    password?: string
}

/**
 * 用户管理相关API
 */

// 获取用户列表（用于流程审批人选择）
export const getUserList = (params?: any) => {
    return getEmployeeList(params)
}

// 获取员工列表
export const getEmployeeList = (params?: any) => {
    return get<ApiResponse<PageData<Employee>>>('/users/employee/list', params)
}

// 添加员工
export const addEmployee = (data: Employee) => {
    const payload = {
        work_id: data.workId,
        name: data.name,
        department: data.department,
        category: data.category,
        phone: data.phone,
        enabled: data.enabled !== false,
        remark: data.remark || '',
    }
    return post<ApiResponse<Employee>>('/users/employee/add', payload)
}

// 更新员工
export const updateEmployee = (id: string | number, data: Partial<Employee>) => {
    const payload: any = {}

    // 确保必填字段总是被发送
    if (data.workId !== undefined && data.workId !== null) {
        payload.work_id = data.workId
    }
    if (data.name !== undefined && data.name !== null) {
        payload.name = data.name
    }
    if (data.department !== undefined && data.department !== null) {
        payload.department = data.department
    }
    if (data.category !== undefined && data.category !== null) {
        payload.category = data.category
    }
    if (data.phone !== undefined && data.phone !== null) {
        payload.phone = data.phone
    }
    if (data.enabled !== undefined) {
        payload.enabled = data.enabled
    }
    if (data.remark !== undefined) {
        payload.remark = data.remark || ''
    }

    console.log('发送更新请求:', payload)
    return put<ApiResponse<null>>(`/users/employee/${id}`, payload)
}

// 删除员工
export const deleteEmployee = (id: string | number) => {
    return del<ApiResponse<null>>(`/users/employee/${id}`)
}

// 获取员工详情
export const getEmployeeDetail = (id: string | number) => {
    return get<ApiResponse<Employee>>(`/users/employee/${id}`)
}

// 获取当前登录用户详情
export const getCurrentUserDetail = () => {
    return get<ApiResponse<UserDetail>>('/users/me/')
}

// 更新当前用户信息
export const updateCurrentUser = (id: string | number, data: Partial<UserDetail>) => {
    return put<ApiResponse<UserDetail>>(`/users/${id}/`, data)
}

// 修改当前用户密码
export const changePassword = (payload: { old_password: string; new_password: string; confirm_password: string }) => {
    return post<ApiResponse<null>>('/users/change_password/', payload)
}

// 管理员重置指定用户密码
export const resetUserPassword = (
    userId: string | number,
    payload: { new_password: string; confirm_password: string }
) => {
    return post<ApiResponse<null>>(`/users/${userId}/reset_password/`, payload)
}

// 账户列表
export const getAccountList = (params?: any) => {
    return get<ApiResponse<PageData<UserDetail>>>('/users/', params)
}

// 创建账户（默认密码 123456，或传入 password）
export const createAccount = (data: Partial<UserDetail>) => {
    return post<ApiResponse<UserDetail>>('/users/', data)
}

// 更新账户
export const updateAccount = (id: string | number, data: Partial<UserDetail>) => {
    return put<ApiResponse<UserDetail>>(`/users/${id}/`, data)
}

// 删除账户
export const deleteAccount = (id: string | number) => {
    return del<ApiResponse<null>>(`/users/${id}/`)
}
