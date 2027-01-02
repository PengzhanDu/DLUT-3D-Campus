# 大连理工大学 3D 校园

本项目提供凌水校区（含西部校区）的 **Blender 三维模型**，并展示用这套模型渲染的**航拍短片《凌工路二号》**。

<table>
  <tr>
    <td width="50%" align="center">
      <a href="https://pengzhandu.github.io/DLUT-3D-Campus/#t=119"><img src="media/route/3571.webp" alt="沿校园中轴正望主楼和楼前广场"><br><strong>主楼广场</strong></a>
    </td>
    <td width="50%" align="center">
      <a href="https://pengzhandu.github.io/DLUT-3D-Campus/#t=61.7"><img src="media/route/1852.webp" alt="从西侧接近海山楼，远处是教学区和山坡"><br><strong>海山楼</strong></a>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <a href="https://pengzhandu.github.io/DLUT-3D-Campus/#t=24.5"><img src="media/route/0736.webp" alt="俯瞰知顺楼的弧形连廊和中央庭院"><br><strong>知顺楼环庭</strong></a>
    </td>
    <td width="50%" align="center">
      <a href="https://pengzhandu.github.io/DLUT-3D-Campus/#t=95"><img src="media/route/2851.webp" alt="刘长春体育馆的弧形屋顶与中心体育场的蓝色跑道"><br><strong>刘长春体育馆</strong></a>
    </td>
  </tr>
</table>

<p align="center">
  <a href="https://pengzhandu.github.io/DLUT-3D-Campus/"><img src="media/watch-tour.svg" width="510" alt="▶ 在线观看大连理工大学 3D 航拍《凌工路二号》"></a>
</p>

全片 **2 分 11.64 秒**，一台虚拟摄影机沿约 **7.15 公里** 的航线一镜到底。镜头从凌水湖面升起，越过彩虹桥，绕过海山楼塔顶，从北向南穿过架空层，最后沿校园中轴飞向主楼。

点击渲染图可直达对应镜头。[航拍网站](https://pengzhandu.github.io/DLUT-3D-Campus/)支持按 23 处地标跳转，打开「航线图」还能跟随镜头查看当前位置。

## 下载原片与 Blender 工程

| 点击下载 | 格式与大小 | 文件与用途 |
| :--- | :--- | :--- |
| [**航拍原片**](https://github.com/PengzhanDu/DLUT-3D-Campus/releases/download/v2.0.0/Linggong-Road-No2.mp4) | MP4 · 505 MB | 《凌工路二号》1080p 原片，含书法片头和钢琴配乐 |
| [**校园模型**](https://github.com/PengzhanDu/DLUT-3D-Campus/releases/download/v2.0.0/DLUT-Campus.zip) | ZIP · 2.01 GB | `凌水校园.blend`，编辑建筑、道路和地形，切换机位渲染静帧 |
| [**航拍工程**](https://github.com/PengzhanDu/DLUT-3D-Campus/releases/download/v2.0.0/DLUT-Flythrough.zip) | ZIP · 2.02 GB | `凌工路二号.blend`，修改相机动画、调整灯光或重新渲染全片 |

两份工程均基于第 22 版校园模型，各自内嵌 47 张贴图，**按用途下载一份即可**。工程使用 Blender 5.3.1 保存。

[下载 Blender 软件](https://www.blender.org/download/) · [全部发布文件](https://github.com/PengzhanDu/DLUT-3D-Campus/releases/tag/v2.0.0) · [SHA-256 校验表](SHA256SUMS.txt) · [9 张高清渲染图](docs/沿途画面.md) · [原片封面](media/linggong-road.png?raw=true)

## 建模范围与工作量

模型覆盖凌水校区（含西部校区）及相邻道路。建模时先用 OpenStreetMap 确定路网和建筑轮廓，用 Copernicus DEM 构建地形，再对照校园地图和实景影像，逐处调整坡道、台阶与路缘的高差。

| 第 22 版校园模型 | 模型规模与复核工作 |
| --- | --- |
| 校园场景 | 9,005 个对象，其中包括 1,620 台相机 |
| 近景与远景网格 | 5,868 个网格，约 6,448 万个顶点、3,935 万个多边形面 |
| 材质与贴图 | 5,016 个材质，47 张内嵌贴图 |
| 道路与照明 | 检查 10,342 处路面接点，核对 324 盏灯的杆位 |

## 使用模型与航拍工程

完整解压 ZIP 后打开其中的 `.blend` 文件。首次加载需要一些时间，进入 3D 视图后按 `Z` 选择「实体」模式，可以更流畅地浏览。

### 从伯川图书馆看主楼

1. 打开 `凌水校园.blend`，按小键盘 `0` 进入相机视图。默认机位 `1118` 对准南门校名石。
2. 在大纲视图搜索 `1291`，选中「伯川 · 从南楼顶向主楼」。将鼠标移回 3D 视图，按 `Ctrl + 小键盘 0` 切换机位。
3. 按 `F12` 渲染当前画面，在渲染窗口选择「图像 → 另存为」。

### 定位海山楼穿越镜头

打开 `凌工路二号.blend`，在时间轴输入第 `2131` 帧，按小键盘 `0`。此时正是影片 [01:11](https://pengzhandu.github.io/DLUT-3D-Campus/#t=71)，镜头向南穿过海山楼架空层。把时间轴拖回第 `2059` 帧，再播放到第 `2197` 帧，就能看到从北侧入口转向南广场的全过程。

<details>
<summary><strong>查看 23 处地标的播放时间和 Blender 帧号</strong></summary>

| 时间 | 地点（点击播放） | 帧号 |
| :--- | :--- | ---: |
| 00:00 | [凌水湖与彩虹桥](https://pengzhandu.github.io/DLUT-3D-Campus/#t=0) | 1 |
| 00:12 | [西部转盘](https://pengzhandu.github.io/DLUT-3D-Campus/#t=12) | 361 |
| 00:14.6 | [令希图书馆](https://pengzhandu.github.io/DLUT-3D-Campus/#t=14.6) | 439 |
| 00:22.5 | [化工楼](https://pengzhandu.github.io/DLUT-3D-Campus/#t=22.5) | 676 |
| 00:28 | [西部校区宿舍](https://pengzhandu.github.io/DLUT-3D-Campus/#t=28) | 841 |
| 00:35 | [西校区体育场](https://pengzhandu.github.io/DLUT-3D-Campus/#t=35) | 1,051 |
| 00:37 | [机械楼](https://pengzhandu.github.io/DLUT-3D-Campus/#t=37) | 1,111 |
| 00:38 | [材料楼](https://pengzhandu.github.io/DLUT-3D-Campus/#t=38) | 1,141 |
| 00:41 | [中心食堂](https://pengzhandu.github.io/DLUT-3D-Campus/#t=41) | 1,231 |
| 00:43 | [未来学习中心](https://pengzhandu.github.io/DLUT-3D-Campus/#t=43) | 1,291 |
| 00:49 | [八角楼](https://pengzhandu.github.io/DLUT-3D-Campus/#t=49) | 1,471 |
| 00:51 | [建筑艺术馆](https://pengzhandu.github.io/DLUT-3D-Campus/#t=51) | 1,531 |
| 00:53 | [综合教学一号楼](https://pengzhandu.github.io/DLUT-3D-Campus/#t=53) | 1,591 |
| 00:57 | [海晖楼](https://pengzhandu.github.io/DLUT-3D-Campus/#t=57) | 1,711 |
| 01:00 | [海山楼](https://pengzhandu.github.io/DLUT-3D-Campus/#t=60) | 1,801 |
| 01:16 | [大学生活动中心](https://pengzhandu.github.io/DLUT-3D-Campus/#t=76) | 2,281 |
| 01:22 | [创新创业学院](https://pengzhandu.github.io/DLUT-3D-Campus/#t=82) | 2,461 |
| 01:25 | [工训中心](https://pengzhandu.github.io/DLUT-3D-Campus/#t=85) | 2,551 |
| 01:33 | [刘长春体育馆与游泳馆](https://pengzhandu.github.io/DLUT-3D-Campus/#t=93) | 2,791 |
| 01:41.2 | [南门校名石](https://pengzhandu.github.io/DLUT-3D-Campus/#t=101.2) | 3,037 |
| 01:45 | [中心田径场](https://pengzhandu.github.io/DLUT-3D-Campus/#t=105) | 3,151 |
| 01:49.6 | [伯川图书馆](https://pengzhandu.github.io/DLUT-3D-Campus/#t=109.6) | 3,289 |
| 01:57.7 | [主楼广场](https://pengzhandu.github.io/DLUT-3D-Campus/#t=117.7) | 3,532 |

网页按地点导航，工程用 [29 个时间线标记](docs/航拍时间轴.csv)细分运镜。第 1 帧对应影片第 0 秒，换算公式为 `帧号 = 秒数 × 30 + 1`。

在播放页按空格暂停或继续，`←` `→` 后退或前进 5 秒，`↑` `↓` 调节音量，回车切换全屏。

</details>

## 渲染参数与设备

《凌工路二号》使用单张 **NVIDIA GeForce RTX 4090 D** 和 **OptiX** 渲染。两个进程并行输出 3,949 张 PNG，共 11.26 GB，实际用时约 **11 小时 23 分钟**，不含后期合成。

| 渲染参数 | 航拍工程设置 |
| --- | --- |
| 渲染引擎 | Blender 5.3.1 · Cycles |
| 分辨率与帧率 | 1920 × 1080 · 30 fps |
| 帧范围与格式 | 第 1 至 3,949 帧，步长 1，PNG（RGB，8 位） |
| 自适应采样 | 最少 28 次，最多 64 次，噪波阈值 0.014 |
| 光线反弹 | 总计最多 3 次，漫反射 1 次，光泽 2 次 |
| 运动模糊 | 开启，快门 0.38 |
| 色彩与降噪 | AgX · OpenImageDenoise |

### 重新渲染

1. 在「编辑 → 偏好设置 → 系统」选择 Cycles 渲染设备，再到「渲染属性」确认设备。支持 OptiX 的 NVIDIA 显卡可沿用原片设置。
2. 在航拍工程中按 `F12` 试渲第 `2131` 帧。只检查构图时，可暂用 50% 输出比例，最小采样设为 4，最大采样设为 8。
3. 正式渲染前恢复 100% 输出比例和上表的采样值。工程默认覆盖同名文件，请选择**新的空目录**。设置帧范围后按 `Ctrl + F12` 输出 PNG 序列。
4. 保留与工程同目录的 `soundtrack.m4a`，按[合成步骤](docs/建模与渲染.md#渲染全片)将图片序列和音轨合成视频。直接渲染得到无字画面，原片的书法片头、调色和片尾淡出在后期完成。

### 调整航拍角度

先将航拍工程另存为副本。在大纲视图选中「凌工路二号 · 连续航拍」，回到 3D 视图，按小键盘 `0` 进入[相机视图](https://docs.blender.org/manual/en/latest/editors/3dview/navigate/camera_view.html)。以下操作使用默认的全局变换方向。

- **抬头或俯拍**　依次按 `R` `X` `X`，移动鼠标调整俯仰，单击确认。
- **向左或向右转**　依次按 `R` `Y` `Y`，移动鼠标调整朝向，单击确认。
- **扩大取景范围**　在「相机数据属性 → 镜头」中，试着将第 `2131` 帧的焦距从约 21.39 mm 调到 18 mm，让更多立柱入画。

**保存单帧构图**　将鼠标悬停在改动过的「旋转」或「焦距」属性上，按 `I` 写入关键帧，再按 `F12` 预览。

**修改连续镜头**　原航线逐帧记录位置、旋转和焦距。只改一帧，下一帧就会回到原来的角度。要保持飞行路线、只调整朝向，可在动画摄影表中选中相机的旋转通道，保留片段首尾两帧，仅删除中间的旋转关键帧。再在片段中间调整朝向并插入旋转关键帧，播放整段检查过渡。

[逐帧机位与焦距](docs/逐帧机位.csv) · [逐帧渲染耗时](docs/渲染耗时.csv) · [完整建模与渲染说明](docs/建模与渲染.md) · [航拍网站源码](https://github.com/PengzhanDu/DLUT-3D-Campus/tree/gh-pages)

## 开源协议与音乐来源

三维建模、虚拟摄影与后期由 [PengzhanDu](https://github.com/PengzhanDu) 完成。项目中作者有权授权的原创部分采用 [CC BY 4.0 署名许可](LICENSE)。分享或改编时，请注明作者、项目出处和[许可链接](https://creativecommons.org/licenses/by/4.0/deed.zh-hans)，并说明所作修改。

地图数据 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)。校歌曲谱、演奏与录音、片头参考字形、校名及标识等第三方内容不在上述许可范围内。详见[资料来源与署名](CREDITS.md)。

**音乐来源**　《大连理工大学校歌》钢琴版，来自 B 站 UP 主 **银河之尊**。刘健、王续坤作词，郑述诚作曲。
