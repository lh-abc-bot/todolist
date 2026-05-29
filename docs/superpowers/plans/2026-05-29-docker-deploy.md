# Docker 容器化部署实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- []`) syntax for tracking.

**Goal:** 将 TodoList 项目容器化并配置 GitHub Actions 实现 push 到 main 自动部署到阿里云。

**Architecture:** Vue 3 前端多阶段构建 + nginx 反向代理，Express 后端独立容器，MySQL 8.0 容器化持久化，三者通过 Docker Compose 编排。GitHub Actions 通过 SSH 触发服务器部署。

**Tech Stack:** Docker, Docker Compose, nginx, Node.js 18, MySQL 8.0, GitHub Actions

---

## 文件清单

| 操作 | 文件 | 说明 |
|------|------|------|
| 修改 | `server/index.js` | 硬编码数据库凭证 → `process.env` + dotenv |
| 创建 | `.env` | 数据库环境变量 |
| 创建 | `.gitignore` | 忽略 `.env`、`node_modules`、`dist` |
| 创建 | `server/Dockerfile` | Node.js 后端容器 |
| 创建 | `server/.dockerignore` | 构建上下文排除 `node_modules` |
| 创建 | `client/nginx.conf` | 静态文件托管 + API 反向代理 |
| 创建 | `client/Dockerfile` | 多阶段构建：Vite build → nginx |
| 创建 | `client/.dockerignore` | 构建上下文排除 `node_modules`、`dist` |
| 创建 | `docker-compose.yml` | 编排 nginx + server + mysql |
| 创建 | `.github/workflows/deploy.yml` | GitHub Actions CI/CD |

---

### Task 1: Git 初始化与 GitHub 仓库

**Files:** `.gitignore`（新建）

- [ ] **Step 1: 创建 .gitignore**

```gitignore
node_modules/
dist/
.env
.DS_Store
```

- [ ] **Step 2: 初始化 git 仓库并提交**

```bash
cd d:/todolist
git init
git add .
git commit -m "feat: initial commit with TodoList app"
```

- [ ] **Step 3: 在 GitHub 创建远程仓库并推送**

用户需要先在 GitHub 上手动创建一个公开仓库（例如 `todolist`），然后执行：

```bash
git remote add origin https://github.com/<你的GitHub用户名>/todolist.git
git branch -M main
git push -u origin main
```

> 注意：将 `<你的GitHub用户名>` 替换为实际 GitHub 用户名。

---

### Task 2: 数据库凭证外部化

**Files:**
- Modify: `server/index.js`
- Create: `.env`

- [ ] **Step 1: 安装 dotenv 依赖**

```bash
cd d:/todolist/server
npm install dotenv
```

- [ ] **Step 2: 创建 .env 文件**

```env
MYSQL_HOST=mysql
MYSQL_USER=root
MYSQL_ROOT_PASSWORD=root
MYSQL_DATABASE=todolist
```

> 注意：`MYSQL_HOST` 设为 `mysql` 是 Docker Compose 服务名，容器间通过服务名互通。本地开发时可改为 `localhost`。

- [ ] **Step 3: 修改 server/index.js**

在文件顶部添加 `require('dotenv').config()`，并将硬编码的数据库配置改为环境变量：

```js
require('dotenv').config()
const express = require('express')
const cors = require('cors')
const mysql = require('mysql2/promise')

const app = express()
app.use(cors())
app.use(express.json())

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_ROOT_PASSWORD || 'root',
  database: process.env.MYSQL_DATABASE || 'todolist'
})

// ... 后续路由代码不变
```

- [ ] **Step Step 4: 验证本地仍可正常运行**

```bash
cd d:/todolist/server
node index.js
# 应输出: Server running on http://localhost:3001
```

确认无报错后停止（Ctrl+C）。

- [ ] **Step 5: 提交**

```bash
cd d:/todolist
git add server/index.js server/package.json server/package-lock.json .env .gitignore
git commit -m "feat: externalize database credentials with dotenv"
git push
```

---

### Task 3: 服务器 Dockerfile

**Files:**
- Create: `server/Dockerfile`
- Create: `server/.dockerignore`

- [ ] **Step 1: 创建 server/.dockerignore**

```
node_modules
npm-debug.log
```

- [ ] **Step 2: 创建 server/Dockerfile**

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --production

COPY . .

EXPOSE 3001

CMD ["node", "index.js"]
```

- [ ] **Step 3: 本地构建测试**

```bash
cd d:/todolist
docker build -t todolist-server ./server
```

构建成功后，输出类似 `Successfully tagged todolist-server:latest`。

- [ ] **Step 4: 提交**

```bash
git add server/Dockerfile server/.dockerignore
git commit -m "feat: add server Dockerfile"
git push
```

---

### Task 4: 前端 nginx 配置

**Files:**
- Create: `client/nginx.conf`

- [ ] **Step 1: 创建 client/nginx.conf**

```nginx
server {
    listen 80;
    server_name localhost;

    # 前端静态文件
    location / {
        root /usr/share/nginx/html;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # API 反向代理到后端
    location /api/ {
        proxy_pass http://server:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    # 开启 gzip
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml text/javascript;
    gzip_min_length 1000;
}
```

> `try_files $uri $uri/ /index.html` 确保 SPA 路由正常工作（虽当前无路由，但为未来预留）。

- [ ] **Step 2: 提交**

```bash
git add client/nginx.conf
git commit -m "feat: add nginx config for frontend static files and API proxy"
git push
```

---

### Task 5: 前端 Dockerfile

**Files:**
- Create: `client/Dockerfile`
- Create: `client/.dockerignore`

- [ ] **Step 1: 创建 client/.dockerignore**

```
node_modules
dist
npm-debug.log
```

- [ ] **Step 2: 创建 client/Dockerfile（多阶段构建）**

```dockerfile
# 阶段 1: 构建
FROM node:18-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# 阶段 2: 运行
FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

- [ ] **Step 3: 本地构建测试**

```bash
cd d:/todolist
docker build -t todolist-client ./client
```

- [ ] **Step 4: 提交**

```bash
git add client/Dockerfile client/.dockerignore
git commit -m "feat: add client Dockerfile with multi-stage build"
git push
```

---

### Task 6: Docker Compose 编排

**Files:**
- Create: `docker-compose.yml`

- [ ] **Step 1: 创建 docker-compose.yml**

```yaml
services:
  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}
      MYSQL_DATABASE: ${MYSQL_DATABASE}
    volumes:
      - mysql_data:/var/lib/mysql
    restart: always

  server:
    build: ./server
    environment:
      MYSQL_HOST: mysql
      MYSQL_USER: root
      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}
      MYSQL_DATABASE: ${MYSQL_DATABASE}
    depends_on:
      - mysql
    restart: always

  nginx:
    build: ./client
    ports:
      - "80:80"
    depends_on:
      - server
    restart: always

volumes:
  mysql_data:
```

> MySQL 密码通过 `.env` 文件的环境变量注入，不硬编码在 compose 文件中。

- [ ] **Step 2: 本地完整测试**

```bash
cd d:/todolist
docker compose up -d --build
```

等待所有容器启动后，访问 `http://localhost` 验证：
- 页面正常加载
- 能添加/切换/删除任务
- 刷新后数据仍存在

测试完成后清理：

```bash
docker compose down
# 如需清理数据卷: docker compose down -v
```

- [ ] **Step 3: 提交**

```bash
git add docker-compose.yml
git commit -m "feat: add docker-compose for local development"
git push
```

---

### Task 7: GitHub Actions 自动部署

**Files:**
- Create: `.github/workflows/deploy.yml`

- [ ] **Step 1: 创建部署流水线**

```yaml
name: Deploy to Alibaba Cloud

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest

    steps:
      - name: Deploy via SSH
        uses: appleboy/ssh-action@v1
        with:
          host: ${{ secrets.SERVER_HOST }}
          username: ${{ secrets.SERVER_USER }}
          key: ${{ secrets.SERVER_SSH_KEY }}
          script: |
            cd /root/todolist
            git pull origin main
            docker compose up -d --build
            docker image prune -f
```

- [ ] **Step 2: 提交**

```bash
git add .github/workflows/deploy.yml
git commit -m "ci: add GitHub Actions deploy workflow"
git push
```

---

### Task 8: 服务器首次部署

> 这一步在阿里云 Ubuntu 服务器上手动执行，不是在本地。

- [ ] **Step 1: 服务器安装 Docker**

SSH 登录服务器后执行：

```bash
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
# 重新登录使 docker 组生效
```

- [ ] **Step 2: 克隆项目**

```bash
cd /root
git clone https://github.com/<你的GitHub用户名>/todolist.git
cd todolist
```

- [ ] **Step 3: 创建 .env**

```bash
cat > .env << 'EOF'
MYSQL_HOST=mysql
MYSQL_USER=root
MYSQL_ROOT_PASSWORD=你的安全密码
MYSQL_DATABASE=todolist
EOF
```

- [ ] **Step 4: 启动服务**

```bash
docker compose up -d --build
```

- [ ] **Step 5: 验证部署**

浏览器访问 `http://<服务器公网IP>`，确认页面加载正常并能操作任务。

- [ ] **Step 6: 配置 GitHub Secrets**

在 GitHub 仓库 → Settings → Secrets and variables → Actions 中添加：

| Secret 名称 | 值 |
|-------------|-----|
| `SERVER_HOST` | 阿里云服务器公网 IP |
| `SERVER_USER` | `root` |
| `SERVER_SSH_KEY` | SSH 私钥内容（`cat ~/.ssh/id_rsa`） |

---

## 验证清单

部署完成后逐项检查：

- [ ] `http://<服务器IP>` 打开 TodoList 页面
- [ ] 添加任务成功，列表刷新显示
- [ ] 勾选/取消勾选任务成功
- [ ] 删除任务成功
- [ ] 刷新页面后数据仍然存在（MySQL 持久化）
- [ ] 修改代码推送到 main，GitHub Actions 自动触发，服务器自动更新
