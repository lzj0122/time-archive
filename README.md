# 时空档案 · Time Archive

> 不是游戏，不是开放世界，而是一个“可以走进去的档案馆”。

Vue 3 + Vite + JavaScript 单页应用。以六段中国近现代历史为线索，把史料、虚构亲历者书信、动态媒体、关系图谱和阅读进度组织成一条可探索的时间山脊。

## 公网站点

https://time-archive-du2g3ngip1t.qoder.zone

内容完整度预览：

https://time-archive-du2g3ngip1t.qoder.zone/#/dev/content

## 六个事件

| 年份 | 主题 | 关键词 |
| --- | --- | --- |
| 1919 | 五四 | 觉醒 |
| 1921 | 建党 | 开天辟地 |
| 1949 | 开国 | 站立 |
| 1964 | 原子弹 | 争气 |
| 1978 | 改革开放 | 追赶 |
| 2020 | 北斗 | 自强 |

每个事件包含事实、虚构书信、主视觉与图集、自制动态影像、程序生成环境音、档案数据、知识图谱、双声回应、史料来源和细读档案。细读区固定为 4 节正文、5 条时间线、5 个术语、4 个理解问题，单事件可见正文约 3000–4000 字。

## 本地运行

要求 Node.js 20+，推荐 Node.js 24。

```bash
npm install
npm run dev
```

## 校验与构建

```bash
npm run validate:content
npm run build
npm run preview
```

`validate:content` 检查事件 ID、来源引用、图谱节点与边、媒体清单、深读结构和单事件可见字数。构建产物位于 `dist/`。

## 路由

使用 Vue Router hash 模式，刷新后由前端恢复路由。

| 路由 | 页面 |
| --- | --- |
| `#/` | 时间山脊、Three.js 雪山、六盏进度灯、卷宗索引 |
| `#/map` | 示意中国地图、省市下钻、六事件定位 |
| `#/event/:id` | 单事件档案；未知 ID 显示档案不存在 |
| `#/summit` | 六事件完成后解锁的登顶序列 |
| `#/dev/content` | 内容结构、来源和媒体完整度预览 |

`#/summit` 在六事件全部完成前会重定向首页并显示锁定提示。

## 项目结构

```text
src/
  components/      档案印章、双声对话、图谱、数据面板、Three.js 挂载组件
  composables/     环境音、时间轴弹簧、首页滚动与动效
  data/            content-schema.json、六事件 JSON、sources.json、media.json
  router/          hash 路由
  stores/          事件、进度、设置
  styles/          设计令牌、页面样式、响应式与降级样式
  three/           程序化雪山、雪粒、日月、光照与六点火炬
  views/           首页、地图、事件、登顶、内容预览
public/
  media/events/    六事件图片、MP4、WAV 与 WebVTT 字幕
scripts/           内容校验
```

### 数据流

- `useEventStore` 通过 `import.meta.glob` 加载六个事件 JSON，不依赖运行时内容接口。
- `useProgressStore` 记录“已阅读 / 已提问 / 已完成”，只有前三项条件同时满足才允许完成事件。
- `useSettingsStore` 持久化静音、减少动态、阅读模式和地图状态。
- Three.js 场景按需动态导入；`prefers-reduced-motion` 或 WebGL 不可用时保留静态雪山视觉与完整内容。
- ECharts 图谱与数据面板按需动态导入，SVG 渲染并提供文本替代与来源按钮。

## 内容契约

事件文件位于 `src/data/events/<id>.json`，完整契约见 [CONTRACT.md](./CONTRACT.md)。

- 所有事实、数据、深读段落、时间线和理解问题必须引用事件内 `sources[].id`。
- `facts` 最多 3 条，`data` 最多 4 条；完整信息放入带来源的细读区。
- `graph.nodes[].id` 唯一，所有关系边的端点必须存在。
- 亲历者只能是明确标注的虚构普通人，必须显示“文学化演绎”说明。
- 考据官演示回复逐段带 `[Sx]` 引用，并绑定真实图谱节点。
- 来源必须保留标题、作者、发布机构、年份、URL 和访问日期。

## 媒体与许可

媒体清单集中在 `src/data/media.json`，每项包含 `status`、`license`、`source`、`credit`、`caption`，可用项另含 `localPath`。

- 历史图片来自 Wikimedia Commons、美国国会图书馆等可核验公版来源；具体来源与许可逐项记录在清单中。
- 六段 MP4 为项目组依据公版图片或自制 SVG 制作的低速推镜与示意动画，统一为 1280×720、6 秒，并明确标注“不是历史现场影片”。
- 六段 WAV 为程序生成的低音量、无对白空间底噪，不冒充历史现场录音。
- 图片加载失败、视频无法解码或音频不可用时显示明确状态，不伪造可用素材。
- `1964-hero-raster.png` 与 `2020-hero-raster.png` 是视频编码中间文件，不直接作为页面主视觉引用。

## 双声对话边界

当前双声对话是**本地演示模式**：

- 使用事件 JSON 中预写的 `agents.*.demo.reply` 和 `citationNodeIds`。
- 通过逐字动画模拟回应过程，不发送网络请求，不调用真实模型。
- 页面持续显示“本地演示对话，不连接真实 AI 服务”。
- 不读取、不存储、不打包任何 API Key 或 Secret。

真实 AI 需要独立的站点 Function、服务端代理和 Owner 在站点设置中录入的 Secret；该门控未完成前不得宣称已接入真实 AI。

## 可访问性与降级

- Lighthouse Accessibility 目标 ≥90；当前本地生产构建审计为 100 分、无失败项。
- 语义化标题、导航、按钮和状态区域；图谱与数据面板提供读屏文本及可聚焦来源按钮。
- 全流程支持键盘；首页时间轴使用方向键选择、Enter 打开。
- 视频提供 WebVTT 字幕，播放时自动降低环境音；暂停或结束后恢复。
- 支持 `prefers-reduced-motion`，减少动态时跳过逐字动画、墨色转场和 Three.js 场景。
- 375px 移动端使用数据列表替代图表；桌面端使用 ECharts 行式数据面板。
- 地图为明确标注的非测绘、非边界精确示意，不用于地理或政务判断。

## 验收

### 自动检查

```bash
npm run validate:content
npm run build
```

### 浏览器验收

最近一轮生产构建验收覆盖：

- 1440×1000 与 375×812；
- 登顶锁定与六事件完成后的解锁；
- 六事件“阅读 → 对话 → 完成”状态闭环；
- 省市地图下钻与六个定位标记；
- 六段视频实际播放、1280×720、6 秒、字幕 `readyState=2`；
- 首次交互解锁环境音、静音、播放视频时降低环境音；
- 图片放大与关闭；
- 桌面图表 / 移动列表切换；
- 首页完成计数和登顶数据面板；
- 零横向溢出、零控制台错误、零失败请求。

Lighthouse JSON、验收结果和截图保存在比赛交付证据目录，不随应用源码发布。

## 比赛交付附件

- `docs/delivery/time-archive-pitch.pptx`：11 页中文可编辑路演稿。
- `docs/delivery/time-archive-demo.mp4`：90 秒、1280×720 H.264 演示视频，内置中文字幕轨。
- `docs/delivery/submission.md`：参赛介绍与演示顺序。
- `docs/delivery/qa.md`：22 题答辩问答。
- `docs/delivery/evidence.md`：截图、自动验收、Lighthouse 与人工验收索引。

## 协作分支

- `main`：稳定版本，由主维护者合并。
- `dev`：集成分支，所有新工作先进入这里。
- 每个任务从最新 `dev` 新建分支，完成后向 `dev` 提 PR。
- 内容任务只修改对应事件 JSON；确需新增来源时同步 `sources.json`。
- 页面、路由、样式、媒体接线和组件由主维护者修改。
- 联合调试统一记录页面、视口、操作步骤、预期、实际、控制台/网络错误、截图与相关 `sourceId`。

## 当前交付门控

- 六事件内容、媒体、地图、进度闭环、双端浏览器验收与 Lighthouse 已完成。
- 搭档最终人工可读性验收已完成，1919 / 2020 结论为 PASS。
- 真实 AI 服务仍受 Secret 门控限制。
- 不将自动检查等同于搭档或 Owner 的最终验收。

## 第三方依赖

主要依赖及许可证：

| 依赖 | 版本 | 许可证 |
| --- | --- | --- |
| Vue / Vue Router / Pinia | 3.5.46 / 5.5.3 / 4.1.0 | MIT |
| Vite / @vitejs/plugin-vue | 8.4.0 / 6.0.11 | MIT |
| Three.js | 0.187.0 | MIT |
| ECharts | 6.1.0 | Apache-2.0 |
| GSAP | 3.15.1 | GSAP Standard No-Charge License |
| Howler | 2.2.4 | MIT |
| medium-zoom | 1.1.2 | MIT |
| anime.js / @vueuse/core | 4.5.0 / 15.1.0 | MIT |
| Ajv | 8.20.0 | MIT |
| Noto Sans SC / Noto Serif SC | 5.3.1 | SIL Open Font License 1.1 |

完整版本以 `package-lock.json` 为准，完整许可文本以各 npm 包内附文件为准。
