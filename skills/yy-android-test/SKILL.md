---
name: yy-android-test
description: >
  运行指定 Android 设备上已有的 instrumentation 测试并汇总结果。用于执行测试套件、测试类或方法，不用于构建或编写测试。
---

# yy-android-test

## 描述

运行指定 Android 设备上已有的 instrumentation 测试并汇总结果。

## 使用场景

- 用户要求在真机或模拟器运行已有 instrumentation 测试。
- 不用于构建或编写测试。

## 指令

### 步骤 1. 定位 ADB 和设备

优先使用用户指定的 ADB。Windows x64 可复用同级已安装的 `../yy-android-screen/resources/scrcpy-win64/adb.exe`，否则从 Android SDK Platform-Tools 或 PATH 定位。用绝对路径调用，并用 `adb version` 验证。

执行 `adb devices -l`，从状态为 `device` 的设备中按序列号选择目标。多台可用而用户未指定时请用户选择。后续所有设备命令传入 `-s <序列号>`。

### 步骤 2. 选择 runner 和范围

通过 `adb -s <序列号> shell pm list instrumentation` 核对测试 runner 和被测应用包名。按用户指定或项目配置选择 runner。缺少已安装的测试包时报告缺项。

### 步骤 3. 运行测试

执行 `adb -s <序列号> shell am instrument -w -r <测试包名/Runner>`。按类或方法筛选时在 runner 参数前加入 `-e class <全限定类名>` 或 `-e class <全限定类名#方法>`，将筛选值作为单个参数传入。运行期间持续跟踪，直到收到结果或中断。

### 步骤 4. 输出结果

结合逐例状态、最终汇总和退出码报告执行结果。列出设备、目标包、runner、筛选范围、通过、失败、跳过和相关堆栈。分别报告无匹配用例、runner 启动失败及测试中断。
