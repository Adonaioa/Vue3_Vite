# 自定义流程功能 - 完成概览

> 🎯 **状态**: ✅ 完成 | 前后端完整对接 | 生产就绪

## 🚀 快速开始

```bash
# 1. 启动后端
cd backend
python manage.py runserver 0.0.0.0:8000

# 2. 启动前端（新终端）
cd vue-03
npm run dev

# 3. 访问应用
# 打开浏览器: http://localhost:5174
# 导航: 系统设置 → 自定义流程
```

---

## 📖 文档导航

### 🎯 快速参考
- [使用指南](FLOW_USAGE_GUIDE.md) - **快速了解如何使用流程功能**
- [完成总结](FLOW_COMPLETION_SUMMARY.md) - **项目成果和统计数据**

### 🔧 技术文档
- [对接报告](FLOW_INTEGRATION_REPORT.md) - **详细的前后端对接说明**
- [技术总结](FLOW_TECHNICAL_SUMMARY.md) - **代码修改和实现细节**

### 📚 其他文档
- [API参考](API_REFERENCE.md) - **完整的API文档**
- [项目总览](README.md) - **项目信息和配置**

---

## ✨ 核心功能

### 流程管理
- 📋 **查看列表** - 分页显示所有流程
- ➕ **创建流程** - 配置新的审批流程
- ✏️ **编辑流程** - 修改现有流程
- 🗑️ **删除流程** - 移除不需要的流程
- ⚙️ **启用/禁用** - 控制流程的启用状态
- 🔍 **搜索筛选** - 按名称、类型、状态搜索

### 流程设计
- 🎨 **可视化设计** - 拖拽编辑审批流程
- ➕ **添加节点** - 支持审批、抄送、条件节点
- ✏️ **编辑节点** - 配置审批人和条件
- 🗑️ **删除节点** - 移除不需要的节点
- 👥 **选择审批人** - 从动态用户列表选择
- 💾 **保存设计** - 保存流程配置到后端

---

## 📊 技术栈

| 层级 | 技术 | 说明 |
|-----|------|------|
| 前端 | Vue 3 + TypeScript + Vite | 现代化的Web框架 |
| 前端UI | Element Plus | 企业级UI组件库 |
| 后端 | Django 4.2 + DRF | RESTful API服务 |
| 数据库 | SQLite / PostgreSQL | 持久化存储 |
| 通信 | Axios + REST | HTTP客户端通信 |

---

## 🎯 实现概览

### 后端API完整性检查

✅ **所有API已实现**

| 功能 | API端点 | 方法 | 状态 |
|------|--------|------|------|
| 获取列表 | /system/flow/list | GET | ✅ |
| 创建流程 | /system/flow/add | POST | ✅ |
| 编辑流程 | /system/flow/{id} | PUT | ✅ |
| 删除流程 | /system/flow/{id} | DELETE | ✅ |
| 更新状态 | /system/flow/{id}/status | PUT | ✅ |
| 获取详情 | /system/flow/{id} | GET | ✅ |

### 前端功能完整性检查

✅ **所有功能已实现**

- ✅ 从后端加载流程列表
- ✅ 创建新流程
- ✅ 编辑现有流程
- ✅ 删除流程
- ✅ 启用/禁用流程
- ✅ 搜索和筛选
- ✅ 流程设计器
- ✅ 动态用户选择

---

## 📁 项目结构

```
vue3_03/
├── backend/
│   ├── apps/system/
│   │   ├── models.py              ← FlowConfig模型（扩展）
│   │   ├── serializers.py         ← FlowConfigSerializer（增强）
│   │   ├── views.py               ← flow_status视图（新增）
│   │   ├── urls.py                ← 状态路由（新增）
│   │   └── migrations/
│   │       └── 0002_expand_flow_config.py  ← 数据库迁移
│   ├── init_flow_data.py          ← 测试数据初始化
│   └── db.sqlite3                 ← 已迁移
│
├── vue-03/
│   └── src/
│       ├── api/
│       │   ├── system.ts          ← getFlowList, updateFlowStatus等
│       │   └── users.ts           ← getUserList（新增）
│       └── yemian/xitong/
│           └── liucheng.vue       ← 流程管理页面（重构）
│
├── FLOW_INTEGRATION_REPORT.md     ← 对接报告
├── FLOW_USAGE_GUIDE.md            ← 使用指南
├── FLOW_TECHNICAL_SUMMARY.md      ← 技术总结
└── FLOW_COMPLETION_SUMMARY.md     ← 完成总结
```

---

## 🔄 数据流向

```
流程创建流程：
┌─────────────┐     ┌──────────────┐     ┌────────────────┐     ┌──────────────┐
│ 前端表单    │────→│ 验证&提交    │────→│ POST /add      │────→│ 数据库保存   │
│ (liucheng)  │     │ (handleSubmit)   │ API           │     │ (FlowConfig) │
└─────────────┘     └──────────────┘     └────────────────┘     └──────────────┘
                                                                          │
                    ┌───────────────────────────────────────────────────┘
                    │
┌─────────────┐     ↓      ┌──────────────────┐
│ 列表刷新    │←──────────│ 加载所有流程     │
│ (v-table)   │     GET  │ (/system/flow/list)
└─────────────┘          └──────────────────┘
```

---

## 📊 数据库

### FlowConfig 模型字段

| 字段 | 类型 | 说明 | 默认值 |
|------|------|------|--------|
| id | AutoField | 主键 | - |
| name | CharField | 流程名称 | 必填 |
| type | CharField | 流程类型 | 空 |
| description | TextField | 流程描述 | 空 |
| level | CharField | 审批级别 | "普通" |
| timeout | IntegerField | 超时时间(小时) | 24 |
| auto_pass_condition | CharField | 自动通过条件 | 空 |
| allow_revoke | BooleanField | 允许撤回 | True |
| allow_transfer | BooleanField | 允许转审 | False |
| enabled | BooleanField | 是否启用 | True |
| creator | CharField | 创建人 | 空 |
| nodes | JSONField | 节点配置 | [] |
| created_at | DateTimeField | 创建时间 | 自动 |
| updated_at | DateTimeField | 更新时间 | 自动 |

---

## 🧪 测试验证

### 系统检查
```bash
# 1. 检查迁移
python manage.py showmigrations system

# 2. 检查数据
python manage.py shell
>>> from apps.system.models import FlowConfig
>>> FlowConfig.objects.count()
3

# 3. 启动服务
python manage.py runserver
npm run dev

# 4. 打开浏览器测试
http://localhost:5174
```

### 手动测试场景

| 场景 | 步骤 | 预期结果 |
|------|------|---------|
| 加载列表 | 打开页面 | 显示3个测试流程 |
| 创建流程 | 点击"创建流程" | 打开表单对话框 |
| 编辑流程 | 点击"编辑" | 表单填充现有数据 |
| 设计流程 | 点击"设计流程" | 显示流程节点编辑器 |
| 启用/禁用 | 切换状态开关 | 发送API请求更新状态 |
| 删除流程 | 点击"删除" | 确认后从列表移除 |
| 搜索 | 输入名称搜索 | 过滤流程列表 |

---

## 🎓 API调用示例

### 创建流程
```bash
curl -X POST http://localhost:8000/api/system/flow/add \
  -H "Content-Type: application/json" \
  -d '{
    "name": "出库审批流程",
    "type": "出库审批",
    "level": "普通",
    "timeout": 24,
    "allowRevoke": true,
    "allowTransfer": false,
    "enabled": true,
    "creator": "管理员",
    "nodes": [
      {"name": "开始", "type": "start"},
      {"name": "审批", "type": "approval"},
      {"name": "结束", "type": "end"}
    ]
  }'
```

### 更新流程状态
```bash
curl -X PUT http://localhost:8000/api/system/flow/1/status \
  -H "Content-Type: application/json" \
  -d '{"enabled": false}'
```

---

## ⚙️ 配置信息

### 后端配置 (settings.py)
```python
INSTALLED_APPS = [
    'rest_framework',
    'corsheaders',
    'apps.system',
    'apps.users',
    'apps.warehouse',
]

REST_FRAMEWORK = {
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 10,
}

CORS_ALLOWED_ORIGINS = [
    'http://localhost:5174',
]
```

### 前端配置 (request.ts)
```typescript
baseURL: 'http://localhost:8000/api'
timeout: 15000
headers: {
  'Content-Type': 'application/json;charset=utf-8'
}
```

---

## 🔗 相关资源

- [Django REST Framework 文档](https://www.django-rest-framework.org/)
- [Vue 3 文档](https://vuejs.org/)
- [Element Plus 文档](https://element-plus.org/)
- [Vite 文档](https://vitejs.dev/)

---

## 📝 版本历史

### v1.0 (2026-01-18)
- ✅ 初始版本完成
- ✅ 所有功能实现
- ✅ 前后端对接
- ✅ 文档齐全

---

## 💡 常见问题

### Q: 如何重置流程数据？
A: 运行初始化脚本
```bash
python backend/init_flow_data.py
```

### Q: 如何添加新的流程类型？
A: 编辑 liucheng.vue 中的流程类型选项
```vue
<el-option label="新类型" value="新类型" />
```

### Q: 如何修改超时时间验证规则？
A: 修改 liucheng.vue 中的 el-input-number 配置
```vue
<el-input-number v-model="flowForm.timeout" :min="1" :max="336" />
```

### Q: 前后端连接失败怎么办？
A: 检查以下项：
1. 后端是否启动在 :8000
2. 前端 request.ts 中的 baseURL 是否正确
3. CORS 配置是否包含前端地址
4. 浏览器控制台是否有网络错误

---

## 📞 支持

遇到问题或有建议？请查看相关文档或检查浏览器控制台的错误信息。

---

**最后更新**: 2026-01-18  
**维护者**: 项目团队  
**许可证**: MIT
