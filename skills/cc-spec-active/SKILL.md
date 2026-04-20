# cc-spec-active

## 中文（优先）

### 目标

查询当前会话激活 spec。

---

### 输入

- 无参数

---

### 执行规则

- 仅从当前会话上下文（session memory）读取激活 spec
- 不扫描文件系统，不进行推断或猜测

---

### 执行结果

- 有激活：
  - 返回 `activeSpec`
  - 返回 `changeDir`

- 无激活：
  - 返回 `activeSpec=null`
  - 返回 `nextAction`，提示用户执行：
    - `cc-spec-new <需求描述>` 创建新 spec
    - 或 `cc-spec-use <spec>` 激活已有 spec

---

### 返回规范

- 返回应为结构化字段，不包含额外解释性文本
- 字段命名必须一致，不得变更

- 有激活：
  - `activeSpec`
  - `changeDir`

- 无激活：
  - `activeSpec=null`
  - `nextAction`

---

## English (Supplement)

Return current active spec from session memory.

### Rules

- Only read from session memory
- Do not scan filesystem or infer state

### Output

- If active:
  - `activeSpec`
  - `changeDir`

- If not active:
  - `activeSpec=null`
  - `nextAction` (suggest using `cc-spec-new` or `cc-spec-use`)