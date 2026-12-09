---
name: yy-android-deploy
description: >
  安装或更新指定 Android APK，回读应用版本并按需启动。用于部署已有测试包，不用于构建 APK、卸载应用或清除数据。
---

# yy-android-deploy

## 描述

安装或更新指定 Android APK，回读应用版本并按需启动。

## 使用场景

- 用户要求将已有 APK 安装到真机或模拟器。
- 不用于构建 APK、卸载应用或清除数据。

## 指令

### 步骤 1. 定位 ADB 和设备

优先使用用户指定的 ADB。Windows x64 可复用同级已安装的 `../yy-android-screen/resources/scrcpy-win64/adb.exe`，否则从 Android SDK Platform-Tools 或 PATH 定位。用绝对路径调用，并用 `adb version` 验证。

执行 `adb devices -l`，从状态为 `device` 的设备中按序列号选择目标。多台可用而用户未指定时请用户选择。后续所有设备命令传入 `-s <序列号>`。

### 步骤 2. 核对构建产物

确认 APK 存在，用绝对路径作为单个参数传给 ADB。通过 `apkanalyzer apk summary <APK>`、构建元数据或用户信息核对包名。用 `pm path <包名>` 和 `dumpsys package <包名>` 记录设备现有版本。

### 步骤 3. 部署应用

初装执行 `adb -s <序列号> install <APK>`，明确要求更新时加 `-r`。同次构建的拆分 APK 用 `install-multiple` 并逐个传入文件。签名冲突、版本降级或缺少拆分包时报告 ADB 错误，保留现有数据。安装成功后回读包名和版本。按需用 `adb -s <序列号> shell am start -W -n <包名/Activity>` 启动已确认的入口。

### 步骤 4. 输出结果

报告设备、APK 路径、包名、安装前后版本及实际安装和启动状态。
