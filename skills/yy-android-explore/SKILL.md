---
name: yy-android-explore
description: >
  浏览 Android 设备文件，列出目录、按名称查找文件或读取指定文本。用于查看已授权设备上的共享存储文件，不用于修改设备文件、访问应用私有数据或采集故障日志。
---

# yy-android-explore

## 使用场景

- 用户要在 Windows 上打开图形窗口浏览 Android 设备文件。
- 用户要在对话中列出设备目录、按名称查找文件或预览指定文本。

不应触发：

- 用户要上传、删除、移动或编辑设备文件。
- 用户要读取应用私有数据或采集故障日志。

## 指令

### 步骤 1. 选择已授权设备

优先使用用户指定的 ADB，再从 Android SDK Platform-Tools、PATH 或同级 [yy-android-screen](../yy-android-screen/SKILL.md) 的 scrcpy 资源定位。用绝对路径执行 `adb version` 和 `adb devices -l`。

- 用户指定序列号时，检查该设备处于 `device` 状态。
- 未指定时，只有一台处于 `device` 状态的设备可直接使用。存在多台已授权设备时，列出型号和序列号，让用户选择。
- 设备未连接、未授权或离线时，按 [yy-android-doctor](../yy-android-doctor/SKILL.md) 处理。

### 步骤 2. 打开图形窗口

用户要手动浏览时，在 Windows x64 上从技能目录运行。启动器使用随技能分发的 ADB Explorer v1.1.26120 便携包，需要 x64 .NET Desktop Runtime 10 或该应用允许使用的更高版本。

```powershell
pwsh -NoProfile -File ./scripts/open-explorer.ps1
```

在图形窗口中按步骤 1 确认的序列号选择设备。若应用要求配置 ADB，在应用设置中选用步骤 1 已验证的 ADB 路径。图形应用自身还提供写入操作，技能的自动操作仅限查看。

### 步骤 3. 查询设备文件

用户要在对话中得到结果时，使用步骤 1 确认的 ADB 和序列号。默认从 `/sdcard` 查看目录，查找范围优先缩小到用户指定目录。把每个设备路径和文件名模式作为一个 Android shell 参数引用，单引号按 POSIX shell 规则转义。读取前确认目标是普通文本文件，预览上限为 64 KiB。

```powershell
function Quote-AndroidShellArgument([string]$Value) {
  return "'" + $Value.Replace("'", "'\''") + "'"
}

$remotePath = Quote-AndroidShellArgument $devicePath
& $adb -s $serial shell "ls -la $remotePath"
```

按请求选择以下命令。将命令作为单个参数传给 `adb -s <序列号> shell`，沿用上面的引用规则。

- 查找文件时使用 `find <目录> -type f -iname <名称模式>`。
- 读取文本时先使用 `ls -ld <文件>` 检查类型，再使用 `head -c 65536 <文件>` 获取预览。遇到二进制文件时只返回文件信息。
- 遇到权限拒绝时报告设备返回的错误。保留查询范围，以便用户定位受影响的路径。

### 步骤 4. 输出结果

报告设备型号或序列号、查询路径以及文件结果。图形浏览时说明窗口是否已启动、多设备时应选择的序列号。文本输出被截断时标明预览上限。查询失败时说明设备返回的错误。
