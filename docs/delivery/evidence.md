# 时空档案 · 验收与交付证据

日期：2026-11-29  
生产构建：`dist/`  
公网发布版本：https://time-archive-du2g3ngip1t.qoder.zone

## 1. 八张精选截图

| 文件 | 展示内容 |
| --- | --- |
| `screenshots/01-home-desktop.png` | 桌面首页、真实感雪山、时间轴与六灯 |
| `screenshots/02-map-desktop.png` | 山河地图、省市下钻与事件定位 |
| `screenshots/03-event-1919-desktop.png` | 1919 事件档案、细读区与知识图谱 |
| `screenshots/04-data-desktop.png` | ECharts 行式数据面板与来源按钮 |
| `screenshots/05-summit-desktop.png` | 登顶第二座山、六灯与大国重器数据 |
| `screenshots/06-media-1919-desktop.png` | 1919 主视觉、图集、视频与环境音 |
| `screenshots/07-home-mobile.png` | 375px 移动首页 |
| `screenshots/08-event-2020-mobile.png` | 375px 北斗档案与移动数据列表 |

## 2. 自动验收

完整结果：`acceptance-results.json`（公网发布版本实测）

覆盖项：

- 1440×1000 桌面与 375×812 移动视口；
- 空进度访问登顶页被锁定；
- 六事件依次完成阅读、对话、完成；
- 六事件完成后登顶解锁并显示六盏灯；
- 全国 → 华东 → 上海 → 1921 地图下钻；
- 六个地图标记和同城错位；
- 六段视频实际播放，1280×720、6 秒；
- WebVTT 字幕 `readyState=2`；
- 首次真实指针输入解锁环境音；
- 静音持久化；
- 视频播放时环境音状态变为“已降低”；
- 图片放大打开、点击关闭；
- 桌面移动列表为 `none`，移动图表为 `none`、列表为 `grid`；
- 首页完成计数；
- 登顶数据面板桌面 4 项、移动双列 4 项；
- 1978 数据不再出现重复单位；
- 零横向溢出、零控制台错误、零失败请求。

## 3. Lighthouse Accessibility

完整报告：`lighthouse-accessibility.json`

- 分类得分：100；
- 失败审计：0；
- 使用公网发布版本；
- 浏览器：Microsoft Edge headless；
- 审计类别：Accessibility。

## 4. 搭档人工可读性验收

Issue：#10  
评论：https://github.com/lzj0122/time-archive/issues/10#issuecomment-7252881135

搭档使用 375×812 触摸手机视口，对公网校正版 1919 与 2020 完整阅读：

- 1919：11 分 38 秒；
- 2020：11 分 25 秒；
- 结论：最终人工可读性验收 PASS；
- 无阻塞问题；
- 两条非阻塞措辞建议已由 Owner 采纳：MEO/IGSO/GEO 首现补中文全称；2012 年区域服务与“四大核心供应商”评价分开说明。

## 5. 内容校验

```bash
npm run validate:content
npm run build
```

校验范围：

- 六个固定事件 ID；
- facts 最多 3 条、data 最多 4 条；
- 所有事实与细读引用存在；
- 图谱节点唯一、边端点存在；
- 考据官引用节点存在；
- 细读区 4 / 5 / 5 / 4 结构；
- 单事件可见正文 3000–4000 非空白字符；
- 五项媒体清单完整。

## 6. 比赛交付附件

| 文件 | 规格与用途 |
| --- | --- |
| `time-archive-pitch.pptx` | 11 页中文可编辑路演稿；已通过逐页几何审计并保存重开校验 |
| `time-archive-demo.mp4` | 90.000 秒，1280×720，H.264 / yuv420p，内置中文字幕轨 |
| `submission.md` | 项目定位、亮点、技术方案、媒体边界与演示顺序 |
| `qa.md` | 22 题比赛答辩问答 |

演示视频按 15 个真实验收画面各 6 秒编排，覆盖桌面首页、地图、1919 档案、数据、登顶、六事件媒体区，以及移动端首页、地图、2020 档案和登顶页。

## 7. 已知边界

- 双声对话为本地演示模式，不连接真实 AI。
- 真实 AI 需要 Owner 在站点设置录入 Secret，当前未完成。
- Live2D / 肖像角色未实现，六事件均为 `character.mode: none`。
- 山河地图为叙事示意，不是精确测绘地图。
- 历史图片为公版素材，视频和音频为明确标注的项目自制内容。
- 自动验收与搭档验收不能替代 Owner 最终验收。
