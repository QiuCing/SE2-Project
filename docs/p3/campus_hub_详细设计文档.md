# CampusHub 校园二手交易平台详细设计文档

## 1. 系统概述

CampusHub 是面向校园用户的二手交易和任务管理平台，主要功能模块包括：
- 用户与认证模块  
- 商品管理模块  
- 交易管理模块  
- 互动与评价模块  
- 通知系统模块  
- 跑腿任务模块  
- 系统管理模块  

系统遵循 SOLID 原则设计，同时在数据库设计中兼顾性能、扩展性与安全性，采用 MySQL 8.0+，UTF8MB4 字符集，InnoDB 引擎。

---

## 2. UML 类设计

### 2.1 用户与认证模块

| 类 | 属性 | 方法 |
|---|---|---|
| User | id, username, email, phone, password, avatar, status, createdAt, updatedAt | register(), login(), updateProfile() |
| UserProfile | id, userId, nickname, realName, gender, school, studentNo, bio, createdAt, updatedAt | update(), verifyStudent() |
| UserRole | id, userId, role, createdAt | - |
| 枚举 RoleType | STUDENT, ADMIN, MODERATOR | - |

### 2.2 商品管理模块

| 类 | 属性 | 方法 |
|---|---|---|
| Category | id, name, parentId, sortOrder, createdAt, updatedAt | add(), update(), delete(), list() |
| Item | id, sellerId, title, description, price, categoryId, condition, status, viewCount, favoriteCount, createdAt, updatedAt | publish(), update(), delete(), markSold() |
| ItemImage | id, itemId, url, sortOrder | add(), remove(), list() |
| 枚举 ItemStatus | DRAFT, PUBLISHED, SOLD, REMOVED | - |
| 枚举 ConditionType | NEW, LIKE_NEW, GOOD, FAIR | - |

### 2.3 交易管理模块

| 类 | 属性 | 方法 |
|---|---|---|
| Order | id, itemId, buyerId, sellerId, price, status, createdAt, updatedAt | create(), cancel(), confirmReceived() |
| OrderMessage | id, orderId, senderId, content, sentAt, isRead | send(), markAsRead() |
| Payment | id, orderId, paymentNo, amount, method, status, paidAt | pay(), refund() |
| 枚举 PaymentMethod | WALLET, ALIPAY, WECHATPAY | - |
| 枚举 OrderStatus | PENDING, PAID, SHIPPED, COMPLETED, CANCELLED, REFUNDED | - |
| 枚举 PaymentStatus | UNPAID, PAID, REFUNDED, FAILED | - |

### 2.4 互动与评价模块

| 类 | 属性 | 方法 |
|---|---|---|
| Review | id, orderId, reviewerId, reviewedId, rating, content, createdAt, updatedAt | submit(), update() |
| ReviewImage | id, reviewId, url | - |
| Favorite | id, userId, itemId, createdAt | add() |

### 2.5 通知系统模块

| 类 | 属性 | 方法 |
|---|---|---|
| Notification | id, userId, type, title, content, isRecent, isRead, createdAt | markAsRead() |
| 枚举 NotificationType | ORDER, MESSAGE, SYSTEM, PROMOTION | - |

### 2.6 跑腿任务模块

| 类 | 属性 | 方法 |
|---|---|---|
| Task | id, orderId, requesterId, runnerId, type, pickupAddress, deliveryAddress, distance, status, createdAt, updatedAt | - |
| TaskMessage | id, taskId, senderId, content, sentAt, isRead | send(), markAsRead() |
| TaskTracking | id, taskId, location, latitude, longitude, remark, createdAt | addTrackingPoint(), list() |
| 枚举 TaskType | PICKUP, DELIVERY | - |
| 枚举 TaskStatus | PENDING, ACCEPTED, PICKED_UP, DELIVERING, COMPLETED, CANCELLED | - |

### 2.7 系统管理模块

| 类 | 属性 | 方法 |
|---|---|---|
| AdminUser | id, username, password, name, role, createdAt | login() |
| SystemLog | id, adminId, operation, target, content, ip, createdAt | log() |
| Report | id, reporterId, targetId, targetType, reason, status, handlerId, createdAt, updatedAt | handle() |
| 枚举 AdminRole | SUPER_ADMIN, ADMIN, MODERATOR | - |
| 枚举 ReportStatus | PENDING, PROCESSING, RESOLVED, REJECTED | - |

---

## 3. 数据库设计

### 3.1 表结构概览

- 数据库：MySQL 8.0+  
- 字符集：UTF8MB4  
- 引擎：InnoDB  
- 范式：3NF，部分反范式用于性能优化（item.viewCount/favoriteCount、review.reviewedId）

### 3.2 ER 图与关系

- 用户与认证模块：user 1:1 user_profile, 1:N user_role  
- 商品模块：category 自引用，category 1:N item, item 1:N item_image, user N:M favorite  
- 交易模块：item 1:N order, order 1:1 payment, order 1:N order_message, order 1:N review  
- 跑腿模块：order 1:N task, task 1:N task_message, task 1:N task_tracking  
- 系统管理模块：admin_user 1:N system_log, admin_user 1:N report, user 1:N report  

### 3.3 安全与加密策略

- 密码：BCrypt  
- 手机号/学号：AES-256-CBC，可逆加密  
- SQL 注入防护：参数化查询  
- 敏感日志脱敏、最小权限访问、HTTPS 传输

### 3.4 索引与性能优化

- 外键索引、联合索引、FULLTEXT（商品标题与描述）  
- 高频查询优化：item.idx_category_status, order.idx_buyer_status, task.idx_runner_status 等  
- 消息、通知、GPS 轨迹表按时间归档

---

## 4. API 接口设计

### 4.1 用户与认证

- POST `/auth/register` 用户注册  
- POST `/auth/login` 用户登录，返回 JWT Token

### 4.2 商品接口

- POST `/items` 发布商品/需求  
- GET `/items` 浏览列表（支持分页、筛选、排序）  
- GET `/items/{itemId}` 查看详情

### 4.3 订单接口

- POST `/orders` 创建订单  
- GET `/orders/{orderId}` 查看订单  
- POST `/orders/{orderId}/messages` 发送订单消息

### 4.4 评价接口

- POST `/reviews` 提交评价  
- GET `/reviews` 查询评价列表

### 4.5 映射到类图实体

| API 接口 | 对应实体 |
|---|---|
| 用户注册/登录 | User, UserProfile |
| 发布/浏览商品 | Item, ItemImage, Category |
| 创建订单、消息 | Order, OrderMessage, Payment |
| 提交评价、查看 | Review, ReviewImage, Favorite |
| 通知 | Notification |
| 任务 | Task, TaskMessage, TaskTracking |
| 系统管理 | AdminUser, SystemLog, Report |

---

## 5. SOLID 原则分析与优化方案

| 原则 | 检查问题 | 是否违反 | 说明 | 修正方案 |
|------|-----------|-----------|------|---------|
| S - 单一职责 | 类是否承担过多职责 | 部分违反 | User 类、Item 类包含数据与业务方法 | 拆分服务层，如 UserService, ItemService |
| O - 开闭原则 | 新增需求是否修改已有代码 | 部分违反 | 枚举类型新增值可能修改逻辑 | 使用策略模式或工厂模式处理不同类型 |
| L - 里氏替换 | 子类是否可替换父类 | 符合 | - | - |
| I - 接口隔离 | 接口是否太大 | N/A | 类图未明确接口 | 设计服务接口时应拆分功能 |
| D - 依赖倒转 | 高层是否依赖低层具体实现 | 部分违反 | Order、Payment 直接依赖枚举实现 | 使用接口抽象高层依赖，如 IPaymentProcessor |

---

## 6. 总结

- 系统模块划分清晰，实体类与服务分离建议明确  
- 数据库遵循 3NF 并结合性能优化的受控反范式设计  
- API 接口覆盖所有核心操作，并与类图实体一一映射  
- SOLID 原则部分需通过服务层拆分与策略模式进一步优化  
- 安全策略充分考虑敏感数据加密、日志脱敏、访问权限

---

此文档可作为开发、数据库设计与接口实现的完整参考手册，支持后续迭代与扩展。

