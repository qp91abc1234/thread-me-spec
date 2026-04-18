# cc-spec-archive

## 中文（优先）

### 目标

归档当前激活 spec 所在目录，并清空激活状态。

### 输入

- 无参数。

### 前置条件

- 当前会话存在激活 spec。

### 执行规则

1. 将激活 spec 所在目录从 `cc-spec/changes/` 剪切到 `cc-spec/archives/`。
2. 归档完成后清空当前会话激活 spec。
3. 归档目录视为只读冻结，不再用于后续 `add/apply`。

### 回执

- 成功字段：`archivedDir`、`activeSpec`、`result`
- 失败字段：`error`、`nextAction`

## English (Supplement)

Archive the active change directory and clear session active state.

- Move from `cc-spec/changes` to `cc-spec/archives`.
- Archived items are treated as frozen/read-only.
