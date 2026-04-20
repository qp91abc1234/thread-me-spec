# cc-spec-apply

## 中文（优先）

### 目标

按当前激活 spec 执行实现，并写回 changelog.md。

---

### 输入

- 无必填参数

### 异常处理

- 若当前会话不存在激活 spec，则不执行任何实现或写回操作
- 不扫描文件系统，不推断可执行 spec
- 返回失败回执：activeSpec=null、result=blocked、nextAction

---

### 前置条件

- 当前会话存在激活 spec

---

### 输入源

- 当前会话上下文（session memory）中的激活 spec
- 激活 spec 对应的文件内容
- 同目录 changelog.md（存在时作为上下文参考）

---

### 执行规则

- cc-spec-apply 仅执行当前激活 spec 中明确描述的实现内容
- 不修改当前激活 spec 文件本身
- 不根据 changelog.md 扩展新需求
- 不执行未在 spec 中明确描述的额外优化或重构

---

### 执行原则

1. 以激活 spec 为主需求源
2. changelog.md 仅用于上下文参考，不作为新需求来源
3. 默认按成功推进
4. 若执行失败，允许基于同一 spec 自动重试 1 次
5. 若重试仍失败，则停止继续执行：
   - 记录阻塞信息到 changelog.md
   - 返回失败回执
   - 等待用户反馈后再次执行

---

### 反馈与修正机制

- cc-spec-apply 支持同一 spec 的多轮执行与收敛：

  - 首次执行：
    - 按激活 spec 进行实现
    - 创建一条 changelog 记录

  - 若用户对执行结果提供反馈（如效果不符合预期）：
    - 视为当前 spec 的继续修正，而非新需求
    - 不新建 add spec
    - 不新增 changelog 记录

- 后续执行规则：

  - 基于当前激活 spec 与用户反馈继续调整实现
  - 每次执行均视为对当前任务的收敛过程
  - 直到结果状态为 success

- changelog 更新规则：

  - 默认定位最新的一条记录（当前执行记录）
  - 对该记录进行覆盖更新，而不是新增记录
  - 更新内容包括：
    - 核心操作
    - 结果状态

- 结果状态定义：

  - success：已满足 spec 目标
  - failed：执行失败但可继续修正
  - blocked：存在阻塞，需用户进一步输入

- 判断规则：

  - 若用户反馈未改变原始需求目标，则继续使用当前 spec 执行
  - 若需求范围发生变化，则应使用 cc-spec-add 新增 spec

---

### 上下文装载策略（Token 优化）

- 默认优先使用当前会话上下文中的激活 spec 与最新执行状态
- 若当前上下文已足以支持继续执行，则不重复读取完整 spec 或 changelog.md

- 若模型无法确认以下信息，则回退读取文件：
  - 当前激活 spec 的核心目标
  - 当前执行所处阶段
  - 最新一轮执行结果

- 回退读取规则：

  - 仅读取最小必要内容
  - 避免重复加载无关 spec 或历史 changelog

- 禁止行为：

  - 不默认每次重新读取完整 spec
  - 不默认每次重新读取完整 changelog

---

### 写回规则

完成后将以下信息写入 changelog.md（不存在则创建）：

格式如下：

## <timestamp> - <spec-name>

- 需求摘要：...
- 核心操作：...
- 结果状态：success | failed | blocked

---

### 回执

- 成功字段：
  - activeSpec
  - changeDir
  - changelogUpdated
  - result

- 失败字段：
  - activeSpec
  - result
  - blockReason
  - nextAction

---

### 返回规范

- 返回应为结构化字段，不包含额外解释性文本
- 字段命名必须一致，不得变更

- 成功：
  - activeSpec
  - changeDir
  - changelogUpdated
  - result=success

- 失败（可重试失败）：
  - activeSpec
  - result=failed

- 阻塞：
  - activeSpec
  - result=blocked
  - blockReason
  - nextAction

---

## English (Supplement)

Execute implementation based on the active spec and update changelog.

### Rules

- Only use active spec from session memory as the source of truth
- Do not modify spec file
- Do not expand requirements beyond spec
- changelog.md is context only

### Execution

- Retry once on failure
- If still failing, mark as blocked and wait for user input

### Feedback Loop

- Continue refining within the same spec until success
- Do not create new changelog entries during refinement
- Always update the latest changelog entry

### Context Strategy

- Prefer using in-memory context
- Fallback to file reading only when necessary
- Load minimal required context only

### Changelog

Append or update structured record:

## <timestamp> - <spec-name>

- Summary: ...
- Actions: ...
- Result: success | failed | blocked

### Output

- success:
  - activeSpec
  - changeDir
  - changelogUpdated
  - result=success

- failed:
  - activeSpec
  - result=failed

- blocked:
  - activeSpec
  - result=blocked
  - blockReason
  - nextAction