# API 快速参考指南

## 基础信息

- **基础 URL**: http://localhost:8000/api
- **响应格式**: JSON
- **认证**: JWT Token (可选，当前开发环境允许所有访问)
- **分页**: 使用 `page` 和 `size` 参数

## 仓库管理 (Warehouse)

### 物品库存接口

| 方法 | 端点 | 描述 |
|-----|------|------|
| GET | `/warehouse/stock/list` | 获取物品列表（分页） |
| POST | `/warehouse/stock/add` | 添加新物品 |
| GET | `/warehouse/stock/{id}` | 获取物品详情 |
| PUT | `/warehouse/stock/{id}` | 编辑物品信息 |
| DELETE | `/warehouse/stock/{id}` | 删除物品 |
| POST | `/warehouse/stock/import` | 导入物品库存（CSV） |
| GET | `/warehouse/stock/export` | 导出物品库存（CSV） |

#### 物品对象结构
```typescript
{
  id: number
  itemCode: string        // 物品编号（唯一）
  itemName: string        // 物品名称
  category: string        // 分类
  specification: string   // 规格型号
  unit: string           // 单位
  initialStock: number   // 初始库存
  currentStock: number   // 当前库存
  minStock: number       // 最低库存预警
  location: string       // 存放位置
  remark: string         // 备注
  createdAt: string      // 创建时间
  updatedAt: string      // 更新时间
}
```

#### 请求示例

**获取物品列表**
```bash
curl http://localhost:8000/api/warehouse/stock/list?page=1&size=10
```

**添加物品**
```bash
curl -X POST http://localhost:8000/api/warehouse/stock/add \
  -H "Content-Type: application/json" \
  -d '{
    "itemCode": "IT001",
    "itemName": "电子产品A",
    "category": "电子产品",
    "specification": "Intel i7",
    "unit": "个",
    "initialStock": 10,
    "minStock": 5,
    "location": "A库-01"
  }'
```

### 入库接口

| 方法 | 端点 | 描述 |
|-----|------|------|
| GET | `/warehouse/inbound/list` | 获取入库记录列表 |
| POST | `/warehouse/inbound/add` | 创建入库记录 |

#### 入库记录对象结构
```typescript
{
  id: number
  itemId: number         // 物品 ID
  itemName: string       // 物品名称
  quantity: number       // 入库数量
  inboundDate: string    // 入库日期
  operator: string       // 操作人员
  remark: string         // 备注
  createdAt: string      // 记录创建时间
}
```

#### 请求示例

**创建入库记录**
```bash
curl -X POST http://localhost:8000/api/warehouse/inbound/add \
  -H "Content-Type: application/json" \
  -d '{
    "itemId": 1,
    "quantity": 10,
    "inboundDate": "2026-01-18",
    "operator": "张三",
    "remark": "原料补充"
  }'
```

### 出库接口

| 方法 | 端点 | 描述 |
|-----|------|------|
| GET | `/warehouse/outbound/list` | 获取出库记录列表 |
| POST | `/warehouse/outbound/add` | 创建出库记录 |

#### 出库记录对象结构
```typescript
{
  id: number
  itemId: number         // 物品 ID
  itemName: string       // 物品名称
  quantity: number       // 出库数量
  outboundDate: string   // 出库日期
  operator: string       // 操作人员
  remark: string         // 备注
  createdAt: string      // 记录创建时间
}
```

## 系统管理 (System)

### 路由配置接口

| 方法 | 端点 | 描述 |
|-----|------|------|
| GET | `/system/route/list` | 获取路由配置列表 |
| POST | `/system/route/add` | 添加路由配置 |
| PUT | `/system/route/{id}` | 编辑路由配置 |
| DELETE | `/system/route/{id}` | 删除路由配置 |

#### 路由配置对象结构
```typescript
{
  id: number
  path: string           // 路由路径
  name: string           // 路由名称
  component: string      // 组件名称
  enabled: boolean       // 是否启用
  parentId?: number      // 父路由 ID
  meta: {
    title: string        // 页面标题
    icon: string         // 图标
    hidden: boolean      // 是否隐藏
    keepAlive: boolean   // 是否缓存
    permission: string   // 权限要求
    sort: number         // 排序号
  }
}
```

### API 配置接口

| 方法 | 端点 | 描述 |
|-----|------|------|
| GET | `/system/api/list` | 获取 API 配置列表 |
| POST | `/system/api/add` | 添加 API 配置 |
| PUT | `/system/api/{id}` | 编辑 API 配置 |
| DELETE | `/system/api/{id}` | 删除 API 配置 |
| POST | `/system/api/test` | 测试 API（Echo） |

#### API 配置对象结构
```typescript
{
  id: number
  name: string           // API 名称
  path: string           // 请求路径
  method: string         // HTTP 方法（GET, POST, PUT, DELETE 等）
  description: string    // 描述
  enabled: boolean       // 是否启用
}
```

### 流程配置接口

| 方法 | 端点 | 描述 |
|-----|------|------|
| GET | `/system/flow/list` | 获取流程配置列表 |
| POST | `/system/flow/add` | 添加流程配置 |
| PUT | `/system/flow/{id}` | 编辑流程配置 |
| DELETE | `/system/flow/{id}` | 删除流程配置 |

#### 流程配置对象结构
```typescript
{
  id: number
  flowName: string       // 流程名称
  flowCode: string       // 流程编码
  description: string    // 流程描述
  nodes: string          // 流程节点 JSON
  createdAt: string
  updatedAt: string
}
```

### 菜单管理接口

| 方法 | 端点 | 描述 |
|-----|------|------|
| GET | `/system/menu/list` | 获取菜单列表 |
| POST | `/system/menu/add` | 添加菜单 |
| PUT | `/system/menu/{id}` | 编辑菜单 |
| DELETE | `/system/menu/{id}` | 删除菜单 |
| GET | `/system/menu/user` | 获取当前用户菜单 |

#### 菜单对象结构
```typescript
{
  id: number
  menuName: string       // 菜单名称
  menuCode: string       // 菜单编码
  path: string           // 路由路径
  parentId?: number      // 父菜单 ID
  icon: string           // 图标
  sort: number           // 排序号
  enabled: boolean       // 是否启用
}
```

## 人员管理 (Users)

### 员工接口

| 方法 | 端点 | 描述 |
|-----|------|------|
| GET | `/users/employee/list` | 获取员工列表（分页） |
| POST | `/users/employee/add` | 添加员工 |
| GET | `/users/employee/{id}` | 获取员工详情 |
| PUT | `/users/employee/{id}` | 编辑员工信息 |
| PATCH | `/users/employee/{id}` | 部分更新员工信息 |
| DELETE | `/users/employee/{id}` | 删除员工 |

#### 员工对象结构
```typescript
{
  id: number
  workId: string         // 工号（唯一）
  name: string           // 姓名
  department: string     // 作业区/科室
  category: string       // 人员类别
  phone: string          // 手机号
  enabled: boolean       // 是否启用
  remark: string         // 备注
  createdAt: string      // 创建时间
  updatedAt: string      // 更新时间
}
```

#### 请求示例

**添加员工**
```bash
curl -X POST http://localhost:8000/api/users/employee/add \
  -H "Content-Type: application/json" \
  -d '{
    "workId": "E001",
    "name": "张三",
    "department": "仓库管理部",
    "category": "正式员工",
    "phone": "13800138000",
    "enabled": true,
    "remark": "新入职员工"
  }'
```

## 响应示例

### 成功响应（列表）
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "list": [
      { "id": 1, "itemName": "产品A", ... },
      { "id": 2, "itemName": "产品B", ... }
    ],
    "total": 100,
    "page": 1,
    "size": 10
  }
}
```

### 成功响应（单个对象）
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "itemName": "产品A",
    "itemCode": "PA001",
    ...
  }
}
```

### 错误响应
```json
{
  "code": 400,
  "message": "错误描述信息",
  "data": null
}
```

## 分页参数

所有支持分页的端点都接受以下查询参数：

| 参数 | 类型 | 默认值 | 描述 |
|-----|------|--------|------|
| page | integer | 1 | 页码（从 1 开始） |
| size | integer | 10 | 每页数量 |

示例：
```
/api/warehouse/stock/list?page=2&size=20
```

## 常见错误码

| 状态码 | 含义 |
|-------|------|
| 200 | 请求成功 |
| 400 | 请求参数错误或资源不存在 |
| 401 | 未授权（身份认证失败） |
| 403 | 禁止访问（权限不足） |
| 404 | 资源未找到 |
| 500 | 服务器内部错误 |

## 字段名映射

前端使用 camelCase，后端使用 snake_case，自动映射：

| 前端字段 | 后端字段 |
|---------|---------|
| itemCode | item_code |
| itemName | item_name |
| currentStock | current_stock |
| minStock | min_stock |
| initialStock | initial_stock |
| inboundDate | inbound_date |
| outboundDate | outbound_date |
| workId | work_id |
| parentId | parent_id |
| menuName | menu_name |
| menuCode | menu_code |
| flowName | flow_name |
| flowCode | flow_code |
| createdAt | created_at |
| updatedAt | updated_at |

## CSV 导入格式

### 物品库存导入
上传 CSV 文件到 `/warehouse/stock/import`

**CSV 列顺序** (必须按此顺序):
```
itemCode,itemName,category,specification,unit,initialStock,minStock,location,remark
```

**示例数据**:
```
IT001,电子产品A,电子产品,Intel i7,个,10,5,A库-01,样品
IT002,办公用品B,办公用品,A4,盒,20,5,B库-05,样品2
```

## 使用技巧

1. **测试 API**: 在前端 `apigl.vue` 页面中有 API 测试工具
2. **查看详细日志**: 检查后端控制台输出
3. **调试**: 使用浏览器开发者工具查看网络请求
4. **性能**: 查询大量数据时使用分页，避免一次加载所有数据

## 更新历史

- 2026-01-18: 初始版本（所有 API 均已实现）
