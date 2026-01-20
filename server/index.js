import express from 'express'
import cors from 'cors'
import bodyParser from 'body-parser'

const app = express()
const PORT = 3000

// 中间件
app.use(cors())
app.use(bodyParser.json())
app.use(bodyParser.urlencoded({ extended: true }))

// 模拟数据库
let stockList = [
    {
        id: '1',
        itemCode: 'IT001',
        itemName: '电脑配件A',
        category: '电子产品',
        specification: 'Intel i7',
        unit: '个',
        currentStock: 85,
        minStock: 20,
        location: 'A区-01货架'
    },
    {
        id: '2',
        itemCode: 'OF001',
        itemName: '办公用品B',
        category: '办公用品',
        specification: 'A4规格',
        unit: '箱',
        currentStock: 40,
        minStock: 10,
        location: 'B区-05货架'
    },
    {
        id: '3',
        itemCode: 'MC001',
        itemName: '设备零件C',
        category: '机械设备',
        specification: '标准型',
        unit: '件',
        currentStock: 8,
        minStock: 15,
        location: 'C区-03货架'
    }
]

let inboundList = [
    {
        id: '1',
        itemId: '1',
        itemName: '电脑配件A',
        quantity: 20,
        inboundDate: '2026-01-16',
        supplier: '科技公司A',
        unitPrice: 150.00,
        totalPrice: 3000.00,
        remark: ''
    }
]

let outboundList = [
    {
        id: '1',
        itemId: '1',
        itemName: '电脑配件A',
        quantity: 5,
        outboundDate: '2026-01-15',
        receiver: '张三',
        reason: '设备维修'
    }
]

let apiConfigList = [
    {
        id: '1',
        name: '获取库存列表',
        path: '/api/warehouse/stock/list',
        method: 'GET',
        category: '仓库管理',
        description: '获取仓库库存列表',
        enabled: true
    }
]

let routeConfigList = [
    {
        id: '1',
        path: '/kucun',
        name: 'kucun',
        component: '../yemian/cangku/kucun.vue',
        meta: { title: '当前库存', icon: 'Box', hidden: false, keepAlive: true, sort: 1 },
        enabled: true
    }
]

let flowList = [
    {
        id: '1',
        name: '采购审批流程',
        description: '物品采购审批流程',
        nodes: [],
        enabled: true
    }
]

let menuList = [
    {
        id: '1',
        name: '首页',
        path: '/',
        icon: 'House',
        sort: 1,
        parentId: null,
        children: []
    }
]

// 工具函数：统一响应格式
const successResponse = (data, message = 'success') => ({
    code: 200,
    message,
    data
})

const errorResponse = (message = 'error', code = 500) => ({
    code,
    message,
    data: null
})

// ==================== 仓库管理接口 ====================

// 获取库存列表
app.get('/api/warehouse/stock/list', (req, res) => {
    const { page = 1, size = 10 } = req.query
    const start = (page - 1) * size
    const end = start + parseInt(size)

    res.json(successResponse({
        list: stockList.slice(start, end),
        total: stockList.length,
        page: parseInt(page),
        size: parseInt(size)
    }))
})

// 获取库存详情
app.get('/api/warehouse/stock/:id', (req, res) => {
    const item = stockList.find(s => s.id === req.params.id)
    if (item) {
        res.json(successResponse(item))
    } else {
        res.json(errorResponse('库存项不存在', 404))
    }
})

// 添加库存项
app.post('/api/warehouse/stock/add', (req, res) => {
    const newItem = {
        id: Date.now().toString(),
        ...req.body
    }
    stockList.push(newItem)
    res.json(successResponse(null, '添加成功'))
})

// 更新库存项
app.put('/api/warehouse/stock/:id', (req, res) => {
    const index = stockList.findIndex(s => s.id === req.params.id)
    if (index !== -1) {
        stockList[index] = { ...stockList[index], ...req.body }
        res.json(successResponse(null, '更新成功'))
    } else {
        res.json(errorResponse('库存项不存在', 404))
    }
})

// 删除库存项
app.delete('/api/warehouse/stock/:id', (req, res) => {
    const index = stockList.findIndex(s => s.id === req.params.id)
    if (index !== -1) {
        stockList.splice(index, 1)
        res.json(successResponse(null, '删除成功'))
    } else {
        res.json(errorResponse('库存项不存在', 404))
    }
})

// 获取入库记录
app.get('/api/warehouse/inbound/list', (req, res) => {
    const { page = 1, size = 10 } = req.query
    const start = (page - 1) * size
    const end = start + parseInt(size)

    res.json(successResponse({
        list: inboundList.slice(start, end),
        total: inboundList.length,
        page: parseInt(page),
        size: parseInt(size)
    }))
})

// 添加入库记录
app.post('/api/warehouse/inbound/add', (req, res) => {
    const record = {
        id: Date.now().toString(),
        ...req.body
    }
    inboundList.push(record)
    res.json(successResponse(null, '入库成功'))
})

// 获取出库记录
app.get('/api/warehouse/outbound/list', (req, res) => {
    const { page = 1, size = 10 } = req.query
    const start = (page - 1) * size
    const end = start + parseInt(size)

    res.json(successResponse({
        list: outboundList.slice(start, end),
        total: outboundList.length,
        page: parseInt(page),
        size: parseInt(size)
    }))
})

// 添加出库记录
app.post('/api/warehouse/outbound/add', (req, res) => {
    const record = {
        id: Date.now().toString(),
        ...req.body
    }
    outboundList.push(record)
    res.json(successResponse(null, '出库成功'))
})

// ==================== 系统管理接口 ====================

// 路由管理
app.get('/api/system/route/list', (req, res) => {
    res.json(successResponse(routeConfigList))
})

app.post('/api/system/route/add', (req, res) => {
    const route = { id: Date.now().toString(), ...req.body }
    routeConfigList.push(route)
    res.json(successResponse(null, '添加成功'))
})

app.put('/api/system/route/:id', (req, res) => {
    const index = routeConfigList.findIndex(r => r.id === req.params.id)
    if (index !== -1) {
        routeConfigList[index] = { ...routeConfigList[index], ...req.body }
        res.json(successResponse(null, '更新成功'))
    } else {
        res.json(errorResponse('路由不存在', 404))
    }
})

app.delete('/api/system/route/:id', (req, res) => {
    const index = routeConfigList.findIndex(r => r.id === req.params.id)
    if (index !== -1) {
        routeConfigList.splice(index, 1)
        res.json(successResponse(null, '删除成功'))
    } else {
        res.json(errorResponse('路由不存在', 404))
    }
})

// API管理
app.get('/api/system/api/list', (req, res) => {
    const { page = 1, size = 10 } = req.query
    const start = (page - 1) * size
    const end = start + parseInt(size)

    res.json(successResponse({
        list: apiConfigList.slice(start, end),
        total: apiConfigList.length,
        page: parseInt(page),
        size: parseInt(size)
    }))
})

app.post('/api/system/api/add', (req, res) => {
    const api = { id: Date.now().toString(), ...req.body }
    apiConfigList.push(api)
    res.json(successResponse(null, '添加成功'))
})

app.put('/api/system/api/:id', (req, res) => {
    const index = apiConfigList.findIndex(a => a.id === req.params.id)
    if (index !== -1) {
        apiConfigList[index] = { ...apiConfigList[index], ...req.body }
        res.json(successResponse(null, '更新成功'))
    } else {
        res.json(errorResponse('API不存在', 404))
    }
})

app.delete('/api/system/api/:id', (req, res) => {
    const index = apiConfigList.findIndex(a => a.id === req.params.id)
    if (index !== -1) {
        apiConfigList.splice(index, 1)
        res.json(successResponse(null, '删除成功'))
    } else {
        res.json(errorResponse('API不存在', 404))
    }
})

// 流程管理
app.get('/api/system/flow/list', (req, res) => {
    res.json(successResponse(flowList))
})

app.post('/api/system/flow/add', (req, res) => {
    const flow = { id: Date.now().toString(), ...req.body }
    flowList.push(flow)
    res.json(successResponse(null, '添加成功'))
})

app.put('/api/system/flow/:id', (req, res) => {
    const index = flowList.findIndex(f => f.id === req.params.id)
    if (index !== -1) {
        flowList[index] = { ...flowList[index], ...req.body }
        res.json(successResponse(null, '更新成功'))
    } else {
        res.json(errorResponse('流程不存在', 404))
    }
})

app.delete('/api/system/flow/:id', (req, res) => {
    const index = flowList.findIndex(f => f.id === req.params.id)
    if (index !== -1) {
        flowList.splice(index, 1)
        res.json(successResponse(null, '删除成功'))
    } else {
        res.json(errorResponse('流程不存在', 404))
    }
})

// 菜单管理
app.get('/api/system/menu/list', (req, res) => {
    res.json(successResponse(menuList))
})

app.post('/api/system/menu/add', (req, res) => {
    const menu = { id: Date.now().toString(), ...req.body }
    menuList.push(menu)
    res.json(successResponse(null, '添加成功'))
})

app.put('/api/system/menu/:id', (req, res) => {
    const index = menuList.findIndex(m => m.id === req.params.id)
    if (index !== -1) {
        menuList[index] = { ...menuList[index], ...req.body }
        res.json(successResponse(null, '更新成功'))
    } else {
        res.json(errorResponse('菜单不存在', 404))
    }
})

app.delete('/api/system/menu/:id', (req, res) => {
    const index = menuList.findIndex(m => m.id === req.params.id)
    if (index !== -1) {
        menuList.splice(index, 1)
        res.json(successResponse(null, '删除成功'))
    } else {
        res.json(errorResponse('菜单不存在', 404))
    }
})

// ==================== 用户认证接口 ====================

// 登录
app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body

    // 简单的模拟验证
    if (username === 'admin' && password === '123456') {
        res.json(successResponse({
            token: 'mock-token-' + Date.now(),
            userInfo: {
                id: '1',
                username: 'admin',
                nickname: '管理员',
                avatar: '',
                roles: ['admin'],
                permissions: ['*:*:*']
            }
        }))
    } else {
        res.json(errorResponse('用户名或密码错误', 401))
    }
})

// 获取用户信息
app.get('/api/auth/userInfo', (req, res) => {
    res.json(successResponse({
        id: '1',
        username: 'admin',
        nickname: '管理员',
        avatar: '',
        roles: ['admin'],
        permissions: ['*:*:*']
    }))
})

// 健康检查
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// 启动服务器
app.listen(PORT, () => {
    console.log(`🚀 服务器运行在 http://localhost:${PORT}`)
    console.log(`📊 API文档: http://localhost:${PORT}/health`)
})

export default app
