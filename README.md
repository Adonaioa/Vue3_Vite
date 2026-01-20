# 仓库管理系统

完整的全栈仓库管理系统，包含 Django 后端、Vue 3 前端和 Node.js Mock 服务器。

## 项目架构

### 后端（Django 4.2）
- **位置**: `backend/`
- **框架**: Django 4.2 + Django REST Framework
- **认证**: JWT (rest_framework_simplejwt)
- **数据库**: SQLite
- **CORS**: django-cors-headers
- **端口**: 8000

### 前端（Vue 3 + Vite）
- **位置**: `vue-03/`
- **框架**: Vue 3 + TypeScript + Vite
- **UI框架**: Element Plus
- **HTTP客户端**: Axios
- **路由**: Vue Router
- **状态管理**: Pinia
- **端口**: 5174（开发服务器）

### Mock 服务器（Node.js）
- **位置**: `server/`
- **框架**: Express
- **端口**: 3000
- **用途**: 开发和测试时的 API fallback

## 功能模块

### 1. 仓库管理（Warehouse）
**前端页面**: `vue-03/src/yemian/cangku/`
- `kucun.vue` - 当前库存查看，包含库存统计和搜索功能
- `tianjia.vue` - 添加新物品，支持编辑和删除
- `ruku.vue` - 物品入库记录管理
- `chuku.vue` - 物品出库记录管理

**后端 API**: `backend/apps/warehouse/`
- `GET /api/warehouse/stock/list` - 获取库存列表（支持分页）
- `POST /api/warehouse/stock/add` - 添加新物品
- `GET /api/warehouse/stock/{id}` - 获取物品详情
- `PUT /api/warehouse/stock/{id}` - 编辑物品
- `DELETE /api/warehouse/stock/{id}` - 删除物品
- `GET /api/warehouse/inbound/list` - 入库记录列表
- `POST /api/warehouse/inbound/add` - 创建入库记录
- `GET /api/warehouse/outbound/list` - 出库记录列表
- `POST /api/warehouse/outbound/add` - 创建出库记录
- `POST /api/warehouse/stock/import` - 导入库存（CSV）
- `GET /api/warehouse/stock/export` - 导出库存（CSV）

**数据模型**:
```
Item (物品)
  - itemCode: 物品编号（唯一）
  - itemName: 物品名称
  - category: 分类
  - specification: 规格型号
  - unit: 单位
  - currentStock: 当前库存
  - minStock: 最低库存预警值
  - location: 存放位置
  - remark: 备注

InboundRecord (入库记录)
  - item: 关联物品
  - quantity: 入库数量
  - inboundDate: 入库日期
  - operator: 操作人员
  - remark: 备注

OutboundRecord (出库记录)
  - item: 关联物品
  - quantity: 出库数量
  - outboundDate: 出库日期
  - operator: 操作人员
  - remark: 备注
```

### 2. 系统管理（System）
**前端页面**: `vue-03/src/yemian/xitong/`
- `luyoupz.vue` - 动态路由配置管理
- `apigl.vue` - API 接口管理和测试
- `liucheng.vue` - 自定义流程/审批流程设计
- `menugl.vue` - 菜单树形管理

**后端 API**: `backend/apps/system/`
- `GET /api/system/route/list` - 获取路由配置列表
- `POST /api/system/route/add` - 添加路由配置
- `PUT /api/system/route/{id}` - 编辑路由配置
- `DELETE /api/system/route/{id}` - 删除路由配置
- `GET /api/system/api/list` - 获取 API 配置列表
- `POST /api/system/api/add` - 添加 API 配置
- `PUT /api/system/api/{id}` - 编辑 API 配置
- `DELETE /api/system/api/{id}` - 删除 API 配置
- `POST /api/system/api/test` - 测试 API（Echo 功能）
- `GET /api/system/flow/list` - 获取流程配置列表
- `POST /api/system/flow/add` - 添加流程配置
- `PUT /api/system/flow/{id}` - 编辑流程配置
- `DELETE /api/system/flow/{id}` - 删除流程配置
- `GET /api/system/menu/list` - 获取菜单列表
- `POST /api/system/menu/add` - 添加菜单
- `PUT /api/system/menu/{id}` - 编辑菜单
- `DELETE /api/system/menu/{id}` - 删除菜单
- `GET /api/system/menu/user` - 获取当前用户菜单

**数据模型**:
```
RouteConfig (路由配置)
  - path: 路由路径
  - name: 路由名称
  - component: 组件名称
  - enabled: 是否启用
  - parentId: 父路由ID
  - meta:
    - title: 页面标题
    - icon: 图标
    - hidden: 是否隐藏
    - keepAlive: 是否缓存
    - permission: 权限要求
    - sort: 排序号

ApiConfig (API 配置)
  - name: API 名称
  - path: 请求路径
  - method: HTTP 方法
  - description: 描述
  - enabled: 是否启用

FlowConfig (流程配置)
  - flowName: 流程名称
  - flowCode: 流程编码
  - description: 流程描述
  - nodes: 流程节点 JSON

Menu (菜单)
  - menuName: 菜单名称
  - menuCode: 菜单编码
  - path: 路由路径
  - parentId: 父菜单ID
  - icon: 图标
  - sort: 排序号
  - enabled: 是否启用
```

### 3. 人员管理（Users）
**前端页面**: `vue-03/src/yemian/xitong/yonghugl.vue` - 员工管理

**后端 API**: `backend/apps/users/`
- `GET /api/users/employee/list` - 获取员工列表（支持分页）
- `POST /api/users/employee/add` - 添加员工
- `GET /api/users/employee/{id}` - 获取员工详情
- `PUT /api/users/employee/{id}` - 编辑员工信息
- `PATCH /api/users/employee/{id}` - 部分更新员工信息
- `DELETE /api/users/employee/{id}` - 删除员工

**数据模型**:
```
Employee (员工)
  - workId: 工号（唯一）
  - name: 姓名
  - department: 作业区/科室
  - category: 人员类别
  - phone: 手机号
  - enabled: 是否启用
  - remark: 备注
```

## 启动说明

### 1. 启动后端服务
```bash
cd backend
python manage.py runserver 0.0.0.0:8000
```

### 2. 启动前端开发服务
```bash
cd vue-03
npm install  # 首次运行
npm run dev
```

### 3. 启动 Mock 服务器（可选）
```bash
cd server
npm install  # 首次运行
npm run dev
```

## 访问地址

- **前端应用**: http://localhost:5174
- **后端 API**: http://localhost:8000/api
- **Mock 服务**: http://localhost:3000

## API 响应格式

所有 API 返回统一的响应格式：

```json
{
  "code": 200,
  "message": "success",
  "data": {
    // 响应数据
  }
}
```

### 分页响应格式
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "list": [ /* 数据数组 */ ],
    "total": 100,
    "page": 1,
    "size": 10
  }
}
```

## 字段映射

前端和后端的字段名称映射：

| 前端 (camelCase) | 后端 (snake_case) |
|-----------------|------------------|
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

前端 API 模块会自动处理这些映射。

## 项目结构

```
vue3_03/
├── backend/                           # Django 后端
│   ├── apps/
│   │   ├── warehouse/                # 仓库管理应用
│   │   │   ├── models.py             # 数据模型
│   │   │   ├── views.py              # API 视图
│   │   │   ├── serializers.py        # 数据序列化器
│   │   │   └── urls.py               # URL 路由
│   │   ├── system/                   # 系统管理应用
│   │   │   ├── models.py
│   │   │   ├── views.py
│   │   │   ├── serializers.py
│   │   │   └── urls.py
│   │   └── users/                    # 人员管理应用
│   │       ├── models.py
│   │       ├── views.py
│   │       ├── serializers.py
│   │       └── urls.py
│   ├── config/
│   │   ├── settings.py               # Django 设置
│   │   ├── urls.py                   # 主 URL 配置
│   │   ├── asgi.py
│   │   └── wsgi.py
│   ├── manage.py
│   └── requirements.txt
├── vue-03/                            # Vue 3 前端
│   ├── src/
│   │   ├── api/                      # API 模块
│   │   │   ├── warehouse.ts          # 仓库管理 API
│   │   │   ├── system.ts             # 系统管理 API
│   │   │   └── users.ts              # 人员管理 API
│   │   ├── router/
│   │   │   └── index.ts              # 路由配置
│   │   ├── stores/                   # Pinia 状态管理
│   │   ├── types/
│   │   │   └── api.ts                # API 类型定义
│   │   ├── utils/
│   │   │   └── request.ts            # HTTP 请求工具
│   │   ├── yemian/                   # 页面组件
│   │   │   ├── home.vue              # 主页面框架
│   │   │   ├── cangku/               # 仓库管理页面
│   │   │   │   ├── kucun.vue
│   │   │   │   ├── tianjia.vue
│   │   │   │   ├── ruku.vue
│   │   │   │   └── chuku.vue
│   │   │   └── xitong/               # 系统管理页面
│   │   │       ├── luyoupz.vue
│   │   │       ├── apigl.vue
│   │   │       ├── liucheng.vue
│   │   │       ├── menugl.vue
│   │   │       └── yonghugl.vue
│   │   ├── App.vue
│   │   └── main.ts
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── package.json
└── server/                            # Node.js Mock 服务
    ├── index.js
    └── package.json
```

## 技术栈

- **后端**: Django 4.2, Django REST Framework, SQLite
- **前端**: Vue 3, TypeScript, Vite, Element Plus, Axios
- **Mock**: Node.js, Express
- **认证**: JWT (rest_framework_simplejwt)

## 主要特性

- ✅ RESTful API 设计
- ✅ 前后端字段名自动映射（camelCase ↔ snake_case）
- ✅ 统一的 API 响应格式
- ✅ 分页支持（可配置页面大小）
- ✅ CSV 导入/导出功能
- ✅ 完整的 CRUD 操作
- ✅ 优化的库存查询和统计
- ✅ 菜单树形结构管理
- ✅ 动态路由配置
- ✅ 流程和审批流程设计
- ✅ API 测试工具

## 数据库初始化

首次运行时，需要创建迁移并应用到数据库：

```bash
cd backend
python manage.py makemigrations
python manage.py migrate
```

## 开发说明

### 添加新的 API 端点

1. 在 `backend/apps/[app]/models.py` 中定义模型
2. 在 `backend/apps/[app]/serializers.py` 中创建序列化器
3. 在 `backend/apps/[app]/views.py` 中编写视图
4. 在 `backend/apps/[app]/urls.py` 中注册路由
5. 在 `vue-03/src/api/[module].ts` 中添加前端 API 函数
6. 在对应的 `.vue` 组件中调用 API

### 添加新页面

1. 在 `vue-03/src/yemian/[module]/` 目录下创建 `.vue` 文件
2. 在 `vue-03/src/router/index.ts` 中注册路由
3. 在 `vue-03/src/yemian/home.vue` 的菜单中添加导航项

## 常见问题

### Q: 前端无法连接后端
A: 确保：
1. Django 后端已启动在 8000 端口
2. `.env.development` 中的 `VITE_API_BASE_URL` 正确指向后端地址
3. CORS 已在 Django 的 `settings.py` 中启用

### Q: 字段显示为乱码
A: 确保数据库编码为 UTF-8，重新导入或更新数据

### Q: CSV 导入失败
A: 检查 CSV 文件格式，确保列名与数据库字段对应

## 许可证

MIT
