# 凌工路二号

**大连理工大学凌水校区 · 三维航拍**

[![播放《凌工路二号》，从凌水湖望向彩虹桥，远处是校园建筑。](media/linggong-road.png)](https://pengzhandu.github.io/DLUT-3D-Campus/)

**[▶ 在线播放](https://pengzhandu.github.io/DLUT-3D-Campus/)**　·　[下载 1080p 原片 · 505 MB](https://github.com/PengzhanDu/DLUT-3D-Campus/releases/download/v2.0.0/Linggong-Road-No2.mp4)　·　[沿途画面](docs/沿途画面.md)　·　[原尺寸封面](media/linggong-road.png?raw=true)

钢琴校歌响起，镜头从凌水湖面抬升，掠过彩虹桥和令希图书馆，向西绕进知顺楼环庭。回到教学区后，镜头贴着海山楼北立面下降，从架空层飞向南广场。最后越过伯川图书馆的采光顶，沿校园中轴抵达主楼。

全片 **2 分 11.64 秒**，使用一台虚拟摄影机连续飞行约 **7.15 公里**。3,949 帧画面均在 Blender 中渲染，分辨率为 1920 × 1080，帧率为 30 fps。播放页可按地点跳转，切换到「航线图」可跟随镜头查看位置。

[00:14 令希图书馆](https://pengzhandu.github.io/DLUT-3D-Campus/#t=14.6)　·　[00:22 知顺楼](https://pengzhandu.github.io/DLUT-3D-Campus/#t=22.5)　·　[01:08 海山楼穿越](https://pengzhandu.github.io/DLUT-3D-Campus/#t=68.6)　·　[01:41 南门](https://pengzhandu.github.io/DLUT-3D-Campus/#t=101.2)　·　[01:57 主楼广场](https://pengzhandu.github.io/DLUT-3D-Campus/#t=117.7)

## 下载三维工程

| 工程 | 打开后可以做什么 | 下载 |
| --- | --- | --- |
| `凌水校园.blend` | 浏览凌水主校区与西部校区，编辑建筑、道路、地形和植被，在 1,620 台相机中选择视角 | [校园模型 · 2.01 GB](https://github.com/PengzhanDu/DLUT-3D-Campus/releases/download/v2.0.0/DLUT-Campus.zip) |
| `凌工路二号.blend` | 调整连续航线、镜头和灯光，按 29 个地点标记定位，渲染全片 | [航拍工程 · 2.02 GB](https://github.com/PengzhanDu/DLUT-3D-Campus/releases/download/v2.0.0/DLUT-Flythrough.zip) |

两份工程均基于第 22 版精修模型，分别解压即可使用。每份工程都已打包 47 张贴图。完整文件在 [Releases](https://github.com/PengzhanDu/DLUT-3D-Campus/releases/tag/v2.0.0)，可对照 [SHA-256 校验表](SHA256SUMS.txt) 检查下载结果。

## 从一个画面开始

使用 [Blender](https://www.blender.org/download/) **5.3.1** 打开解压后的工程，按小键盘 `0` 切换相机视角，按 `F12` 渲染当前画面。

- **看校园**　打开 `凌水校园.blend`，默认是南门春景。想从伯川图书馆方向看主楼，可在大纲视图搜索相机 `1291`，选中后把鼠标移入 3D 视图，按 `Ctrl + 小键盘 0`。
- **看运镜**　打开 `凌工路二号.blend`，在时间轴输入 `2131`，即可定位海山楼架空层。序列编辑器使用随包附带的 `soundtrack.m4a`，请保留它和工程的相对位置。

[渲染设置与实测耗时](docs/建模与渲染.md)　·　[航拍时间轴](docs/航拍时间轴.csv)　·　[逐帧机位](docs/逐帧机位.csv)　·　[逐帧用时](docs/渲染耗时.csv)

## 署名

三维建模、摄影与后期由 [PengzhanDu](https://github.com/PengzhanDu) 完成。配乐为《大连理工大学校歌》钢琴版，刘健、王续坤作词，郑述诚作曲。

本项目为个人三维重建。原创部分采用 [CC BY 4.0](LICENSE) 许可，校歌、录音、片头参考字形及校名和标识等第三方内容除外。地图数据 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)。详见[资料来源与署名](CREDITS.md)。
