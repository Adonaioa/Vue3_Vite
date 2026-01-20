@echo off
REM 仓库管理系统 - 启动脚本

echo 开始启动仓库管理系统...
echo.

REM 检查 Python 是否安装
python --version >nul 2>&1
if errorlevel 1 (
    echo [错误] 未检测到 Python 安装，请先安装 Python 3.8+
    pause
    exit /b 1
)

REM 检查 Node.js 是否安装
node --version >nul 2>&1
if errorlevel 1 (
    echo [错误] 未检测到 Node.js 安装，请先安装 Node.js
    pause
    exit /b 1
)

echo [信息] 环境检查完成
echo.

REM 启动后端
echo [启动] Django 后端服务...
start cmd /k "cd backend && python manage.py runserver 0.0.0.0:8000"
timeout /t 3 /nobreak

REM 启动前端
echo [启动] Vue 3 前端开发服务...
start cmd /k "cd vue-03 && npm run dev"
timeout /t 3 /nobreak

REM 启动 Mock 服务（可选）
REM start cmd /k "cd server && npm run dev"

echo.
echo [完成] 所有服务已启动！
echo.
echo 前端地址: http://localhost:5174
echo 后端地址: http://localhost:8000/api
echo.
echo 按任意键关闭此窗口...
pause

