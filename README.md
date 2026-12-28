# 大连理工大学 3D · 凌水校区

基于 Blender 制作的大连理工大学凌水校区三维模型，涵盖校园建筑、道路、地形和植被。项目包含校园模型和航拍动画两份独立工程。

《四季大工》是一部 120 秒的三维动画。镜头从南门出发，沿汇英路进入校园，经过主楼广场、凌水湖和彩虹桥，最后从令希图书馆上空回望冬夜的校园。

https://github.com/user-attachments/assets/a7402d96-87b5-45a1-8360-f0f076b0db2e

[下载 1440p 原片（686 MB）](https://github.com/PengzhanDu/DLUT-3D-Campus/releases/download/v1.0.0/DLUT-Four-Seasons-1440p.mp4) · [查看航拍时间轴](docs/航拍时间轴.csv)

## 下载工程

| 工程 | 主要用途 | 下载 |
| --- | --- | --- |
| 大连理工大学3D.blend | 浏览校园、编辑建筑、渲染静帧 | [ZIP · 1.11 GB](https://github.com/PengzhanDu/DLUT-3D-Campus/releases/download/v1.0.0/DLUT-Campus.zip) |
| 航拍模型.blend | 调整相机轨迹、季节和灯光，渲染完整动画 | [ZIP · 1.19 GB](https://github.com/PengzhanDu/DLUT-3D-Campus/releases/download/v1.0.0/DLUT-Flythrough.zip) |

两份工程可以独立使用，修改其中一份不会影响另一份。模型和成片存放在 [Releases](https://github.com/PengzhanDu/DLUT-3D-Campus/releases/tag/v1.0.0)。仓库首页的 **Code → Download ZIP** 仅包含文档和数据表。下载后可通过 [SHA-256 校验表](SHA256SUMS.txt) 检查文件完整性。

[打开和浏览](#打开和浏览) · [单帧渲染](#单帧渲染) · [硬件配置](#硬件配置) · [渲染耗时](#渲染耗时) · [完整动画](#渲染完整的-120-秒航拍) · [云端渲染](#命令行与云端渲染)

## 打开和浏览

建议使用 [Blender](https://www.blender.org/download/) **5.3.1**。完整解压下载的 ZIP，在 Blender 中选择 **文件 → 打开**，载入 `.blend` 文件。两份工程都已内嵌贴图。航拍工程另附配乐和环境声混音 `one_mix.wav`，请将它和 `航拍模型.blend` 放在同一目录。

浏览校园时，按 `Z` 选择「实体」模式，可以减轻视图显示的负担。按小键盘 `0` 进入或退出相机视角，也可以通过 **视图 → 摄像机 → 活动摄像机** 切换。空格键用于播放和暂停。

模型保留了西南门的围栏和美团外卖柜。彩虹桥一带根据实景照片调整了桥面坡度、两侧引道和桥下步道的高差。动画约 **1 分 14 秒** 处，镜头沿修远路向西越过桥面。

## 显卡设置

1. 在 **编辑 → 偏好设置 → 系统 → Cycles 渲染设备** 中选择对应的渲染方式，勾选要使用的显卡。
2. 在 **渲染属性** 中将引擎设为 **Cycles**，设备选择 **GPU 计算**。

《四季大工》使用 NVIDIA RTX 4090 和 OptiX 渲染。其他兼容设备可选 CUDA（NVIDIA）、HIP（AMD Radeon）、oneAPI（Intel Arc）或 Metal（Apple 芯片）。没有兼容显卡时可使用 CPU。详见 [Blender 的 GPU 渲染说明](https://docs.blender.org/manual/en/latest/render/cycles/gpu_rendering.html)。

## 单帧渲染

**校园模型**默认停在第 145 帧，`673` 号相机正对主楼和广场上的毛泽东像。如需切换角度，在大纲视图中搜索并选中 `674` 或 `675` 号相机，将鼠标移到 3D 视图，按 `Ctrl + 小键盘 0`。

**航拍模型**使用一台焦距为 24 mm 的相机完成连续运镜。在时间轴输入帧号即可定位。第 901 帧对应主楼广场，第 2209 帧对应彩虹桥，第 3121 帧对应令希图书馆。完整的相机位置和朝向见[逐帧机位表](docs/逐帧机位.csv)。

按 `F12` 渲染当前帧，在结果窗口选择 **图像 → 另存为**。初次检查构图时，可在 **输出属性 → 格式** 中将分辨率比例设为 25%，在 **渲染属性 → 采样 → 渲染** 中将最大采样数设为 8。正式渲染前请恢复[原始参数](#渲染参数)。

## 硬件配置

《四季大工》在一台单卡服务器上完成渲染。

| 项目 | 实际配置 |
| --- | --- |
| 显卡 | 1 张 NVIDIA GeForce RTX 4090，24 GB 显存 |
| 处理器 | Intel Xeon Platinum 8358P @ 2.60 GHz，16 vCPU |
| 内存 | 120 GB |
| 磁盘 | 30 GB 系统盘，50 GB 数据盘 |
| 系统镜像 | Ubuntu 22.04，CUDA 12.8，Python 3.12，PyTorch 2.8.0 |

Python 和 PyTorch 随服务器镜像提供。使用 Blender 打开和渲染工程时，无需单独安装这两个组件。

两份工程也在一台 Windows 11 笔记本上通过了加载和资源检查，配置为 i5-13500HX、16 GB 内存和 RTX 4060 Laptop 8 GB。下文的渲染耗时来自上表中的服务器。

本地渲染完整动画建议使用 32 GB 以上内存、至少 12 GB 显存，并在 SSD 上预留约 30 GB。成片用到的 3600 张 PNG 共占 16.64 GB，还需为工程、缓存和视频合成留出空间。

<details>
<summary>不同用途的配置建议</summary>

| 用途 | CPU 建议 | 系统内存 | 独立显卡显存 | 建议可用空间 |
| --- | --- | ---: | ---: | ---: |
| 浏览模型、调整机位、低分辨率试渲 | 6 核 | 16 GB | 8 GB | 5 GB |
| 编辑校园、输出单张 4K 图 | 8 核或以上 | 32 GB | 12 GB 或以上 | 10 GB |
| 连续渲染 1440p 航拍 | 8 核或以上 | 32–64 GB | 12–24 GB | 30 GB 或以上 |

表格按独立显卡估算，各档配置仅供参考，未经逐项测试。采用 Apple 芯片的 Mac 使用统一内存。另见 [Blender 系统要求](https://www.blender.org/download/requirements/)。

</details>

## 渲染耗时

《四季大工》以 2560 × 1440、30 fps 输出，共 3600 帧。根据每张 PNG 记录的 `RenderTime` 统计，**平均每帧 13.95 秒，累计约 13 小时 57 分钟**。累计值仅计算成片采用的画面，实际计费时长以服务器账单为准。

不同场景的渲染时间有一定差异。主楼广场的第 901 帧耗时 23.67 秒，彩虹桥的第 2209 帧耗时 12.91 秒。估算本机用时，可以按正式画质分别试渲主楼（901–905 帧）、彩虹桥（2205–2209 帧）和令希图书馆（3121–3125 帧），取这 15 帧的平均值。

全片正好有 3600 帧，单机顺序渲染时，平均每帧的秒数与全片所需的小时数相同。例如平均每帧 20 秒，渲染全片约需 20 小时。

<details>
<summary>逐帧统计与计算范围</summary>

最终序列包含 3278 张原始帧和 322 张补渲帧，每个帧号只统计一次。单帧耗时中位数为 13.59 秒，90% 的帧在 15.61 秒内完成，最慢的一帧耗时 29.56 秒。

统计不含未采用的版本、失败重试、文件传输和后期编码。并行任务的渲染时间按帧分别累加。

[查看 3600 帧的耗时和文件大小](docs/渲染耗时.csv)

</details>

## 渲染参数

航拍工程默认输出 1440p，最大采样数为 28。输出 1080p 时，将分辨率比例改为 75% 即可。预览动画可使用 50% 分辨率（1280 × 720）和 16 次采样。两个工程均启用了合成和降噪，视图变换为 `Khronos PBR Neutral`。

<details>
<summary>两个工程的默认参数</summary>

| 设置 | 大连理工大学3D.blend | 航拍模型.blend |
| --- | --- | --- |
| 输出分辨率 · 100% | 3840 × 2160 | 2560 × 1440 |
| 帧范围与帧率 | 1–288 · 24 fps | 1–3600 · 30 fps |
| 时间重映射（旧 → 新） | 100 → 100 | **4 → 5** |
| 最大采样 / 最小采样 | 44 / 自动 | 28 / 4 |
| 自适应采样噪声阈值 | 0.031 | 0.0375 |
| 最大反弹 / 漫反射 / 光泽 | 4 / 2 / 2 | 3 / 1 / 2 |
| OpenImageDenoise 降噪 | CPU | GPU |
| 运动模糊 | 关闭 | 开启，快门 0.384 |
| 持久数据 / 合成设备 | 关闭 / GPU | 开启 / CPU |
| 输出格式 | PNG · RGB · 8 位 | PNG · RGB · 8 位 |
| 覆盖已有帧 | 开启 | 关闭 |

</details>

## 渲染完整的 120 秒航拍

建议先输出 PNG 序列，再合成视频。这样可以在中断后继续渲染，也方便单独替换某一段画面。

1. 打开 `航拍模型.blend`，将帧范围设为 **1–3600**，步长为 **1**，帧率为 **30 fps**。动画最初按 24 fps 编排，请保留时间重映射的 **旧值 4、新值 5**，以保持原有运镜速度。
2. 在 **输出属性** 中选择 **PNG**，勾选文件扩展名，输出路径填入 `//frames/Season_####`。Blender 会在工程所在目录的 `frames` 文件夹中生成 `Season_0001.png` 至 `Season_3600.png`。
3. 选择 **渲染 → 渲染动画**，或按 `Ctrl + F12`。航拍工程默认跳过同名文件。调整画质后，建议改用空目录，避免混入之前的试渲帧。
4. 确认 3600 张图片完整可读。安装 [FFmpeg](https://ffmpeg.org/download.html)，在包含 `frames` 文件夹和 `one_mix.wav` 的工程目录中打开终端，执行以下命令。

```sh
ffmpeg -framerate 30 -start_number 1 -i "frames/Season_%04d.png" -i "one_mix.wav" -c:v libx264 -crf 17 -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart -shortest "四季大工.mp4"
```

命令会生成带配乐和环境声的 `四季大工.mp4`。发布版另做了后期调色，并在最后三秒叠加了片名。

## 命令行与云端渲染

以下命令适用于 Blender 5.3.1 和支持 OptiX 的 NVIDIA RTX 显卡。进入航拍工程目录，先渲染一帧，确认显卡和输出路径正常后，再按需渲染片段或整片。

```sh
# 单帧测试，结果保存到 test 目录
blender -b "航拍模型.blend" -o "//test/Season_####" -F PNG -f 901 -- --cycles-device OPTIX

# 只渲染主楼段的 5 帧，检查用时和显存
blender -b "航拍模型.blend" -o "//test-main/Season_####" -F PNG -s 901 -e 905 -a -- --cycles-device OPTIX

# 正式渲染整片
blender -b "航拍模型.blend" -o "//frames/Season_####" -F PNG -s 1 -e 3600 -a -- --cycles-device OPTIX
```

若系统未配置 Blender 的命令行路径，Windows PowerShell 中可将开头的 `blender` 替换为 `& "实际安装目录\blender.exe"`。使用 CPU 渲染时，将末尾的 `OPTIX` 改为 `CPU`。

在服务器上，建议将工程和输出文件放在数据盘。分批渲染时，用 `-s` 和 `-e` 指定起止帧。两个端点都计入渲染范围，例如第一批为 1–300 帧，第二批从 301 帧开始。文件回传并校验后，可关闭实例并确认计费状态。更多选项见 [Blender 命令行文档](https://docs.blender.org/manual/en/latest/advanced/command_line/render.html)。

## 常见问题

**视窗播放不流畅**

视窗需要实时计算场景，预览帧率可能低于成片帧率。可先渲染一两秒的片段，按 30 fps 播放，检查运镜是否流畅。

**显存不足**

尝试关闭 GPU 降噪，将合成设备切换为 CPU，或关闭「持久数据」。降低分辨率只能减少部分显存占用。如果场景本身超出显存容量，可在系统内存充足时改用 CPU 渲染。

**修改镜头后仍显示原画面**

检查输出目录里是否已有同名 PNG。将需要替换的帧移到其他目录，再重新渲染对应片段。渲染中断后留下的空文件或损坏帧也需要先移出。

## 许可与署名

这是个人制作的校园模型。部分建筑细节和地形高差依据照片与地图估算。如发现模型与实景有出入，欢迎在 [Issues](https://github.com/PengzhanDu/DLUT-3D-Campus/issues) 中注明位置、观察方向，并附上对照照片。

两份工程、影片和说明中作者有权授权的原创部分采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.zh-hans) 许可，允许分享、修改和商业使用。使用时请注明作者、项目链接和许可，如有修改请说明改动。

> 《大连理工大学 3D · 凌水校区》由 [PengzhanDu](https://github.com/PengzhanDu/DLUT-3D-Campus) 制作，采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 授权。

第三方数据和素材沿用各自的许可。地图数据 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，地形来自 [Copernicus DEM GLO-30](https://registry.opendata.aws/copernicus-dem/)，材质和天空来自 [Poly Haven](https://polyhaven.com/)。详见[资料来源与署名](CREDITS.md)和[许可全文](LICENSE)。
