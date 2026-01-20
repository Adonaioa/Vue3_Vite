# 自定义流程 - 前后端对接技术总结

## 修改清单

### ✅ 后端修改

#### 1. 数据库模型 (`backend/apps/system/models.py`)
**变更**：扩展 `FlowConfig` 模型，从 4 个字段增加到 12 个字段

```python
# 新增字段
- type: CharField          # 流程类型
- level: CharField         # 审批级别（选择：普通/重要/紧急）
- timeout: IntegerField    # 超时时间（小时）
- auto_pass_condition: CharField  # 自动通过条件
- allow_revoke: BooleanField      # 允许撤回
- allow_transfer: BooleanField    # 允许转审
- creator: CharField      # 创建人
```

#### 2. 数据库迁移 (`backend/apps/system/migrations/0002_expand_flow_config.py`)
**新文件**：创建迁移脚本，在数据库中添加新字段
- 状态：✅ 已应用（`python manage.py migrate`）

#### 3. 序列化器 (`backend/apps/system/serializers.py`)
**增强** `FlowConfigSerializer`：
- 实现 snake_case ↔ camelCase 自动转换
- 方法：`to_representation()` 处理字段别名
- 目的：适配前端驼峰命名习惯

#### 4. API视图 (`backend/apps/system/views.py`)
**新增函数**：
- `flow_status(request, pk)` - PUT/PATCH 流程状态
- **改进** `flow_detail()` - 返回完整的序列化数据

```python
# 路由对应
@api_view(['PUT', 'PATCH'])
def flow_status(request, pk: int):
    # 更新流程的 enabled 字段
    # 返回成功/失败消息
```

#### 5. URL路由 (`backend/apps/system/urls.py`)
**新增路由**：
```python
re_path(r'^flow/(?P<pk>[^/]+)/status/?$', flow_status, name='flow-status'),
```
**注意**：必须在通用 detail 路由之前，确保 URL 匹配的优先级

#### 6. 初始化脚本 (`backend/init_flow_data.py`)
**新文件**：测试数据初始化脚本
- 创建 3 个预定义流程
- 用于开发和测试

---

### ✅ 前端修改

#### 1. 类型定义 (`vue-03/src/types/api.ts`)
**更新现有定义**（无需改动，已包含所有字段）：
```typescript
interface FlowConfig {
    id?: string
    name: string
    type: string
    description?: string
    level: string           // 新字段
    timeout: number         // 新字段
    autoPassCondition?: string  // 新字段（驼峰）
    allowRevoke: boolean    // 新字段
    allowTransfer: boolean  // 新字段
    enabled: boolean
    nodes: FlowNode[]
    creator?: string        // 新字段
    createTime?: string
}
```

#### 2. API模块 (`vue-03/src/api/system.ts`)
**新增函数**：
```typescript
- getFlowById(id: string)                    # 获取单个流程
- updateFlowStatus(id: string, enabled: boolean)  # 更新状态
```

**增强**：
- 完善了返回类型定义
- 统一的 API 调用模式

#### 3. 用户管理API (`vue-03/src/api/users.ts`)
**新增函数**：
```typescript
export const getUserList = (params?: any) => {
    return getEmployeeList(params)
}
```
**目的**：提供流程页面调用的用户列表接口

#### 4. 流程管理页面 (`vue-03/src/yemian/xitong/liucheng.vue`)
**大规模重构**：从本地数据改为后端数据驱动

**删除的功能**：
- 静态的 `flowList` 初始数据
- 本地化的CRUD操作

**新增的功能**：
```typescript
// 数据加载
- loadFlowList()        # 从后端加载流程列表
- loadUserList()        # 从后端加载用户列表

// 生命周期
- onMounted()          # 页面加载时初始化

// API调用
- handleSubmit()       # 创建/编辑流程（调用后端API）
- handleDelete()       # 删除流程（调用后端API）
- handleStatusChange() # 更新状态（调用后端API）
- handleSaveFlow()     # 保存流程设计（调用后端API）

// 数据管理
- currentEditFlowId    # 跟踪当前编辑的流程ID
- loading              # 加载状态指示
- totalCount           # 分页总数
```

**UI增强**：
- 表格添加 `v-loading="loading"` 加载指示
- 按钮添加 `:loading="loading"` 加载状态
- 审批人选择器从动态用户列表生成
- 创建时间字段改为 `created_at`

**错误处理**：
- 所有API调用都有 try-catch
- 用户操作反馈（成功/失败消息）
- 网络错误恢复机制

---

## 数据流向

### 创建流程的数据流
```
前端表单 → FormValidation → API.addFlow()
→ POST /system/flow/add
→ Backend: FlowConfigSerializer.create()
→ Django ORM: models.save()
→ 数据库: system_flow 表
→ Response: serialized data
→ 前端: loadFlowList() 刷新列表
```

### 更新流程状态的数据流
```
前端Switch → handleStatusChange()
→ API.updateFlowStatus(id, enabled)
→ PUT /system/flow/{id}/status
→ Backend: flow_status() view
→ instance.enabled = value; save()
→ 数据库
→ Response: success message
→ 前端: ElMessage.success()
```

---

## 字段映射规则

| 字段含义 | 后端（DB） | Django Model | 序列化器输入 | API响应 | 前端变量 |
|---------|-----------|-------------|-----------|--------|--------|
| 自动通过条件 | auto_pass_condition | auto_pass_condition | autoPassCondition | autoPassCondition | flowForm.autoPassCondition |
| 允许撤回 | allow_revoke | allow_revoke | allowRevoke | allowRevoke | flowForm.allowRevoke |
| 允许转审 | allow_transfer | allow_transfer | allowTransfer | allowTransfer | flowForm.allowTransfer |
| 创建时间 | created_at | created_at | created_at | createdAt | flowForm.createdAt |
| 更新时间 | updated_at | updated_at | updated_at | updatedAt | - |

---

## API端点详细说明

### 1. 获取流程列表
```
GET /system/flow/list?page=1&size=10

请求参数：
- page: 页码（默认1）
- size: 每页数量（默认10）

响应示例：
{
  "code": 200,
  "message": "success",
  "data": {
    "list": [
      {
        "id": 1,
        "name": "出库审批流程",
        "type": "出库审批",
        "level": "普通",
        "timeout": 24,
        "autoPassCondition": "",
        "allowRevoke": true,
        "allowTransfer": false,
        "enabled": true,
        "creator": "管理员",
        "createdAt": "2026-01-18T21:52:00Z",
        "nodes": [...]
      }
    ],
    "total": 3,
    "page": 1,
    "size": 10
  }
}
```

### 2. 创建流程
```
POST /system/flow/add

请求体：
{
  "name": "出库审批流程",
  "type": "出库审批",
  "description": "物品出库需要审批",
  "level": "普通",
  "timeout": 24,
  "autoPassCondition": "",
  "allowRevoke": true,
  "allowTransfer": false,
  "enabled": true,
  "creator": "管理员",
  "nodes": [...]
}

响应：同上面的单个流程对象
```

### 3. 更新流程（编辑）
```
PUT /system/flow/{id}

请求体：{ ...流程数据 }
响应：更新后的流程对象
```

### 4. 更新流程状态
```
PUT /system/flow/{id}/status

请求体：
{
  "enabled": true  # 或 false
}

响应：
{
  "code": 200,
  "message": "流程已启用",  # 或 "流程已禁用"
  "data": null
}
```

### 5. 删除流程
```
DELETE /system/flow/{id}

响应：
{
  "code": 200,
  "message": "删除成功",
  "data": null
}
```

---

## 测试验证

### ✅ 已验证的功能
1. 后端迁移：`python manage.py migrate` 成功
2. 初始化数据：`python init_flow_data.py` 创建3个流程
3. 后端启动：Django 开发服务器正常运行
4. 前端启动：Vite 开发服务器正常运行
5. 页面加载：流程页面能正常加载
6. API连接：前后端通信正常

### 建议的手动测试步骤

```bash
# 1. 启动后端
cd backend
python manage.py runserver

# 2. 在另一个终端启动前端
cd vue-03
npm run dev

# 3. 打开浏览器测试
# - 访问 http://localhost:5174
# - 导航到系统设置 → 自定义流程
# - 验证流程列表加载
# - 创建新流程
# - 编辑现有流程
# - 设计流程（添加节点）
# - 启用/禁用流程
# - 删除流程
```

---

## 文件清单

### 新增文件
- `backend/apps/system/migrations/0002_expand_flow_config.py`
- `backend/init_flow_data.py`
- `FLOW_INTEGRATION_REPORT.md`
- `FLOW_USAGE_GUIDE.md`
- `FLOW_TECHNICAL_SUMMARY.md`（本文件）

### 修改的文件
- `backend/apps/system/models.py` - 扩展模型
- `backend/apps/system/serializers.py` - 增强序列化
- `backend/apps/system/views.py` - 添加status视图
- `backend/apps/system/urls.py` - 新增路由
- `vue-03/src/api/system.ts` - 新增API函数
- `vue-03/src/api/users.ts` - 新增getUserList
- `vue-03/src/yemian/xitong/liucheng.vue` - 全面重构

---

## 关键技术点

### 1. 驼峰/下划线转换
在 `FlowConfigSerializer` 中使用 `to_representation()` 方法进行转换，确保：
- 前端始终使用驼峰命名（autoPassCondition）
- 后端数据库使用下划线（auto_pass_condition）
- 中间层自动处理转换

### 2. 数据加载优先级
```typescript
onMounted(async () => {
    await loadFlowList()      // 先加载流程列表
    await loadUserList()      // 再加载用户列表
})
```
确保两个列表都准备好后再显示页面

### 3. 错误恢复
如果用户列表加载失败，系统提供默认用户列表，保证功能可用：
```typescript
if (response.data) {
    // 使用API返回的用户列表
} else {
    // 使用默认用户列表
}
```

### 4. 状态同步
所有修改操作后都调用 `loadFlowList()`，确保前后端数据一致

---

## 性能考虑

1. **分页处理**：流程列表使用分页，每页10条
2. **异步加载**：使用 async/await 处理异步操作
3. **加载状态**：显示加载指示，改善用户体验
4. **错误处理**：防止未捕获的异常导致应用崩溃

---

## 兼容性说明

- **Python**: 3.8+（对应 Django 4.2）
- **Node.js**: 18+（对应 Vite 7.x）
- **浏览器**: 现代浏览器（支持 async/await）
- **数据库**: SQLite（开发）/ PostgreSQL（生产）

---

更新时间：2026-01-18 21:55:00
