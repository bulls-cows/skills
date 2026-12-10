$ErrorActionPreference = 'Stop'

if (-not $IsWindows -or [System.Runtime.InteropServices.RuntimeInformation]::OSArchitecture -ne 'X64') {
  throw '此便携包适用于 Windows x64。'
}

$runtimeRoot = $env:DOTNET_ROOT_X64
if (-not $runtimeRoot) {
  $runtimeRoot = $env:DOTNET_ROOT
}
if (-not $runtimeRoot) {
  $registeredRuntime = Get-ItemPropertyValue -LiteralPath 'HKLM:/SOFTWARE/dotnet/Setup/InstalledVersions/x64' -Name InstallLocation -ErrorAction SilentlyContinue
  $runtimeRoot = if ($registeredRuntime) { $registeredRuntime } else { Join-Path $env:ProgramFiles 'dotnet' }
}
$dotnet = Join-Path $runtimeRoot 'dotnet.exe'
if (-not (Test-Path -LiteralPath $dotnet -PathType Leaf)) {
  throw '未找到 x64 .NET。请安装 .NET Desktop Runtime 10，或将 DOTNET_ROOT_X64 指向已有运行时。'
}
$runtimes = & $dotnet --list-runtimes
if ($LASTEXITCODE -ne 0 -or -not ($runtimes -match '^Microsoft\.WindowsDesktop\.App (?:[1-9][0-9]+)\.')) {
  throw '未找到 x64 .NET Desktop Runtime 10 或更高版本。'
}

$archive = Join-Path $PSScriptRoot '../resources/adb-explorer/ADB_Explorer_1.1.26120_x64.7z'
$expectedHash = '9D16CDE8F14D5F7454D1B101B8FE67D0A59C10D79B19C38643B3F90E709A1BF9'
if ((Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash -ne $expectedHash) {
  throw '随技能分发的 ADB Explorer 便携包 SHA-256 校验失败。'
}

$tar = Get-Command tar.exe -CommandType Application
$cache = Join-Path $env:LOCALAPPDATA 'yy-android-explore'
$install = Join-Path $cache '1.1.26120-x64'
$entry = 'net10.0-windows10.0.26100.0/ADB Explorer.exe'
$executable = Join-Path $install $entry

if (-not (Test-Path -LiteralPath $executable -PathType Leaf)) {
  New-Item -ItemType Directory -Path $cache -Force | Out-Null
  $staging = Join-Path $cache ([guid]::NewGuid().ToString('N'))
  New-Item -ItemType Directory -Path $staging | Out-Null
  try {
    & $tar.Source -xf $archive -C $staging
    if ($LASTEXITCODE -ne 0 -or -not (Test-Path -LiteralPath (Join-Path $staging $entry) -PathType Leaf)) {
      throw 'ADB Explorer 便携包解压失败。'
    }

    try {
      [System.IO.Directory]::Move($staging, $install)
    } catch [System.IO.IOException] {
      if (-not (Test-Path -LiteralPath $executable -PathType Leaf)) {
        throw
      }
    }
  } finally {
    if (Test-Path -LiteralPath $staging -PathType Container) {
      $resolvedStaging = (Resolve-Path -LiteralPath $staging).Path
      $resolvedCache = (Resolve-Path -LiteralPath $cache).Path
      if ((Split-Path -Parent $resolvedStaging) -eq $resolvedCache) {
        Remove-Item -LiteralPath $resolvedStaging -Recurse -Force
      }
    }
  }
}

$process = Start-Process -FilePath $executable -WorkingDirectory (Split-Path -Parent $executable) -PassThru
if ($process.WaitForExit(2000) -and $process.ExitCode -ne 0) {
  throw "ADB Explorer 启动失败（退出码 $($process.ExitCode)）。请检查 x64 .NET Desktop Runtime。"
}
Write-Output "已调用 ADB Explorer 启动入口，进程 ID 为 $($process.Id)。"
