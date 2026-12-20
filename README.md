# 拾页 · 我的木书架

一个放在浏览器里的私人图书馆。打开不再只有一本书，而是一整面暖色胡桃木书架：上面立着十几本布面精装相册，每本有自己的布面颜色、高低厚薄、烫金纹样与竖排书名。点中哪一本，它就带着布料摩擦与木头轻响被抽出来，翻开时是纸张掠过的沙沙声；每本相册都能放照片、改书名、给单张照片起题注，并可在电脑和手机上翻阅。

> **在线体验（电脑、手机、平板通用）：<https://xiaoyuiiii.github.io/shiyue-memory-book/>**
>
> **公开仓库：<https://github.com/xiaoyuiiii/shiyue-memory-book>**

![我的木书架](docs/shelf.png)

![取出一本酒红色布面相册](docs/reader.png)

## 这一版有什么

### 一面纯木书架

- **13 本初始藏书**：墨绿、深海蓝、酒红、橄榄、可可、石板灰、赤陶、梅紫、琥珀、苔绿、玫瑰、砂褐、靛蓝，共 13 种布面色。
- **每本书都不一样**：独立的高度、厚度和四种书脊装帧——经典星饰、放射日徽、复古双线、现代编号；书脊上有立体布纹、弧形高光、烫金竖排标题、纸页顶边与侧边。
- **整面书架都是木头的**：胡桃木纹由 [`tools/generate_wood.py`](tools/generate_wood.py) 程序化生成，分别用在书架顶冠、立柱、背板、层板与底座上，叠加暖灯、阴影与木纹层次。
- **不是图片摆拍**：整间书房用实时 DOM + CSS 3D 建成，没有使用 Three.js，也不依赖大型 3D 模型，手机浏览器同样能流畅排版与翻页。
- **现场拟音**：抽书是布面摩擦 + 纸页轻刮 + 木质共鸣；翻页是带纸纤维细响的气流声；把书放回书架是一声柔软的落木声。声音由 Web Audio API 实时合成，不下载任何音频文件。书架右下角与阅读界面右上角的喇叭按钮可一键静音，偏好自动记住。

### 想把哪本拿出来，就点哪本

- 桌面端鼠标悬停时，书脊会从书架上微微抬起、向前倾出；点击后整本书朝屏幕外飞出，随后在阅读桌上摊开。
- 手机端直接轻点书脊，会有同样的抽出与翻开效果。
- 抽出来的精装封面会**沿用那本书的布面颜色**：酒红色的相册打开就是酒红色封面与同色环衬，靛蓝打开就是靛蓝。
- 阅读界面的左上角「拾页」是**放回书架**：点一下回到木书架，刚才改过的书名会立刻显示在竖排书脊上。
- 阅读器原有的 3D 翻页、键盘方向键、触屏滑动、照片匣排序删除、照片上传、改名、本地持久化全部保留。

### 可以继续往书架上添书

- 点右上角 **「新建相册」**：创建一本全新的空白相册，自动分配新的布面色、厚薄与装帧风格，并直接进入这本书的空白扉页。
- 在阅读器里改书名、加照片后回到书架，新书会排在现有书籍后面，书脊上的名字同步更新。
- 每行最多放 7 本；继续新增会自动长出下一层木板，页面可纵向滚动。
- **给每张照片起名字**：打开「照片匣」，点照片右侧的铅笔（桌面和手机常显），把「未命名的片刻」改成任意题注。`Enter` / 点击别处保存，`Esc` 取消；最多 24 个字符，重复空格会自动整理。题注写入 IndexedDB，刷新、重开仍然保留，并立即显示在照片页下方。

![在照片匣里直接改题注](docs/caption-edit.png)

### 每一本书各自独立

- 书名、布面色、高宽、装帧、创建时间与页序保存在浏览器 `localStorage` 的 `shiyue-memory-book.library.v2`。
- 每张照片记录都带 `albumId`，保存在同一浏览器 `IndexedDB` 的 `photos` 仓库里；阅读某一本时只加载属于它的照片。
- 第一次放照片到示例相册时，会把该本的示例页替换成你的私人照片；其他相册不受影响。删除所有自己的照片后，这本书会保留为空白相册，不会重新塞入示例。
- 照片只保存在当前设备的浏览器里，不会上传到 GitHub 或任何服务器；电脑与手机各自拥有自己的书架和藏书内容。
- **旧版单书数据自动迁移**：如果浏览器里还留着上一版的单本相册（标题、照片、页序），升级后这些内容会成为书架上的第一本《我的时光相册》，原照片自动归到这本书名下，不会丢失。

### 手机也能打开

手机与电脑打开同一个网址即可，手机自动使用触屏尺寸：

- 书架在竖屏下完整显示两排书，书脊竖排书名仍可读；横屏和平板也有专门缩放。
- 轻点书脊取书，取出后是单页大图阅读，左右滑动翻页。
- 手机上也支持「新建相册」、改名、从相册选多图、照片匣排序与删除，刷新后保留。
- **在线地址：<https://xiaoyuiiii.github.io/shiyue-memory-book/>**（GitHub Pages，HTTPS，任意网络均可打开）。

<p>
  <img src="docs/mobile-shelf.png" width="255" alt="手机木书架" />
  &nbsp;&nbsp;
  <img src="docs/mobile-reader.png" width="255" alt="手机单页阅读" />
</p>

## 操作速查

| 场景 | 操作 |
| :--- | :--- |
| 取下一本书 | 点桌面 / 手机上的任意一条书脊，或键盘聚焦后按 `Enter` |
| 把书放回书架 | 在阅读界面点左上角「拾页」 |
| 新建相册 | 木书架右上角「新建相册」，随后改书名、加照片 |
| 改书名 | 点顶部书名或封面标题，最多 24 个字符；书脊、封面、扉页、页眉与浏览器标签同步更新 |
| 改单张照片题注 | 打开「照片匣」→ 点照片右侧的铅笔 → 输入名字 → `Enter` 或点空白处保存；`Esc` 取消 |
| 静音 / 恢复声音 | 木书架右下角喇叭；或阅读界面右上角、照片匣按钮左边的喇叭 |
| 加照片 | 阅读界面点「添加照片」；电脑也可直接把图片拖进窗口 |
| 翻页 | 桌面：点左右书页、方向键、底部箭头或按住拖动；手机：点右侧向前、点左侧向后、左右滑动 |
| 管理照片 | 右上角「照片匣」：桌面可拖动排序，手机用上下箭头，也可删除照片 |

## 技术实现

- **前端**：Vite 5、React 18、TypeScript、手写 CSS 3D 与响应式布局；无后端、无数据库服务。
- **书架**：[`src/components/Shelf.tsx`](src/components/Shelf.tsx) 渲染木工框架、装饰与每一本立体书；[`src/styles/shelf.css`](src/styles/shelf.css) 负责木纹材质、书脊烫金、悬停与抽出动画。
- **颜色系统**：[`src/styles/themes.css`](src/styles/themes.css) 为 13 种布面定义统一色板，书架书脊与取出的精装封皮共用。
- **阅读器**：[`src/Reader.tsx`](src/Reader.tsx) 由旧版单书应用拆分而来，保留 `Book` 桌面跨页与 `MobileBook` 手机单页两套阅读布局，并接收当前相册的主题与照片。
- **数据**：[`src/lib/meta.ts`](src/lib/meta.ts) 管藏书目录与旧版迁移，[`src/lib/db.ts`](src/lib/db.ts) 管 IndexedDB，[`src/data/shelf.ts`](src/data/shelf.ts) 定义初始藏书、新书设计和示例照片分配。
- **拟音**：[`src/lib/sound.ts`](src/lib/sound.ts) 用 Web Audio 节点实时合成三种 foley（抽书、翻页、放回），`SoundToggle.tsx` 负责静音与本地偏好；无需任何音频素材。
- **关于 Blender**：制作环境没有安装 Blender，所以这里没有导入 `.blend` 或 `.glb`；改用可复现的 Pillow + NumPy 程序化木纹（生成两张轻量 WebP 贴图）配合实时 CSS 3D 建模。想换成 Blender 渲染的木板/书本模型，只需替换 [`src/assets/shelf/`](src/assets/shelf/) 里的两张木纹即可。

### 本地开发

```bash
# 需要 Node.js 18+
npm install
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

开发模式：`npm run dev`。Windows 也可双击 [`启动拾页.cmd`](启动拾页.cmd) 启动本机预览。

### 目录结构

```text
memory-book/
├─ .github/workflows/deploy-pages.yml   # 推送 main 后自动构建并部署 GitHub Pages
├─ src/
│  ├─ App.tsx                           # 书架与阅读器切换、新建相册、旧版迁移
│  ├─ Reader.tsx                        # 取出的单本相册：阅读、上传、改名、照片匣
│  ├─ components/
│  │  ├─ Shelf.tsx                      # 木书架、书脊、竖排标题、抽出交互
│  │  ├─ Book.tsx / MobileBook.tsx      # 桌面跨页 / 手机单页的 3D 翻转
│  │  ├─ PhotoDrawer.tsx                # 照片排序、删除、铅笔改题注
│  │  ├─ RenameDialog.tsx / Ornaments.tsx / SoundToggle.tsx
│  ├─ data/
│  │  ├─ shelf.ts                       # 13 本初始藏书、主题与装帧、新书设计
│  │  └─ demo.ts                        # 18 张示例照片
│  ├─ lib/ db.ts · images.ts · meta.ts · sound.ts  # IndexedDB、WebP、藏书目录、Web Audio 拟音
│  ├─ assets/shelf/                     # 程序化生成的胡桃木横/竖纹
│  ├─ assets/demo/                      # 示例摄影
│  └─ styles/                           # base / themes / shelf / reader 各层样式
├─ tools/generate_wood.py               # 可复现的胡桃木纹生成脚本
├─ docs/                                # 书桌与手机截图
└─ dist/                                # 生产构建（本地生成，不提交）
```

### 自己重新生成木纹

```bash
python -m pip install pillow numpy
python tools/generate_wood.py src/assets/shelf
```

## 示例照片版权

书架里的初始相册展示用示例照片来自 [Lorem Picsum](https://picsum.photos/)（原图来自 Unsplash），只作为示例；你上传自己的第一张照片后，该本相册的示例页就会被替换。摄影师与原始链接：

- 拾页原版六张：Alejandro Escamilla（id 24 / 25 / 33）、Yoni Kaplan-Nadel（id 27）、Luke Chesser（id 42）、Daniel Genser（id 62）、Tyler Wanlass（id 50）
- id 11 Paul Jarvis · <https://unsplash.com/photos/Cm7oKel-X2Q>
- id 29 Go Wild · <https://unsplash.com/photos/V0yAek6BgGk>
- id 35 Shane Colella · <https://unsplash.com/photos/znM0ujn2RUA>
- id 37 Austin Neill · <https://unsplash.com/photos/erTjj730fMk>
- id 39 Luke Chesser · <https://unsplash.com/photos/pFqrYbhIAXs>
- id 46 Jeffrey Kam · <https://unsplash.com/photos/Nzw3HHsNHYU>
- id 56 Sebastian Muller · <https://unsplash.com/photos/VLdaxYyXJvw>
- id 63 Justin Leibow · <https://unsplash.com/photos/ZJsseAxEcqM>
- id 65 / 69 Alexander Shustov · <https://unsplash.com/photos/2FrX56QL7P8> · <https://unsplash.com/photos/SITaCHf7jjg>
- id 71 Jon Eckert · <https://unsplash.com/photos/IoIbdFdGCnQ>
