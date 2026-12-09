---
name: yy-android-doctor
description: >
  诊断 Android ADB 工具、USB 或无线调试连接状态。用于设备未发现、未授权、离线或多设备问题，不用于安装或分析应用崩溃。
---

# yy-android-doctor

## 描述

诊断 Android ADB 工具、USB 或无线调试连接状态。

## 使用场景

- 用户要求排查 ADB 命令或设备连接问题。
- 不用于安装或分析应用崩溃。

## 指令

### 步骤 1. 定位 ADB

优先使用用户指定的 ADB。Windows x64 可复用同级已安装的 `../yy-android-screen/resources/scrcpy-win64/adb.exe`，否则从 Android SDK Platform-Tools 或 PATH 定位。用绝对路径调用，并用 `adb version` 验证。

### 步骤 2. 判读连接状态

执行 `adb devices -l` 并保留错误及设备列表。工具缺失时列出已检查的位置。列表为空时，按连接方式检查 USB 调试、数据线和 Windows 驱动，或无线调试开关、网络及配对地址与连接地址。

- `unauthorized` 时提示在解锁设备上处理授权弹窗。
- `offline` 时检查连接，再重新枚举。按需重启 ADB 服务时先核对其他连接是否会受影响。
- `device` 时用 `adb -s <序列号> shell getprop ro.build.version.release` 验证目标设备的 shell。

### 步骤 3. 输出结果

报告 ADB 路径及版本、设备列表、shell 验证结果和下一步。执行过恢复操作时，附上操作前后的状态。
