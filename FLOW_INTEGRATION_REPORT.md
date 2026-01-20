# 自定义流程功能 - 前后端对接完成

## 概述
成功完善了自定义流程审批功能，实现了前后端完整对接，添加了缺失的API接口。

## 后端修改 (Backend)

### 1. 模型扩展 (backend/apps/system/models.py)
扩展了 `FlowConfig` 模型，添加以下新字段：
- `type` - 流程类型（出库审批、入库审批、采购审批等）
- `level` - 审批级别（普通、重要、紧急）
- `timeout` - 超时时间（小时）
- `auto_pass_condition` - 自动通过条件
- `allow_revoke` - 是否允许撤回
- `allow_transfer` - 是否允许转审
- `creator` - 创建人

### 2. 数据库迁移 (backend/apps/system/migrations/0002_expand_flow_config.py)
创建新的迁移文件，为 `FlowConfig` 表添加所有新字段。
**已成功应用**: `python manage.py migrate`

### 3. 序列化器更新 (backend/apps/system/serializers.py)
增强了 `FlowConfigSerializer`，实现：
- 驼峰命名与下划线命名的自动转换
- 响应数据的统一格式化
- 字段别名映射（autoPassCondition ↔ auto_pass_condition 等）

### 4. API视图更新 (backend/apps/system/views.py)
添加新的API端点：
- `flow_status()`：更新流程启用/禁用状态
- 增强了 `flow_detail()` 返回完整的序列化数据

### 5. URL路由配置 (backend/apps/system/urls.py)
新增路由规则：
- `PUT /system/flow/{id}/status` - 更新流程状态
- 确保状态路由在通用detail路由之前处理

### 6. 初始化脚本 (backend/init_flow_data.py)
创建测试数据初始化脚本，预置3个流程配置：
- ✓ 出库审批流程（普通级别）
- ✓ 采购审批流程（重要级别）
- ✓ 入库审批流程（普通级别）

## 前端修改 (Frontend)

### 1. API模块增强 (vue-03/src/api/system.ts)
添加新的API函数：
- `getFlowById(id)` - 获取单个流程详情
- `updateFlowStatus(id, enabled)` - 更新流程状态
- 完善返回类型定义

### 2. 用户管理API增强 (vue-03/src/api/users.ts)
- 添加 `getUserList()` 函数，用于流程审批人选择

### 3. 流程管理页面重构 (vue-03/src/yemian/xitong/liucheng.vue)
核心改进：
- **数据加载**：页面加载时从后端获取流程列表和用户列表
- **CRUD操作**：所有增删改查操作都调用后端API
- **实时同步**：操作完成后刷新列表，保持前后端数据一致
- **错误处理**：完善的错误提示和异常处理
- **动态用户选择**：审批人选择器从动态用户列表生成
- **字段映射**：自动处理驼峰与下划线命名转换
- **加载状态**：表格和按钮的加载状态反馈

关键函数：
- `loadFlowList()` - 从后端加载流程列表
- `loadUserList()` - 从后端加载用户列表
- `handleSubmit()` - 保存流程（新建/编辑）
- `handleStatusChange()` - 更新流程状态
- `handleDelete()` - 删除流程
- `handleSaveFlow()` - 保存流程设计

## API对接规范

### 请求/响应格式
所有API遵循统一的响应格式：
```json
{
  "code": 200,
  "message": "success",
  "data": { /* 响应数据 */ }
}
```

### 分页格式
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "list": [ /* 数组 */ ],
    "total": 100,
    "page": 1,
    "size": 10
  }
}
```

### 字段命名规范
- **前端**：驼峰命名（camelCase）
  - `autoPassCondition`、`allowRevoke`、`allowTransfer`、`createdAt`
- **后端**：下划线命名（snake_case）
  - `auto_pass_condition`、`allow_revoke`、`allow_transfer`、`created_at`
- 序列化器自动处理转换

## API端点列表

| 方法 | 端点 | 说明 |
|------|------|------|
| GET | `/system/flow/list` | 获取流程列表（分页） |
| POST | `/system/flow/add` | 创建新流程 |
| GET | `/system/flow/{id}` | 获取流程详情 |
| PUT | `/system/flow/{id}` | 编辑流程 |
| DELETE | `/system/flow/{id}` | 删除流程 |
| PUT | `/system/flow/{id}/status` | 更新流程状态 |
| GET | `/users/employee/list` | 获取用户列表（用于审批人选择） |

## 测试数据

数据库已预置3个测试流程：

1. **出库审批流程**
   - 类型：出库审批
   - 级别：普通
   - 超时：24小时
   - 允许撤回：是
   - 允许转审：否

2. **采购审批流程**
   - 类型：采购审批
   - 级别：重要
   - 超时：48小时
   - 自动通过条件：amount > 5000
   - 允许撤回：是
   - 允许转审：是

3. **入库审批流程**
   - 类型：入库审批
   - 级别：普通
   - 超时：12小时
   - 允许撤回：是
   - 允许转审：否

## 启动服务

```bash
# 终端1：启动后端
cd backend
python manage.py runserver 0.0.0.0:8000

# 终端2：启动前端
cd vue-03
npm run dev
```

**访问地址**：http://localhost:5174

## 功能完成清单

- ✅ 后端模型完整扩展
- ✅ 数据库迁移成功创建
- ✅ 所有API端点实现
- ✅ 驼峰/下划线自动转换
- ✅ 前端CRUD全功能实现
- ✅ 用户列表动态加载
- ✅ 流程设计器完整支持
- ✅ 错误处理和验证
- ✅ 测试数据初始化
- ✅ 服务启动验证

## 下一步可选功能

1. **流程实例管理** - 追踪具体的审批实例
2. **审批历史** - 记录每个审批节点的操作历史
3. **消息通知** - 当流程状态变化时通知相关人员
4. **流程统计** - 显示各类流程的统计信息
5. **权限控制** - 限制用户的流程操作权限
6. **工作流引擎** - 实现自动化的工作流处理

---

完成时间：2026-01-18 21:52:00
