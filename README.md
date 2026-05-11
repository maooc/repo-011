# 退货与质量不良品闭环处理系统 (MVP)

一个基于 NestJS + TypeORM + PostgreSQL 的退货处理系统，实现了经销商提交退货、仓库收货、质检判定、客服选择处置并关闭的核心闭环流程。

## 技术栈

- **Node.js**: 20+
- **NestJS**: 10.x
- **TypeORM**: 0.3.x
- **PostgreSQL**: 15
- **JWT**: 认证
- **RBAC**: 角色权限控制

## 功能特性

### 核心闭环流程 (5步)
1. **经销商提交退货申请** - 创建退货单，状态变为 `submitted`
2. **仓库登记收货** - 登记收货信息，状态变为 `received`
3. **质检员提交质检结论** - 提交质检结果，状态变为 `inspected`
4. **客服选择处置方式** - 选择退款/换货/维修，状态变为 `resolved`
5. **客服关闭退货单** - 关闭退货单，状态变为 `closed`

### 企业级特性
- **分支状态机**: 严格控制状态流转和角色权限，不同状态只允许对应角色操作
- **序列号防重复**: 同一序列号在未关闭前不能再次创建退货申请（数据库约束 + 业务校验双重保护）

### 数据表 (6张)
| 表名 | 说明 |
|------|------|
| `users` | 用户表 |
| `return_requests` | 退货申请表 |
| `receiving_records` | 收货记录表 |
| `inspection_records` | 质检记录表 |
| `resolution_records` | 处置记录表 |
| `audit_logs` | 审计日志表 |

### 状态定义
| 状态 | 说明 |
|------|------|
| `submitted` | 已提交 |
| `received` | 已收货 |
| `inspected` | 已质检 |
| `resolved` | 已处置 |
| `closed` | 已关闭 |
| `rejected` | 已拒绝 |

### 角色定义 (RBAC)
| 角色 | 权限 |
|------|------|
| `dealer` (经销商) | 创建退货申请，查看自己的申请 |
| `warehouse` (仓库员) | 登记收货，拒绝申请 |
| `inspector` (质检员) | 提交质检结论 |
| `customer_service` (客服) | 选择处置方式，关闭退货单，拒绝申请 |
| `admin` (管理员) | 拥有所有权限 |

## Docker 启动（推荐）

**只需一条命令，自动完成：PostgreSQL 启动 → 建表 → 种子数据 → 启动应用**

```bash
docker build -t return-defect-quality-closure-system .
docker run -d --name docker-question-011 -p 18011:3000 return-defect-quality-closure-system
```

启动后会自动执行：
1. 启动容器内 PostgreSQL 数据库
2. 等待数据库就绪
3. 运行 TypeORM migration 建表
4. 运行种子数据创建测试账户
5. 启动 NestJS 应用

访问 API:
```
http://127.0.0.1:18011/api
```

查看日志:
```bash
docker logs -f docker-question-011
```

停止容器:
```bash
docker rm -f docker-question-011
```

## 测试账户

种子数据已预创建以下账户：

| 用户名 | 密码 | 角色 | 说明 |
|--------|------|------|------|
| `admin` | `admin123` | admin | 系统管理员 |
| `dealer` | `dealer123` | dealer | 经销商 |
| `warehouse` | `warehouse123` | warehouse | 仓库管理员 |
| `inspector` | `inspector123` | inspector | 质检员 |
| `cs` | `cs123` | customer_service | 客服 |

## API 接口示例

### 1. 登录
```bash
curl -X POST http://127.0.0.1:18011/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "dealer",
    "password": "dealer123"
  }'
```

响应:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "username": "dealer",
    "name": "张三 - 经销商",
    "role": "dealer",
    "email": "dealer@example.com"
  }
}
```

### 2. 获取当前用户信息
```bash
curl -X GET http://127.0.0.1:18011/api/users/me \
  -H "Authorization: Bearer <access_token>"
```

### 3. 经销商创建退货申请
```bash
curl -X POST http://127.0.0.1:18011/api/return-requests \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <dealer_token>" \
  -d '{
    "serialNo": "SN-2024-001",
    "productName": "智能手表 Pro",
    "productSku": "PROD-001",
    "reasonDescription": "屏幕显示异常，有亮线",
    "quantity": 1,
    "dealerName": "北京经销商A",
    "dealerContact": "13800138000"
  }'
```

### 4. 查看退货申请列表
```bash
curl -X GET "http://127.0.0.1:18011/api/return-requests?page=1&limit=10" \
  -H "Authorization: Bearer <token>"
```

### 5. 查看退货申请详情
```bash
curl -X GET http://127.0.0.1:18011/api/return-requests/<id> \
  -H "Authorization: Bearer <token>"
```

### 6. 仓库登记收货
```bash
curl -X POST http://127.0.0.1:18011/api/return-requests/<id>/receive \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <warehouse_token>" \
  -d '{
    "warehouseLocation": "A区-12号货架",
    "quantity": 1,
    "conditionNotes": "外包装完好，内部设备外观无明显损坏"
  }'
```

### 7. 质检员提交质检结论
```bash
curl -X POST http://127.0.0.1:18011/api/return-requests/<id>/inspect \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <inspector_token>" \
  -d '{
    "result": "quality_issue",
    "defectDescription": "屏幕排线接触不良导致显示异常",
    "inspectionNotes": "经检测，确认为产品质量问题，建议维修或换货",
    "inspectionReportUrl": null
  }'
```

> `result` 可选值: `quality_issue` (质量问题), `user_damage` (用户损坏), `no_issue` (无问题)

### 8. 客服选择处置方式
```bash
curl -X POST http://127.0.0.1:18011/api/return-requests/<id>/resolve \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <cs_token>" \
  -d '{
    "type": "refund",
    "amount": 2999.00,
    "resolutionNotes": "根据质检结果，同意全额退款"
  }'
```

> `type` 可选值: `refund` (退款), `replacement` (换货), `repair` (维修)

### 9. 客服关闭退货单
```bash
curl -X POST http://127.0.0.1:18011/api/return-requests/<id>/close \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <cs_token>" \
  -d '{
    "closeNotes": "退款已处理完成，用户确认收到款项"
  }'
```

### 10. 拒绝退货申请
```bash
curl -X POST http://127.0.0.1:18011/api/return-requests/<id>/reject \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <warehouse_token>" \
  -d '{
    "rejectReason": "产品已过保修期，无法受理退货申请"
  }'
```

### 11. 查看可执行的状态转换
```bash
curl -X GET http://127.0.0.1:18011/api/return-requests/<id>/transitions \
  -H "Authorization: Bearer <token>"
```

### 12. 查看审计日志
```bash
curl -X GET "http://127.0.0.1:18011/api/audit-logs?page=1&limit=20" \
  -H "Authorization: Bearer <admin_token>"
```

## 验收步骤

### 步骤 1: 经销商创建退货申请
1. 使用 `dealer` / `dealer123` 登录获取 token
2. 调用创建退货申请接口，使用序列号 `SN-TEST-001`
3. 验证返回的状态为 `submitted`

### 步骤 2: 同序列号重复创建失败
1. 使用同一序列号 `SN-TEST-001` 再次创建退货申请
2. 验证返回 409 Conflict 错误，提示序列号已存在未关闭的申请

### 步骤 3: 仓库收货后质检
1. 使用 `warehouse` / `warehouse123` 登录
2. 调用收货登记接口，验证状态变为 `received`
3. 使用 `inspector` / `inspector123` 登录
4. 调用质检提交接口，验证状态变为 `inspected`

### 步骤 4: 客服选择处置并关闭
1. 使用 `cs` / `cs123` 登录
2. 调用处置接口，选择 `refund` 类型
3. 验证状态变为 `resolved`
4. 调用关闭接口，验证状态变为 `closed`

### 步骤 5: 非授权角色操作被拒
1. 使用 `dealer` 账号尝试调用收货接口
2. 验证返回 403 Forbidden 错误

## 状态流转图

```
submitted
    │
    ├── warehouse ──→ received
    │                      │
    │                      └── inspector ──→ inspected
    │                                              │
    │                                              ├── customer_service ──→ resolved
    │                                              │                            │
    │                                              │                            └── customer_service ──→ closed
    │                                              │
    │                                              └── customer_service ──→ rejected
    │
    └── warehouse/customer_service ──→ rejected
```

## 状态机规则

| 当前状态 | 目标状态 | 允许角色 |
|----------|----------|----------|
| submitted | received | warehouse, admin |
| submitted | rejected | warehouse, customer_service, admin |
| received | inspected | inspector, admin |
| inspected | resolved | customer_service, admin |
| inspected | rejected | customer_service, admin |
| resolved | closed | customer_service, admin |

## 序列号防重复机制

系统采用**双重保护**防止同一序列号重复创建未关闭的退货申请：

1. **数据库唯一约束**: `return_requests` 表有 `UQ_serial_no_status` 唯一约束
2. **业务逻辑校验**: 创建申请前检查是否存在 `submitted/received/inspected/resolved` 状态的申请

## 许可证

UNLICENSED
