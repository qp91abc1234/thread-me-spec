# cc-spec-apply

## 中文（优先）

### 目标

按当前激活 spec 执行实现，并写回 `changelog.md`。

### 输入

- 无必填参数。

### 前置条件

- 当前会话存在激活 spec。

### 输入源

- 激活 spec 文件
- 同目录 `changelog.md`（存在时作为上下文参考）

### 执行原则

1. 以激活 spec 为主需求源。
2. `changelog` 仅用于上下文参考，不作为新需求来源。
3. 默认按成功推进。
4. 若失败则重试；重试仍失败则记录阻塞并等待用户反馈后再次执行。

### 写回规则

完成后将以下信息写入 `changelog.md`（不存在则创建）：
- 需求摘要
- 核心操作
- 结果状态

### 回执

- 成功字段：`activeSpec`、`changeDir`、`changelogUpdated`、`result`
- 失败字段：`activeSpec`、`result`、`blockReason`、`nextAction`

## English (Supplement)

Execute implementation based on the active spec and update changelog.

- Active spec is the source of truth.
- Changelog is context only.
- Retry on failure, then record blocked status if still failing.
