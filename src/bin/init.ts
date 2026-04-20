#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import chalk from "chalk";
import { Command } from "commander";
import { select } from "@inquirer/prompts";

type CliFlags = {
  cursor: boolean;
  claude: boolean;
};

function toPosixPath(filePath: string): string {
  return filePath.replace(/\\/g, "/");
}

/** 统一 JSON 序列化输出；error 会写入 stderr 并 exit(1) */
function print(kind: 'error' | 'log', payload: Record<string, unknown>) {
  const text = JSON.stringify(payload, null, 2);
  if (kind === "error") {
    console.error(text);
    process.exit(1);
  }
  console.log(text);
}

function parseFlags(): CliFlags {
  const program = new Command();
  program.configureOutput({
    writeErr: (str) => console.error(chalk.red(str))
  });
  program
    .name("cc-spec-init")
    .description("初始化 cc-spec 目录，并可分发 skills 到 Cursor / Claude")
    .option("--cursor", "分发 skills 到 .cursor/skills")
    .option("--claude", "分发 skills 到 .claude/skills")
    .helpOption("-h, --help", "显示帮助")
    .showHelpAfterError()
    .parse(process.argv);

  const options = program.opts<{ cursor?: boolean; claude?: boolean }>();
  return {
    cursor: Boolean(options.cursor),
    claude: Boolean(options.claude)
  };
}

function resolveSkillSourceDir(): string | null {
  const cliFile = fileURLToPath(import.meta.url);
  const cliDir = path.dirname(cliFile);

  // dist/bin/init.js -> ../../skills
  // src/bin/init.ts (dev runtime) -> ../../skills
  const candidates = [
    path.resolve(cliDir, "..", "..", "skills"),
    path.resolve(cliDir, "..", "skills")
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

async function resolveDistributionTargets(
  initialFlags: CliFlags
): Promise<{ cursor: boolean; claude: boolean }> {
  if (initialFlags.cursor || initialFlags.claude) {
    return { cursor: initialFlags.cursor, claude: initialFlags.claude };
  }

  const answer = await select<"cursor" | "claude" | "both">({
    message: "请选择 skills 分发目标",
    choices: [
      { name: "仅 Cursor (.cursor/skills)", value: "cursor" },
      { name: "仅 Claude (.claude/skills)", value: "claude" },
      { name: "Cursor + Claude", value: "both" }
    ],
    default: "both"
  });

  return {
    cursor: answer === "cursor" || answer === "both",
    claude: answer === "claude" || answer === "both"
  };
}

function createSpecRoot(projectRoot: string): string[] {
  const specRoot = path.join(projectRoot, "cc-spec");
  const archivesDir = path.join(specRoot, "archives");
  const changesDir = path.join(specRoot, "changes");
  const configPath = path.join(specRoot, "config.yml");

  if (fs.existsSync(specRoot)) {
    fs.rmSync(specRoot, { recursive: true, force: true });
  }

  fs.mkdirSync(archivesDir, { recursive: true });
  fs.mkdirSync(changesDir, { recursive: true });
  fs.writeFileSync(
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
  fs.mkdirSync(targetDir, { recursive: true });

  const copied: string[] = [];
  const entries = fs.readdirSync(sourceDir, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) {
      continue;
    }
    const from = path.join(sourceDir, entry.name);
    const skillMainFile = path.join(from, "SKILL.md");
    if (!fs.existsSync(skillMainFile)) {
      continue;
    }
    const to = path.join(targetDir, entry.name);
    fs.cpSync(from, to, { recursive: true, force: true });
    copied.push(toPosixPath(path.relative(projectRoot, path.join(to, "SKILL.md"))));
  }
  return copied;
}

async function run(): Promise<void> {
  const flags = parseFlags();

  const targets = await resolveDistributionTargets(flags);
  const projectRoot = process.cwd();
  const createdPaths: string[] = createSpecRoot(projectRoot);
  const distributedTo: string[] = [];

  if (targets.cursor || targets.claude) {
    const sourceDir = resolveSkillSourceDir();
    if (!sourceDir) {
      print("error", {
        error: "未找到可用的 skills 源目录。",
        nextAction:
          "请确认 CLI 包内存在 skills/<skill-name>/SKILL.md，或当前目录存在同结构后重试。"
      });
    } else {
      if (targets.cursor) {
        createdPaths.push(...copySkills(projectRoot, sourceDir, ".cursor"));
        distributedTo.push(".cursor/skills");
      }
      
      if (targets.claude) {
        createdPaths.push(...copySkills(projectRoot, sourceDir, ".claude"));
        distributedTo.push(".claude/skills");
      }
    }    
  }

  print("log", {
    projectRoot,
    createdPaths,
    distributedTo
  });
}

run().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown error";
  print("error", {
    error: message,
    nextAction: "请检查输入参数并重试。"
  });
});
