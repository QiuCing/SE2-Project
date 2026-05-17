# Campus 二手交易平台 API 接口规范

> 说明：为保证术语统一，本文档在接口层统一使用“商品”指代类图中的 Item；当需要映射课程“需求”表述时，仅在说明中进行对应。

## 1. 通用约定

### 1.1 基础约定

- Base URL：`/api/v1`
- 数据格式：请求与响应均使用 JSON
- 认证方式：登录成功后返回 JWT Token，后续接口通过请求头 `Authorization: Bearer <token>` 传递
- 时间格式：`yyyy-MM-dd HH:mm:ss`
- 分页约定：`page` 从 1 开始，`pageSize` 默认 10

### 1.4 参数校验原则
- 字符串字段需去除首尾空格后再校验。
- 价格字段必须大于 0。
- 分页参数 `page` 必须大于等于 1，`pageSize` 必须在 1 到 50 之间。
- 枚举字段必须使用文档中定义的取值范围。
- 需要认证的接口必须携带有效 Token，否则返回 `40101`。

### 1.2 通用响应结构

#### 成功响应
```json
{
  "code": 0,
  "message": "success",
  "data": {},
  "timestamp": "2026-05-14 10:00:00"
}
```

#### 失败响应
```json
{
  "code": 40001,
  "message": "参数校验失败",
  "data": null,
  "timestamp": "2026-05-14 10:00:00"
}
```

### 1.3 通用错误码定义

| 错误码 | 含义 | 说明 |
|---|---|---|
| 0 | 成功 | 请求处理成功 |
| 40001 | 参数校验失败 | 请求参数缺失、格式错误或不合法 |
| 40101 | 未登录或 Token 无效 | 需要重新登录 |
| 40301 | 无权限访问 | 当前用户无权执行该操作 |
| 40401 | 资源不存在 | 商品、订单、评论等资源不存在 |
| 40901 | 资源状态冲突 | 资源已被删除、售出、取消或状态不允许 |
| 40902 | 订单状态冲突 | 订单当前状态不支持该操作 |
| 42201 | 业务规则冲突 | 例如评价条件不满足、已评价过 |
| 50000 | 系统内部错误 | 服务端异常 |

---

## 2. 用户与认证接口

### 2.1 用户注册

**URL**：`POST /auth/register`

**说明**：用户使用用户名、邮箱、手机号和密码注册账号。

#### 请求参数

| 参数名 | 类型 | 必填 | 说明 |
|---|---|---|---|
| username | String | 是 | 用户名，唯一 |
| email | String | 是 | 邮箱，唯一 |
| phone | String | 是 | 手机号，唯一 |
| password | String | 是 | 密码，建议 8 位以上 |
| avatar | String | 否 | 头像 URL |

#### 参数校验规则
- `username` 长度 3 到 20，且只能包含字母、数字和下划线。
- `email` 必须符合邮箱格式。
- `phone` 必须符合手机号格式。
- `password` 长度不小于 8，且至少包含字母和数字。
- `avatar` 若传入，必须是合法 URL。

#### 请求示例
```json
{
  "username": "tom123",
  "email": "tom@example.com",
  "phone": "13800000000",
  "password": "12345678",
  "avatar": "https://cdn.example.com/avatar/tom.png"
}
```

#### 成功响应
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "userId": 1001,
    "username": "tom123",
    "status": "ACTIVE"
  },
  "timestamp": "2026-05-14 10:00:00"
}
```

#### 失败响应
```json
{
  "code": 40001,
  "message": "用户名或邮箱已存在",
  "data": null,
  "timestamp": "2026-05-14 10:00:00"
}
```

#### 可能的错误码
| 错误码 | 含义 |
|---|---|
| 40001 | 参数校验失败 |
| 40901 | 用户名、邮箱或手机号已存在 |
| 50000 | 系统内部错误 |

---

### 2.2 用户登录

**URL**：`POST /auth/login`

**说明**：用户使用用户名、邮箱或手机号与密码登录，返回 Token。

#### 请求参数

| 参数名 | 类型 | 必填 | 说明 |
|---|---|---|---|
| account | String | 是 | 用户名、邮箱或手机号 |
| password | String | 是 | 登录密码 |

#### 参数校验规则
- `account` 不能为空，长度不超过 50。
- `password` 不能为空，长度不超过 64。

#### 请求示例
```json
{
  "account": "tom123",
  "password": "12345678"
}
```

#### 成功响应
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "expiresIn": 7200,
    "user": {
      "id": 1001,
      "username": "tom123",
      "avatar": "https://cdn.example.com/avatar/tom.png",
      "status": "ACTIVE"
    }
  },
  "timestamp": "2026-05-14 10:00:00"
}
```

#### 失败响应
```json
{
  "code": 40101,
  "message": "账号或密码错误",
  "data": null,
  "timestamp": "2026-05-14 10:00:00"
}
```

#### 可能的错误码
| 错误码 | 含义 |
|---|---|
| 40001 | 参数校验失败 |
| 40101 | 账号或密码错误 |
| 50000 | 系统内部错误 |

---

## 3. 商品接口

> 说明：类图中对应实体为 Item。为与类图和接口语义保持一致，本文档统一使用“商品”表述。

### 3.1 发布需求（发布商品）

**URL**：`POST /items`

**说明**：卖家发布一条需求/商品信息。

> 需要认证：是

#### 请求头
| 参数名 | 类型 | 必填 | 说明 |
|---|---|---|---|
| Authorization | String | 是 | Bearer Token |

#### 请求参数

| 参数名 | 类型 | 必填 | 说明 |
|---|---|---|---|
| title | String | 是 | 标题 |
| description | String | 是 | 详情描述 |
| price | BigDecimal | 是 | 价格 |
| categoryId | Long | 是 | 分类 ID |
| condition | String | 是 | 商品成色，取值：NEW、LIKE_NEW、GOOD、FAIR |
| imageUrls | Array<String> | 否 | 商品图片 URL 列表 |

#### 参数校验规则
- `title` 长度 2 到 80。
- `description` 长度 10 到 2000。
- `price` 必须大于 0，且最多保留两位小数。
- `categoryId` 必须存在。
- `condition` 必须属于 `NEW`、`LIKE_NEW`、`GOOD`、`FAIR` 之一。
- `imageUrls` 最多 9 张，每个地址必须是合法 URL。

#### 请求示例
```json
{
  "title": "高等数学教材转让",
  "description": "九成新，适合下学期使用",
  "price": 28.00,
  "categoryId": 101,
  "condition": "LIKE_NEW",
  "imageUrls": [
    "https://cdn.example.com/item/1.png"
  ]
}
```

#### 成功响应
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "itemId": 2001,
    "status": "PUBLISHED",
    "createdAt": "2026-05-14 10:00:00"
  },
  "timestamp": "2026-05-14 10:00:00"
}
```

#### 失败响应
```json
{
  "code": 40001,
  "message": "标题、价格和分类不能为空",
  "data": null,
  "timestamp": "2026-05-14 10:00:00"
}
```

#### 可能的错误码
| 错误码 | 含义 |
|---|---|
| 40001 | 参数校验失败 |
| 40101 | 未登录或 Token 无效 |
| 40301 | 无权限发布 |
| 40901 | 分类不存在或商品状态非法 |
| 50000 | 系统内部错误 |

---

### 3.2 浏览需求列表（含筛选）

**URL**：`GET /items`

**说明**：分页查询商品/需求列表，支持条件筛选。

> 需要认证：否（公开接口）

#### 请求参数

| 参数名 | 类型 | 必填 | 说明 |
|---|---|---|---|
| keyword | String | 否 | 关键字 |
| categoryId | Long | 否 | 分类 ID |
| condition | String | 否 | 商品成色 |
| minPrice | BigDecimal | 否 | 最低价格 |
| maxPrice | BigDecimal | 否 | 最高价格 |
| status | String | 否 | 状态，默认 PUBLISHED |
| page | Integer | 否 | 页码，默认 1 |
| pageSize | Integer | 否 | 每页数量，默认 10 |
| sortBy | String | 否 | 排序字段，如 createdAt、price、viewCount |
| sortOrder | String | 否 | 排序方式，ASC 或 DESC |

#### 参数校验规则
- `keyword` 长度不超过 50。
- `minPrice`、`maxPrice` 必须大于等于 0，且 `minPrice <= maxPrice`。
- `page` >= 1，`pageSize` 在 1 到 50 之间。
- `sortBy` 仅允许 `createdAt`、`price`、`viewCount`、`favoriteCount`。
- `sortOrder` 仅允许 `ASC` 或 `DESC`。

#### 请求示例
`GET /items?keyword=教材&categoryId=101&page=1&pageSize=10&sortBy=createdAt&sortOrder=DESC`

#### 成功响应
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "page": 1,
    "pageSize": 10,
    "total": 32,
    "list": [
      {
        "id": 2001,
        "sellerId": 1001,
        "title": "高等数学教材转让",
        "description": "九成新，适合下学期使用",
        "price": 28.00,
        "categoryId": 101,
        "condition": "LIKE_NEW",
        "status": "PUBLISHED",
        "viewCount": 56,
        "favoriteCount": 8,
        "createdAt": "2026-05-14 10:00:00"
      }
    ]
  },
  "timestamp": "2026-05-14 10:00:00"
}
```

#### 失败响应
```json
{
  "code": 40001,
  "message": "分页参数不合法",
  "data": null,
  "timestamp": "2026-05-14 10:00:00"
}
```

#### 可能的错误码
| 错误码 | 含义 |
|---|---|
| 40001 | 参数校验失败 |
| 50000 | 系统内部错误 |

---

### 3.3 查看需求详情

**URL**：`GET /items/{itemId}`

**说明**：查询单个商品/需求详情。

> 需要认证：否（公开浏览，但不返回敏感信息）

#### 路径参数

| 参数名 | 类型 | 必填 | 说明 |
|---|---|---|---|
| itemId | Long | 是 | 商品 ID |

#### 成功响应
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": 2001,
    "sellerId": 1001,
    "title": "高等数学教材转让",
    "description": "九成新，适合下学期使用",
    "price": 28.00,
    "categoryId": 101,
    "condition": "LIKE_NEW",
    "status": "PUBLISHED",
    "images": [
      "https://cdn.example.com/item/1.png"
    ],
    "viewCount": 57,
    "favoriteCount": 8,
    "createdAt": "2026-05-14 10:00:00",
    "updatedAt": "2026-05-14 10:10:00"
  },
  "timestamp": "2026-05-14 10:00:00"
}
```

#### 失败响应
```json
{
  "code": 40401,
  "message": "商品不存在",
  "data": null,
  "timestamp": "2026-05-14 10:00:00"
}
```

#### 可能的错误码
| 错误码 | 含义 |
|---|---|
| 40401 | 商品不存在 |
| 40901 | 商品已删除、已售出或已下架 |
| 50000 | 系统内部错误 |

---

## 4. 订单接口

### 4.1 接单 / 创建订单

**URL**：`POST /orders`

**说明**：买家对某个已发布的商品发起订单，等价于课程要求中的“接单”。

> 需要认证：是

#### 请求头
| 参数名 | 类型 | 必填 | 说明 |
|---|---|---|---|
| Authorization | String | 是 | Bearer Token |

#### 请求参数

| 参数名 | 类型 | 必填 | 说明 |
|---|---|---|---|
| itemId | Long | 是 | 商品 ID |
| price | BigDecimal | 是 | 订单价格，通常与商品价格一致 |
| paymentMethod | String | 是 | 支付方式，WALLET、ALIPAY、WECHATPAY |

#### 参数校验规则
- `itemId` 必须对应状态为 `PUBLISHED` 的商品。
- `price` 必须大于 0，且与商品当前价格一致或在允许误差范围内。
- `paymentMethod` 必须属于 `WALLET`、`ALIPAY`、`WECHATPAY` 之一。

#### 请求示例
```json
{
  "itemId": 2001,
  "price": 28.00,
  "paymentMethod": "WALLET"
}
```

#### 成功响应
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "orderId": 3001,
    "status": "PENDING",
    "createdAt": "2026-05-14 10:20:00"
  },
  "timestamp": "2026-05-14 10:20:00"
}
```

#### 失败响应
```json
{
  "code": 40901,
  "message": "商品当前状态不允许下单",
  "data": null,
  "timestamp": "2026-05-14 10:20:00"
}
```

#### 可能的错误码
| 错误码 | 含义 |
|---|---|
| 40001 | 参数校验失败 |
| 40101 | 未登录或 Token 无效 |
| 40301 | 无权限下单 |
| 40401 | 商品不存在 |
| 40901 | 商品状态不允许下单 |
| 40902 | 重复下单或订单状态冲突 |
| 50000 | 系统内部错误 |

---

### 4.2 查看订单详情

**URL**：`GET /orders/{orderId}`

**说明**：查询订单基本信息、状态与相关消息。

> 需要认证：是

#### 请求头
| 参数名 | 类型 | 必填 | 说明 |
|---|---|---|---|
| Authorization | String | 是 | Bearer Token |

#### 路径参数

| 参数名 | 类型 | 必填 | 说明 |
|---|---|---|---|
| orderId | Long | 是 | 订单 ID |

#### 权限说明
- 仅订单买家、卖家或具备管理员权限的用户可查看。
- 未授权用户访问应返回 `40301`。

#### 成功响应
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": 3001,
    "itemId": 2001,
    "buyerId": 1002,
    "sellerId": 1001,
    "price": 28.00,
    "status": "PENDING",
    "messages": [
      {
        "id": 5001,
        "senderId": 1002,
        "content": "请问可以今天晚上交易吗？",
        "sentAt": "2026-05-14 10:25:00",
        "isRead": true
      }
    ],
    "createdAt": "2026-05-14 10:20:00",
    "updatedAt": "2026-05-14 10:25:00"
  },
  "timestamp": "2026-05-14 10:25:00"
}
```

#### 失败响应
```json
{
  "code": 40401,
  "message": "订单不存在",
  "data": null,
  "timestamp": "2026-05-14 10:25:00"
}
```

#### 可能的错误码
| 错误码 | 含义 |
|---|---|
| 40001 | 参数校验失败 |
| 40101 | 未登录或 Token 无效 |
| 40301 | 无权限查看该订单 |
| 40401 | 订单不存在 |
| 50000 | 系统内部错误 |

---

### 4.3 发送订单消息

**URL**：`POST /orders/{orderId}/messages`

**说明**：订单双方进行沟通，发送文字消息。

> 需要认证：是

#### 请求头
| 参数名 | 类型 | 必填 | 说明 |
|---|---|---|---|
| Authorization | String | 是 | Bearer Token |

#### 请求参数

| 参数名 | 类型 | 必填 | 说明 |
|---|---|---|---|
| content | String | 是 | 消息内容 |

#### 参数校验规则
- `content` 不能为空，长度 1 到 1000。
- 只有订单买家和卖家可以发送消息。

#### 成功响应
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "messageId": 5002,
    "orderId": 3001,
    "sentAt": "2026-05-14 10:30:00"
  },
  "timestamp": "2026-05-14 10:30:00"
}
```

#### 失败响应
```json
{
  "code": 40301,
  "message": "无权限操作该订单",
  "data": null,
  "timestamp": "2026-05-14 10:30:00"
}
```

#### 可能的错误码
| 错误码 | 含义 |
|---|---|
| 40001 | 参数校验失败 |
| 40101 | 未登录或 Token 无效 |
| 40301 | 无权限操作该订单 |
| 40401 | 订单不存在 |
| 40902 | 订单状态不允许发送消息 |
| 50000 | 系统内部错误 |

---

## 5. 评价接口

### 5.1 提交评价

**URL**：`POST /reviews`

**说明**：订单完成后，买卖双方提交评价。

> 需要认证：是

#### 请求头
| 参数名 | 类型 | 必填 | 说明 |
|---|---|---|---|
| Authorization | String | 是 | Bearer Token |

#### 请求参数

| 参数名 | 类型 | 必填 | 说明 |
|---|---|---|---|
| orderId | Long | 是 | 订单 ID |
| reviewedId | Long | 是 | 被评价用户 ID |
| rating | Integer | 是 | 评分，1-5 |
| content | String | 否 | 评价内容 |
| imageUrls | Array<String> | 否 | 评价图片 |

#### 参数校验规则
- `orderId` 必须存在且状态为 `COMPLETED`。
- `reviewedId` 必须是该订单的另一方用户。
- `rating` 必须在 1 到 5 之间。
- `content` 长度不超过 500。
- `imageUrls` 最多 3 张。

#### 请求示例
```json
{
  "orderId": 3001,
  "reviewedId": 1001,
  "rating": 5,
  "content": "交易很顺利，沟通也很及时。",
  "imageUrls": []
}
```

#### 成功响应
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "reviewId": 9001,
    "createdAt": "2026-05-14 11:00:00"
  },
  "timestamp": "2026-05-14 11:00:00"
}
```

#### 失败响应
```json
{
  "code": 42201,
  "message": "订单未完成，不能提交评价",
  "data": null,
  "timestamp": "2026-05-14 11:00:00"
}
```

#### 可能的错误码
| 错误码 | 含义 |
|---|---|
| 40001 | 参数校验失败 |
| 40101 | 未登录或 Token 无效 |
| 40301 | 无权限评价该订单 |
| 40401 | 订单不存在 |
| 40902 | 订单状态不允许评价 |
| 42201 | 已评价过或业务条件不满足 |
| 50000 | 系统内部错误 |

---

### 5.2 查询评价列表

**URL**：`GET /reviews`

**说明**：查询某个商品或某个用户相关评价。

> 需要认证：否（公开查询，但可按隐私策略脱敏）

#### 请求参数

| 参数名 | 类型 | 必填 | 说明 |
|---|---|---|---|
| orderId | Long | 否 | 订单 ID |
| reviewedId | Long | 否 | 被评价用户 ID |
| page | Integer | 否 | 页码 |
| pageSize | Integer | 否 | 每页数量 |

#### 参数校验规则
- `page` >= 1，`pageSize` 在 1 到 50 之间。
- `orderId` 与 `reviewedId` 至少传一个。

#### 成功响应
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "page": 1,
    "pageSize": 10,
    "total": 1,
    "list": [
      {
        "id": 9001,
        "orderId": 3001,
        "reviewerId": 1002,
        "reviewedId": 1001,
        "rating": 5,
        "content": "交易很顺利，沟通也很及时。",
        "createdAt": "2026-05-14 11:00:00"
      }
    ]
  },
  "timestamp": "2026-05-14 11:00:00"
}
```

#### 可能的错误码
| 错误码 | 含义 |
|---|---|
| 40001 | 参数校验失败 |
| 50000 | 系统内部错误 |

---

## 6. 与类图实体的映射说明

| 类图实体 | API 对应接口 |
|---|---|
| User | 用户注册、用户登录 |
| UserProfile | 用户资料相关扩展接口，可在后续增加 |
| Category | 发布需求时的分类选择、浏览需求筛选 |
| Item | 发布需求、浏览需求列表、查看需求详情 |
| ItemImage | 发布需求时的图片上传 |
| Order | 接单、查看订单详情、订单消息 |
| OrderMessage | 订单沟通接口 |
| Payment | 接单时的支付方式与支付状态处理 |
| Review | 提交评价、查询评价列表 |
| Notification | 订单状态变更通知、评价通知 |
| Report | 后续可扩展举报接口 |

---

## 7. 接口设计补充说明
- 所有需要登录的接口必须携带 Token。
- 商品状态为 DRAFT 时不可被其他用户下单。
- 商品状态为 SOLD 或 REMOVED 时，不允许继续接单。
- 评价接口仅允许订单完成后调用一次，重复提交应返回业务错误码。
- 订单消息接口应保证发送者必须是该订单的买家或卖家。
- 手机号、密码等敏感字段不应直接出现在响应中。
- 所有涉及用户隐私和订单详情的接口，应按照最小权限原则返回数据。
