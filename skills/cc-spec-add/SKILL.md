# cc-spec-add

## 中文（优先）

### 目标

在当前激活 spec 所在目录内，新增增量 spec，并自动切换激活。

---

### 输入

- 必填：`<需求描述>`

### 异常处理

- 若未提供 `<需求描述>`，则不创建任何文件
- 提示用户补充需求描述
- 返回失败回执：`error`、`nextAction`

---

### 前置条件

- 当前会话存在激活 spec

---

### 执行规则

1. 根据描述生成英文 `kebab-case` slug：
   - 仅使用小写字母、数字、连字符 `-`
   - 去除中文、空格与特殊字符
   - 保留核心语义，长度尽量精简

2. 文件名规则：`add_<slug>.md`

3. 若 slug 重名，生成唯一名称：
   - 按 `-2`、`-3` 递增

4. 在激活 spec 同目录创建文件：
   - `cc-spec/changes/<change>/<add_<slug>.md>`

5. 文件内容使用四大块模板：

   - `## 需求`：描述本次增量要实现的内容
   - `## 上下文`：补充与主 spec 的关系或背景
   - `## 约束`：说明本次改动的限制或影响范围
   - `## 测试`：定义本次改动的验证方式

6. 创建后自动激活新增的 `add_*.md`：
   - 激活状态仅保存在当前会话上下文（session memory）
   - 不写入任何文件或持久化存储

---

### 补充规则

- 仅创建 `add_<slug>.md` 文件
- 不修改主 spec（`<slug>.md`）
- 不创建 `changelog.md`
- 不修改其他已有 spec 文件

- 对于简单改动（如小功能、微调），各小节可简化为 1~2 行
- 不强制补充完整背景或复杂设计
- 优先保持简洁与可执行性，避免过度展开

---

### 回执

- 成功字段：`activeSpec`、`changeDir`、`createdFiles`
- 失败字段：`error`、`nextAction`

---

## English (Supplement)

Add an incremental spec file under the current active change directory.

### Rules

- Generate a unique kebab-case slug
- Create `add_<slug>.md` in the same directory as active spec
- Use four sections: Requirement / Context / Constraints / Tests
- Keep content concise for small changes
- Do not modify main spec or create extra files
- Store active spec only in session memory (no persistence)

### Output

- success: `activeSpec`, `changeDir`, `createdFiles`
- failure: `error`, `nextAction`