# Time Archive 接口契约

版本：v1.0（当前实现）
更新日期：2026-11-29
适用项目：`time-archive`  
内容根目录：`src/data/events/`

本契约描述当前仓库实际实现。未实现的真实 AI、Live2D 和后端接口单独标注，不作为已完成能力。

## 1. 路由

使用 Vue Router hash 模式，刷新后由前端恢复路由。

| 路由 | 页面 | 行为 |
| --- | --- | --- |
| `#/` | `HomeView` | 时间山脊、Three.js 雪山、六盏进度灯、卷宗索引 |
| `#/map` | `MapView` | 示意中国地图、省市下钻、六事件定位 |
| `#/event/:id` | `EventView` | 单事件档案；未知 ID 显示不存在状态 |
| `#/summit` | `SummitView` | 六事件完成后解锁；否则返回首页并显示 `locked=summit` |
| `#/dev/content` | `ContentDevView` | 六事件内容结构、来源和媒体完整度预览 |

未知路由重定向到 `#/`。每次路由切换滚动到页面顶部。

## 2. Event JSON

每个事件对应 `src/data/events/<id>.json`。组件不得写死事件内容。

```json
{
  "id": "string，事件年份",
  "year": "integer",
  "title": "string",
  "subtitle": "string",
  "summary": "string",
  "location": {
    "name": "string",
    "lng": "number",
    "lat": "number"
  },
  "facts": [
    { "text": "string", "sourceId": "string，必须存在于 sources" }
  ],
  "letter": {
    "author": "string，虚构人物",
    "role": "string",
    "date": "string",
    "body": "string",
    "disclaimer": "string，必须标明文学化演绎"
  },
  "character": {
    "mode": "none",
    "portrait": null,
    "modelPath": null
  },
  "media": {
    "hero": "string，media.json 中的媒体 ID",
    "gallery": ["string"],
    "video": "string"
  },
  "audio": {
    "ambient": "string，media.json 中的媒体 ID"
  },
  "data": [
    {
      "label": "string",
      "value": "number | string",
      "unit": "string",
      "year": "integer",
      "sourceId": "string，必须存在于 sources"
    }
  ],
  "graph": {
    "nodes": [
      {
        "id": "string，唯一",
        "name": "string",
        "category": "string",
        "description": "string"
      }
    ],
    "links": [
      {
        "source": "string，必须存在于 nodes",
        "target": "string，必须存在于 nodes",
        "label": "string"
      }
    ]
  },
  "agents": {
    "witness": {
      "prompt": "string",
      "disclaimer": "string",
      "demo": {
        "reply": "string",
        "citationNodeIds": []
      }
    },
    "historian": {
      "prompt": "string",
      "citationRequired": true,
      "demo": {
        "reply": "string",
        "citationNodeIds": ["string，必须存在于 graph.nodes"]
      }
    }
  },
  "sources": [
    {
      "id": "string，唯一",
      "title": "string",
      "author": "string",
      "publisher": "string",
      "year": "integer",
      "url": "string",
      "accessed": "YYYY-MM-DD"
    }
  ],
  "deepDive": {
    "lead": "string",
    "sections": [
      { "title": "string", "body": "string", "sourceIds": ["S1"] }
    ],
    "timeline": [
      { "year": 1919, "text": "string", "sourceId": "S1" }
    ],
    "terms": [
      { "term": "string", "definition": "string", "sourceId": "S1，可选" }
    ],
    "questions": [
      { "question": "string", "answer": "string", "sourceIds": ["S1"] }
    ]
  }
}
```

### 校验规则

- `id` 与文件名一致，且属于：`1919`、`1921`、`1949`、`1964`、`1978`、`2020`。
- `facts` 最多 3 条，`data` 最多 4 条。
- `facts[].sourceId`、`data[].sourceId`、`deepDive` 中所有 `sourceId` / `sourceIds` 必须能在 `sources[].id` 中找到。
- `deepDive.sections`、`timeline`、`terms`、`questions` 分别固定为 4、5、5、4 条。
- 提供 `deepDive` 时，单事件既有正文与细读区合计须为 3000–4000 个非空白字符。
- `graph.nodes[].id` 唯一；`graph.links` 的 `source` 和 `target` 必须存在。
- `agents.historian.demo.citationNodeIds` 必须引用真实图谱节点；考据官演示回复必须包含 `[Sx]` 来源标记。
- 亲历者只能是虚构普通人，必须带文学化演绎免责声明。
- `character.mode` 当前只允许 `none`；未实现肖像或 Live2D 渲染。

## 3. 来源清单

`src/data/sources.json` 是跨事件共享来源索引。事件内 `sources[]` 用于页面展示和引用校验；共享索引用于内容预览与协作审查。

来源字段：

```json
{
  "id": "S1",
  "title": "string",
  "author": "string",
  "publisher": "string",
  "year": 2021,
  "url": "https://example.com/source",
  "accessed": "2026-11-29"
}
```

- `id` 在事件内唯一。
- `url` 必须真实可核验，不编造。
- 改写、删除来源 ID 时，必须同步检查事件 facts、data、deepDive 与考据官引用。

## 4. 媒体清单

`src/data/media.json` 按事件 ID 分组。每个媒体项包含：

```json
{
  "id": "1919-video",
  "type": "image | video | audio",
  "title": "string",
  "status": "ready | missing",
  "license": "string",
  "source": "string",
  "credit": "string",
  "caption": "string",
  "localPath": "/media/events/1919-timeline.mp4"
}
```

- `status: "ready"` 才允许渲染图片、视频或音频，且必须存在 `localPath`。
- `status: "missing"` 必须包含 `reason`，只显示“待补”状态。
- `license`、`source`、`credit`、`caption` 不得为空。
- 图片加载失败时标记为失败并回退占位；视频或音频错误不得伪装成可播放。
- 自制动态处理、示意图和生成音频必须在 caption 中明确说明，不冒充历史现场影像或录音。

### 视频与字幕

- 六事件视频统一为 MP4、1280×720、6 秒。
- 所有视频使用同一 WebVTT 字幕：`public/media/events/archive-captions.vtt`。
- 视频 `play` 时降低环境音，`pause` / `ended` 时恢复。
- 浏览器不支持视频时提供直接打开文件的链接。

## 5. 组件接口

| 组件 | Props | Emits / Expose | 说明 |
| --- | --- | --- | --- |
| `InkTransition` | — | expose `play(navigate)` | 墨色圆形转场；减少动态时直接导航 |
| `ArchiveSeal` | — | expose `play()` | 印章落章与纸尘反馈 |
| `ThreeRidge` | — | expose `setScrollProgress`、`setTimelineProgress`、`ignite` | 首页雪山、雪粒、日月与火把 |
| `ThreeSummit` | — | expose `replay()` | 登顶第二座山与镜头序列 |
| `DualAgentChat` | `event` | emits `ask`、`cite` | 本地双声演示；`ask` 无参数，`cite` 为节点 ID 数组 |
| `KnowledgeGraph` | `graph`、`title` | expose `highlightNodes(ids)` | ECharts 关系图谱与文本详情 |
| `DataPanel` | `data`、`title` | emits `source` | ECharts 行式数据面板；`source` 为来源 ID |

### `DualAgentChat`

- 开始对话时立即 emit `ask`。
- 亲历者与考据官依次使用 `event.agents.*.demo.reply`。
- 减少动态时直接显示完整回复，不执行逐字动画。
- 完成后 emit `cite`，参数为 `event.agents.historian.demo.citationNodeIds`。
- 页面必须持续显示本地演示模式声明。

### `DataPanel`

- 桌面端渲染 SVG 图表，移动端由页面渲染语义化数据列表。
- 每个来源 ID 只生成一个可聚焦按钮。
- emit `source` 后由页面滚动到对应来源项。
- 图表隐藏时，数据与来源仍可通过文本列表访问。

## 6. Pinia 状态

### `useEventStore`

- `events: Event[]`
- `currentEvent: Event | null`
- `loadEvents(): Event[]`
- `setCurrentEvent(id): Event | null`

### `useProgressStore`

- `readEvents: string[]`
- `askedEvents: string[]`
- `completedEvents: string[]`
- `summitUnlocked: boolean`：当且仅当六个事件全部完成。
- `nextIncompleteYear: string | null`
- `markRead(year)`
- `markAsked(year)`
- `canComplete(year): boolean`：要求同时已阅读和已提问。
- `markCompleted(year)`：不满足前置条件时不写入。
- localStorage key：`time-archive:progress:v1`

### `useSettingsStore`

- `muted: boolean`
- `reducedMotion: boolean`
- `readingMode: boolean`
- `mapOpen: boolean`
- localStorage key：`time-archive:settings:v1`

localStorage 只保存进度和设置，不保存史料、媒体、对话记录或任何密钥。写入失败时静默降级，不阻断页面。

## 7. 环境音

`useAmbientAudio(media, settings)` 返回：

- `audioState: Ref<'ready' | 'playing' | 'muted' | 'unavailable'>`
- `videoPlaying: Ref<boolean>`
- `toggleMuted()`
- `duckAmbient()`
- `restoreAmbient()`
- `setVideoPlaying(boolean)`

行为：

- 首次 `pointerdown` 或 `keydown` 后解锁播放。
- 普通环境音音量 0.16；对话期间 0.04；视频播放期间 0.032。
- 静音优先于所有自动播放。
- 媒体路径变化时卸载旧 Howl 并创建新实例。
- 组件卸载时断开事件监听并释放 Howler 资源。

## 8. AI 接口边界

### 当前实现

当前没有 `/api/chat` 路由，没有 Sites Function，没有真实模型请求或 Secret 读取。双声对话只使用事件 JSON 的演示数据，必须保持“本地演示”标注。

### 未来真实 AI 接入门控

只有同时满足以下条件才能解除演示模式：

1. 部署同源服务端 Function 或代理。
2. Owner 在站点设置专用 Secret 输入框录入密钥，密钥不得进入源码、前端产物、命令行、聊天或日志。
3. 服务端校验事件 ID、角色、请求体和引用节点。
4. 响应流包含 token 与 citations，客户端只渲染并校验来源。
5. 网络或模型失败时回退到演示回复，并明确显示降级状态。
6. 完成真实端到端验收后，才能宣称真实 AI 已接入。

预留请求形状（未实现）：

```json
{
  "eventId": "1919",
  "role": "witness | historian",
  "question": "string",
  "history": []
}
```

预留响应要求：

- SSE 或等价的流式文本事件；
- 每个关键历史判断带 `[Sx]`；
- citations 只能引用当前事件已登记来源；
- 客户端不得提交 system prompt 或 API Key。

## 9. 降级与验收

- `prefers-reduced-motion: reduce` 时跳过 Three.js、逐字动画和墨色转场。
- WebGL 不可用时保留静态雪山和完整内容。
- 375px 使用移动数据列表；1440px 使用图表。
- 自动验收必须覆盖六事件进度、视频播放、字幕、环境音、地图、登顶门控、桌面/移动端溢出、控制台错误和失败请求。
- Lighthouse Accessibility 目标 ≥90；当前基线为 100 分、无失败项。
- 自动检查不能替代搭档人工可读性验收和 Owner 最终验收。
