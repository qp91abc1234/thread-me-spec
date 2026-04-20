# cc-spec-new

## 中文（优先）

### 目标

根据需求描述创建一个新的主 spec，并自动激活。

---

### 输入

- 必填：`<需求描述>`

### 异常处理

- 若未提供 `<需求描述>`，则不创建任何目录或文件
- 提示用户补充需求描述
- 返回失败回执：`error`、`nextAction`

---

### 前置条件

- `cc-spec/` 已存在

---

### 执行规则

1. 根据描述生成英文 `kebab-case` slug：
   - 仅使用小写字母、数字、连字符 `-`
   - 去除中文、空格与特殊字符
   - 保留核心语义，长度尽量精简

2. 若 slug 重名，生成唯一名称：
   - 按 `-2`、`-3` 递增

3. 创建目录与文件：
   - `cc-spec/changes/<slug>/`
   - `cc-spec/changes/<slug>/<slug>.md`

4. 文件内容使用四大块模板：

   - `## 需求`：描述要实现的功能与目标
   - `## 上下文`：补充业务背景、已有系统或前置条件
   - `## 约束`：说明技术限制、规范或边界条件
   - `## 测试`：定义验收方式或验证步骤

5. 创建完成后激活该 `<slug>.md`：
   - 激活状态仅保存在当前会话上下文（session memory）
   - 不写入任何文件或持久化存储

---

### 补充规则

- 仅创建主 spec 文件 `<slug>.md`
- 不创建 `add_*.md`
- 不创建 `changelog.md`
- 不修改其他已有 spec

- 对于简单需求（如工具函数、小改动），各小节可简化为 1~2 行
- 不强制补充完整背景或复杂设计
- 优先保持简洁与可执行性，避免过度展开

---

### 回执

- 成功字段：`activeSpec`、`changeDir`、`createdFiles`
- 失败字段：`error`、`nextAction`

---

## English (Supplement)

Create a new primary spec from requirement text.

### Rules

- Generate a unique kebab-case slug
- Create `cc-spec/changes/<slug>/<slug>.md`
- Use four sections: Requirement / Context / Constraints / Tests
- Keep content concise for simple tasks
- Do not create additional files
- Store active spec only in session memory (no persistence)

### Output

- success: `activeSpec`, `changeDir`, `createdFiles`
- failure: `error`, `nextAction`