# CampusHub 数据库 ER 图

## 全局 ER 图

```mermaid
erDiagram
    user ||--|| user_profile : "1:1"
    user ||--o{ user_role : "1:N"
    user ||--o{ item : "seller"
    user ||--o{ order : "buyer"
    user ||--o{ review : "reviewer"
    user ||--o{ review : "reviewed"
    user ||--o{ favorite : ""
    user ||--o{ notification : ""
    user ||--o{ task : "requester"
    user ||--o{ task : "runner"
    user ||--o{ order_message : "sender"
    user ||--o{ task_message : "sender"
    user ||--o{ report : "reporter"
    category ||--o{ item : "category"
    category ||--o{ category : "parent"
    item ||--o{ item_image : "1:N"
    item ||--o{ order : ""
    item ||--o{ favorite : ""
    order ||--|| payment : "1:1"
    order ||--o{ order_message : "1:N"
    order ||--o{ review : "1:N"
    order ||--o{ task : "1:N"
    review ||--o{ review_image : "1:N"
    task ||--o{ task_message : "1:N"
    task ||--o{ task_tracking : "1:N"
    admin_user ||--o{ system_log : "1:N"
    admin_user ||--o{ report : "handler"

    user {
        bigint id PK "用户ID"
        varchar username UK "用户名"
        varchar email UK "邮箱"
        varchar phone "电话(加密)"
        varchar password "密码(BCrypt哈希)"
        varchar avatar "头像URL"
        varchar status "ACTIVE/INACTIVE/BANNED"
        datetime created_at "创建时间"
        datetime updated_at "更新时间"
    }

    user_profile {
        bigint id PK "资料ID"
        bigint user_id UK,FK "用户ID"
        varchar nickname "昵称"
        varchar real_name "真实姓名"
        varchar gender "MALE/FEMALE/UNKNOWN"
        varchar school "学校"
        varchar student_no "学号(加密)"
        text bio "简介"
        datetime created_at "创建时间"
        datetime updated_at "更新时间"
    }

    user_role {
        bigint id PK "ID"
        bigint user_id FK "用户ID"
        varchar role "STUDENT/ADMIN/MODERATOR"
        datetime created_at "创建时间"
    }

    category {
        bigint id PK "分类ID"
        varchar name "分类名称"
        bigint parent_id FK "父级分类ID"
        int sort_order "排序"
        datetime created_at "创建时间"
        datetime updated_at "更新时间"
    }

    item {
        bigint id PK "商品ID"
        bigint seller_id FK "卖家ID→user"
        varchar title "商品标题(MUL FULLTEXT)"
        text description "商品描述(MUL FULLTEXT)"
        decimal price "价格"
        bigint category_id FK "分类ID→category"
        varchar condition "NEW/LIKE_NEW/GOOD/FAIR"
        varchar status "DRAFT/PUBLISHED/SOLD/REMOVED"
        int view_count "浏览量[反范式]"
        int favorite_count "收藏量[反范式]"
        datetime created_at "创建时间"
        datetime updated_at "更新时间"
    }

    item_image {
        bigint id PK "图片ID"
        bigint item_id FK "商品ID→item"
        varchar url "图片URL"
        int sort_order "排序"
    }

    order {
        bigint id PK "订单ID"
        bigint item_id FK "商品ID→item"
        bigint buyer_id FK "买家ID→user"
        decimal price "成交价格"
        varchar status "PENDING/PAID/SHIPPED/COMPLETED/CANCELLED/REFUNDED"
        datetime created_at "创建时间"
        datetime updated_at "更新时间"
    }

    order_message {
        bigint id PK "消息ID"
        bigint order_id FK "订单ID→order"
        bigint sender_id FK "发送者ID→user"
        text content "消息内容"
        datetime sent_at "发送时间"
        tinyint is_read "是否已读"
    }

    payment {
        bigint id PK "支付ID"
        bigint order_id UK,FK "订单ID→order"
        varchar payment_no UK "支付单号"
        decimal amount "支付金额"
        varchar method "WALLET/ALIPAY/WECHATPAY"
        varchar status "UNPAID/PAID/REFUNDED/FAILED"
        datetime paid_at "支付时间"
    }

    review {
        bigint id PK "评价ID"
        bigint order_id FK "订单ID→order (与reviewer_id联合唯一)"
        bigint reviewer_id FK "评价者ID→user (与order_id联合唯一)"
        bigint reviewed_id FK "被评价者ID→user"
        int rating "评分1-5"
        text content "评价内容"
        datetime created_at "创建时间"
        datetime updated_at "更新时间"
    }

    review_image {
        bigint id PK "图片ID"
        bigint review_id FK "评价ID→review"
        varchar url "图片URL"
    }

    favorite {
        bigint id PK "收藏ID"
        bigint user_id FK "用户ID→user"
        bigint item_id FK "商品ID→item"
        datetime created_at "创建时间"
    }

    notification {
        bigint id PK "通知ID"
        bigint user_id FK "用户ID→user"
        varchar type "ORDER/MESSAGE/SYSTEM/PROMOTION"
        varchar title "通知标题"
        text content "通知内容"
        tinyint is_recent "是否最近"
        tinyint is_read "是否已读"
        datetime created_at "创建时间"
    }

    task {
        bigint id PK "任务ID"
        bigint order_id FK "关联订单ID→order"
        bigint requester_id FK "发起者ID→user"
        bigint runner_id FK "执行者ID→user"
        varchar type "PICKUP/DELIVERY"
        varchar pickup_address "取件地址"
        varchar delivery_address "配送地址"
        decimal distance "距离(km)"
        varchar status "PENDING/ACCEPTED/PICKED_UP/DELIVERING/COMPLETED/CANCELLED"
        datetime created_at "创建时间"
        datetime updated_at "更新时间"
    }

    task_message {
        bigint id PK "消息ID"
        bigint task_id FK "任务ID→task"
        bigint sender_id FK "发送者ID→user"
        text content "消息内容"
        datetime sent_at "发送时间"
        tinyint is_read "是否已读"
    }

    task_tracking {
        bigint id PK "轨迹ID"
        bigint task_id FK "任务ID→task"
        varchar location "位置描述"
        decimal latitude "纬度"
        decimal longitude "经度"
        varchar remark "备注"
        datetime created_at "创建时间"
    }

    admin_user {
        bigint id PK "管理员ID"
        varchar username UK "用户名"
        varchar password "密码(BCrypt哈希)"
        varchar name "姓名"
        varchar role "SUPER_ADMIN/ADMIN/MODERATOR"
        datetime created_at "创建时间"
    }

    system_log {
        bigint id PK "日志ID"
        bigint admin_id FK "管理员ID→admin_user"
        varchar operation "操作名称"
        varchar target "操作对象"
        text content "日志内容"
        varchar ip "IP地址"
        datetime created_at "创建时间"
    }

    report {
        bigint id PK "举报ID"
        bigint reporter_id FK "举报人ID→user"
        bigint target_id "被举报对象ID"
        varchar target_type "对象类型(item/user/order/review)"
        text reason "举报原因"
        varchar status "PENDING/PROCESSING/RESOLVED/REJECTED"
        bigint handler_id FK "处理人ID→admin_user"
        datetime created_at "创建时间"
        datetime updated_at "更新时间"
    }
```

## 关系汇总

| 父表 | 子表 | 关系 | 外键 |
|------|------|------|------|
| user | user_profile | 1:1 | user_id (UNIQUE) |
| user | user_role | 1:N | user_id |
| user | item | 1:N | seller_id |
| user | order | 1:N | buyer_id |
| user | review (评价者) | 1:N | reviewer_id |
| user | review (被评价者) | 1:N | reviewed_id |
| user | favorite | 1:N | user_id |
| user | notification | 1:N | user_id |
| user | task (发起者) | 1:N | requester_id |
| user | task (执行者) | 1:N | runner_id |
| user | order_message | 1:N | sender_id |
| user | task_message | 1:N | sender_id |
| user | report | 1:N | reporter_id |
| category | category | 1:N | parent_id (自引用) |
| category | item | 1:N | category_id |
| item | item_image | 1:N | item_id |
| item | order | 1:N | item_id |
| item | favorite | 1:N | item_id |
| order | payment | 1:1 | order_id (UNIQUE) |
| order | order_message | 1:N | order_id |
| order | review | 1:N | order_id |
| order | task | 1:N | order_id |
| review | review_image | 1:N | review_id |
| task | task_message | 1:N | task_id |
| task | task_tracking | 1:N | task_id |
| admin_user | system_log | 1:N | admin_id |
| admin_user | report | 1:N | handler_id |

## 模块划分

```
┌──────────────────────────────────────────────────────┐
│ 用户与认证模块                                        │
│  user ─── user_profile (1:1)                         │
│  user ─── user_role (1:N)                            │
├──────────────────────────────────────────────────────┤
│ 商品管理模块                                          │
│  category (自引用树形) ─── item (1:N)                 │
│  item ─── item_image (1:N)                           │
│  user ─── favorite ─── item (M:N)                    │
├──────────────────────────────────────────────────────┤
│ 交易管理模块                                          │
│  item ─── order (1:N)                                │
│  user ─── order (买家, 卖家通过item JOIN获取)          │
│  order ─── payment (1:1)                             │
│  order ─── order_message (1:N)                       │
├──────────────────────────────────────────────────────┤
│ 互动与评价模块                                        │
│  order ─── review (1:N)                              │
│  review ─── review_image (1:N)                       │
├──────────────────────────────────────────────────────┤
│ 通知系统模块                                          │
│  user ─── notification (1:N)                         │
├──────────────────────────────────────────────────────┤
│ 跑腿任务模块                                          │
│  order ─── task (1:N)                                │
│  task ─── task_message (1:N)                         │
│  task ─── task_tracking (1:N)                        │
├──────────────────────────────────────────────────────┤
│ 系统管理模块                                          │
│  admin_user ─── system_log (1:N)                     │
│  user ─── report (1:N)                               │
│  admin_user ─── report (处理)                         │
└──────────────────────────────────────────────────────┘
```
