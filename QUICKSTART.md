# 🚀 快速开始指南

## ⏱️ 5 分钟快速启动

### 前提条件
- ✅ Python 3.8+
- ✅ Node.js 14+
- ✅ Windows/Mac/Linux 系统

### 步骤 1: 启动服务（一键启动）

**方式 A: PowerShell（推荐）**
```powershell
# 第一次运行需要授权
Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope CurrentUser

# 启动所有服务
.\start.ps1
```

**方式 B: CMD**
```batch
start.bat
```

**方式 C: 手动启动**
```bash
# 打开 3 个终端窗口分别运行

# 终端 1: 启动后端
cd backend
python manage.py runserver 0.0.0.0:8000

# 终端 2: 启动前端
cd vue-03
npm run dev

# 终端 3（可选）: 初始化测试数据
cd backend
python populate_test_data.py
```

### 步骤 2: 打开浏览器

访问 **http://localhost:5174**

### 步骤 3: 开始使用

- 🎯 点击左侧菜单浏览各个模块
- 📦 仓库管理：查看库存、添加物品、入出库
- 👥 人员管理：管理员工信息
- ⚙️ 系统管理：配置路由、API、流程、菜单

---

## 📋 项目结构

```
vue3_03/                     # 项目根目录
├── backend/                 # Django 后端
│   ├── apps/
│   │   ├── warehouse/      # 仓库管理
│   │   ├── system/         # 系统管理
│   │   └── users/          # 人员管理
│   ├── manage.py
│   ├── populate_test_data.py    # 测试数据脚本
│   ├── health_check.py          # 健康检查脚本
│   └── requirements.txt
│
├── vue-03/                  # Vue 3 前端
│   ├── src/
│   │   ├── api/            # API 接口
│   │   ├── router/         # 路由配置
│   │   ├── yemian/         # 页面组件
│   │   └── types/          # TypeScript 类型
│   └── package.json
│
├── server/                  # Node.js Mock 服务（可选）
├── start.ps1               # PowerShell 启动脚本
├── start.bat               # CMD 启动脚本
├── README.md               # 项目详细文档
├── API_REFERENCE.md        # API 参考文档
└── PROJECT_SUMMARY.md      # 项目完成总结
```

---

## 🔗 访问地址

| 服务 | 地址 | 用途 |
|------|------|------|
| **前端应用** | http://localhost:5174 | 浏览和管理数据 |
| **后端 API** | http://localhost:8000/api | API 请求地址 |
| **API 测试** | 前端 > 系统管理 > API接口管理 | 测试 API 端点 |

---

## 🎯 功能导航

### 仓库管理
- **当前库存** - 查看所有物品库存、统计数据、搜索过滤
- **物品入库** - 记录入库操作
- **物品出库** - 记录出库操作
- **添加新条目** - 添加新物品到库存

### 人员管理
- **员工管理** - 添加、编辑、删除员工信息

### 系统管理
- **动态路由配置** - 管理系统路由
- **API接口管理** - 配置和测试 API
- **自定义流程审批** - 设计业务流程
- **菜单管理** - 管理菜单结构

---

## 💾 数据初始化

### 导入测试数据
```bash
cd backend
python populate_test_data.py
```

这会创建：
- 6 个物品
- 5 个员工
- 3 条入库记录
- 2 条出库记录
- 5 个菜单项
- 3 个 API 配置

### 重置数据库
```bash
# 删除数据库文件
rm backend/db.sqlite3

# 重新应用迁移
python backend/manage.py migrate

# 重新初始化测试数据（可选）
python backend/populate_test_data.py
```

---

## 🔍 常见操作

### 查看系统日志
后端日志会输出到启动后端的终端窗口

### 测试 API
1. 访问前端应用
2. 进入 `系统管理 > API接口管理`
3. 选择一个 API 配置
4. 点击 "测试" 按钮
5. 查看响应结果

### 添加物品
1. 访问前端应用
2. 进入 `仓库管理 > 添加新条目`
3. 填写物品信息
4. 点击 "添加物品" 按钮

### 管理员工
1. 访问前端应用
2. 进入 `人员管理 > 员工管理`
3. 点击 "添加员工" 按钮
4. 填写员工信息并提交

---

## ⚡ 快速命令

### 后端命令
```bash
cd backend

# 安装依赖
pip install -r requirements.txt

# 创建迁移
python manage.py makemigrations

# 应用迁移
python manage.py migrate

# 创建超级用户
python manage.py createsuperuser

# 启动开发服务
python manage.py runserver

# 进入 Django shell
python manage.py shell

# 初始化测试数据
python populate_test_data.py

# 健康检查
python health_check.py
```

### 前端命令
```bash
cd vue-03

# 安装依赖
npm install

# 启动开发服务
npm run dev

# 构建生产版本
npm run build

# 预览构建结果
npm run preview
```

---

## 🐛 常见问题

### Q: 启动后无法打开 http://localhost:5174
**A:** 检查前端是否已启动，查看终端是否显示 "ready in xxx ms"

### Q: API 返回 404 错误
**A:** 确保后端已启动在 8000 端口，检查请求 URL 是否正确

### Q: 数据显示为乱码
**A:** 这是字符编码问题，重新导入测试数据即可

### Q: 无法编辑或删除数据
**A:** 刷新页面，重新加载数据列表

### Q: 忘记超级用户密码
**A:** 删除 `db.sqlite3` 文件重新初始化，或创建新的超级用户

---

## 📚 更多文档

| 文档 | 说明 |
|-----|------|
| [README.md](README.md) | 项目完整文档 |
| [API_REFERENCE.md](API_REFERENCE.md) | API 快速参考 |
| [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) | 项目完成总结 |
| [.github/copilot-instructions.md](.github/copilot-instructions.md) | 项目配置指南 |

---

## ✅ 功能清单

### 仓库管理
- ✅ 物品库存查看和统计
- ✅ 物品信息添加/编辑/删除
- ✅ 入库记录管理
- ✅ 出库记录管理
- ✅ CSV 导入/导出
- ✅ 库存预警

### 人员管理
- ✅ 员工信息完整管理
- ✅ 工号、姓名、部门等字段
- ✅ 编辑和删除功能

### 系统管理
- ✅ 动态路由配置
- ✅ API 接口管理和测试
- ✅ 流程设计
- ✅ 菜单树形管理

### 技术特性
- ✅ RESTful API 设计
- ✅ TypeScript 类型安全
- ✅ 统一响应格式
- ✅ 自动字段映射
- ✅ 分页支持
- ✅ 错误处理

---

## 🎓 学习资源

### 后端开发
- [Django 官方文档](https://docs.djangoproject.com/)
- [Django REST Framework](https://www.django-rest-framework.org/)
- [Python 官方文档](https://www.python.org/doc/)

### 前端开发
- [Vue 3 官方文档](https://v3.vuejs.org/)
- [TypeScript 手册](https://www.typescriptlang.org/)
- [Element Plus](https://element-plus.org/)
- [Vite 官方文档](https://vitejs.dev/)

### 工具和框架
- [Postman](https://www.postman.com/) - API 测试
- [SQLite](https://www.sqlite.org/) - 数据库

---

## 🚀 下一步

1. **熟悉系统** - 浏览各个页面，了解功能
2. **导入数据** - 运行测试数据初始化脚本
3. **测试功能** - 进行各种数据操作
4. **阅读文档** - 深入了解系统架构
5. **定制开发** - 根据需求扩展功能

---

## 💡 提示

- 💾 **定期备份数据** - 数据库文件为 `backend/db.sqlite3`
- 🔐 **生产环境** - 修改 Django SECRET_KEY，设置 DEBUG=False
- 📝 **记录变更** - 修改数据模型后运行迁移命令
- 🧪 **测试新功能** - 使用提供的 API 测试工具

---

## 📞 获取帮助

- 查看 [README.md](README.md) 了解更详细的说明
- 查看 [API_REFERENCE.md](API_REFERENCE.md) 了解 API 端点
- 查看 [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) 了解项目结构

---

**祝您使用愉快！** 🎉

如有任何问题，请查阅项目文档或检查浏览器控制台和后端日志输出。
