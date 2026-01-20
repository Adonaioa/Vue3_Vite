import { get, post, put, del } from '@/utils/request'
import type { RouteConfig, ApiConfig, FlowConfig, MenuItem, ApiResponse, PageParams, PageData } from '@/types/api'

/**
 * 系统设置相关API
 */

// ========== 路由管理 ==========
export const getRouteList = () => {
    return get<ApiResponse<RouteConfig[]>>('/system/route/list')
}

export const addRouteConfig = (data: RouteConfig) => {
    return post<ApiResponse<null>>('/system/route/add', data)
}

export const updateRouteConfig = (id: string, data: RouteConfig) => {
    return put<ApiResponse<null>>(`/system/route/${id}`, data)
}

export const deleteRouteConfig = (id: string) => {
    return del<ApiResponse<null>>(`/system/route/${id}`)
}

// ========== API管理 ==========
export const getApiList = (params?: PageParams) => {
    return get<ApiResponse<PageData<ApiConfig>>>('/system/api/list', params)
}

export const addApi = (data: ApiConfig) => {
    return post<ApiResponse<null>>('/system/api/add', data)
}

export const updateApi = (id: string, data: ApiConfig) => {
    return put<ApiResponse<null>>(`/system/api/${id}`, data)
}

export const deleteApi = (id: string) => {
    return del<ApiResponse<null>>(`/system/api/${id}`)
}

export const testApi = (data: { url: string; method: string; params?: any }) => {
    return post<ApiResponse<any>>('/system/api/test', data)
}

// ========== 流程管理 ==========
export const getFlowList = (params?: PageParams) => {
    return get<ApiResponse<PageData<FlowConfig>>>('/system/flow/list', params)
}

export const getFlowById = (id: string) => {
    return get<ApiResponse<FlowConfig>>(`/system/flow/${id}`)
}

export const addFlow = (data: FlowConfig) => {
    return post<ApiResponse<FlowConfig>>('/system/flow/add', data)
}

export const updateFlow = (id: string, data: FlowConfig) => {
    return put<ApiResponse<FlowConfig>>(`/system/flow/${id}`, data)
}

export const deleteFlow = (id: string) => {
    return del<ApiResponse<null>>(`/system/flow/${id}`)
}

export const updateFlowStatus = (id: string, enabled: boolean) => {
    return put<ApiResponse<null>>(`/system/flow/${id}/status`, { enabled })
}

// ========== 菜单管理 ==========
export const getMenuList = () => {
    return get<ApiResponse<MenuItem[]>>('/system/menu/list')
}

export const addMenu = (data: MenuItem) => {
    return post<ApiResponse<null>>('/system/menu/add', data)
}

export const updateMenu = (id: string, data: MenuItem) => {
    return put<ApiResponse<null>>(`/system/menu/${id}`, data)
}

export const deleteMenu = (id: string) => {
    return del<ApiResponse<null>>(`/system/menu/${id}`)
}

// 获取用户权限菜单
export const getUserMenus = () => {
    return get<ApiResponse<MenuItem[]>>('/system/menu/user')
}

// 获取用户列表（来自users模块）
export { getUserList } from '@/api/users'

