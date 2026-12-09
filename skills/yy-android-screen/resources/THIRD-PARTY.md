# Windows x64 工具包来源

运行文件位于 [scrcpy-win64](./scrcpy-win64/)。该目录的 16 个上游文件与 scrcpy 官方 ZIP 逐字节一致，另外附有第三方许可证和版权声明。源码归档不参与运行。

- **scrcpy 5.0.1**（Apache-2.0）。包含 Windows 客户端、Android 服务端和启动资源，保留官方 `LICENSE.txt`。官方 ZIP 的 SHA-256 为 `b12a2c4ee8be317422451fc7dcf8ee20a71b5ea7ef9ad73ddd825a25316227a5`。[发布包](https://github.com/Genymobile/scrcpy/releases/tag/v5.0.1) · [源码和构建脚本](https://github.com/Genymobile/scrcpy/tree/v5.0.1)
- **Android Debug Bridge 37.0.1**。三个运行文件来自 Google 官方 Platform-Tools，保留对应原包的 `ADB-NOTICE.txt`。ADB 和 Windows USB 接口的源码采用 Apache-2.0。原包声明也列出所含第三方组件，适用条款以声明为准。[取包脚本](https://github.com/Genymobile/scrcpy/blob/v5.0.1/app/deps/adb_windows.sh) · [ADB 源码](https://android.googlesource.com/platform/packages/modules/adb/) · [Windows USB 源码](https://android.googlesource.com/platform/development/+/refs/heads/main/host/windows/usb/)
- **FFmpeg 9.0.2**（LGPL-2.1-or-later）。本包保留原 DLL、[对应源码](./source/ffmpeg-9.0.2.tar.xz)和 LGPL 文本。上游 Windows x64 构建以 MinGW-w64 交叉编译 FFmpeg 动态库，启用 dav1d、zlib 和 D3D11VA。配置参数及依赖版本见上游脚本。[编译配置](https://github.com/Genymobile/scrcpy/blob/v5.0.1/app/deps/ffmpeg.sh) · [Windows 打包流程](https://github.com/Genymobile/scrcpy/blob/v5.0.1/release/build_windows.sh)
- **libusb 1.0.30**（LGPL-2.1-or-later）。保留原 DLL、[对应源码](./source/libusb-1.0.30.tar.gz)和 LGPL 文本。[构建配置](https://github.com/Genymobile/scrcpy/blob/v5.0.1/app/deps/libusb.sh)
- **SDL 3.4.18**（zlib）。保留原 DLL 和许可证。[对应源码](https://github.com/libsdl-org/SDL/tree/release-3.4.18)
- **dav1d 1.5.4**（BSD-2-Clause）。作为 FFmpeg 的静态依赖，附带[对应源码](./source/dav1d-1.5.4.tar.xz)和许可证。[构建配置](https://github.com/Genymobile/scrcpy/blob/v5.0.1/app/deps/dav1d.sh)
- **zlib 1.3.1**（zlib）。FFmpeg 的 Windows 构建使用 MinGW-w64 环境提供的静态 zlib。[上游 Windows 构建依赖](https://github.com/Genymobile/scrcpy/blob/v5.0.1/doc/build.md#windows) · [zlib 源码](https://github.com/madler/zlib/tree/v1.3.1)
