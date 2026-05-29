# Vue3 + Vite + ElementPlus + Express + MySQL TodoList

## 环境要求
- Node.js >= 18
- MySQL >= 8.0

## 启动步骤

### 1. 创建数据库
用 MySQL 客户端（Navicat/命令行）执行 `server/init.sql`：
```bash
mysql -u root -p < server/init.sql
```

### 2. 修改数据库密码
打开 `server/index.js`，把 `password: '123456'` 改成你的 MySQL 密码。

### 3. 启动后端 (端口 3001)
```bash
cd server
npm install
npm run dev
```

### 4. 启动前端 (端口 5173)
```bash
cd client
npm install
npm run dev
```

### 5. 打开浏览器
访问 http://localhost:5173

## 项目结构
```
├── server/
│   ├── index.js       # Express 接口
│   ├── init.sql       # 建表 SQL
│   └── Dockerfile     # 后端容器
├── client/
│   ├── Dockerfile     # 前端多阶段构建
│   ├── nginx.conf     # nginx 配置
│   └── src/
│       ├── api/todo.js         # API 封装
│       └── components/TodoList.vue
├── docker-compose.yml  # 容器编排
└── .github/workflows/
    └── deploy.yml     # GitHub Actions 自动部署
```

---

## 生产部署（阿里云 + Docker）

### 前置条件
- 阿里云 Ubuntu 服务器
- GitHub 仓库

### 1. 服务器安装 Docker

SSH 登录服务器后执行：

```bash
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
# 重新登录使 docker 组生效
```

### 2. 克隆项目

```bash
cd /root
git clone https://github.com/<你的GitHub用户名>/todolist.git
cd todolist
```

### 3. 创建 .env

```bash
cat > .env << 'EOF'
MYSQL_HOST=mysql
MYSQL_USER=root
MYSQL_ROOT_PASSWORD=你的安全密码
MYSQL_DATABASE=todolist
EOF
```

### 4. 启动服务

```bash
docker compose up -d --build
```

浏览器访问 `http://<服务器公网IP>` 验证。

### 5. 配置 GitHub Actions 自动部署

在 GitHub 仓库 → Settings → Secrets and variables → Actions 中添加：

| Secret 名称 | 值 |
|-------------|-----|
| `SERVER_HOST` | 服务器公网 IP |
| `SERVER_USER` | `root` |
| `SERVER_SSH_KEY` | SSH 私钥内容（`cat ~/.ssh/id_rsa`） |

配置完成后，每次 push 到 `master` 分支会自动触发部署。
