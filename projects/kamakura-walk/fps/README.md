# 潮线突破 · 镰仓高校前

双击上级目录的 **Kamakura-FPS.html**，使用支持 WebGL 2 的桌面版 Edge 或 Chrome 打开。首次载入会编译着色器。选择阵营、主武器、投掷物和战术装备，点「进入战场」。离线单人模式，玩家和 9 名 AI 队友对抗另一方的 10 名 AI。原漫游版仍可从 Kamakura.html 进入。

## 争夺两处据点

- 选择站台封锁、白浪登陆、越过日坂、风暴防线、双线推进或最后一级。每区使用两个可回夺据点，胜利后可以继续下一区。全地图开放，单局目标集中在所选战区。
- 可自由选择主力、侧翼或迂回部署路线和标准、老兵、极限难度。蓝绿为进攻方，橙色为防守方。
- 在圆圈内人数占优即可推进占领。1 人净优势需要约 6 秒，4 人及以上净优势约 2.4 秒。人数相同或无人时保留进度，完全占领才会易手。
- 防守方开局控制两点。进攻方需要在 5 分钟内同时控制两点并保持 10 秒。守方完全夺回任意一点即重置倒计时，时间耗尽则守方获胜。
- 玩家阵亡 4 秒后重生并补齐配备。重生保护会在开枪、投掷或计时到期后结束。友军免伤，自己的破片弹会对自己造成伤害。脱离伤害 7 秒后缓慢恢复生命。

## 操作

| 操作 | 键位 |
|---|---|
| 移动、冲刺、蹲下 | WASD、按住 Shift 前进、按住 C |
| 环顾、射击、瞄准 | 鼠标移动、左键、按住右键 |
| 换弹、主副武器切换 | R、1 / 2 或滚轮 |
| 投掷破片弹或烟雾弹 | G |
| 使用医疗包或弹药箱 | E，防弹插板自动生效 |
| 命令三名队友前往 A、B 或自主作战 | Q 循环切换 |
| 侦察扫描、查看全图 | F 扫描附近敌人 6 秒，冷却 32 秒。按住 V 显示全图 |
| 查看战绩 | 按住 Tab |
| 切换光照、静音 | T、M |
| 暂停、重新选择配备 | Esc，返回部署会结束本局 |

直接移动鼠标即可转向。浏览器未锁定鼠标时，点击游戏画面重新锁定，或用方向键环顾。小地图显示队友、据点和短暂暴露的开火敌人。蹲下可利用低掩体，烟雾会遮挡视线和 AI 索敌，子弹可以穿过烟雾。

## 武器和配备

| 主武器 | 弹匣 | 使用特点 |
|---|---:|---|
| AR-36 突击步枪 | 30 | 中距离连射，换弹 1.85 秒 |
| VX-9 冲锋枪 | 40 | 高射速，适合近距离争夺 |
| M7 霰弹枪 | 7 | 每发 9 枚弹丸，近距离伤害高 |
| SR-8 狙击步枪 | 6 | 高倍率瞄准镜，开镜后精度高 |
| MG-64 轻机枪 | 75 | 持续射击，换弹 3.5 秒 |

每次部署带 P-12 手枪和两枚同类型投掷物。医疗包可用两次，每次治疗 1.25 秒后回满生命。弹药箱可以两次补满主副武器备弹。防弹插板额外吸收 45 点伤害。

## 构建和验证

在 kamakura-walk 目录下运行。已有 node_modules 时可省略安装。

```powershell
npm ci
npm run build:fps
npm run test:fps
npm run check:fps
```

构建脚本读取 01 至 09 的场景源码、10-walk.part 中的音效和 HDR 渲染代码，以及 fps 目录中的界面、对战逻辑和模型。输出单文件 Kamakura-FPS.html。逻辑测试使用 Node 内置测试运行器。浏览器检查需要本机 Edge，会在 fps 目录下保存截图。素材来源和许可见上级 README.md 及 THREE-LICENSE.txt。

## 本版素材

新增车辆、角色和掩体使用 [Mint 军用模型](https://mint.gg/free-3d-models/collection/military-and-tactical-assets)、[场景道具](https://mint.gg/free-3d-models/collection/fps-and-military-props/realistic)中的 CC0 模型。对应页面可在 https://mint.gg/free-3d-models/ 后接 fps/assets 中的 GLB 文件名（不带后缀）查看。角色采用运行时顶点变形模拟步伐与持枪。射击声来自 [The Free Firearm Sound Library 的 CC0 素材包](https://github.com/petroulacl/fps-asset-kit)，选用 D_24P、G_20P、N_30P、M_21P、C_29P、A_42P 裁切混音。

## 2026-12-20 revision

Added a full-map conquest mode. It activates seven objectives across the station, beach, road, slope and stair sectors in one match. Region selection stays available for focused two-objective rounds.


## 2026-12-21 campaign revision

- 剧情战役 now unlocks six chapters in sequence and stores progress in browser local storage.
- Military utility trucks can be entered with E, driven with WASD, and exited with E. Vehicles absorb damage and can be destroyed.
- Crates, fuel cans and other hit-point props are destructible. The navigation grid rebuilds after a cover is destroyed.
- AI roles now include assault, support, flank and breacher. Bots prioritize the player and low-health enemies, react to incoming fire, and move toward alternate cover positions.

