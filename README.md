# 大连理工大学 3D · 凌水校区

用 Blender 重建大连理工大学凌水校区。短片《四季大工》从南门出发，经过主楼广场、凌水湖和彩虹桥，最后从冬夜的令希图书馆上空回望校园。

https://github.com/user-attachments/assets/a7402d96-87b5-45a1-8360-f0f076b0db2e

**《四季大工》**　120 秒 · 30 帧/秒 · 立体声　[下载 1440p 原片](https://github.com/PengzhanDu/DLUT-3D-Campus/releases/download/v1.0.0/DLUT-Four-Seasons-1440p.mp4)　·　[查看 13 段运镜时间轴](docs/航拍时间轴.csv)

## 下载工程

两个工程都可以独立打开，修改其中一个不会同步到另一个。**只想看校园或继续建模，下载第一项即可。**

| 文件 | 适合做什么 | 下载 |
| --- | --- | --- |
| **大连理工大学3D.blend** | 浏览建筑、编辑校园、切换机位和渲染静帧。默认相机对准主楼和广场雕像。 | [校园模型 · 1.11 GB](https://github.com/PengzhanDu/DLUT-3D-Campus/releases/download/v1.0.0/DLUT-Campus.zip) |
| **航拍模型.blend** | 编辑 120 秒连续运镜、季节变化和灯光。附完整配乐与环境声混音 `one_mix.wav`。 | [航拍模型 · 1.19 GB](https://github.com/PengzhanDu/DLUT-3D-Campus/releases/download/v1.0.0/DLUT-Flythrough.zip) |
| **四季大工 · MP4** | 直接观看主楼修订版，2560 × 1440，H.264 视频与 AAC 音频。 | [成片 · 686 MB](https://github.com/PengzhanDu/DLUT-3D-Campus/releases/download/v1.0.0/DLUT-Four-Seasons-1440p.mp4) |

大文件放在 [GitHub Releases](https://github.com/PengzhanDu/DLUT-3D-Campus/releases/tag/v1.0.0)。仓库首页的 **Code → Download ZIP** 只包含说明和配套资料。下载后可用 [SHA-256 校验表](SHA256SUMS.txt) 核对文件。

## 打开和浏览

1. 安装 [Blender](https://www.blender.org/download/)。这两个工程均使用 **Blender 5.3.1** 验证，建议使用相同版本。
2. 把所需的 ZIP 完整解压到可写目录。航拍工程请将 `one_mix.wav` 和 `航拍模型.blend` 保持在同一目录。两个工程已内嵌贴图，无需单独下载材质。
3. 在 Blender 中选择 **文件 → 打开**，选中解压出的 `.blend`。首次载入较慢，先用实体模式浏览，按 `Z` 可切换显示模式。
4. 鼠标放在 3D 视图内，按 **小键盘 0** 进入或退出相机视角。没有小键盘可用 **视图 → 摄像机 → 活动摄像机**。按空格键播放或暂停。

## 先渲染一张图

- **校园模型**默认停在第 **145** 帧，活动相机为 `673`。在大纲视图搜索 `674` 或 `675`，选中对应相机，把鼠标移回 3D 视图，按 `Ctrl + 小键盘 0` 切换活动相机。
- **航拍模型**可在时间轴中输入帧号。第 **901** 帧对应 00:30 的主楼段，第 **3121** 帧对应 01:44 的令希图书馆。影片使用一条连续的 24 mm 相机轨迹，详见[逐帧机位表](docs/逐帧机位.csv)。
- 按 **F12** 渲染当前帧，在渲染结果窗口选择 **图像 → 另存为**。机器性能有限时，先把输出分辨率百分比调到 **25%**，将 Cycles 渲染采样上限调到 **8**。正式出图前恢复设置。

| 工程 | 原生分辨率 | Cycles 采样上限 | 帧范围 | 帧率 |
| --- | --- | ---: | ---: | ---: |
| 大连理工大学3D | 3840 × 2160 | 44 | 1–288 | 24 |
| 航拍模型 | 2560 × 1440 | 28 | 1–3600 | 30 |

有兼容显卡时，在 **编辑 → 偏好设置 → 系统 → Cycles 渲染设备** 选择设备，再到 **渲染属性 → 设备** 选择 GPU 计算。显存不足时可改用 CPU。

## 渲染完整的 120 秒航拍

1. 打开 `航拍模型.blend`，保持 **1–3600 帧、步长 1、30 fps**。保留时间重映射的 **旧值 4、新值 5**，以维持原有运镜节奏。
2. 在 **输出属性** 中选择 **PNG**，开启文件扩展名，把路径填为 `//frames/Season_####`。双斜线表示工程所在目录，四个井号表示四位帧号。建议预留至少 **25 GB** 空间。
3. 选择 **渲染 → 渲染动画** 或按 **Ctrl + F12**。输出结果从 `frames/Season_0001.png` 到 `frames/Season_3600.png`。中断后可关闭“覆盖”再继续。修改过镜头或画质时，请换一个空目录，以免混入旧帧。
4. 安装 [FFmpeg](https://ffmpeg.org/download.html)，在包含 `frames` 文件夹和 `one_mix.wav` 的工程目录中打开终端，运行下方命令合成有声 MP4。混音已含配乐和环境声，只需添加一次。

```sh
ffmpeg -framerate 30 -start_number 1 -i "frames/Season_%04d.png" -i "one_mix.wav" -c:v libx264 -crf 17 -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart -shortest "四季大工.mp4"
```

发布的成片另做了调色和片尾标题。直接渲染工程得到的是后期处理前的画面。只想观看成片可直接下载上方原片。

<details>
<summary>可选做法 · 从命令行渲染</summary>

将 Blender 加入系统 PATH，或把命令开头的 `blender` 换成可执行文件路径。在解压目录运行，第一条单独测试第 901 帧，第二条渲染完整序列。

```sh
blender -b "航拍模型.blend" -o "//test/Season_####" -F PNG -f 901
blender -b "航拍模型.blend" -o "//frames/Season_####" -F PNG -a
```

</details>

## 许可与署名

这是个人制作的三维校园演示，主要呈现建筑外观、道路和地形。部分建筑细节、校园活动和四季光照经过艺术处理。实际布局以学校公布的信息为准。

两份工程、影片和配套说明中作者有权授权的原创部分采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.zh-hans)，允许分享、修改和商业使用。请注明作者、项目链接和许可，修改后说明改动。第三方数据和素材按各自许可使用，详见 [资料来源与署名](CREDITS.md) 和 [许可全文](LICENSE)。

> 《大连理工大学 3D · 凌水校区》由 [PengzhanDu](https://github.com/PengzhanDu/DLUT-3D-Campus) 制作，采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 授权。

地图数据 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright) · 地形 [Copernicus DEM GLO-30](https://registry.opendata.aws/copernicus-dem/) · 材质与天空 [Poly Haven](https://polyhaven.com/)
