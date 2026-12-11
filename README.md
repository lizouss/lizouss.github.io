# 个人学术主页

纯静态网站（HTML + CSS + 原生 JS），不需要构建工具，可以直接部署到 GitHub Pages。

## 目录结构

```
├── index.html        页面骨架（一般不用改）
├── data.js           ★ 全部内容都在这里：简介、新闻、论文、项目、经历、奖项……
├── assets/           论文配图（assets/pubs/）、旅行照片（assets/travel/ 与 thumb/）、简历 PDF、favicon
├── tools/            process_photos.py：压缩照片、生成缩略图、清除 EXIF
├── css/style.css     样式（主题色在文件顶部 :root 里）
├── js/latent.js      3D 点云（首页 Fig. 1 与页底地球 Fig. 2）
├── js/china.js       中国国界轮廓（简化版，数据来自阿里云 DataV）
├── js/terminal.js    交互式终端
├── js/main.js        渲染和滚动动效
└── .nojekyll         告诉 GitHub Pages 不要用 Jekyll 处理
```

## 日常更新

1. **改文字**：只改 `data.js`。每个字段都有中文注释。
2. **头像**：当前设计首屏用 Fig. 1 代替照片，`profile.avatar` 暂时没有用到。
3. **简历**：把 PDF 放到 `assets/cv.pdf`，再把 `profile.cv` 改成 `"assets/cv.pdf"`。留空时首屏显示一个灰色虚线的 “CV soon” 按钮。
4. **论文配图**：用脚本一键生成缩略图和大图（自动压缩、清除 EXIF）：
   ```bash
   python3 tools/process_photos.py --pub 原图路径 名字
   ```
   再在 `data.js` 对应论文里填 `image: "assets/pubs/thumb/名字.jpg"` 和 `figure: "assets/pubs/名字.jpg"`。
   列表里显示缩略图，点击放大显示大图。不填的话会自动生成一张和 Fig. 1 同色系的小散点图。
5. **隐藏某个板块**：把对应数组设成 `[]`，导航栏会自动跟着变。
6. **网页标题 / 图标**：`index.html` 里的 `<title>`（给搜索引擎看）和 `assets/favicon.svg`。
7. **换主题色**：`css/style.css` 顶部的变量。`--c1 ~ --c5` 是研究方向的颜色，点云、兴趣标签、自动封面都会跟着变。
8. **点云标签**：来自 `profile.interests`，建议 3~6 个短词。

## 页底地球与旅行照片

页面滚动到底部时，点云会变成地球，点阵拼出中国地图，每个去过的地方是一个小圆点。地球下方是一条照片导览带：
- 左右滑动或点箭头，滑到哪张，地球上就高亮哪个地点，并画一条从上一站飞过来的航线。
- 点地图上的圆点也会跳到对应照片。
- 没人操作时会每 3.6 秒自动前进一站；手动操作后暂停 8 秒。

**添加或修改一个地点：**

1. 用脚本处理照片（需要 Pillow：`pip install Pillow`）：
   ```bash
   python3 tools/process_photos.py ~/Pictures/敦煌.jpg dunhuang
   ```
   会生成：
   - `assets/travel/dunhuang.jpg`：大图，长边 1440px，用于放大查看（约 100–400KB）
   - `assets/travel/thumb/dunhuang.jpg`：缩略图，用于照片带（约 20–50KB）

   脚本会按拍摄方向转正，并**清除 EXIF 信息（包括 GPS 定位）**。可以一次处理多张：`原图1 名字1 原图2 名字2 ...`。
2. 在 `data.js` 的 `travel` 列表里加一行：
   ```js
   { name: "Dunhuang", nameZh: "敦煌", lat: 40.14, lon: 94.66,
     photo: "assets/travel/dunhuang.jpg", thumb: "assets/travel/thumb/dunhuang.jpg",
     caption: "English caption, shown in a handwritten font.",
     captionZh: "中文配字，毛笔字体小字显示",
     date: "2025.07" },          // 可选
   ```
   - `lat` 是纬度，`lon` 是经度。可以在 https://lbs.amap.com/tools/picker 点地图获取；高德给出的是“经度,纬度”，注意顺序。
   - 还可以加 `story`（放大后显示的一段话，可写 HTML）和 `gallery`（同一地点的更多照片）。
   - 列表顺序就是导览顺序。
   - 中文地名和中文配字的字体只按需下载用到的字，新增文字不需要额外操作。
3. 提交并推送，网站就会更新。

原图放在 `fig_origin/`，已写进 `.gitignore`，不会被上传（原图里有 GPS 定位，体积也大）。

## 本地预览

```bash
cd person_web
python3 -m http.server 8000
# 浏览器打开 http://localhost:8000
```

直接双击 `index.html` 打开也可以。

## 小彩蛋

- 首页的 Fig. 1 是研究方向的“嵌入空间”，每个方向是一簇点。鼠标经过时会像 attention 一样连向附近的点；悬停 About 里的研究兴趣，会高亮对应的那一簇。
- 往下滚动时点云会变形：簇 → 超球面（About）→ loss landscape（Publications）→ Transformer 层（Projects）→ 星系（Experience）→ 地球（Contact）。
- 终端命令有 `help`、`whoami`、`pubs`、`train`、`morph <形状>`（例如 `morph globe`）、`goto <板块>`、`contact`，还藏了几个（比如 `sudo`、`nvidia-smi`）。
- 系统开启“减少动态效果”时，动画会自动关闭。

## 外部资源（国内镜像）

为了大陆访问速度，字体和图标都走国内镜像：
- 字体：`fonts.loli.net`（Google Fonts 镜像，用法与 fonts.googleapis.com 完全相同）
- 图标：`cdn.staticfile.net`（Font Awesome、Academicons）
- 平滑滚动库 Lenis：`registry.npmmirror.com`

镜像万一失效：字体会退回系统字体，平滑滚动会退回浏览器原生滚动，页面内容不受影响。
需要换回官方源时，把 `index.html` 和 `js/main.js` 里的 `fonts.loli.net` 改回 `fonts.googleapis.com` 即可。
