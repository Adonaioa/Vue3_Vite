// API响应基础类型
export interface ApiResponse<T = any> {
    code: number
    message: string
    data: T
}

// 分页请求参数
export interface PageParams {
    page: number
    size: number
    search?: string
}

// 分页响应数据
export interface PageData<T> {
    list: T[]
    total: number
    page: number
    size: number
}

// 库存项
export interface StockItem {
    id?: string
    itemCode: string
    itemName: string
    category: string
    specification: string
    unit: string
    currentStock: number
    minStock: number
    location: string
    remark?: string
}

// 供选择器使用的精简库存项
export type StockOption = Pick<StockItem, 'id' | 'itemCode' | 'itemName' | 'category' | 'specification' | 'unit'>

// 通用出入库基础字段
interface WarehouseRecordBase {
    id?: string
    itemCode: string
    itemId: string
    itemName: string
    quantity: number
    category?: string
    specification?: string
    unit?: string
}

// 添加入库时的请求负载（前端使用 date 字段）
export interface InboundAddPayload extends WarehouseRecordBase {
    date: string
    supplier: string
    remark?: string
}

// 入库列表返回项（后端使用 inboundDate）
export interface InboundListItem extends Omit<InboundAddPayload, 'date'> {
    inboundDate: string
    operatorName?: string
}

// 提交出库的请求负载（前端使用 date 字段）
export interface OutboundAddPayload extends WarehouseRecordBase {
    date: string
    receiver: string
    reason: string
}

// 出库列表返回项（后端使用 outboundDate）
export interface OutboundListItem extends Omit<OutboundAddPayload, 'date'> {
    outboundDate: string
}

// 路由配置
export interface RouteConfig {
    id?: string
    path: string
    name: string
    component: string
    enabled: boolean
    parentId?: string
    meta: {
        title?: string
        icon?: string
        hidden?: boolean
        keepAlive?: boolean
        permission?: string
        sort?: number
    }
}

// API配置
export interface ApiConfig {
    id?: string
    name: string
    path: string
    method: string
    category: string
    description?: string
    params?: string
    headers?: string
    response?: string
    timeout: number
    permission?: string
    requireAuth: boolean
    enabled: boolean
}

// 流程配置
export interface FlowNode {
    name: string
    type: string
    approvers?: string[]
    approvalType?: string
    condition?: string
    description?: string
}

export interface FlowConfig {
    id?: string
    name: string
    type: string
    description?: string
    level: string
    timeout: number
    autoPassCondition?: string
    allowRevoke: boolean
    allowTransfer: boolean
    enabled: boolean
    nodes: FlowNode[]
    creator?: string
    createTime?: string
}

// 菜单项
export interface MenuItem {
    id?: string
    parentId?: string
    name: string
    path?: string
    component?: string
    icon?: string
    type: string
    permission?: string
    sort: number
    isExternal?: boolean
    externalUrl?: string
    keepAlive?: boolean
    visible: boolean
    remark?: string
    children?: MenuItem[]
}
