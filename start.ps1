#!/usr/bin/env pwsh
# 仓库管理系统 - 启动脚本（PowerShell 版本）

Write-Host "开始启动仓库管理系统..." -ForegroundColor Cyan
Write-Host ""

# 检查 Python 是否安装
try {
    $pythonVersion = python --version 2>&1
    Write-Host "[✓] 检测到 Python: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "[✗] 错误: 未检测到 Python 安装，请先安装 Python 3.8+" -ForegroundColor Red
    exit 1
}

# 检查 Node.js 是否安装
try {
    $nodeVersion = node --version 2>&1
    Write-Host "[✓] 检测到 Node.js: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "[✗] 错误: 未检测到 Node.js 安装，请先安装 Node.js" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "环境检查完成，准备启动服务..." -ForegroundColor Green
Write-Host ""

# 获取项目根目录
$projectRoot = Get-Location

# 启动后端（Django）
Write-Host "[启动] Django 后端服务 (端口 8000)..." -ForegroundColor Yellow
Start-Process -WindowStyle Normal -FilePath "powershell" -ArgumentList "-NoExit", "-Command", "cd '$projectRoot\backend'; python manage.py runserver 0.0.0.0:8000"
Start-Sleep -Seconds 2

# 启动前端（Vue 3 + Vite）
Write-Host "[启动] Vue 3 前端开发服务 (端口 5174)..." -ForegroundColor Yellow
Start-Process -WindowStyle Normal -FilePath "powershell" -ArgumentList "-NoExit", "-Command", "cd '$projectRoot\vue-03'; npm run dev"
Start-Sleep -Seconds 2

Write-Host ""
Write-Host "=====================================================================" -ForegroundColor Cyan
Write-Host "仓库管理系统启动完成！" -ForegroundColor Green
Write-Host "=====================================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "前端应用地址: http://localhost:5174" -ForegroundColor Yellow
Write-Host "后端 API 地址: http://localhost:8000/api" -ForegroundColor Yellow
Write-Host ""
Write-Host "如需启动 Mock 服务，请在另一个终端执行:" -ForegroundColor Gray
Write-Host "  cd server && npm run dev" -ForegroundColor Gray
Write-Host ""
Write-Host "按 Ctrl+C 停止服务" -ForegroundColor Cyan
Write-Host ""
