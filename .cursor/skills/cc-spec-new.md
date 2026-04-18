# cc-spec-new

## 中文（优先）

### 目标

根据需求描述创建一个新的主 spec，并自动激活。

### 输入

- 必填：`<需求描述>`

### 前置条件

- `cc-spec/` 已存在。

### 执行规则

1. 根据描述生成英文 `kebab-case` slug。
2. 若 slug 重名，继续生成唯一名称（如追加 `-2`、`-3`）。
3. 创建目录与文件：
   - `cc-spec/changes/<slug>/`
   - `cc-spec/changes/<slug>/<slug>.md`
4. 文件内容使用四大块模板：
   - `## 需求`
   - `## 上下文`
   - `## 约束`
   - `## 测试`
5. 创建完成后激活该 `<slug>.md`。

### 回执

- 成功字段：`activeSpec`、`changeDir`、`createdFiles`
- 失败字段：`error`、`nextAction`

## English (Supplement)

Create a new primary spec from requirement text.

- Generate unique kebab-case slug.
- Create `changes/<slug>/<slug>.md` with the four standard sections.
- Auto-activate the created spec file.
