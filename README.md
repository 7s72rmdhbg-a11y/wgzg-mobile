# 手机端（Capacitor）工程说明

本目录是两套系统的手机 App 壳工程，与桌面「本地部署包」配套使用。

## 一、总体方案

- **两个独立 App**：
  - `entry-app` —— 厂区准入登记系统（应用名「准入登记」，包名 `com.wgzg.registry`）
  - `exam-app` —— 安全准入考试系统（应用名「安全考试」，包名 `com.wgzg.exam`）
- **远程网址模式**：App 内 WebView 直接加载部署在家里电脑/服务器上的后端网页地址；后端网页更新后，App 重新 `cap sync` / 出包即可同步，不用把前端静态产物打进安装包。
- 后端、数据库、题库、成绩仍在本地部署包那套 NestJS + PostgreSQL 上运行，手机端不存业务数据。

## 二、目录结构

```
mobile/
├── entry-app/                 # 准入登记 App
│   ├── package.json           # Capacitor 8.6.3 依赖
│   ├── capacitor.config.ts    # App 配置（server.url 在这里填后端地址）
│   ├── www/                   # 远程模式占位页（实际页面来自后端）
│   └── android/               # 安卓原生工程（已生成）
└── exam-app/                  # 安全考试 App，结构同上
```

> `ios/` 原生工程不能在 Windows 上生成，需要在 Mac 上进入对应工程执行 `npx cap add ios`（见第四节）。

## 三、出包前准备

### 1. 后端先行（必须先做）

1. 按桌面部署包内 README，把后端跑在家里电脑/服务器上；
2. 确认手机在外网或内网都能打开后端地址（端口映射 / 内网穿透 / Tailscale 组网任选其一）；
3. 正式使用**必须 HTTPS**：明文 http 下，手机系统对摄像头、本地存储、会话 Cookie 限制很严，页面经常打不开或调不起相机。

### 2. 安卓构建环境（Windows 上可出 APK）

| 依赖 | 版本要求 | 本次本机安装情况 |
|---|---|---|
| Node.js | 22 及以上 | v22.23.2 已满足 |
| JDK | **21**（Capacitor 8.6.3 编译目标为 Java 21，JDK 17 会报「无效源发行版 21」） | 已装 `C:\Java\jdk-21.0.13.1+2` |
| Gradle | 8.14.3（wrapper 自带） | 已装 `C:\Gradle\gradle-8.14.3` |
| Android SDK | Platform 36、Build-Tools 36.0.0、Platform-Tools | 已装 `C:\Android\sdk`，许可已接受 |
| 环境变量 | `JAVA_HOME`、`ANDROID_HOME` | 构建前在终端设置 |

- 兼容范围：`minSdk 24`，即 Android 7.0 及以上机型；`compileSdk / targetSdk 36`。
- **路径要求**：安卓工程路径不能含中文或其他非 ASCII 字符（AGP 会直接报错）。本次构建把工程复制到了纯英文路径 `C:\mobile-build` 下进行；在别的机器上构建时，工程目录也要放在英文路径。
- **依赖镜像**：两个工程根 `build.gradle` 的仓库已加入阿里云 Maven 镜像（google / central / public），避免从 Maven Central 下载卡死。

### 3. iOS 构建环境（Windows 上不能出 IPA）

- iOS 编译工具链（xcodebuild / actool / swiftc / 链接器）只在 macOS 上存在，**Windows 本机无法编译出可用 IPA**；手机越狱只绕签名校验，绕不开编译这一步。
- 两条出包路径：
  1. **云端 macOS 构建（免 Mac）**：本目录已带 `.github/workflows/ios-build.yml`，把工程推到私有 GitHub 仓库后，在 macOS runner 上归档打包，产出未签名 IPA，越狱设备经 TrollStore / AppSync Unified / AltStore 安装；
  2. **本地 Mac**：一台 Mac + Xcode（Capacitor 8 走 SPM，无需 CocoaPods），打开 `ios/App/App.xcodeproj` 归档即可；正式上架仍需苹果开发者账号。

## 四、出包步骤

1. 打开对应 App 的 `capacitor.config.ts`，把 `server.url` 替换为后端可访问地址（例如 `https://entry.your-domain.com`）。
2. 工程目录下安装依赖：

   ```bash
   npm install
   ```

3. 同步 Web 资源与原生工程：

   ```bash
   npx cap sync
   ```

4. **安卓出包**（二选一）：

   ```bash
   npx cap open android      # 用 Android Studio 打开，构建 APK/AAB
   ```

   或命令行（本机已装 Gradle，工程在英文路径下）：

   ```bash
   # 先设置 JAVA_HOME / ANDROID_HOME，再进入 android 目录
   gradle assembleDebug --no-daemon
   ```

   调试 APK 产物路径：`android/app/build/outputs/apk/debug/app-debug.apk`。
   正式分发需另外配置签名（release 包），调试包仅供内部试用。

5. **iOS 出包**（在 Mac 上）：

   ```bash
   npx cap add ios
   npx cap open ios          # Xcode 中签名、归档、分发
   ```

## 五、后续需要适配的点

- **手机界面适配**：管理端页面是按电脑宽屏做的，手机上需要补响应式布局；考生答题、身份核验、人脸抓拍页优先适配。
- **相机/抓拍**：考试端有人脸抓拍和照片核验（页面用 `getUserMedia` 调摄像头）。安卓清单已加 `CAMERA` 权限；若真机 WebView 内 `getUserMedia` 仍被受限，需要接入 `@capacitor/camera` 插件并在原生层处理摄像头授权弹窗。
- **图标与启动页**：当前是 Capacitor 默认占位图标，后续可用 `@capacitor/assets` 按公司品牌生成。
- **会话与适配器**：后端请求器、CSRF、会话 Cookie 的本地替换项，以桌面部署包 README 为准；远程网页模式下接口与页面同源，跨域问题最少。

## 六、安全提醒（重要）

- 考试系统管理端目前是**免登录**，App 对外发布前，必须在网络层加鉴权（反向代理密码 / VPN / 私有组网），不要把后台直接暴露到公网。
- 员工身份证、手机号、成绩属于敏感个人信息，走公网必须 HTTPS；家里电脑要做好开机密码、系统更新、杀毒和定期备份。

## 七、当前完成状态

- 已完成：两个 Capacitor 8.6.3 工程初始化、安卓原生工程生成、iOS Xcode 工程生成、阿里云镜像配置、调试版 APK 构建成功（准入登记 `com.wgzg.registry`、安全考试 `com.wgzg.exam`，minSdk 24 / targetSdk 36）；云端 macOS 出包流水线 `.github/workflows/ios-build.yml` 已备好。
- **注意**：当前 APK / iOS 壳内 `server.url` 仍是占位值 `https://REPLACE-WITH-YOUR-SERVER`，装上后只会打开占位页；后端部署地址确定后，填入 `capacitor.config.ts`，重新 `npm install` → `npx cap sync` → 出包。
- 未完成：IPA 尚未在云端 runner 实际构建（需授权 GitHub 仓库后触发 Actions）；release 签名包尚未配置；手机端响应式界面适配待做。
