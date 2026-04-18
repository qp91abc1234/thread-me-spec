# 轻量版 Spec 驱动开发工作流（提案）

## 需求

做一个轻量版、基于 spec 文档驱动的开发工作流；项目打包后作为 npm 包使用。

## 目录与状态约定

### 1. 初始化目录：`cc-spec`

在项目根目录执行初始化命令后，生成：

```text
cc-spec/
├── archives/               # 归档（只读冻结）
├── changes/                # 变更内容
│   └── <slug>/             # 每个需求一个目录
│       ├── <slug>.md       # 主 spec（四大块）
│       ├── add_<slug>.md   # 增量 spec（四大块）
│       └── changelog.md    # 执行记录（上下文与结果）
└── config.yml              # 全局配置
```

### 2. 激活 spec 状态

- 激活 spec 采用“会话记忆（session memory）”。
- 不强制持久化到全局文件。
- 会话重开后状态可能丢失，可通过 `cc-spec-use` 重新指定。

## 初始化规则（Init）

### 初始化命令（Node CLI）

- **执行位置**：项目根目录。
- **已存在策略**：存在即清理，再创建/拷贝（自用初始版优先简化）。
- **skills 源目录结构**：
  - `skills/<skill-name>/SKILL.md`
- **skills 分发（可多选）**：
  - Cursor -> `.cursor/skills/<skill-name>/SKILL.md`
  - Claude -> `.claude/skills/<skill-name>/SKILL.md`
- **成功回执字段**：`projectRoot`、`createdPaths`、`distributedTo`
- **失败回执字段**：`error`、`nextAction`

## Skill 契约（逐项）

### 1. `cc-spec-new <需求描述>`

- **输入**：`<需求描述>` 必填。
- **前置条件**：`cc-spec/` 已存在。
- **命名规则**：
  - 根据描述归纳英文 kebab-case（slug）。
  - 若重名则重新生成，直到唯一。
- **创建内容**：
  - `cc-spec/changes/<slug>/`
  - `cc-spec/changes/<slug>/<slug>.md`
  - 模板四大块：需求、上下文、约束、测试
- **激活行为**：创建后自动激活 `<slug>.md`。
- **成功回执字段**：`activeSpec`、`changeDir`、`createdFiles`
- **失败回执字段**：`error`、`nextAction`

### 2. `cc-spec-add <需求描述>`

- **输入**：`<需求描述>` 必填。
- **前置条件**：当前会话存在激活 spec。
- **命名规则**：与 `cc-spec-new` 一致；重名则重新生成直到唯一。
- **创建内容**：
  - 在当前激活 spec 所在目录新增 `add_<slug>.md`
  - 模板四大块：需求、上下文、约束、测试
- **激活行为**：创建后自动激活该 `add` 文件。
- **无激活处理**：友好提醒先 `cc-spec-new` 或 `cc-spec-use`。
- **成功回执字段**：`activeSpec`、`changeDir`、`createdFiles`
- **失败回执字段**：`error`、`nextAction`

### 3. `cc-spec-apply`

- **输入**：无必填参数，默认作用于当前激活 spec。
- **前置条件**：当前会话存在激活 spec。
- **执行输入源**：激活 spec + 同目录 `changelog.md`（若存在）。
- **执行原则**：
  - 以激活 spec 为准执行；
  - `changelog` 仅作改动上下文参考，不作为新需求源。
- **执行结果**：
  - 默认按成功推进；
  - 若失败则重试，仍失败则反馈阻塞并写入 `changelog.md`；
  - 用户反馈后可再次执行。
- **写回规则**：完成后将“需求摘要 + 核心操作 + 结果状态”写入 `changelog.md`（不存在则创建）。
- **成功回执字段**：`activeSpec`、`changeDir`、`changelogUpdated`、`result`
- **失败回执字段**：`activeSpec`、`result`、`blockReason`、`nextAction`

### 4. `cc-spec-use <spec-name|file-path>`

- **输入**：必填，支持两种形式：
  - `spec-name`（如 `user-login` 或 `user-login.md`）
  - `file-path`（支持拖拽文件到命令后）
- **解析规则**：
  - 传路径时优先按真实路径解析；
  - 目标必须位于 `cc-spec/changes/` 下；
  - 传名称时优先精确匹配文件名（含/不含 `.md`）。
- **切换行为**：命中后激活该 spec。
- **不存在处理**：不切换，给出失败提示。
- **成功回执字段**：`activeSpec`、`changeDir`、`matchedBy`
- **失败回执字段**：`error`、`nextAction`

### 5. `cc-spec-active`

- **输入**：无参数。
- **行为**：返回当前会话激活 spec。
- **有激活回执**：`activeSpec`、`changeDir`
- **无激活回执**：`activeSpec=null`、`nextAction`

### 6. `cc-spec-archive`

- **输入**：无参数。
- **前置条件**：当前会话存在激活 spec。
- **归档动作**：将激活 spec 所在目录从 `cc-spec/changes/` 剪切到 `cc-spec/archives/`。
- **归档语义**：归档后只读冻结，不再用于后续 `add/apply`。
- **归档后状态**：清空当前会话激活 spec。
- **同名冲突**：当前版本暂不考虑。
- **成功回执字段**：`archivedDir`、`activeSpec`、`result`
- **失败回执字段**：`error`、`nextAction`

## `config.yml` 最小示例（可解析）

```yaml
# Minimal valid config
schema: spec-driven

# Optional global context shown to agent
context: |
  Tech stack: Node.js + TypeScript

# Optional global rules
rules:
  proposal:
    - Keep structure clear
```

## 上下文

- 技术栈：Node.js + TypeScript

## 约束

- 当前项目目录：
  - `spec/`：用于驱动项目开发的 spec 文档
  - `skills/`：要分发的 skills 目录（结构为 `skills/<skill-name>/SKILL.md`）

## 测试（本提案需求验收）

> 说明：本节用于验证“cc-spec 工作流”这个需求本身是否可用。  
> 每个具体需求的测试，应写在对应 spec/add 文件内的 `## 测试` 小节，两者不混用。

- 初始化后能正确生成 `cc-spec/` 目录结构，并按选择分发到 `.cursor/skills/<skill-name>/SKILL.md` 与/或 `.claude/skills/<skill-name>/SKILL.md`。
- `cc-spec-new` / `cc-spec-add` 能基于描述生成唯一英文 slug，并正确切换激活 spec。
- `cc-spec-use` 同时支持 `spec-name` 与拖拽 `file-path`，且只允许 `cc-spec/changes/` 下目标被激活。
- `cc-spec-apply` 在成功时写入 `changelog`，失败时重试或记录阻塞并等待用户反馈后可再次执行。
- `cc-spec-archive` 能将目标目录剪切到 `archives/`，并在归档后清空激活状态且进入只读冻结语义。
