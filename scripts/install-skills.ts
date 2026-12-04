import { spawn } from 'child_process'
import path from 'path'
import { readSkillIgnore, isSkillIgnored } from '#scripts/skill-ignore'
import { logError, logInfo, logSuccess, timeStart } from '#scripts/utils'
import { agents, npxCommand, projectRoot, readSkillNames } from '#scripts/remove-skills'

async function main() {
  const stopTotal = timeStart('整体流程')
  const ignorePatterns = readSkillIgnore()
  const skillNames = readSkillNames(path.join(projectRoot, 'skills')).sort((a, b) =>
    a.localeCompare(b),
  )
  const selectedSkills = skillNames.filter((name) => !isSkillIgnored(name, ignorePatterns))
  const ignoredSkills = skillNames.filter((name) => !selectedSkills.includes(name))

  if (ignoredSkills.length > 0) {
    logInfo(`忽略技能: ${ignoredSkills.join(', ')}`)
  }
  if (selectedSkills.length === 0) {
    logInfo('没有需要安装的技能。')
    stopTotal()
    return
  }

  const stopInstall = timeStart('安装技能')
  await installSkills(selectedSkills)
  stopInstall()
  stopTotal()
}

async function installSkills(skillNames: string[]): Promise<void> {
  // 技能名会作为 shell 子进程参数传递。
  const invalidName = skillNames.find(
    (name) => name.startsWith('-') || /[^a-zA-Z0-9._-]/.test(name),
  )
  if (invalidName) {
    throw new Error(`无法安全传递技能名：${JSON.stringify(invalidName)}`)
  }

  const args = [
    'skills',
    'add',
    './skills',
    '-g',
    '-y',
    ...agents.flatMap((agent) => ['-a', agent]),
    '--skill',
    ...skillNames,
  ]

  return new Promise((resolve, reject) => {
    const child = spawn(npxCommand, args, { cwd: projectRoot, shell: true, stdio: 'inherit' })

    child.on('error', (err) => {
      reject(err)
    })
    child.on('close', (code) => {
      if (code === 0) {
        logSuccess('技能安装完成。')
        resolve()
      } else {
        logError(`技能安装失败，退出码: ${String(code ?? 'unknown')}`)
        process.exit(1)
      }
    })
  })
}

await main()
