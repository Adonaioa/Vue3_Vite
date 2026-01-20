# 📑 项目文档索引

## 📚 完整文档导航

### 🚀 快速开始
- **[QUICKSTART.md](QUICKSTART.md)** ⭐ 推荐首先阅读
  - 5分钟快速启动指南
  - 常见操作说明
  - 快速命令参考

### 📖 项目文档
- **[README.md](README.md)** - 项目完整文档
  - 项目概览
  - 技术栈详介
  - 功能模块说明
  - 开发指南
  - 故障排除

- **[PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)** - 项目完成总结
  - 项目架构
  - 功能统计
  - 主要特性
  - 测试数据现状
  - 开发流程

- **[DELIVERY_REPORT.md](DELIVERY_REPORT.md)** - 工作完成报告
  - 执行摘要
  - 交付清单
  - 测试结果
  - 项目指标
  - 后续建议

### 🔗 API 文档
- **[API_REFERENCE.md](API_REFERENCE.md)** - API 快速参考
  - 仓库管理 API
  - 系统管理 API
  - 人员管理 API
  - 请求示例
  - 响应格式说明
  - CSV 导入格式

### ⚙️ 配置指南
- **[.github/copilot-instructions.md](.github/copilot-instructions.md)** - 项目配置指南
  - 项目概况
  - 技术栈
  - 主要功能
  - 快速启动
  - 访问地址
  - 常用命令

---

## 🎯 按用途查找

### 我想要...

#### 快速开始使用系统
➜ 阅读 [QUICKSTART.md](QUICKSTART.md)

#### 了解项目整体架构
➜ 阅读 [README.md](README.md) 和 [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)

#### 学习如何使用 API
➜ 阅读 [API_REFERENCE.md](API_REFERENCE.md)

#### 了解项目完成情况
➜ 阅读 [DELIVERY_REPORT.md](DELIVERY_REPORT.md)

#### 查看配置信息
➜ 阅读 [.github/copilot-instructions.md](.github/copilot-instructions.md)

#### 调试后端问题
➜ 查看 [README.md](README.md) 的 "故障排除" 部分

#### 测试 API 端点
➜ 参考 [API_REFERENCE.md](API_REFERENCE.md) 中的请求示例

#### 导入测试数据
➜ 运行 `python backend/populate_test_data.py`

---

## 📂 项目文件结构

### 📄 文档文件（在项目根目录）
```
vue3_03/
├── README.md                 # 项目完整文档
├── QUICKSTART.md            # 快速开始指南 ⭐
├── API_REFERENCE.md         # API 参考文档
├── PROJECT_SUMMARY.md       # 项目完成总结
├── DELIVERY_REPORT.md       # 工作完成报告
├── INDEX.md                 # 本文件
├── start.ps1                # PowerShell 启动脚本
└── start.bat                # Batch 启动脚本
```

### 🔧 配置文件
```
.github/
└── copilot-instructions.md  # 项目配置指南
```

### 💻 后端代码
```
backend/
├── apps/
│   ├── warehouse/           # 仓库管理应用
│   │   ├── models.py       # 数据模型
│   │   ├── views.py        # API 视图
│   │   ├── serializers.py  # 序列化器
│   │   ├── urls.py         # URL 路由
│   │   └── migrations/
│   ├── system/             # 系统管理应用
│   │   ├── models.py
│   │   ├── views.py
│   │   ├── serializers.py
│   │   ├── urls.py
│   │   └── migrations/
│   └── users/              # 人员管理应用
│       ├── models.py
│       ├── views.py
│       ├── serializers.py
│       ├── urls.py
│       └── migrations/
├── config/
│   ├── settings.py         # Django 设置
│   ├── urls.py             # 主 URL 配置
│   ├── wsgi.py
│   └── asgi.py
├── manage.py
├── db.sqlite3              # 数据库文件
├── populate_test_data.py   # 测试数据初始化脚本
├── health_check.py         # 系统健康检查脚本
└── requirements.txt        # Python 依赖
```

### 🎨 前端代码
```
vue-03/
├── src/
│   ├── api/
│   │   ├── warehouse.ts    # 仓库管理 API 模块
│   │   ├── system.ts       # 系统管理 API 模块
│   │   └── users.ts        # 人员管理 API 模块
│   ├── router/
│   │   └── index.ts        # 路由配置
│   ├── stores/             # Pinia 状态管理
│   ├── types/
│   │   └── api.ts          # 类型定义
│   ├── utils/
│   │   └── request.ts      # HTTP 请求工具
│   ├── yemian/             # 页面组件
│   │   ├── home.vue        # 主框架
│   │   ├── cangku/         # 仓库管理页面
│   │   │   ├── kucun.vue
│   │   │   ├── tianjia.vue
│   │   │   ├── ruku.vue
│   │   │   └── chuku.vue
│   │   └── xitong/         # 系统管理页面
│   │       ├── luyoupz.vue
│   │       ├── apigl.vue
│   │       ├── liucheng.vue
│   │       ├── menugl.vue
│   │       └── yonghugl.vue
│   ├── App.vue
│   └── main.ts
├── vite.config.ts
├── tsconfig.json
├── package.json
└── .env.development        # 开发环境变量
```

---

## 🔑 关键文件说明

### 启动脚本
| 文件 | 平台 | 用途 |
|-----|------|------|
| `start.ps1` | Windows PowerShell | 一键启动所有服务 |
| `start.bat` | Windows CMD | 一键启动所有服务 |

### 数据初始化
| 文件 | 用途 |
|-----|------|
| `backend/populate_test_data.py` | 初始化测试数据（物品、员工、菜单等） |

### 系统检查
| 文件 | 用途 |
|-----|------|
| `backend/health_check.py` | 系统健康检查和诊断 |

---

## 📋 常用命令速查

### 启动服务
```powershell
# PowerShell
.\start.ps1

# CMD
start.bat
```

### 初始化数据
```bash
cd backend
python populate_test_data.py
```

### 系统检查
```bash
cd backend
python health_check.py
```

### 数据库操作
```bash
cd backend

# 创建迁移
python manage.py makemigrations

# 应用迁移
python manage.py migrate

# 创建超级用户
python manage.py createsuperuser
```

### 前端构建
```bash
cd vue-03

# 开发服务
npm run dev

# 生产构建
npm run build

# 预览构建结果
npm run preview
```

---

## 🌐 访问地址

| 服务 | 地址 | 说明 |
|-----|------|------|
| 前端应用 | http://localhost:5174 | Vue 3 前端应用 |
| 后端 API | http://localhost:8000/api | Django REST API |
| Mock 服务 | http://localhost:3000 | 可选的 Mock 服务 |

---

## ✨ 功能导航

### 仓库管理
- `当前库存` - 查看库存列表，包含统计数据
- `物品入库` - 记录物品入库
- `物品出库` - 记录物品出库
- `添加新条目` - 添加新物品到库存

### 人员管理
- `员工管理` - 管理员工信息

### 系统管理
- `动态路由配置` - 管理系统路由
- `API接口管理` - 配置和测试 API
- `自定义流程审批` - 设计业务流程
- `菜单管理` - 管理菜单结构

---

## 🐛 故障排除

### 问题：后端无法启动
**解决方案：** 参考 [README.md](README.md) 的故障排除部分

### 问题：无法连接到后端
**解决方案：** 检查后端是否已启动在 8000 端口

### 问题：数据显示为乱码
**解决方案：** 运行 `python backend/populate_test_data.py` 重新导入数据

### 问题：API 返回 404 错误
**解决方案：** 参考 [API_REFERENCE.md](API_REFERENCE.md) 检查请求 URL

---

## 📊 项目统计

- **总文档数**: 6 份
- **总代码文件**: 40+ 个
- **数据库表**: 8 个
- **API 端点**: 37 个
- **前端页面**: 9 个
- **代码行数**: ~5,700 行

---

## 🎓 学习资源

### 后端开发
- [Django 官方文档](https://docs.djangoproject.com/)
- [Django REST Framework](https://www.django-rest-framework.org/)

### 前端开发
- [Vue 3 官方指南](https://v3.vuejs.org/)
- [TypeScript 手册](https://www.typescriptlang.org/)
- [Element Plus](https://element-plus.org/)

### 工具
- [SQLite 文档](https://www.sqlite.org/)
- [Postman](https://www.postman.com/) - API 测试

---

## 🚀 后续步骤

1. **阅读** [QUICKSTART.md](QUICKSTART.md) 快速开始
2. **启动** 前后端服务
3. **浏览** 各个功能页面
4. **参考** [API_REFERENCE.md](API_REFERENCE.md) 学习 API
5. **查看** [README.md](README.md) 了解更多细节

---

## 📞 获取帮助

### 快速问题
→ 查看 [QUICKSTART.md](QUICKSTART.md)

### 技术问题
→ 查看 [README.md](README.md)

### API 问题
→ 查看 [API_REFERENCE.md](API_REFERENCE.md)

### 系统问题
→ 查看 [DELIVERY_REPORT.md](DELIVERY_REPORT.md)

---

## ✅ 文档完成清单

- ✅ [QUICKSTART.md](QUICKSTART.md) - 快速开始指南
- ✅ [README.md](README.md) - 完整项目文档
- ✅ [API_REFERENCE.md](API_REFERENCE.md) - API 参考
- ✅ [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) - 项目总结
- ✅ [DELIVERY_REPORT.md](DELIVERY_REPORT.md) - 完成报告
- ✅ [INDEX.md](INDEX.md) - 文档索引（本文件）
- ✅ [.github/copilot-instructions.md](.github/copilot-instructions.md) - 项目配置

---

## 🎉 项目状态

**状态**: ✅ 完全交付  
**上线日期**: 2026-01-18  
**最后更新**: 2026-01-18  

该系统已完成所有开发、测试和文档编写，可以直接投入使用。

---

**祝您使用愉快！** 🎉

如有问题，请参考相关文档或检查浏览器控制台和后端日志。
