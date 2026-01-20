import { get, post, put, del } from '@/utils/request'
import type {
    StockItem,
    PageParams,
    PageData,
    ApiResponse,
    InboundAddPayload,
    InboundListItem,
    OutboundAddPayload,
    OutboundListItem
} from '@/types/api'

/**
 * 仓库管理相关API
 */

// 获取库存列表
export const getStockList = (params?: PageParams) => {
    return get<ApiResponse<PageData<StockItem>>>('/warehouse/stock/list', params)
}

// 获取库存详情
export const getStockDetail = (id: string) => {
    return get<ApiResponse<StockItem>>(`/warehouse/stock/${id}`)
}

// 添加库存项
export const addStockItem = (data: StockItem) => {
    return post<ApiResponse<null>>('/warehouse/stock/add', data)
}

// 更新库存项
export const updateStockItem = (id: string, data: StockItem) => {
    return put<ApiResponse<null>>(`/warehouse/stock/${id}`, data)
}

// 删除库存项
export const deleteStockItem = (id: string) => {
    return del<ApiResponse<null>>(`/warehouse/stock/${id}`)
}

// 获取入库记录列表
export const getInboundList = (params?: PageParams) => {
    return get<ApiResponse<PageData<InboundListItem>>>('/warehouse/inbound/list', params)
}

// 添加入库记录
export const addInboundRecord = (data: InboundAddPayload) => {
    return post<ApiResponse<null>>('/warehouse/inbound/add', data)
}

// 获取出库记录列表
export const getOutboundList = (params?: PageParams) => {
    return get<ApiResponse<PageData<OutboundListItem>>>('/warehouse/outbound/list', params)
}

// 添加出库记录
export const addOutboundRecord = (data: OutboundAddPayload) => {
    return post<ApiResponse<null>>('/warehouse/outbound/add', data)
}

// 批量导入库存
export const importStock = (data: FormData) => {
    return post<ApiResponse<null>>('/warehouse/stock/import', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
    })
}

// 导出库存数据
export const exportStock = () => {
    return get<Blob>('/warehouse/stock/export', {}, { responseType: 'blob' })
}
