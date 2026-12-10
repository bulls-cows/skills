import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { execSync } from 'child_process'
import { logInfo } from '#scripts/utils'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.dirname(__dirname)
const skillsDir = path.join(projectRoot, 'skills')
const skillsInternalDir = path.join(projectRoot, 'skills-internal')
const agentsSkillsDir = path.join(projectRoot, '.agents', 'skills')

const bundledResources = new Set([
  path.join(skillsDir, 'yy-android-screen', 'resources'),
  path.join(skillsDir, 'yy-android-explore', 'resources', 'adb-explorer'),
])

const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', '.cache'])

function findPackageJsonDirs(root: string): string[] {
  const results: string[] = []
  const entries = fs.readdirSync(root, { withFileTypes: true })

  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    if (SKIP_DIRS.has(entry.name)) continue
    const dirPath = path.join(root, entry.name)
    if (bundledResources.has(dirPath)) continue
    const pkgPath = path.join(dirPath, 'package.json')

    if (fs.existsSync(pkgPath)) {
      results.push(dirPath)
    }

    results.push(...findPackageJsonDirs(dirPath))
  }

  return results
}

const dirs = [
  ...findPackageJsonDirs(skillsDir),
  ...findPackageJsonDirs(skillsInternalDir),
  ...findPackageJsonDirs(agentsSkillsDir),
]

for (const dir of dirs) {
  const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf-8')) as {
    scripts?: Record<string, string>
  }
  if (!pkg.scripts?.lint) continue

  const relative = path.relative(projectRoot, dir)
  logInfo(`Running lint in ${relative}...`)
  execSync('node --run lint', { cwd: dir, stdio: 'inherit' })
}
