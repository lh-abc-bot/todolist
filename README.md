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
│   ├── index.js      # Express 接口
│   └── init.sql       # 建表 SQL
├── client/
│   └── src/
│       ├── api/todo.js         # API 封装
│       └── components/TodoList.vue
```
