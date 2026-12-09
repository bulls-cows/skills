---
name: yy-android-port-forward
description: >
  管理 Android 设备到开发电脑的 ADB reverse 端口映射。用于让测试应用访问电脑本地服务，不用于公网访问或正向转发。
---

# yy-android-port-forward

## 描述

管理 Android 设备到开发电脑的 ADB reverse 端口映射。

## 使用场景

- 用户要求添加、查看或撤销指定 Android 设备的 reverse 映射。
- 不用于公网访问或正向转发。

## 指令

### 步骤 1. 定位 ADB 和设备

优先使用用户指定的 ADB。Windows x64 可复用同级已安装的 `../yy-android-screen/resources/scrcpy-win64/adb.exe`，否则从 Android SDK Platform-Tools 或 PATH 定位。用绝对路径调用，并用 `adb version` 验证。

执行 `adb devices -l`，从状态为 `device` 的设备中按序列号选择目标。多台可用而用户未指定时请用户选择。后续所有设备命令传入 `-s <序列号>`。

### 步骤 2. 确认端点

运行 `adb -s <序列号> reverse --list`，核对现有映射。添加前确认设备端口和电脑端口均为 1–65535 的整数，并检查电脑端口是否有服务监听。

### 步骤 3. 操作与复核

添加时执行 `adb -s <序列号> reverse --no-rebind tcp:<设备端口> tcp:<电脑端口>`。已有相同映射时复用，已有不同映射时报告冲突。撤销时只移除指定设备端口，执行 `adb -s <序列号> reverse --remove tcp:<设备端口>`。操作后重新列出映射。

### 步骤 4. 输出结果

报告设备、两个端点和复核结果。应用端使用 `127.0.0.1:<设备端口>`，协议按本地服务配置。按需核对应用请求，分别报告映射状态和请求结果。
