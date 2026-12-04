import fs from 'fs'
import path from 'path'
import { spawn } from 'child_process'
import { fileURLToPath } from 'url'
import { logError, logInfo, logSuccess, timeStart } from '#scripts/utils'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const projectRoot = path.dirname(__dirname)
export const skillDirs = [
  path.join(projectRoot, 'skills'),
  path.join(projectRoot, 'skills-internal'),
]
export const npxCommand = process.platform === 'win32' ? 'npx.cmd' : 'npx'

// 列出常用的 agent, 注意对于安装目录相同的 agent 不要重复列出, 比如 Codex 和 Antigravity 的全局技能安装目录都是 `.agents/skills/`, 所以写一个就可以了
const defaultAgents = [
  'claude-code',
  'codex',
  'opencode',
  'trae-cn',
  'codebuddy',
  'openclaw',
  'qoder',
  'qwen-code',
  'windsurf',
  'zencoder',
  'cline',
]

function readAgentsConfig(): string[] {
  const configPath = path.join(projectRoot, '.agentsconfig')
  if (!fs.existsSync(configPath)) return []
  return fs
    .readFileSync(configPath, 'utf-8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
}

const configuredAgents = readAgentsConfig()
export const agents = configuredAgents.length > 0 ? configuredAgents : defaultAgents
const allAgents = [...new Set([...configuredAgents, ...defaultAgents])]
const agentArgs = allAgents.flatMap((agent) => ['-a', agent])

export function readSkillNames(dir: string): string[] {
  if (!fs.existsSync(dir)) return []

  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .filter((entry) => fs.existsSync(path.join(dir, entry.name, 'SKILL.md')))
    .map((entry) => entry.name)
}

function isMissingSkill(output: string): boolean {
  return [
    /not installed/i,
    /not found/i,
    /does not exist/i,
    /no such skill/i,
    /unknown skill/i,
  ].some((pattern) => pattern.test(output))
}

interface RemoveResult {
  skillName: string
  success: boolean
  output: string
  missing: boolean
}

function runSkills(
  args: string[],
): Promise<{ code: number | null; stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn(npxCommand, ['skills', ...args, ...agentArgs], { shell: true })

    let stdout = ''
    let stderr = ''
    child.stdout.on('data', (data: Buffer) => {
      stdout += data.toString()
    })
    child.stderr.on('data', (data: Buffer) => {
      stderr += data.toString()
    })

    child.on('error', reject)
    child.on('close', (code) => {
      resolve({ code, stdout, stderr })
    })
  })
}

export async function removeSkillFromGlobal(skillName: string): Promise<RemoveResult> {
  const { code, stdout, stderr } = await runSkills(['remove', skillName, '-g', '-y'])
  const output = `${stdout}${stderr}`
  const missing = isMissingSkill(output)

  return { skillName, success: code === 0 || missing, output, missing }
}

async function listGlobalSkillNames(): Promise<string[]> {
  const { code, stdout, stderr } = await runSkills(['list', '-g', '--json'])
  if (code !== 0) {
    throw new Error((stderr || stdout).trim() || `skills list 退出码：${String(code)}`)
  }

  const installedSkills: unknown = JSON.parse(stdout)
  if (!Array.isArray(installedSkills)) {
    throw new Error('预期全局技能清单为 JSON 数组。')
  }

  const skillNames = new Set<string>()
  for (const skill of installedSkills as unknown[]) {
    if (
      !skill ||
      typeof skill !== 'object' ||
      !('name' in skill) ||
      typeof skill.name !== 'string'
    ) {
      throw new Error('全局技能清单包含无效的技能名。')
    }
    if (!skill.name.startsWith('yy-') || ('status' in skill && skill.status === 'missing')) continue

    // 技能名会作为 shell 子进程参数传递。
    if (/[^a-zA-Z0-9._-]/.test(skill.name)) {
      throw new Error(`无法安全传递全局技能名：${JSON.stringify(skill.name)}`)
    }
    skillNames.add(skill.name)
  }
  return [...skillNames].sort((a, b) => a.localeCompare(b))
}

export async function removeSkills() {
  const stopTotal = timeStart('整体流程')
  let skillNames: string[]
  try {
    skillNames = await listGlobalSkillNames()
  } catch (error) {
    logError(`查询全局技能失败：${String(error)}`)
    stopTotal()
    process.exitCode = 1
    return
  }

  if (skillNames.length === 0) {
    logInfo('未找到需要移除的 yy- 全局技能。')
    stopTotal()
    return
  }

  const promises = skillNames.map((name) =>
    removeSkillFromGlobal(name).then((result) => {
      if (result.missing) {
        logInfo(`跳过未安装的全局技能: ${result.skillName}`)
        return result
      }

      if (result.success) {
        logSuccess(`已移除全局技能: ${result.skillName}`)
        return result
      }

      logError(`移除全局技能失败: ${result.skillName}`)
      if (result.output) logError(result.output)
      return result
    }),
  )

  const stopRemove = timeStart('删除旧技能')
  const results = await Promise.all(promises)
  stopRemove()

  if (results.some((r) => !r.success)) {
    stopTotal()
    process.exit(1)
  }

  stopTotal()
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await removeSkills()
}
