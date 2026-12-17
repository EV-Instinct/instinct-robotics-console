# Instinct Robotics · 移动机器人控制台

我把地图、雷达、控制指令和底盘反馈放进同一个 Windows 工作台，方便定位问题出在哪一层。

**[看实测曲线 ↗](https://ev-instinct.github.io/instinct-robotics-console/robot/#lab)**　·　[体验五种模拟状态](https://ev-instinct.github.io/instinct-robotics-console/)　·　[全部功能改进](https://ev-instinct.github.io/instinct-robotics-console/robot/#cases)

| 遇到的问题 | 我的判断与改法 | 验证结果 |
|---|---|---|
| [静止时雷达画面闪动](src/radarFilter.ts) | 我用 SVG 分层绘制，静止时匹配邻近点，移动时清除历史点。 | 两段静止录屏 **1,343 帧**，0 帧触发画面异常阈值 |
| [松开摇杆后指令是否归零？](https://ev-instinct.github.io/instinct-robotics-console/robot/#R53) | 我修正松手消息格式，同步检查输入和最终指令。 | 架空点动采样 **15 组**，末 **13 组**均为零。未测物理停车时间 |
| [断线后旧面板还可用吗？](https://ev-instinct.github.io/instinct-robotics-console/robot/#R55) | 我让面板跟随连接状态撤下和恢复。 | 浏览器模拟两类异常各 **5 轮**，期间 **0 次 POST** |

![雷达工作台](assets/console.png)

## 离线体验



直接[在线体验](https://ev-instinct.github.io/instinct-robotics-console/)，或下载 [单文件演示](https://github.com/EV-Instinct/instinct-robotics-console/releases/download/v0.2.0/Instinct-Replay.html) 后双击即可打开，也可以克隆仓库，直接打开 `docs/index.html`。演示重用 [TypeScript 诊断函数](src/studioLogic.ts)，从合成房间逐角计算射线与墙、圆形反射物的交点，不请求网络、摄像头或实车权限。

1. 打开「轮速缺失」，对比原始与融合里程计。
2. 切换「雷达中断」，旧扫描随之清空。再切换「融合过期」，此时仍能看到扫描。
3. 暂停并拖动 12 秒时间轴，或使用方向键逐帧观察。切换「设备离线」检查未知状态。

[演示源码](demo/replay.js) · [页面结构](demo/layout.html) · [真实通信关系图](https://github.com/EV-Instinct/rk3588-ros2-mobile-robot/blob/main/assets/topology.png)

Node.js 24 执行 `npm run build`，直接从 TypeScript 生成独立 HTML，页面使用原生 Canvas。实车产品使用 React 和 Qt，演示仅复用诊断逻辑。

## 从桌面到车端

```mermaid
flowchart LR
  A["PySide6 桌面窗口"] --> B["Qt WebEngine<br/>React + TypeScript"]
  B --> C["SSH 隧道"]
  C --> D["HTTP 健康检查"]
  C <--> E["WebSocket 遥测"]
  D --> F["车端服务 / ROS 2"]
  E <--> F
```

我负责桌面端集成、状态展示和联调。页面先识别设备返回的健康结构，再区分离线、待机、底盘会话中断和雷达缺失。前端的角色判断用于界面提示，服务端仍需独立鉴权。

## 用五个快照检查诊断顺序

Node.js 24，无需安装依赖。下列命令只读取合成快照，不连接车辆。

```bash
npm run demo
npm test
```

[演示](demo.mjs)依次模拟未连接、底盘离线、雷达中断、等待停车验收和软件急停锁定。12 项测试中，8 项覆盖[状态切换](tests/studio.test.mjs)与[地址、健康结构及角色](tests/consoleAccess.test.mjs)。公开版默认地址已改为本机回环。

## 台架案例 · 有融合位姿，车轮就一定转了吗？

车轮架空。独立订阅话题，按同一 12 秒窗口核对数据源。

| 话题 | 帧数 | 可以说明什么 |
|---|---:|---|
| `/imu/data` | 1,201 | 惯性数据持续更新 |
| `/scan` | 121 | 激光扫描持续更新 |
| `/odom_lidar` | 120 | 雷达里程计存在输出 |
| `/odom_fused` | 360 | 融合估计约 30 Hz |
| `/odom` | 0 | 缺少原始里程计反馈 |

两次点动观察中，速度话题出现非零指令，但现场未观察到转轮。此项未通过。融合估计仍会随传感器更新，因此不能用它确认轮速。

最后一次软件锁停复核中，`/cmd_vel` 只有一个发布节点，24 秒内采集的 41 帧均为零速。这项结果仅覆盖软件输出。失联后物理停车和落地行驶仍需独立验收。

完整桌面程序、SSH 配置和车端服务未包含在本仓库。截图展示产品界面，命令行演示输出到终端。

## 桌面联调

- 桌面启动检查读取到 215 个雷达点。实车静态建图后另存地图并回读列表，也检查了已有地图续建。加载导航地图时仍观察到 odom 坐标，未据此认定定位完成。
- 在浏览器侧分别模拟 5 轮帧读取中断和 5 轮浏览器离线。观察到控制面板撤下并恢复，期间没有 POST 请求。未切断实车网络或底盘电源。
- 低速架空点动时，输入和输出话题均先出现非零样本，随后回零并锁定。缺少独立的车轮观察，地面定距与自主行驶未验收。

这些记录来自完整产品的不同联调阶段。公开的诊断模块是独立摘录，不能单独复现整车实验。
