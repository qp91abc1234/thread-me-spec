#!/usr/bin/env node
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { stdin as input, stdout as output } from "node:process";
import { fileURLToPath } from "node:url";
import { checkbox } from "@inquirer/prompts";

type CliFlags = {
  cursor: boolean;
  claude: boolean;
  help: boolean;
};

function parseFlags(argv: string[]): CliFlags {
  return {
    cursor: argv.includes("--cursor"),
    claude: argv.includes("--claude"),
    help: argv.includes("--help")
  };
}

function printHelp(): void {
  process.stdout.write(`cc-spec-init

用法:
  cc-spec-init [--cursor] [--claude]

说明:
  1) 初始化 cc-spec 目录结构:
     - cc-spec/archives
     - cc-spec/changes
     - cc-spec/config.yml
  2) 可选执行 skills 分发拷贝:
  - skills/<skill-name>/SKILL.md -> .cursor/skills/<skill-name>/SKILL.md
  - skills/<skill-name>/SKILL.md -> .claude/skills/<skill-name>/SKILL.md

补充交互:
  无参数且在终端交互模式下，会提示多选:
  - 空格: 选择/取消
  - 回车: 确认
`);
}

function printFailure(error: string, nextAction: string): never {
  process.stderr.write(
    `${JSON.stringify(
      {
        error,
        nextAction
      },
      null,
      2
    )}\n`
  );
  process.exit(1);
}

function toPosixPath(filePath: string): string {
  return filePath.replace(/\\/g, "/");
}

function resolveSkillSourceDir(cwd: string): string | null {
  const cliFile = fileURLToPath(import.meta.url);
  const cliDir = path.dirname(cliFile);

  // dist/bin/init.js -> ../../skills
  // src/bin/init.ts (dev runtime) -> ../../skills
  const candidates = [
    path.resolve(cliDir, "..", "..", "skills"),
    path.resolve(cliDir, "..", "skills"),
    path.join(cwd, "skills")
  ];

  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

function createSpecRoot(projectRoot: string): string[] {
  const specRoot = path.join(projectRoot, "cc-spec");
  const archivesDir = path.join(specRoot, "archives");
  const changesDir = path.join(specRoot, "changes");
  const configPath = path.join(specRoot, "config.yml");

  if (existsSync(specRoot)) {
    rmSync(specRoot, { recursive: true, force: true });
  }

  mkdirSync(archivesDir, { recursive: true });
  mkdirSync(changesDir, { recursive: true });
  writeFileSync(
    configPath,
    `# Minimal valid config
schema: spec-driven

# Optional global rules
rules:
  proposal:
    - Keep structure clear
`,
    "utf8"
  );

  return [
    toPosixPath(path.relative(projectRoot, specRoot)),
    toPosixPath(path.relative(projectRoot, archivesDir)),
    toPosixPath(path.relative(projectRoot, changesDir)),
    toPosixPath(path.relative(projectRoot, configPath))
  ];
}

function copySkills(
  projectRoot: string,
  sourceDir: string,
  targetRoot: ".cursor" | ".claude"
): string[] {
  const targetDir = path.join(projectRoot, targetRoot, "skills");
  mkdirSync(targetDir, { recursive: true });

  const copied: string[] = [];
  const entries = readdirSync(sourceDir, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) {
      continue;
    }
    const from = path.join(sourceDir, entry.name);
    const skillMainFile = path.join(from, "SKILL.md");
    if (!existsSync(skillMainFile)) {
      continue;
    }
    const to = path.join(targetDir, entry.name);
    cpSync(from, to, { recursive: true, force: true });
    copied.push(toPosixPath(path.relative(projectRoot, path.join(to, "SKILL.md"))));
  }
  return copied;
}

async function resolveDistributionTargets(
  initialFlags: CliFlags
): Promise<{ cursor: boolean; claude: boolean }> {
  if (initialFlags.cursor || initialFlags.claude) {
    return { cursor: initialFlags.cursor, claude: initialFlags.claude };
  }

  if (!input.isTTY || !output.isTTY) {
    return { cursor: false, claude: false };
  }
  const answers = await checkbox({
    message: "请选择 skills 分发目标（空格选择/取消，回车确认）",
    choices: [
      { name: "Cursor (.cursor/skills)", value: "cursor" },
      { name: "Claude (.claude/skills)", value: "claude" }
    ]
  });

  return {
    cursor: answers.includes("cursor"),
    claude: answers.includes("claude")
  };
}

async function run(): Promise<void> {
  const flags = parseFlags(process.argv.slice(2));
  if (flags.help) {
    printHelp();
    return;
  }

  const targets = await resolveDistributionTargets(flags);
  const projectRoot = process.cwd();
  const createdPaths: string[] = createSpecRoot(projectRoot);
  const distributedTo: string[] = [];

  if (targets.cursor || targets.claude) {
    const sourceDir = resolveSkillSourceDir(projectRoot);
    if (!sourceDir) {
      printFailure(
        "未找到可用的 skills 源目录。",
        "请确认 CLI 包内存在 skills/<skill-name>/SKILL.md，或当前目录存在同结构后重试。"
      );
    }

    if (targets.cursor) {
      createdPaths.push(...copySkills(projectRoot, sourceDir, ".cursor"));
      distributedTo.push(".cursor/skills");
    }
    if (targets.claude) {
      createdPaths.push(...copySkills(projectRoot, sourceDir, ".claude"));
      distributedTo.push(".claude/skills");
    }
  }

  process.stdout.write(
    `${JSON.stringify(
      {
        projectRoot,
        createdPaths,
        distributedTo
      },
      null,
      2
    )}\n`
  );
}

run().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown error";
  printFailure(message, "请检查输入参数并重试。");
});
