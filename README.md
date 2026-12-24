# 高校固定资产信息管理系统（前端）

高校固定资产信息管理系统前端，包含工作台、资产台账、入库、借用、归还、调拨、维修、盘点和处置页面。

后端仓库：https://github.com/manjibern-coder/university-assets

## 技术栈

- Vue 3 + Vite
- Element Plus
- ECharts
- axios
- vue-router

## 快速开始

先按后端仓库说明启动后端（监听 `http://localhost:8080`），再启动前端：

```bash
npm install
npm run dev -- --host 127.0.0.1
```

浏览器打开 `http://127.0.0.1:5173`，用后端初始化数据里的演示账号登录。

前端通过 Vite 代理把 `/api` 请求转发到 `http://localhost:8080`，后端没启动时登录和列表都会失败。

## 说明

本项目为本科毕业设计作品，持续完善中。
## 公网访问（Cloudflare Tunnel）

打包预览版更快：

npm run build
npm run preview -- --port 5173 --host 127.0.0.1

vite.config.js 的 server 和 preview 都加 allowedHosts: true 和 /api、/public 代理到 localhost:8080，隧道服务填 http://localhost:5173。
