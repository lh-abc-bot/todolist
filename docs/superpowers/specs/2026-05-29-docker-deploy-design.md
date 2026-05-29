# 阿里云 Docker 容器化部署方案

## 概述

将 TodoList 项目（Vue 3 + Express + MySQL）容器化部署到阿里云 Ubuntu 服务器，通过 GitHub Actions 实现 push 到 main 分支自动部署。

## 架构

```
GitHub (main) → GitHub Actions → SSH → 阿里云 Ubuntu 服务器
                                              ↓
                                     Docker Compose
                                     ├── nginx (端口 80, 静态文件 + 反向代理)
                                     ├── server (Express, 容器内 3001)
                                     └── mysql (MySQL 8.0, 容器内 3306)
```

用户访问服务器 IP → nginx → 代理 `/api` 到 server → server 连接 mysql。

## 需要创建的文件

### 1. `.env`（项目根目录）

存放数据库凭证，不提交到 git（加入 `.gitignore`）。

```
MYSQL_ROOT_PASSWORD=你的密码
MYSQL_DATABASE=todolist
```

### 2. `server/index.js` 改造

- 将硬编码的 `host/user/password/database` 改为从 `process.env` 读取
- 使用 `dotenv` 包加载 `.env`

### 3. `server/Dockerfile`

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY . .
EXPOSE 3001
CMD ["node", "index.js"]
```

### 4. `client/Dockerfile`（多阶段构建）

```dockerfile
# 构建阶段
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# 运行阶段
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
```

### 5. `client/nginx.conf`

- 托管 `/usr/share/nginx/html` 静态文件
- `/api/` 反向代理到 `http://server:3001`
- 开启 gzip 压缩

### 6. `docker-compose.yml`（项目根目录）

三个服务：

| 服务 | 镜像 | 暴露端口 | 说明 |
|------|------|----------|------|
| nginx | 自定义 | 80:80 | 前端静态文件 + API 反向代理 |
| server | 自定义 | 不暴露 | 后端 Express，连接 mysql:3306 |
| mysql | mysql:8.0 | 不暴露 | 数据 volume 持久化 |

- `server` depends_on `mysql`
- `nginx` depends_on `server`
- MySQL 数据挂载到 named volume

### 7. `.gitignore` 更新

添加 `.env`、`node_modules/`、`client/dist/`。

### 8. GitHub Actions (`.github/workflows/deploy.yml`)

触发条件：push 到 `main` 分支。

步骤：
1. Checkout 代码
2. 通过 SSH 登录服务器
3. 在服务器上 `git pull` 拉取最新代码
4. `docker compose up -d --build` 重建并启动

需要在 GitHub 仓库 Settings → Secrets 配置：

| Secret | 说明 |
|--------|------|
| `SERVER_HOST` | 阿里云服务器公网 IP |
| `SERVER_USER` | SSH 用户名（通常 `root`） |
| `SERVER_SSH_KEY` | SSH 私钥内容 |

## 服务器首次部署步骤

在阿里云 Ubuntu 服务器上手动执行一次：

```bash
# 1. 安装 Docker 和 Docker Compose
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER

# 2. 克隆项目
git clone https://github.com/<你的用户名>/todolist.git
cd todolist

# 3. 创建 .env 文件
echo "MYSQL_ROOT_PASSWORD=你的密码" > .env
echo "MYSQL_DATABASE=todolist" >> .env

# 4. 启动
docker compose up -d --build
```

之后每次 push 到 main 自动完成部署。

## 数据持久化

MySQL 数据存储在 Docker named volume `mysql_data` 中，即使容器重建数据也不会丢失。

## 访问方式

部署完成后，通过 `http://<服务器IP>` 访问应用。暂不配置 HTTPS。
