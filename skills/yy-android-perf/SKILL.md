---
name: yy-android-perf
description: >
  采集指定 Android 应用的内存和帧统计。用于复现卡顿和对比采样，不用于长期监控或故障日志采集。
---

# yy-android-perf

## 描述

采集指定 Android 应用的内存和帧统计。

## 使用场景

- 用户要求查看指定应用的内存、帧统计或两次采样差异。
- 不用于长期监控或故障日志采集。

## 指令

### 步骤 1. 定位 ADB 和设备

优先使用用户指定的 ADB。Windows x64 可复用同级已安装的 `../yy-android-screen/resources/scrcpy-win64/adb.exe`，否则从 Android SDK Platform-Tools 或 PATH 定位。用绝对路径调用，并用 `adb version` 验证。

执行 `adb devices -l`，从状态为 `device` 的设备中按序列号选择目标。多台可用而用户未指定时请用户选择。后续所有设备命令传入 `-s <序列号>`。

### 步骤 2. 确定采样场景

记录包名、应用版本、设备型号、Android 版本、操作步骤与采样时间。对比时核对这些条件。需要干净的统计窗口且用户同意重置时，在复现前执行 `adb -s <序列号> shell dumpsys gfxinfo <包名> reset`。

### 步骤 3. 采集指标

用 `adb -s <序列号> shell dumpsys meminfo <包名>` 获取 PSS 等内存指标，保留进程范围和单位。用 `adb -s <序列号> shell dumpsys gfxinfo <包名>` 获取可用的帧数、卡顿帧和帧耗时。需要逐帧数据时追加 `framestats`。注明是否包含复现前的统计。

### 步骤 4. 输出结果

报告采样条件、指标和单位。对比相同统计范围的数据，分别标记应用未运行、无帧数据或设备未提供的指标。
