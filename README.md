# 拾页 · Memory Book

一本可以在电脑和手机浏览器里直接使用的私人照片书。它有墨绿色布面精装封面和烫金书名，翻开后是一张张像相纸一样装裱的照片页。电脑上是一册摊开的 3D 双页精装书，手机上是放大、好读的单页模式，翻页时有真实的 3D 书页转动、透视和明暗变化。

灵感来自 [memory-desk-2026](https://github.com/3588834014-del/memory-desk-2026) 的暖色书桌氛围与实体相册意象，但做成了更轻、更快、专注「存放照片 · 翻书阅读 · 自定义书名」的独立小软件。

> **在线体验（电脑、手机、平板通用）：<https://xiaoyuiiii.github.io/shiyue-memory-book/>**
>
> **公开仓库：<https://github.com/xiaoyuiiii/shiyue-memory-book>**

![拾页封面](docs/cover.png)

![翻开的相册内页](docs/spread.png)

## 已实现的功能

- **存放自己的照片**：点击右上角「添加照片」，或把一批图片直接拖进窗口；支持一次选择多张。
- **像翻书一样阅读**：点击封面翻开，点击左右书页、底部箭头、键盘方向键，或按住书页左右拖动，都能翻页；带 3D 旋转、透视和阴影。
- **可编辑书名**：点击顶部「当前书名」或封面上的烫金标题即可修改，最多 24 个字符。新书名会同步印在封面、扉页藏书票、每页页眉、结尾页和浏览器标签上。
- **照片匣管理**：在右侧抽屉里预览所有照片，可拖动排序、用箭头调整页序，或把某张照片从相册中取下。
- **自动装订**：每两页照片组成一张书页的正反两面，自动生成扉页、页眉、页码、题注和后记；照片数量为单数时会自动补一页后记。
- **内置示例相册**：第一次打开有一本 6 张照片的示例相册。添加自己的第一张照片后，示例会自动收起；清空自己的照片后会得到真诚的空白页，而不是再次塞入示例。
- **本地持久保存**：书名、页序存在浏览器 `localStorage`；照片压缩为最长边 1800px 的 WebP 后存在 `IndexedDB`。刷新或重开页面，照片、书名与顺序都还在。
- **手机原生级适配**：窄屏和触屏设备自动切换为单页阅读，每页占满可用宽度；支持触屏左右滑动、轻点右侧向前 / 左侧向后、从手机相册选图；按钮按 44px 触控目标设计，横屏与平板也有专门布局。
- **纯前端、照片不上传**：照片缩放、WebP 编码与保存全部在浏览器里完成，不调用后端或外部 AI；字体和示例图随站点一起发布，只需要静态托管就能运行。

![修改书名](docs/rename.png)

## 手机也能打开

**在线地址：<https://xiaoyuiiii.github.io/shiyue-memory-book/>**

这是托管在 GitHub Pages 上的 HTTPS 在线版，电脑用浏览器打开是双页精装书，手机打开自动进入单页触屏版。不需要电脑一直开机，也不要求手机与电脑连接同一个 Wi-Fi；直接把这个地址发到手机浏览器即可。照片仍然只保存在正在使用的那台设备的浏览器里，不会上传到 GitHub 或任何服务器。

<p>
  <img src="docs/mobile-cover.png" width="250" alt="手机单页版封面" />
  &nbsp;&nbsp;
  <img src="docs/mobile-photo.png" width="250" alt="手机单页版照片页" />
  &nbsp;&nbsp;
  <img src="docs/mobile-rename.png" width="250" alt="手机上修改书名" />
</p>

**手机上怎么玩**

- **翻开**：轻点封面任意位置；之后轻点书页右侧向前翻，左侧向后翻，或者左右滑动。底部也有 44px 的大号翻页按钮。
- **放照片**：点右上角「添加照片」，直接从手机相册 / 相机胶卷多选图片。照片只保存在这台手机自己的浏览器里，换设备不会自动同步；电脑上已经放好的照片不会自动出现在手机上。
- **改书名**：点顶部书名或封面标题，在弹出的面板里修改；输入框使用 19px 字号，iPhone 上聚焦时不会触发页面放大。
- **管理照片**：手机上的「照片匣」会常显上下箭头与删除按钮，不依赖鼠标悬停或拖拽；照片顺序与书名刷新后仍然保留。

## 项目仓库与自动部署

- **GitHub 仓库**：<https://github.com/xiaoyuiiii/shiyue-memory-book>
- **部署方式**：每次推送到 `main`，GitHub Actions 会按照 [deploy-pages.yml](.github/workflows/deploy-pages.yml) 安装依赖、构建静态站点并部署到 GitHub Pages。
- **本机开发（可选）**：`npm run build` 后执行 `npm run preview`；Windows 也可以双击 [`启动拾页.cmd`](启动拾页.cmd) 启动本机预览。

> 数据与访问地址绑定。在线使用时请保持访问 `https://xiaoyuiiii.github.io/shiyue-memory-book/`；换域名、端口或主机名会被浏览器视为另一份独立的相册数据。手机和电脑各自保存自己的照片，跨设备不会自动同步。

## 操作速查

| 想做什么 | 怎么操作 |
| :--- | :--- |
| 翻开 / 翻到下一页 | 电脑：点击封面或右侧书页、按 `→` / `PageDown` / `空格`、点底部金色右箭头、向左拖动书页；手机：轻点封面或书页右侧、向左滑动、点底部右箭头 |
| 翻回上一页 | 电脑：点击左侧书页、按 `←` / `PageUp`、点底部左箭头、向右拖动书页；手机：轻点书页左侧、向右滑动、点底部左箭头 |
| 合上回到封面 | 点击左上角的「拾页」标志 |
| 放入照片 | 电脑：点「添加照片」，或把 JPG / PNG / WebP / GIF / AVIF / BMP 等图片拖进窗口；手机：点「添加照片」从相册多选 |
| 修改书名 | 点击顶部书名胶囊或封面金色标题，输入后点「印上封面」；电脑上可按 `Enter` 保存、`Esc` 取消 |
| 管理照片 | 点右上角「照片匣」，拖动排序、用上下箭头调页序，或点垃圾桶取下照片 |
| 退出弹层 / 抽屉 | 按 `Esc`，或点击遮罩 / 关闭按钮 |

添加照片时，文件会先在浏览器本地缩放并以约 88% 质量的 WebP 重新编码；不读取或保留 EXIF 隐私信息。原图不会被修改，也不会离开这台电脑。照片数据位于当前浏览器的站点存储中，清理该站点的浏览器数据会同时清空相册。

## 自己启动 / 二次开发

本机已经安装好依赖并生成了 `dist/`。需要重新启动静态预览时：

```bash
# 需要 Node.js 18+
npm install
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

开发模式：

```bash
npm run dev
```

技术栈：Vite 5、React 18、TypeScript、纯 CSS 3D 翻页；无 Three.js、无后端、无数据库服务。桌面用 `Book` 渲染可同时看见正反两页的精装跨页，触屏 / 窄屏用 `MobileBook` 渲染逐页翻阅的 3D 单页书；导航状态、照片库、书名持久化完全共用。图标使用 lucide-react；中文标题与界面优先调用设备自带的 Noto Serif SC / 思源宋体 / 宋体与中文黑体，只有拉丁装饰字 Cormorant Garamond 随站点打包，首屏资源保持轻量。

### 目录结构

```text
memory-book/
├─ src/
│  ├─ App.tsx                 # 状态管理、上传处理、快捷键、顶部栏与底部控制条
│  ├─ components/
│  │  ├─ Book.tsx             # 书页几何、封面、扉页、照片页、后记、翻页手势
│  │  ├─ MobileBook.tsx       # 手机 / 平板单页阅读器与触屏翻页
│  │  ├─ RenameDialog.tsx     # 修改书名弹窗
│  │  ├─ PhotoDrawer.tsx      # 照片匣（排序 / 删除 / 添加）
│  │  └─ Ornaments.tsx        # 烫金徽章与花饰 SVG
│  ├─ lib/
│  │  ├─ db.ts                # IndexedDB 照片库
│  │  ├─ images.ts            # 图片校验、缩放、WebP 编码、题注整理
│  │  └─ meta.ts              # 书名 / 页序 / 建册时间持久化
│  ├─ data/demo.ts            # 内置示例照片与题注
│  ├─ assets/demo/            # 6 张示例图（已随应用打包）
│  └─ styles/                 # base / stage-book / pages / ui / mobile 五组样式
├─ docs/                      # 截图
├─ public/favicon.svg
├─ dist/                      # 可直接预览的生产构建
└─ 启动拾页.cmd               # Windows 一键启动
```

### 想换成自己的默认书名或示例？

- 默认书名在 [`src/lib/meta.ts`](src/lib/meta.ts) 的 `DEFAULT_TITLE`。
- 想调整示例相册的题注，改 [`src/data/demo.ts`](src/data/demo.ts) 即可，照片文件在同目录旁的 `src/assets/demo/`。
- 书页比例、翻页时长与材质光效集中在 [`src/styles/stage-book.css`](src/styles/stage-book.css)，纸张、相框与排版在 [`src/styles/pages.css`](src/styles/pages.css)。

## 示例照片版权

内置示例照片来自 [Lorem Picsum](https://picsum.photos/)（原始摄影来自 Unsplash），仅用于展示翻书效果；上传自己的第一张照片后它们不会再出现在你的相册内容里。摄影师与原始链接记录在 [`src/data/demo.ts`](src/data/demo.ts) 顶部注释中：

- 书页之间 — Alejandro Escamilla
- 海边的黄昏 — Yoni Kaplan-Nadel
- 咖啡馆的午后 — Luke Chesser
- 山间晨雾 — Daniel Genser
- 逆光的枝桠 — Alejandro Escamilla
- 码头上的歇脚 — Tyler Wanlass

应用源代码可自由修改与自用。
