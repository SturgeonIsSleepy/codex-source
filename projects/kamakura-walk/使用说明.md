# 镰仓高校前 · 七里滨 3.0

**FPS 扩展《潮线突破》**　双击 [Kamakura-FPS.html](Kamakura-FPS.html) 进入 10 对 10 单机对战。可选择进攻或防守，在车站、沙滩、日坂、海堤、住宅街和临海阶梯六个战区进行双据点攻防。详见 [玩法与构建说明](fps/README.md)。下文为原版漫游说明。

双击 Kamakura.html，用 Edge 或 Chrome 打开。光照、场景和声音都在本地。第一次加载会编译着色器，建议打开硬件加速。点击画面环顾，Esc 退出鼠标锁定。按 R 回到日坂并重播列车经过。

| 操作 | 按键 |
|---|---|
| 行走、跑步 | W A S D、Shift |
| 转头、变焦 | 鼠标或方向键、F |
| 路线图、切换晴天与傍晚 | G、T |
| 暂停列车、海浪及环境音 | 空格 |
| 关闭或恢复步伐晃动及动态视角 | B |
| 静音 | M |
| 日坂、道口、站台、七里滨、坡顶 | 1 至 5 |
| 高台、沿线小巷、阶梯、沙滩 | 6 至 9 |

从日坂看海时，左边的支路向东延伸，岔路向山侧爬坡。沿高台住宅走到临海阶梯，下到沿线小巷即可绕回起点。过道口前往右走是车站小路。等道口开放后过轨道，左侧斑马线通往海边，向右可找到下沙滩的入口。G 显示的箭头标记实际位置与面朝方向。

Kamakura.mp4 用同一渲染引擎按固定步长生成，37 秒内分镜展示道口、石墙、高台住宅、临海阶梯、车站和海边。片中有分段移动镜头，并非连续步行记录。

## 模型

Kamakura.glb 为米制、Y 轴向上的静态场景，原点设在道口，正 X 指向车站，负 Z 指向海。可导入 Blender 或其他 glTF 2.0 软件。保留几何、纹理、列车和车辆组，静态海面代替实时水面。浏览器版含动态光照、天空、环境反射、海浪、声音和交互。GLB 查看器需要提供环境光。远景江之岛会拉大整体包围盒，在 Blender 可选中江ノ電组后按小键盘小数点聚焦。


## 取景与建模

用日本国土地理院的 [全国最新写真](https://maps.gsi.go.jp/#18/35.30661/139.50208/&base=seamlessphoto)、[标准地图和标高瓦片](https://maps.gsi.go.jp/development/ichiran.html) 对照东侧街道走势、学校外侧街廓与高差。survey/marks.json 为航拍选点、投影到局部米制坐标的结果和 DEM5A 高程插值。高程存在坡地、树木和轨道附近的采样误差，局部采用平滑后的相对高度。楼体、坡度细节、两条住宅路之间的 72 级阶梯、海堤步道及交通设施含想象补全。行人以站姿和小幅动作呈现，室内与列车不可进入。场景不能用于现实导航或测绘。

对照 [日坂实拍](https://www.travel.co.jp/guide/article/27149/)、[Townphoto 车站和海岸沿线](https://townphoto.net/kanagawa/kamakurakokomae.html)、[TESKO 站台扫描展示](https://3d-tesko.com/enodennft-kkm/)、[江之电车站介绍](https://enoden.co.jp/train/station/kamakurakokomae/) 和 [湘南图鉴](https://shonan-zukan.jp/station/kamakurakokomae/)。查看了 [lileaLab 的 3DGS 项目介绍](https://lilea.net/lab/xr-kaigi-2025/)。未导入该项目的扫描内容，也未购买或打包 TESKO 点云、付费模型及实景照片。

日坂挡土墙采用斜砌网格，现场生成 1,543 块独立石形，包含错位、倒角、崩边、高度采样、灰缝、排水孔和压顶。为降低绘制开销，交付网格按区段和岩材合批。在约 89 万个静态三角面的代理场景上使用 Embree 追踪天光和一跳漫反射，近场和外围共 1,938,667 个有效采样点，两种日照分别计算。运行时查表并叠加实时软阴影和屏幕空间遮蔽。移动物件遮挡通过实时阴影近似，车窗与反光镜使用环境探针。GLB 是静态快照，HTML 保留两套光照、动态海面和交互功能。

## 源码包

在 Windows 和 Node.js 环境下解压后运行 npm ci，再运行 node compile.cjs。脚本按编号合并 01 至 10 的 .part 源文件并构建离线页面。已内置烘焙结果。修改 main.js 后若希望只重打包可用 node build.cjs。安装 Edge 后，node check.cjs ui map 0,0.57 day 7,12 export 生成截图及 GLB，node validate.cjs 检查 GLB，node routes.cjs 检查路线。可选的 capture.cjs 需要 @ffmpeg-installer/win32-x64。

重算静态光照可安装 Python 3.12、numpy 和 embreex，依次运行 node extract.cjs、python bake.py 和 node build.cjs。程序使用 survey 目录存放临时数据。采样计算固定了天空可见度和太阳方向，调整太阳矢量或大幅改变建筑时需重新计算。

[Three.js](https://github.com/mrdoob/three.js) 采用 MIT 许可，随源码和页面附带。[Poly Haven](https://polyhaven.com/license) 素材及 [Mint 人物](https://mint.gg/free-3d-models/collection/casual-people/realistic)、[车辆](https://mint.gg/free-3d-models/collection/sedans-hatchbacks-city-cars) 采用 CC0。

## 素材明细

下列模型用于街道与乘客，来自 Mint 的 CC0 素材库。其余为 Poly Haven 的 CC0 实拍纹理和植物，或通过代码直接建模和绘制。人物姿态、车型、广告和乘车路线仅供场景表现。

- [black-sedan-car](https://mint.gg/free-3d-models/black-sedan-car)
- [blue-minivan](https://mint.gg/free-3d-models/blue-minivan)
- [compact-boxy-minivan](https://mint.gg/free-3d-models/compact-boxy-minivan)
- [japanese-kei-car](https://mint.gg/free-3d-models/japanese-kei-car)
- [japanese-kei-truck](https://mint.gg/free-3d-models/japanese-kei-truck)
- [chinese-woman-in-casual-clothes](https://mint.gg/free-3d-models/chinese-woman-in-casual-clothes)
- [korean-man-in-casual-clothes](https://mint.gg/free-3d-models/korean-man-in-casual-clothes)
- [japanese-woman-in-casual-clothes](https://mint.gg/free-3d-models/japanese-woman-in-casual-clothes)
- [man-in-jeans](https://mint.gg/free-3d-models/man-in-jeans)
- [woman-in-long-skirt](https://mint.gg/free-3d-models/woman-in-long-skirt)
- [man-in-polo-shirt](https://mint.gg/free-3d-models/man-in-polo-shirt)
- [student-with-backpack](https://mint.gg/free-3d-models/student-with-backpack)
- [tourist-with-camera](https://mint.gg/free-3d-models/tourist-with-camera)

- [kloofendal_48d_partly_cloudy_puresky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky)
- [asphalt_02](https://polyhaven.com/a/asphalt_02)
- [asphalt_06](https://polyhaven.com/a/asphalt_06)
- [concrete_wall_004](https://polyhaven.com/a/concrete_wall_004)
- [concrete_block_wall](https://polyhaven.com/a/concrete_block_wall)
- [gravel_stones](https://polyhaven.com/a/gravel_stones)
- [coast_sand_02](https://polyhaven.com/a/coast_sand_02)
- [white_plaster_02](https://polyhaven.com/a/white_plaster_02)
- [grey_roof_tiles](https://polyhaven.com/a/grey_roof_tiles)
- [concrete_floor_02](https://polyhaven.com/a/concrete_floor_02)
- [leafy_grass](https://polyhaven.com/a/leafy_grass)
- [bark_brown_01](https://polyhaven.com/a/bark_brown_01)
- [shrub_03](https://polyhaven.com/a/shrub_03)
- [shrub_04](https://polyhaven.com/a/shrub_04)
- [grass_medium_01](https://polyhaven.com/a/grass_medium_01)
- [periwinkle_plant](https://polyhaven.com/a/periwinkle_plant)
- [weed_plant_02](https://polyhaven.com/a/weed_plant_02)
- [concrete_pavement_02](https://polyhaven.com/a/concrete_pavement_02)
- [concrete_wall_007](https://polyhaven.com/a/concrete_wall_007)
- [tree_small_02](https://polyhaven.com/a/tree_small_02)

- [rock_04](https://polyhaven.com/a/rock_04)
- [rock_boulder_dry](https://polyhaven.com/a/rock_boulder_dry)
- [mossy_rock](https://polyhaven.com/a/mossy_rock)
- [rock_06](https://polyhaven.com/a/rock_06)
- [qwantani_late_afternoon_puresky](https://polyhaven.com/a/qwantani_late_afternoon_puresky)



