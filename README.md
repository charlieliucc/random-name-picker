# CC课堂点名神器 · CC Random Name Picker 2.1

适合课堂大屏的随机点名与分组工具。支持多班级、Excel 选列导入、多人不重复点名和本机中文播报。无需注册，名单在本机处理，首次打开为空。

## 选择版本

| 使用场景 | 打开或下载 | 使用方法 |
| --- | --- | --- |
| 临时上课 | [在线使用](https://charlieliucc.github.io/random-name-picker/) | 打开网页即可使用 |
| 教室电脑、U 盘 | [Windows x64 便携版](https://github.com/charlieliucc/random-name-picker/releases/download/v2.1/CC-Random-Name-Picker-2.1-Windows-x64.zip) | 完整解压到可写目录，双击 `CC Random Name Picker.exe`，保留同目录的 DLL |
| Apple 芯片 Mac | [macOS arm64 版](https://github.com/charlieliucc/random-name-picker/releases/download/v2.1/CC-Random-Name-Picker-2.1-macOS-arm64.zip) | 解压后将 `CC Random Name Picker.app` 拖到「应用程序」 |
| 离线浏览器 | [单文件 HTML](https://github.com/charlieliucc/random-name-picker/releases/latest/download/index.html) · [含使用说明的 ZIP](https://github.com/charlieliucc/random-name-picker/releases/latest/download/CC-Classroom.zip) | 用 Chrome 或 Edge 打开 index.html |

Windows 10/11 x64 需要 [Microsoft Edge WebView2 运行时](https://developer.microsoft.com/microsoft-edge/webview2/)。建议上课前在目标电脑试开。Windows 程序未签名，macOS 12 及以上版本的应用仅作本地签名，未经 Apple 公证，系统可能提示或阻止打开。遇到限制可直接选用单文件网页版。

**携带和备份数据**　Windows 请先退出程序，再复制整个文件夹，包括 `Data/classroom.db`。更新时保留原有 Data 文件夹。数据库未加密，请勿把用过的目录直接发给他人。Mac 数据保存在 `~/Library/Application Support/com.charlieliucc.classroom/`。不同版本之间不会自动同步。

## 2.1 新功能

- 右上角「设置」集中管理五档滚动速度、朗读语速、姓名前后文和音效。
- 在「设置」→「背景」选择纯色或本地图片，随时可以恢复默认山水背景。
- 新增 Windows 便携版和 macOS Apple 芯片版，延续网页版的操作方式。

> 截图来自早期网页版，使用演示数据，当前版本的背景与声音入口已合并到设置，程序不附带学生名单。

![课堂主界面，点击班名切换班级，按空格开始点名](docs/classroom.png)

## 第一次使用网页版

教室能上网时，点击上方「在线使用」，建议收藏网址。首次打开时名单为空。点「导入名单」添加自己的班级，然后按一次空格开始滚动，再按一次停止。

**教室没有网络时，提前把一个文件放进 U 盘即可。**

1. 在联网电脑上点击「下载单文件」，保存 `index.html`。也可以选择「下载离线包」，解压后会得到同一份 `index.html` 和中文使用说明。两个版本任选其一。
   如果直接下载失败，请打开 [最新正式版](https://github.com/charlieliucc/random-name-picker/releases/latest)，在 **Assets** 下选择 `index.html` 或 `CC-Classroom.zip`。无需下载 Source code。
2. 把 `index.html` 和自己的学生名单复制到教室电脑，放在固定文件夹。确认文件名没有多出 `.txt` 后缀。
3. 双击 `index.html`，建议使用新版 Chrome 或 Edge。界面、音效和 Excel 读取功能已包含在文件内。

## 导入学生名单

1. 点击左下角「名单管理」→「导入文件」，选择 Excel（.xlsx、.xls）、CSV 或 TXT。也可以点「新建班级」，填写班名并粘贴姓名，每行一人，再点「保存并使用」。
2. 选择工作表和姓名列。比如第一行是标题、第二行是表头、第三行开始才是学生，起始行就填 **3**。核对预览姓名和总人数后再导入。同名学生请在原表中加编号区分。
3. 如果一个 Excel 有多个班级，每个班一张工作表，点击「导入并继续选表」，最后一个班点「导入」。
4. 点击主屏上方的班名切换班级。各班的点名进度和记录分开保存。

![选择工作表、姓名列、起始行并预览导入结果](docs/import.png)

## 课堂操作

| 想做什么 | 怎么操作 |
| --- | --- |
| 全屏投影 | 点右上角全屏按钮，按 Esc 退出全屏 |
| 随机提问 | 按空格开始，再按空格停止。滚动中按 Esc 可取消 |
| 一次抽多人 | 用 − 和 ＋ 选择 1～6 人。剩余人数不足时只抽剩下的同学 |
| 让每人都有机会 | 勾选「本轮不重复」。需要重新开始时，点「点名记录」→「开始新一轮」 |
| 调整滚动速度 | 点右上角「设置」→「点名与播报」，选择很慢、慢、标准、快或很快。开启系统减少动态效果时只显示抽取提示 |
| 自定义播报 | 在姓名前填「请」，姓名后填「同学回答问题」。多人时按顺序连读，前后文各读一次。留空只读姓名 |
| 读出姓名 | 点右上角「设置」→「点名与播报」，选择中文声音并试听。点名后可点「重读」 |
| 撤销误操作 | 在点名或分组结果下方点「撤销」 |
| 随机分组 | 切换到「随机分组」，选择组数后点「开始分组」。全班均分为 2～12 组，不影响点名进度 |
| 保存课堂记录 | 点右下角「点名记录」→「导出记录」，保存当前班的文本文件 |

### 没有听到姓名怎么办？

先检查大屏音量和浏览器是否静音，再打开「设置」，确认已勾选「点名后自动朗读姓名」。如果显示「暂无本机中文语音」，请在系统中安装中文语音包，重启浏览器后试听。Windows 可在系统设置中搜索「语音」。不需要开启系统讲述人。多音字的读音由设备语音决定。

### 换电脑后，为什么看不到上次的班级？

网页版的名单和记录保存在当前浏览器的本地存储中，**不会写入 HTML 文件，也不会随 U 盘同步**。在线版和离线版的数据分开。建议固定使用同一浏览器和同一文件路径，保留原始 Excel 名单，及时导出记录。导出的文本供查阅，不能恢复点名进度。

在公共电脑上使用时，请在下课后按需导出记录，再到「名单管理」删除自己的班级。删除最后一个班级后，名单将保持为空。修改名单会开始新一轮，已有记录仍保留。

## 关于

开发者 [Charlieliucc](https://github.com/charlieliucc) · [联系邮箱](mailto:charlieliucc@outlook.com) · [反馈问题](https://github.com/charlieliucc/random-name-picker/issues)

Excel 在本机解析，姓名播报仅使用本地中文语音。反馈问题时请勿附上真实学生名单。

<details>
<summary>开发与构建</summary>

修改 `template.html`、`style.css`、`app.js` 或资源后，在项目根目录运行 `python3 build.py`，生成同时用于在线和离线的 `index.html`。请将生成文件与源码一同提交。Excel 解析使用 SheetJS CE 0.20.3，见 [第三方许可](vendor/LICENSE)。

桌面版构建和测试见 [desktop/README.md](desktop/README.md)。

</details>
