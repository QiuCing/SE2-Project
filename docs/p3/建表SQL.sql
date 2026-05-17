CREATE DATABASE IF NOT EXISTS campushub
    DEFAULT CHARACTER SET utf8mb4
    DEFAULT COLLATE utf8mb4_unicode_ci;

USE campushub;


-- 用户表
CREATE TABLE `user` (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    username    VARCHAR(50)  NOT NULL,
    email       VARCHAR(100) NOT NULL,
    phone       VARBINARY(255) NOT NULL COMMENT 'AES-256加密存储',
    password    VARCHAR(255) NOT NULL COMMENT 'BCrypt哈希',
    avatar      VARCHAR(500) DEFAULT NULL,
    status      VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE' COMMENT 'ACTIVE/INACTIVE/BANNED',
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE INDEX uk_username (username),
    UNIQUE INDEX uk_email (email),
    INDEX idx_status (status)
) ENGINE=InnoDB COMMENT='用户表';

-- 用户资料表 (1:1 user)
CREATE TABLE user_profile (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id     BIGINT       NOT NULL,
    nickname    VARCHAR(50)  DEFAULT NULL,
    real_name   VARCHAR(50)  DEFAULT NULL,
    gender      VARCHAR(10)  DEFAULT 'UNKNOWN' COMMENT 'MALE/FEMALE/UNKNOWN',
    school      VARCHAR(100) DEFAULT NULL,
    student_no  VARBINARY(255) DEFAULT NULL COMMENT '学号加密存储',
    bio         TEXT         DEFAULT NULL,
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE INDEX uk_user_id (user_id),
    INDEX idx_student_no (student_no),
    CONSTRAINT fk_profile_user FOREIGN KEY (user_id) REFERENCES `user`(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='用户资料表';

-- 用户角色表 (N:1 user)
CREATE TABLE user_role (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id     BIGINT       NOT NULL,
    role        VARCHAR(20)  NOT NULL DEFAULT 'STUDENT' COMMENT 'STUDENT/ADMIN/MODERATOR',
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE INDEX uk_user_role (user_id, role),
    CONSTRAINT fk_role_user FOREIGN KEY (user_id) REFERENCES `user`(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='用户角色表';


-- 商品分类表 (自引用树形结构)
CREATE TABLE category (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(50)  NOT NULL,
    parent_id   BIGINT       DEFAULT NULL COMMENT '父级分类ID，NULL表示根分类',
    sort_order  INT          NOT NULL DEFAULT 0,
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_parent_id (parent_id),
    CONSTRAINT fk_category_parent FOREIGN KEY (parent_id) REFERENCES category(id) ON DELETE SET NULL
) ENGINE=InnoDB COMMENT='商品分类表';

-- 商品表
CREATE TABLE item (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    seller_id       BIGINT         NOT NULL,
    title           VARCHAR(200)   NOT NULL,
    description     TEXT           DEFAULT NULL,
    price           DECIMAL(10,2)  NOT NULL,
    category_id     BIGINT         DEFAULT NULL,
    `condition`     VARCHAR(20)    NOT NULL DEFAULT 'GOOD' COMMENT 'NEW/LIKE_NEW/GOOD/FAIR',
    status          VARCHAR(20)    NOT NULL DEFAULT 'DRAFT' COMMENT 'DRAFT/PUBLISHED/SOLD/REMOVED',
    view_count      INT            NOT NULL DEFAULT 0,
    favorite_count  INT            NOT NULL DEFAULT 0,
    created_at      DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_seller_id (seller_id),
    INDEX idx_category_id (category_id),
    INDEX idx_status (status),
    INDEX idx_category_status (category_id, status),
    FULLTEXT INDEX ft_title (title),
    CONSTRAINT fk_item_seller FOREIGN KEY (seller_id) REFERENCES `user`(id) ON DELETE CASCADE,
    CONSTRAINT fk_item_category FOREIGN KEY (category_id) REFERENCES category(id) ON DELETE SET NULL
) ENGINE=InnoDB COMMENT='商品表';

-- 商品图片表
CREATE TABLE item_image (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    item_id     BIGINT       NOT NULL,
    url         VARCHAR(500) NOT NULL,
    sort_order  INT          NOT NULL DEFAULT 0,
    INDEX idx_item_id (item_id),
    INDEX idx_item_sort (item_id, sort_order),
    CONSTRAINT fk_item_image_item FOREIGN KEY (item_id) REFERENCES item(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='商品图片表';

-- 订单表
CREATE TABLE `order` (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    item_id     BIGINT         NOT NULL,
    buyer_id    BIGINT         NOT NULL,
    seller_id   BIGINT         NOT NULL,
    price       DECIMAL(10,2)  NOT NULL,
    status      VARCHAR(20)    NOT NULL DEFAULT 'PENDING' COMMENT 'PENDING/PAID/SHIPPED/COMPLETED/CANCELLED/REFUNDED',
    created_at  DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_item_id (item_id),
    INDEX idx_buyer_id (buyer_id),
    INDEX idx_seller_id (seller_id),
    INDEX idx_status (status),
    INDEX idx_buyer_status (buyer_id, status),
    INDEX idx_seller_status (seller_id, status),
    CONSTRAINT fk_order_item FOREIGN KEY (item_id) REFERENCES item(id) ON DELETE RESTRICT,
    CONSTRAINT fk_order_buyer FOREIGN KEY (buyer_id) REFERENCES `user`(id) ON DELETE RESTRICT,
    CONSTRAINT fk_order_seller FOREIGN KEY (seller_id) REFERENCES `user`(id) ON DELETE RESTRICT
) ENGINE=InnoDB COMMENT='订单表';

-- 订单消息表
CREATE TABLE order_message (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id    BIGINT       NOT NULL,
    sender_id   BIGINT       NOT NULL,
    content     TEXT         NOT NULL,
    sent_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    is_read     TINYINT(1)   NOT NULL DEFAULT 0,
    INDEX idx_order_id (order_id),
    INDEX idx_order_sent (order_id, sent_at),
    CONSTRAINT fk_ordermsg_order FOREIGN KEY (order_id) REFERENCES `order`(id) ON DELETE CASCADE,
    CONSTRAINT fk_ordermsg_sender FOREIGN KEY (sender_id) REFERENCES `user`(id) ON DELETE RESTRICT
) ENGINE=InnoDB COMMENT='订单消息表';

-- 支付表 (1:1 order)
CREATE TABLE payment (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id    BIGINT         NOT NULL,
    payment_no  VARCHAR(64)    NOT NULL,
    amount      DECIMAL(10,2)  NOT NULL,
    method      VARCHAR(20)    NOT NULL COMMENT 'WALLET/ALIPAY/WECHATPAY',
    status      VARCHAR(20)    NOT NULL DEFAULT 'UNPAID' COMMENT 'UNPAID/PAID/REFUNDED/FAILED',
    paid_at     DATETIME       DEFAULT NULL,
    UNIQUE INDEX uk_order_id (order_id),
    UNIQUE INDEX uk_payment_no (payment_no),
    CONSTRAINT fk_payment_order FOREIGN KEY (order_id) REFERENCES `order`(id) ON DELETE RESTRICT
) ENGINE=InnoDB COMMENT='支付表';



-- 评价表
CREATE TABLE review (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id    BIGINT       NOT NULL,
    reviewer_id BIGINT       NOT NULL,
    reviewed_id BIGINT       NOT NULL,
    rating      INT          NOT NULL COMMENT '评分范围1-5',
    content     TEXT         DEFAULT NULL,
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE INDEX uk_order_id (order_id),
    INDEX idx_reviewer_id (reviewer_id),
    INDEX idx_reviewed_id (reviewed_id),
    CONSTRAINT fk_review_order FOREIGN KEY (order_id) REFERENCES `order`(id) ON DELETE RESTRICT,
    CONSTRAINT fk_review_reviewer FOREIGN KEY (reviewer_id) REFERENCES `user`(id) ON DELETE RESTRICT,
    CONSTRAINT fk_review_reviewed FOREIGN KEY (reviewed_id) REFERENCES `user`(id) ON DELETE RESTRICT,
    CONSTRAINT chk_rating CHECK (rating >= 1 AND rating <= 5)
) ENGINE=InnoDB COMMENT='评价表';

-- 评价图片表
CREATE TABLE review_image (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    review_id   BIGINT       NOT NULL,
    url         VARCHAR(500) NOT NULL,
    INDEX idx_review_id (review_id),
    CONSTRAINT fk_reviewimg_review FOREIGN KEY (review_id) REFERENCES review(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='评价图片表';

-- 收藏表 (M:N user-item)
CREATE TABLE favorite (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id     BIGINT       NOT NULL,
    item_id     BIGINT       NOT NULL,
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE INDEX uk_user_item (user_id, item_id),
    INDEX idx_item_id (item_id),
    CONSTRAINT fk_fav_user FOREIGN KEY (user_id) REFERENCES `user`(id) ON DELETE CASCADE,
    CONSTRAINT fk_fav_item FOREIGN KEY (item_id) REFERENCES item(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='收藏表';


CREATE TABLE notification (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id     BIGINT       NOT NULL,
    type        VARCHAR(20)  NOT NULL COMMENT 'ORDER/MESSAGE/SYSTEM/PROMOTION',
    title       VARCHAR(200) NOT NULL,
    content     TEXT         DEFAULT NULL,
    is_recent   TINYINT(1)   NOT NULL DEFAULT 1,
    is_read     TINYINT(1)   NOT NULL DEFAULT 0,
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_user_unread (user_id, is_read, created_at),
    CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES `user`(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='通知表';


-- 任务表
CREATE TABLE task (
    id                BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id          BIGINT         DEFAULT NULL COMMENT '关联订单，可为空(独立任务)',
    requester_id      BIGINT         NOT NULL,
    runner_id         BIGINT         DEFAULT NULL COMMENT '接单后才赋值',
    type              VARCHAR(20)    NOT NULL COMMENT 'PICKUP/DELIVERY',
    pickup_address    VARCHAR(500)   NOT NULL,
    delivery_address  VARCHAR(500)   NOT NULL,
    distance          DECIMAL(8,2)   DEFAULT NULL COMMENT '距离(km)',
    status            VARCHAR(20)    NOT NULL DEFAULT 'PENDING' COMMENT 'PENDING/ACCEPTED/PICKED_UP/DELIVERING/COMPLETED/CANCELLED',
    created_at        DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_order_id (order_id),
    INDEX idx_requester_id (requester_id),
    INDEX idx_runner_id (runner_id),
    INDEX idx_status (status),
    INDEX idx_runner_status (runner_id, status),
    CONSTRAINT fk_task_order FOREIGN KEY (order_id) REFERENCES `order`(id) ON DELETE SET NULL,
    CONSTRAINT fk_task_requester FOREIGN KEY (requester_id) REFERENCES `user`(id) ON DELETE RESTRICT,
    CONSTRAINT fk_task_runner FOREIGN KEY (runner_id) REFERENCES `user`(id) ON DELETE RESTRICT
) ENGINE=InnoDB COMMENT='跑腿任务表';

-- 任务消息表
CREATE TABLE task_message (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    task_id     BIGINT       NOT NULL,
    sender_id   BIGINT       NOT NULL,
    content     TEXT         NOT NULL,
    sent_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    is_read     TINYINT(1)   NOT NULL DEFAULT 0,
    INDEX idx_task_id (task_id),
    INDEX idx_task_sent (task_id, sent_at),
    CONSTRAINT fk_taskmsg_task FOREIGN KEY (task_id) REFERENCES task(id) ON DELETE CASCADE,
    CONSTRAINT fk_taskmsg_sender FOREIGN KEY (sender_id) REFERENCES `user`(id) ON DELETE RESTRICT
) ENGINE=InnoDB COMMENT='任务消息表';

-- 任务轨迹表
CREATE TABLE task_tracking (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    task_id     BIGINT         NOT NULL,
    location    VARCHAR(500)   DEFAULT NULL,
    latitude    DECIMAL(10,7)  DEFAULT NULL COMMENT '纬度',
    longitude   DECIMAL(10,7)  DEFAULT NULL COMMENT '经度',
    remark      VARCHAR(500)   DEFAULT NULL,
    created_at  DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_task_id (task_id),
    INDEX idx_task_time (task_id, created_at),
    CONSTRAINT fk_tracking_task FOREIGN KEY (task_id) REFERENCES task(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='任务轨迹表';



-- 管理员表
CREATE TABLE admin_user (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    username    VARCHAR(50)  NOT NULL,
    password    VARCHAR(255) NOT NULL COMMENT 'BCrypt哈希',
    name        VARCHAR(50)  NOT NULL,
    role        VARCHAR(20)  NOT NULL DEFAULT 'ADMIN' COMMENT 'SUPER_ADMIN/ADMIN/MODERATOR',
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE INDEX uk_admin_username (username)
) ENGINE=InnoDB COMMENT='管理员表';

-- 系统日志表
CREATE TABLE system_log (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    admin_id    BIGINT       NOT NULL,
    operation   VARCHAR(100) NOT NULL,
    target      VARCHAR(200) DEFAULT NULL,
    content     TEXT         DEFAULT NULL,
    ip          VARCHAR(45)  DEFAULT NULL COMMENT '支持IPv6',
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_admin_id (admin_id),
    INDEX idx_created_at (created_at),
    CONSTRAINT fk_log_admin FOREIGN KEY (admin_id) REFERENCES admin_user(id) ON DELETE RESTRICT
) ENGINE=InnoDB COMMENT='系统日志表';

-- 举报表
CREATE TABLE report (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    reporter_id BIGINT       NOT NULL,
    target_id   BIGINT       NOT NULL,
    target_type VARCHAR(20)  NOT NULL COMMENT 'item/user/order/review',
    reason      TEXT         NOT NULL,
    status      VARCHAR(20)  NOT NULL DEFAULT 'PENDING' COMMENT 'PENDING/PROCESSING/RESOLVED/REJECTED',
    handler_id  BIGINT       DEFAULT NULL COMMENT '处理该举报的管理员',
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_reporter_id (reporter_id),
    INDEX idx_status (status),
    INDEX idx_handler_id (handler_id),
    CONSTRAINT fk_report_reporter FOREIGN KEY (reporter_id) REFERENCES `user`(id) ON DELETE RESTRICT,
    CONSTRAINT fk_report_handler FOREIGN KEY (handler_id) REFERENCES admin_user(id) ON DELETE SET NULL
) ENGINE=InnoDB COMMENT='举报表';


-- 密码: admin123 (BCrypt哈希, 部署时替换为实际哈希值)
INSERT INTO admin_user (username, password, name, role) VALUES
('super_admin', '$2a$10$placeholder_hash_replace_before_deploy', '系统管理员', 'SUPER_ADMIN');

-- 团队开发账号 (4人全员最高权限)
CREATE USER IF NOT EXISTS 'member1'@'%' IDENTIFIED BY 'pwd_m1_2026';
CREATE USER IF NOT EXISTS 'member2'@'%' IDENTIFIED BY 'pwd_m2_2026';
CREATE USER IF NOT EXISTS 'member3'@'%' IDENTIFIED BY 'pwd_m3_2026';
CREATE USER IF NOT EXISTS 'member4'@'%' IDENTIFIED BY 'pwd_m4_2026';

GRANT ALL PRIVILEGES ON campushub.* TO 'member1'@'%';
GRANT ALL PRIVILEGES ON campushub.* TO 'member2'@'%';
GRANT ALL PRIVILEGES ON campushub.* TO 'member3'@'%';
GRANT ALL PRIVILEGES ON campushub.* TO 'member4'@'%';

FLUSH PRIVILEGES;
