# HTML 交互原型确认记录

> **状态：待用户确认（G2 ☐ 未签）。** 本文件记录"做出了什么、怎么自检的、哪些没验证"，不是"已确认"。
> 未签期间**不得**据此写业务实现（见 `AGENTS.md` / `docs/14-HTML-AND-DATA-CONTRACT.md`）。

## 一、原型标识

| 项 | 值 |
|---|---|
| 实际路径 | `prototypes/v0.1/index.html`（单文件，内联 CSS/JS，双击 `file://` 可开） |
| 版本 | `v0.1.0`（项目 `VERSION` 同为 0.1.0） |
| 内容摘要（SHA-256 前 12 位） | `index.html` = `bebf92ff8eed` · `demo-data.js` = `a7a84d91f5f5` · `primer-data.js` = `52cba96e5a36`（2026-11-25 计算） |
| 复核命令 | `node -e "const c=require('crypto'),f=require('fs');for(const p of ['prototypes/v0.1/index.html','prototypes/v0.1/demo-data.js','prototypes/v0.1/primer-data.js'])console.log(p,c.createHash('sha256').update(f.readFileSync(p)).digest('hex').slice(0,12))"` |
| 当前 SPEC / 场景版本 | `docs/SPEC.md`（G1 草案）+ `docs/SCENARIOS.md`（9 场景）+ `docs/DIFF-MATRIX.md`（D1–D7） |

## 二、覆盖范围

| 模块 / 功能 | 对应 HTML / 行为 | 走查证据 | 用户确认 |
|---|---|---|---|
| 看板（今日要记 / 近 30 天计数） | `#dash` | 静态结构 + 演示数据计数（脚本算出，非手写） | ☐ 待确认 |
| ① 癫痫与呼吸事件 | `#tab-events`（两条独立泳道 + 分类计数） | 结构断言：两类事件各自计数键 | ☐ |
| ② 手功能与康复训练 | `#tab-hand`（刻板动作 vs 有目的手用分列 + 训练条目） | 结构断言：两栏各自计数 | ☐ |
| ③ 营养与生长 / 脊柱 | `#tab-growth`（测量值与来源、可比组拆分） | 结构断言：来源字段 + 拆组标记 | ☐ |
| ④ 用药与复诊准备 | `#tab-care`（用药流水 + 复诊准备页 `#prep-out`，可回指 `#pindetail`） | 结构断言：数字 → 条目 id | ☐ |
| ⑤ 疾病概要（整页视图） | `#tab-primer` + `#btn-primer`；四段固定；`open` 压 history、`close` 走 `history.back()` | 静态断言：四段文本齐、history 用法存在 | ☐ |
| 一图秀 | `#onechart`（多指标分开画、单点不连线、写明不可比） | 静态断言：容器与说明文案存在 | ☐ |
| 指标卡 3D 翻面 | `preserve-3d` / `rotateY`（固定高度，不上下展开） | 静态断言：样式存在 | ☐ |
| 两套档案 A/B | 档案切换（A 刚确诊记录少 / B 长期随访记录多） | 静态断言：两套数据 + 切换入口 | ☐ |
| 全局设置 | `#btn-settings`（主题切换、大字、减少动效） | 静态断言：`prefers-reduced-motion`、主题与大字开关存在 | ☐ |

尚未实现（本阶段明确不做，G2 签认后才排期）：真实数据库读写、装机包、原生 Agent 面板接线、导出真实文件（原型为演示态）。

## 三、自检（静态层，已实做）

| 检查 | 方法 | 结果 |
|---|---|---|
| 零外部依赖 | 扫描 `index.html`：无 `import ` / 无 `fetch(` / 无 `http(s)://` 外链 | 0 / 0 / 0 |
| 五页签齐 | 统计 `data-tab` | 5 个（events / hand / growth / care / primer） |
| 四段概要齐 | 文本包含「定义 / 医学资料规范和指南情况 / 目前治疗全景概要 / 发展趋势」 | 4/4 |
| 导航栈 | `history.pushState` 与 `history.back` 均存在 | 存在 |
| 演示标注 | 页面含「演示」标注 | 存在 |
| 文案红线 | 8 条禁词规则扫描 4 个文件 | 0 命中（`npm run check` 输出） |
| 疾病概要结构门禁 | `node scripts/check-primer-links.mjs` | PASS（含 L8 二次来源可点、L13 固定出口） |
| 项目检查链 | `npm run check` | **exit 0**（7 条 SKIP 各带原因） |
| 闭环审计 | `npm run audit:loop` | 14 pass / 6 skip / 0 fail |

## 四、未验证（不许当成已通过）

1. **未在真实浏览器渲染**：本机无 puppeteer / playwright，`probe-page-view`、`probe-disease-primer` 未实跑；A1–A10 / P1–P8 浏览器断言全部未执行。
2. **未实测 390 / 1440 宽**：只有 CSS 层推断（网格 `minmax(0,1fr)`、无固定宽容器），**未截图**。
3. **未验证两套档案切换不串档**：数据结构已分离，但没有实际点击走查。
4. **未做用户确认**：没有预览、没有反馈、没有签署 —— **G2 未签**。
5. **医学内容未核对**：0 访谈、0 🩺 复核；概要四段与场景均来自公开来源摘录（见 `research/PRIMER-DRAFT.md`、`research/SOURCES-LEDGER.md`）。

## 五、待用户确认的问题（确认后才可进实现）

1. 五页签的**分组与顺序**是否符合实际记录习惯（尤其"癫痫与呼吸分轨"是否该再拆成两个页签）？
2. 单次记录的最少字段（当前 3 个必填）是够用还是太多？
3. 复诊准备页的**默认区间**（90 天）与包含项是否合适？
4. 品牌占位名「小蕾宝 RettPal」是否保留？
5. 主题默认值 + 大字开关是否覆盖夜间病房使用场景？
