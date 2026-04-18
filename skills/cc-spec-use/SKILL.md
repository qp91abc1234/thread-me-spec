# cc-spec-use

## 中文（优先）

### 目标

切换当前会话中的激活 spec。

### 输入

- 必填：`<spec-name|file-path>`

### 解析规则

1. 若输入可解析为真实路径，优先按路径处理。
2. 路径目标必须位于 `cc-spec/changes/` 下。
3. 名称模式支持：
   - `user-login`
   - `user-login.md`
4. 名称匹配优先精确文件名匹配（含或不含 `.md`）。

### 执行结果

- 命中后切换激活 spec。
- 未命中时保持当前激活状态不变并返回失败提示。

### 回执

- 成功字段：`activeSpec`、`changeDir`、`matchedBy`
- 失败字段：`error`、`nextAction`

## English (Supplement)

Switch active spec by name or by file path.

- File path resolution takes priority.
- Only files under `cc-spec/changes` are allowed to be activated.
- Returns `matchedBy` as `spec-name` or `file-path`.
