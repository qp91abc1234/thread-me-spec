# cc-spec-use

## 中文（优先）

### 目标

切换当前会话中的激活 spec。

---

### 输入

- 必填：`<spec-name|file-path>`

### 异常处理

- 若未提供输入参数，则不进行任何切换操作
- 提示用户提供 `spec-name` 或 `file-path`
- 返回失败回执：`error`、`nextAction`

---

### 解析规则

1. 若输入可解析为真实路径，优先按路径处理：
   - 必须为 `.md` 文件
   - 且位于 `cc-spec/changes/` 目录下

2. 不允许激活：
   - 目录路径
   - `changelog.md`
   - 非 spec 文件

3. 名称模式支持：
   - `user-login`
   - `user-login.md`

4. 名称匹配优先精确文件名匹配（含或不含 `.md`）

---

### 执行规则

- 命中目标后，将其设为当前会话上下文中的激活 spec
- 激活状态仅保存在当前会话上下文（session memory）
- 不写入任何文件或持久化存储

---

### 执行结果

- 命中后切换激活 spec

- 未命中：
  - 保持当前激活状态不变
  - 返回失败回执：
    - `error`
    - `nextAction`，提示用户：
      - 检查 spec 名称是否正确
      - 或使用完整路径（file-path）
      - 或先通过 `cc-spec-new` 创建 spec

---

### 回执

- 成功字段：
  - `activeSpec`
  - `changeDir`
  - `matchedBy`，取值必须为：
    - `spec-name`
    - `file-path`

- 失败字段：
  - `error`
  - `nextAction`

---

## English (Supplement)

Switch active spec by name or by file path.

### Rules

- File path resolution takes priority
- Only `.md` spec files under `cc-spec/changes/` can be activated
- Do not activate directories, `changelog.md`, or non-spec files
- Store active spec only in session memory (no persistence)

### Output

- success:
  - `activeSpec`
  - `changeDir`
  - `matchedBy` = `spec-name` | `file-path`

- failure:
  - `error`
  - `nextAction`