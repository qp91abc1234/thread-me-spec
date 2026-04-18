# cc-spec-add

## 中文（优先）

### 目标

在当前激活 spec 所在目录内，新增增量 spec，并自动切换激活。

### 输入

- 必填：`<需求描述>`

### 前置条件

- 当前会话存在激活 spec。

### 执行规则

1. 从描述生成英文 `kebab-case` slug。
2. 文件名规则：`add_<slug>.md`，重名时自动生成唯一名称。
3. 在激活 spec 同目录创建新文件。
4. 内容使用四大块模板：
   - `## 需求`
   - `## 上下文`
   - `## 约束`
   - `## 测试`
5. 创建后自动激活新增的 `add_*.md`。
6. 若无激活 spec，提示先执行 `cc-spec-new` 或 `cc-spec-use`。

### 回执

- 成功字段：`activeSpec`、`changeDir`、`createdFiles`
- 失败字段：`error`、`nextAction`

## English (Supplement)

Add an incremental spec file under the current active change directory.

- File name pattern: `add_<slug>.md`.
- Uses the same four-section template.
- Activates the new add spec automatically.
