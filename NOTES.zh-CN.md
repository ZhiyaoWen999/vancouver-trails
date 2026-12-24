# Vancouver Trails · 温哥华与周边十景

下载后可直接用支持 WebGL 2、导入映射和 DecompressionStream 的 Chrome 或 Edge 打开 index.html。场景与地形随文件提供。游戏无需联网，不需要 API 密钥。左上角是项目标识，顶部「地点」或 M 打开探索地图。首页默认从狮门大桥海堤开始，只保留实测地形版。

## 这版的声音和画面

打开游戏后点右上角的喇叭，或在初次进入时开始行走。按 V 或点喇叭静音和恢复。把鼠标移到喇叭上可以调音量，触屏点亮喇叭后拖动滑块。浏览器允许本地存储时会记住音量和手动静音。切换标签页时声音会暂停。声音只在本机生成，页面无需访问麦克风。

- 海堤上能听到浪涌和低沉的船声。自由走进林内，岸边的浪声逐渐减弱。转动视角会改变左右声道的音量分配。
- 林恩峡谷走向吊桥中央时，溪流声增强。按下俯瞰按钮，可以听见更近的水声和短回声。
- 深湾的皮艇沿弧线前进，船头沿曲线切线方向转动。船桨、水滴轨迹、扩散水纹与左右声道交替的入水声由同一个动作时钟控制。
- 乘缆车、乘水上巴士和看水上飞机时，能听见各自的机械声。改变雨雪、季节和昼夜会影响环境声。
- 行走时按地面和路线位置模拟铺装、泥土、木板、岩石、沙地和积雪上的脚步。加速时限制脚步频率，暂停或行走受阻时停止触发。滑动里程条不会模拟脚步。

声音由 dist/soundscape.js 使用 Web Audio 在浏览器实时合成。风、波浪、溪流、鸟鸣和动作音效均为模拟，未使用实地录音。声源方位、水深、地表材质和近岸作用范围是估计值。部分自由行走区域沿用步道的材质分类。

Vancouver-Trails.jpg 是本版游戏的截图总览。狮门大桥增加桥塔钢构、护栏、灯光、车辆和潮痕，船只补充了舷窗和索具。其余地点更新了木板和石面纹理、岩块落地位置、近岸水纹、建筑细部及船艇。Deep Cove 的远岸树林和码头是示意景观，未改变测绘区域的高程。

## 其他九个地点的画面

地图中的 10 个地点均可直接进入。九个地点沿用原来的路线、地面和地表采样，更新了模型、材质、光照及地图缩略图。加里波第湖的观星镜头向营地偏转，便于同时看到星空和帐篷。

| 地点 | 在场景内可观察的变化 |
| --- | --- |
| 林恩峡谷 | 吊桥木板上的树影、河床上方随落差变化的溪水与急流 |
| 深湾 | 瞭望点下方的林岸、皮艇航行形成的水纹 |
| 松鸡山 | 林缘与岩块、红色缆车的玻璃和吊架 |
| 柏树山 | 观景台、暮色中的建筑灯光和水岸 |
| 灯塔公园 | 潮湿岩层、灯塔栏杆、暮色里的灯光 |
| 英吉利湾 | 沙滩干湿过渡、石雕投影及近岸波纹 |
| 格兰维尔岛 | 木栈道、花箱、灯串和水上巴士尾流 |
| 乔弗里湖 | 远山雪线、湖岸石块、浅水渐变和山体倒影 |
| 加里波第湖 | 林间草甸、冰川湖水纹、帐篷透光与营灯 |

dist/habitat.js 生成近景植物与远景树丛，dist/surfaces.js 在切换场景时生成遮挡深度图，并负责地面、岩石和木材。树影位置固定，光照颜色和强度随天气与时刻改变。dist/watershed.js 处理溪流与水面，dist/landmarks.js 为缆车、灯塔、码头和营地等补充细节。水色参考岸线和估算的水深。浪高、远岸、植被、岩石摆放与雪线均为视觉模拟，未引入实测水下地形或逐株测绘数据。

## 狮门大桥 · 海堤画面更新

- dist/forest.js 根据地表模型中提取的候选树冠位置生成针叶林。枝叶和蕨类的纹理由程序绘制，近处增加了弯曲枝条、灌木和草丛。树木种类、单株位置和大小均有估算。
- dist/coastal.js 生成岩块的分层轮廓、矿物纹理、青苔和潮湿水线。载入时从两个方向渲染深度图，分别估算树冠遮光和岩石、路沿及长椅的接触阴影。树影位置固定，强度和色温随天气、时刻调整。太阳和月亮是视觉模拟，不对应当天的天文方位。
- dist/tidal.js 叠加四组位移波和三层细波法线，按观察角度调整水色与倒影。镜像相机裁去水面下的地形，泡沫参考岸边地形和岩块位置。货轮尾流跟随船位和船头朝向。水位、风浪和船舶均为模拟。
- 海堤与狮门大桥使用独立的渲染模块。路线、地表采样与之前的海堤版本相同。
- 桥塔细节、桥面车流和船体附属部件在 dist/narrows.js。车流、灯光与船期均为模拟。可以在右上角 FPS 面板用自己的设备测试性能。

## 地图与语言

- 点击地图上的地点名或右侧列表即可快速旅行。黄色标记代表当前位置。距离按场景参考点之间的大圆距离计算，单位为公里。悬停时的虚线表示两点的直线联系，不代表一条实地道路。地图支持拖动、滚轮、双指缩放，顶部可切到全境、温哥华、湖区。◎ 可以定位当前场景。
- 游戏和地图右上角可切换中文和英文。切换时保留相机和步行进度。浏览器允许时会记住语言。界面、地点、帮助、天气和引导文字按单一语言显示。数据提供方、许可证及必要专名沿用官方写法。
- 区域总览取自四幅 Copernicus GLO-30 栅格。以北纬 49.78° 为参考纬度作等距圆柱投影。总览按约 80 米网格制图，温哥华细图约 30 米。颜色和山体晕渲按高程与坡度计算，水面依据零值和平缓区域估计。由于地表模型包含树木、建筑等，岸线和湖面可能存在偏差。比例尺为近似值。区域图与场景内的「地形」视图分开。

## 操作

- 空格播放或暂停，W、S 前后移动，A、D 侧移。右下角调整 1、2、5、10、30 倍行走速度。1 倍按平面距离每秒 1.4 米计算。
- F 切换自由移动。拖动转向，滚轮或双指缩放，双击回正。触屏可使用画面中的方向键。按 R 回起点，P 保存照片。
- 各地的黄色按钮打开自动演示。可在观看时拖动环视。再次点击返回原里程。太阳图标调整时刻、季节、降水和独立时钟流速。
- 2 切换漫步，4 查看地形。拖动旋转地形，缩放跟随里程标记。6 个地点附有从 DSM 提取的地表采样点。Stanley Park 可在右上角点击 FPS，测试实测地形下的渲染性能。

## 范围

10 段独立的示意路线合计 1,037.887 米。各场景使用米制地形，保持垂直比例。步道按选点估算平面长度。林恩峡谷吊桥和格兰维尔岛栈道使用单独的桥面模型。线路不代表官方步道和实时通行状况。仅供体验，请勿用于导航。

| 地点 | 长度 m | 高程数据 | 体验 |
| --- | ---: | --- | --- |
| Stanley Park | 160 | LidarBC 2025 DEM 与 DSM | 看货轮过桥 |
| Lynn Canyon | 88.4 | LidarBC 2025 DEM 与 DSM | 俯瞰峡谷 |
| Deep Cove | 68.2 | LidarBC 2025 DEM 与 DSM | 划皮划艇 |
| Grouse Mountain | 117.4 | GLO-30 地表 | 乘缆车 |
| Cypress Mountain | 104.3 | LidarBC 2016 DEM | 看城市灯火 |
| Lighthouse Park | 80.5 | LidarBC 2025 DEM 与 DSM | 等灯塔亮起 |
| English Bay | 107.1 | LidarBC 2025 DEM 与 DSM | 看水上飞机 |
| Granville Island | 99.2 | LidarBC 2025 DEM 与 DSM | 乘水上巴士 |
| Joffre Lakes | 106.7 | GLO-30 地表 | 寻访湖岸 |
| Garibaldi Lake | 106.1 | GLO-30 地表 | 露营观星 |

LidarBC 地面模型网格 1 米，按 1 厘米步长存储高程。Copernicus GLO-30 是约 30 米地表模型，含植被或建筑影响，按 10 厘米步长存储。量化步长不代表实际精度。地形视图保留测绘起伏，水面和部分空缺区作了模拟。地标、桥梁、船只、活动、建筑、植物与灯光是程序模型，远景与材质部分使用生成图像。自由行走对坡度、水面与边界作简化限制，部分模型可穿过。相邻地点没有连成开放地图。天气和时刻为视觉模拟。

## 海堤复核

从 survey 中 4 个 GeoTIFF 重新提取，dist/survey.js 与原输出逐字节一致。2025 年 8 月 26 日，NAD83(CSRS) UTM 10N，CGVD2013。海岸法向附近 2.5 米交点向内偏移约 1.5 米后平滑。158 个横断面中保留 151 个样本。沿线平面距离 159.996 米。桥塔取 DSM 中高于 111 米的两组 14 和 9 个栅格中心均值。中心间距 471.83 米，场景主跨按 472 米建模。测绘值与拟合值来自同一组数据，只反映处理差异。

| 里程 m | 拟合路面 m | 原始 DEM 插值 m | 横向往林内 30 m 的 DEM 高程 m |
| ---: | ---: | ---: | ---: |
| 0 | 3.027 | 3.036 | 10.372 |
| 40 | 2.880 | 2.895 | 11.763 |
| 80 | 2.885 | 2.891 | 12.832 |
| 120 | 2.920 | 2.931 | 12.800 |
| 160 | 2.854 | 2.861 | 16.137 |

## 从源码构建

解压后打开项目目录。在 dist/main.js 改交互，在 dist/visit.js 改新增地点，在 dist/scene.js 改渲染器、狮门大桥和着色器。places.json 是地点清单，点位为相对原点的东向米、北向米。thumbnails 储存在 thumbs.json。dist 为构建模板，最终入口是根目录的 HTML。

- 用 Node.js 运行 `node build.cjs index.html`，无须安装额外打包依赖。页面嵌入 Three.js、纹理与高程数据。可传其他输出路径。
- 若修改路线，安装 Python 3.10+、NumPy 和 Pillow，运行 `python terrain.py` 读取 data 里的裁剪网格。斯坦利公园用 `python heights.py`，之后再执行构建。
- `python validate.py` 检验五处海堤高程、桥塔、数据编码、无效值、长度和缆车净空。缆车中心线 400 个采样点离地最小模型间隙为 8.85 米。它只用于检查画面穿模。
- 已附原海堤 GeoTIFF，新增地点附重建所需的局部 NPZ。若要重新从原图提取，把 sources.txt 所列源文件放入 LIDAR_ROOT 环境变量指向的目录。默认检索用户的 Downloads。运行 `python extract.py` 和 `python globe.py` 再生成地形。
- 重建区域地图无需在游戏中联网。将 sources.txt 所列四幅 N49/N50、W123/W124 的 GLO-30 图幅放入 LIDAR_ROOT 目录后，依次运行 `python atlas.py`、`node render-atlas.cjs`（需安装 sharp）、`node build.cjs index.html`。项目已包含打包所需的两张制图结果。
- 安装 Playwright 与本机 Chrome 后运行 `node verify.cjs`。可用环境变量 TRAIL_BENCH=yes 加跑海堤性能测试。做过桌面 1320 × 776、手机尺寸 390 × 844 和横屏 824 × 390 测试。测试尺寸模拟无法代表手机 GPU 实测。

### 生成本版预览与测试声音

预览和测试脚本读取 Vancouver-Explorer.html。运行前先执行 `node build.cjs` 生成这一文件。网页部署入口使用内容相同的 index.html。

- `node check-field.cjs` 使用 48 kHz 双声道的离线音频上下文跑十个地点与不同天气，检查峰值、左右声道、动作触发和静音尾段。测试用的原始 PCM 为单声道、16 kHz、16 位小端序。
- `node check-interaction.cjs` 在 Chrome 里测试喇叭、音量、V 键、步行、皮艇、下雪、重新载入以及不同窗口尺寸的工具栏。
- `node scenery-qa.cjs render 1440 0123456789 0meabw` 逐点输出六个视角，再用 `node trails-gallery.cjs` 更新本版图集与地图缩略图，最后执行 `node build.cjs index.html`。这组工具使用 sharp 和 @napi-rs/canvas。
- `node film-trails.cjs` 从当前网页渲染十个场景，生成 35 秒的 Vancouver-Trails.mp4。分辨率 1280 × 720，每秒 24 帧，H.264 视频和 Opus 立体声。视频与声音使用相同的时间轴，正常游玩时不需要这个文件。若播放器没有声音，请用 Chrome 或 Edge 打开。`node review-trails.cjs` 可检查成片的十处取景。

## 资料

- [LidarBC](https://lidar.gov.bc.ca/) 与 [栅格图幅索引](https://services6.arcgis.com/ubm4tcTYICKBpist/arcgis/rest/services/LiDAR_BC_S3_Public/FeatureServer)
- [Copernicus DEM](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM)
- [Lions Gate Bridge](https://cscehistory.ca/national/lions-gate-bridge-vancouver-british-columbia/)
- Three.js 许可见 dist/vendor/LICENSE。

Contains information licensed under the [Open Government License – British Columbia](https://pub.data.gov.bc.ca/license/OGL-vbc2.0.pdf). The Province of British Columbia does not endorse this demonstration.

produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.
