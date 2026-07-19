# SuTravelAI

苏游宝是一个 Vue 3 + Koa 的江苏旅游智能助手，支持通义千问、DeepSeek、图片生成、天气/车票查询、商品推荐和聊天记录保存。本仓库是后端仓库，前端仓库为 [SuTravelAI-User](https://github.com/tdkjsmr/SuTravelAI-User)。

## 架构图

```mermaid
flowchart LR
    U[浏览器] --> F[Vite / Vue 3 前端]
    F -->|Bearer JWT| A[Koa API]
    A --> AU[鉴权与限流]
    A --> AI[通义千问 / DeepSeek]
    A --> ZP[智谱 AI 图片生成]
    A --> ALI[阿里云市场天气 / 车票]
    A --> MYSQL[(MySQL 用户表)]
    A --> MONGO[(MongoDB 商品与投诉)]
    A --> REDIS[(Redis 聊天记录)]
    A --> UP[受限图片上传目录]
```

## 安全整改

- 所有 AI、阿里云、数据库、Redis、JWT 和管理员密钥只从服务器环境变量读取。
- 生产环境缺少 `JWT_SECRET`、数据库或 Redis 配置时拒绝启动；示例值不会作为生产回退值。
- 登录接口使用 `scrypt` 保存密码哈希，JWT 使用短期 Bearer 令牌，并校验算法、签发者和受众。
- 业务接口默认要求登录；商品导入还需要 `X-Admin-Api-Key`。
- 不再公开整个后端源码目录，只公开 `public/uploads`；图片上传限制类型、大小和随机文件名。
- CORS 使用白名单，请求按 IP 和路径限流；前端不再包含语音 AppKey、云服务密钥或外部上传地址。

> 历史提交曾经包含固定数据库密码、JWT 密钥和第三方凭据配置位。当前代码已移除这些配置，但 Git 历史仍可能保留旧提交。正式发布前应在 GitHub 上完成密钥轮换，并在确认所有协作者后使用 `git filter-repo` 或 BFG 清理历史，再按计划强制推送。

## 本地运行

环境要求：Node.js 20+、MySQL 8+、MongoDB 6+、Redis 7+。

```bash
cp .env.example .env
npm ci
npm start
```

Windows PowerShell 可以使用：

```powershell
Copy-Item .env.example .env
npm ci
npm start
```

后端默认监听 `http://127.0.0.1:7000`，健康检查地址为 `GET /health`。

首次部署前请在 `.env` 中填写真实值，并生成 JWT 密钥，例如：

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

现有数据库需要新增 `passwordHash` 字段。可以在首次迁移时临时设置 `DB_SYNC_ALTER=true`，启动成功并确认字段已创建后恢复为 `false`。旧用户没有密码哈希，必须通过管理员认可的账号迁移/重置流程后才能登录。

## 生产部署

1. 在服务器创建专用运行用户和独立数据库账号，禁止使用 MySQL `root` 账号。
2. 复制 `.env.example` 为 `.env`，将真实密钥注入服务器密钥管理系统或受限文件，设置 `NODE_ENV=production`。
3. 将 `CORS_ORIGINS` 设置为实际前端 HTTPS 地址，将 `PUBLIC_BASE_URL` 设置为后端公网 HTTPS 地址。
4. 执行 `npm ci --omit=dev`，使用进程管理器启动 `npm start`，并将 Nginx/网关配置为 HTTPS 和反向代理。
5. 仅开放 80/443；MySQL、MongoDB、Redis 只允许后端服务器内网访问。
6. 定期轮换 `JWT_SECRET`、第三方 API 密钥、数据库密码和 `ADMIN_API_KEY`，并检查日志中不得出现请求体、令牌或密钥。

## 主要接口

| 方法 | 路径 | 说明 | 鉴权 |
| --- | --- | --- | --- |
| GET | `/health` | 健康检查 | 否 |
| POST | `/login` | 注册/登录并签发 JWT | 否 |
| POST | `/chatMessage` | 通义千问流式对话 | Bearer |
| POST | `/deepseekMessage` | DeepSeek 流式对话 | Bearer |
| POST | `/uploadFile` | 图片上传 | Bearer |
| GET | `/queryWeather` | 天气查询 | Bearer |
| POST | `/queryTrainTickets` | 火车票查询 | Bearer |
| GET | `/addGoods` | 商品导入 | Bearer + 管理员密钥 |

## 前端配置

进入前端仓库，复制 `.env.example` 为 `.env`，只配置 `VITE_API_BASE_URL`。前端构建不会携带任何 AI、数据库、阿里云或管理员密钥：

```bash
npm ci
npm run build
```
