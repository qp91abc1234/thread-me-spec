#!/usr/bin/env node
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { stdin as input, stdout as output } from "node:process";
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
  - skills/* -> .cursor/skills/*
  - skills/* -> .claude/skills/*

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

function copySkills(projectRoot: string, targetRoot: ".cursor" | ".claude"): string[] {
  const sourceDir = path.join(projectRoot, "skills");
  const targetDir = path.join(projectRoot, targetRoot, "skills");
  mkdirSync(targetDir, { recursive: true });

  const copied: string[] = [];
  for (const fileName of readdirSync(sourceDir)) {
    const from = path.join(sourceDir, fileName);
    const to = path.join(targetDir, fileName);
    cpSync(from, to, { recursive: true, force: true });
    copied.push(toPosixPath(path.relative(projectRoot, to)));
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
    const sourceDir = path.join(projectRoot, "skills");
    if (!existsSync(sourceDir)) {
      printFailure("未找到 skills 目录。", "请确认当前目录存在 skills/*.md 后重试。");
    }

    if (targets.cursor) {
      createdPaths.push(...copySkills(projectRoot, ".cursor"));
      distributedTo.push(".cursor/skills");
    }
    if (targets.claude) {
      createdPaths.push(...copySkills(projectRoot, ".claude"));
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
