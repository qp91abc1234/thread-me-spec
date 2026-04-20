# cc-spec-archive

## 中文（优先）

### 目标

归档当前激活 spec 所在目录，并清空激活状态。

---

### 输入

- 无参数

### 异常处理

- 若当前会话不存在激活 spec，则不执行归档操作
- 不扫描文件系统，不推断可归档目标
- 返回失败回执：`error`、`nextAction`

---

### 前置条件

- 当前会话存在激活 spec

---

### 执行规则

1. 仅操作当前激活 spec 对应的目录：
   - 不扫描或归档其他 `changes` 目录
   - 不进行批量归档

2. 将该目录从 `cc-spec/changes/` 剪切到 `cc-spec/archives/`

3. 若目标目录已存在：
   - 自动生成唯一名称（如追加 `-2`、`-3`）

4. 归档完成后清空当前会话激活 spec：
   - 将 `activeSpec` 设为 `null`
   - 明确告知当前会话：已无激活 spec

5. 归档目录视为只读冻结：
   - 不再用于后续 `cc-spec-add`
   - 不再用于后续 `cc-spec-apply`

---

### 回执

- 成功字段：
  - `archivedDir`
  - `activeSpec`
  - `result`

- 失败字段：
  - `error`
  - `nextAction`

---

### 返回规范

- 返回应为结构化字段，不包含额外解释性文本
- 字段命名必须一致，不得变更

- 成功：
  - `archivedDir`
  - `activeSpec`
  - `result`

- 失败：
  - `error`
  - `nextAction`

---

## English (Supplement)

Archive the active change directory and clear session active state.

### Rules

- Only operate on the active spec's directory
- Move from `cc-spec/changes` to `cc-spec/archives`
- If target exists, auto-rename with suffix (`-2`, `-3`)
- Clear active spec in session memory (`activeSpec = null`)
- Do not scan or batch process other directories
- Archived items are treated as read-only and excluded from future operations

### Output

- success:
  - `archivedDir`
  - `activeSpec`
  - `result`

- failure:
  - `error`
  - `nextAction`