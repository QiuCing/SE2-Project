# CampusHub 校园互助平台

南京大学《软件工程与计算 II》课程项目。团队从校园互助需求出发，实现了二手交易的商品浏览与筛选、信息发布、订单和评价页面。前端用 Vue 3、TypeScript 和 Pinia，接口按 `/api/v1` 组织。

**[打开前端源码](https://github.com/QiuCing/SE2-Project/tree/frontend-update/frontend)** · [查看页面实现](https://github.com/QiuCing/SE2-Project/tree/frontend-update/frontend/src/views) · [阅读接口规范](https://github.com/QiuCing/SE2-Project/blob/frontend-update/docs/p3/API接口规范文档.md)

## 从哪里开始

| 想看什么 | 入口 |
| --- | --- |
| 商品搜索、成色筛选、排序 | [首页](https://github.com/QiuCing/SE2-Project/blob/frontend-update/frontend/src/views/Home.vue) |
| 发布和编辑商品、查看订单与评价 | [商品页面](https://github.com/QiuCing/SE2-Project/tree/frontend-update/frontend/src/views/item) · [订单页面](https://github.com/QiuCing/SE2-Project/tree/frontend-update/frontend/src/views/order) · [评价页面](https://github.com/QiuCing/SE2-Project/tree/frontend-update/frontend/src/views/review) |
| 团队如何从调研走到实现 | [需求规格说明书](https://github.com/QiuCing/SE2-Project/blob/dev/SRS_Requry_Final.md) · [架构决策](https://github.com/QiuCing/SE2-Project/tree/frontend-update/docs/p2) · [详细设计与数据库](https://github.com/QiuCing/SE2-Project/tree/frontend-update/docs/p3) |

## 本地查看前端

使用 Node.js 20.19+（20.x）或 22.12 及以上版本。

```bash
git clone --branch frontend-update --single-branch https://github.com/QiuCing/SE2-Project.git
cd SE2-Project/frontend
npm ci
npm run dev
```

打开 `http://localhost:5173`。Vite 将 `/api` 请求转发到 `http://localhost:8080`，登录、商品数据和订单操作需要可用的后端接口。当前分支的 `backend/` 只有容器构建文件，部署结构可参见 [Docker Compose 配置](https://github.com/QiuCing/SE2-Project/blob/frontend-update/docker-compose.yml)。
