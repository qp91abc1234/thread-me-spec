# cc-spec-active

## 中文（优先）

### 目标

查询当前会话激活 spec。

### 输入

- 无参数。

### 执行结果

- 有激活：返回 `activeSpec` 与 `changeDir`
- 无激活：返回 `activeSpec=null` 与 `nextAction`

## English (Supplement)

Return current active spec from session memory.

- If active: returns `activeSpec` and `changeDir`.
- If not active: returns `activeSpec=null` and guidance.
