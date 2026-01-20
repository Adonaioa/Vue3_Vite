# 后端服务

仓库管理系统后端API服务

## 安装依赖

```bash
npm install
```

## 启动服务

```bash
# 开发模式（自动重启）
npm run dev

# 生产模式
npm start
```

## API接口

服务运行在 `http://localhost:3000`

### 仓库管理
- GET `/api/warehouse/stock/list` - 获取库存列表
- GET `/api/warehouse/stock/:id` - 获取库存详情
- POST `/api/warehouse/stock/add` - 添加库存项
- PUT `/api/warehouse/stock/:id` - 更新库存项
- DELETE `/api/warehouse/stock/:id` - 删除库存项
- GET `/api/warehouse/inbound/list` - 获取入库记录
- POST `/api/warehouse/inbound/add` - 添加入库记录
- GET `/api/warehouse/outbound/list` - 获取出库记录
- POST `/api/warehouse/outbound/add` - 添加出库记录

### 系统管理
- GET `/api/system/route/list` - 获取路由列表
- POST `/api/system/route/add` - 添加路由
- PUT `/api/system/route/:id` - 更新路由
- DELETE `/api/system/route/:id` - 删除路由
- GET `/api/system/api/list` - 获取API列表
- POST `/api/system/api/add` - 添加API
- GET `/api/system/menu/list` - 获取菜单列表
- POST `/api/system/menu/add` - 添加菜单

### 用户认证
- POST `/api/auth/login` - 用户登录
- GET `/api/auth/userInfo` - 获取用户信息

## 响应格式

```json
{
  "code": 200,
  "message": "success",
  "data": {}
}
```
