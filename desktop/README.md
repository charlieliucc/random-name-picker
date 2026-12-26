# CC课堂点名神器桌面版

使用 Node.js 22+、Rust stable 和 Tauri 2 对应平台的构建工具。Windows 使用 MSVC、Windows SDK 和 WebView2，macOS 使用 Xcode 命令行工具。

在 desktop 目录运行 npm ci，然后按需选择命令。

- npm run dev 启动本地应用。
- npm run portable 在 Windows x64 构建免安装 ZIP，输出到 release 下的新目录及同名压缩包。非 Windows 主机需要预先配置 x86_64-pc-windows-gnu 交叉工具链和 zip。
- npm run build -- --bundles app 在 Mac 上构建本机架构应用。
- npm run prepare:web 生成 dist，随后可在 src-tauri 目录运行 cargo test。

prepare.mjs 读取上级目录的网页源码，只写入桌面 dist，网页单文件仍由项目根目录的 python3 build.py 生成。桌面端用 SQLite 保存相同结构的数据，便携版使用程序旁的 Data/classroom.db，普通版使用系统应用数据目录 com.charlieliucc.classroom。网页数据不会自动迁移。语音沿用 Web Speech API 的本地中文声音。

## 验收

以空数据启动，导入测试名单。右上角设置中选择很快，设置姓名前为「请」，姓名后为「同学回答问题」，试听并抽取两人，检查重读、撤销、分组和导出。重启后检查设置和记录。Windows 便携版关闭后移动整个目录再次启动，确认进度。再测试无中文语音、重复启动和只读目录。

## Windows 云端验收

在 GitHub Actions 的 Windows portable acceptance 中手动运行。测试下载 2.1 Windows 发布包并核验 SHA-256，使用独立的 Windows runner 和 Windows UI Automation检查真实客户端。仅使用合成姓名。执行后检查任务日志和 windows-screenshots。该任务不验证音箱出声或真实触摸屏。
