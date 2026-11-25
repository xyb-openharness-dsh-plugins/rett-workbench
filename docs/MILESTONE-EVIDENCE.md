# MILESTONE-EVIDENCE · Rett 综合征工作台

> 纪律：**没有证据，不算完成。** 每条结论必须回指到这里的证据条目；回指不到的一律降级为「未验证」。
> 环境：Windows 11 · Node v24.22.1 · npm 11.18.0 · 脚手架 `xyb-workbench-starter` 1.10.0-rc.70（本机工作副本，不写绝对路径）。
> 说明：本文件由认领方（agent 辅助）维护；凡涉及 DSH Desktop / 浏览器探针的层，本机无法验证，一律如实标注。

## M0 起盘

| 交付物 | 证据（命令 + 输出原文） | 状态 |
|---|---|---|
| 认领 Issue | `https://github.com/xyb-openharness-dsh-plugins/.github/issues/126`（labels: claim, claimed, triage；assignee 已指派；已评论 `/claim`） | ✅ |
| 组织私有仓 | `gh api repos/xyb-openharness-dsh-plugins/rett-workbench` → `{"visibility":"private","default_branch":"main"}` | ✅ |
| 脚手架初始化 | `node scripts/init.mjs --config rett.config.json --target …` → `{"generated":"…\\rett-workbench","files":283}`，`init_exit=0` | ✅ |
| 骨架检查链 | `npm run check` → `check_exit=0`；7 条 SKIP：资料目录 / 临床试验 / 患者档案 / schema / ui-parity / 临床试验快照 / primer（各带原因） | ✅ |
| 闭环审计 | `npm run audit:loop` → **14 pass / 6 skip / 0 fail（21 条）** | ✅ |

### M0 发现并回流的脚手架缺陷（真实使用即测试）

- **症状**：首次 `npm run check` 在 `check-patient-create` 判红（`✗ ①UI 没有任何"新建患者/档案"入口`）。
- **根因**：`init` 把 `title`/`description` 注入 `lib/client.js` 的元数据；项目名含「患者」→ 旧判据（裸词表 `患者|档案|patient|subjects?|profiles?`）据此认定"已有患者功能面"，于是本该 SKIP 的 M0 项目被判红。同一逻辑也影响 `check-trial-chain`（描述里若含"临床试验"同样误判）。
- **修法**：判据改为**代码语义信号**——①UI 患者级创建入口 ②服务端 `/profiles|/subjects|/cases` 路由 ③`CREATE TABLE / INSERT INTO` 真表；试验门禁同理（`trialMatch(` / `/trials` 路由 / `research/` 快照）。人类可见文案不再参与判定。
- **反向对照**（证明没改瞎）：临时 fixture「有『新建档案』入口、无后端路由/建表」→ 门禁 `exit 1`；「有 `trialMatch(` 后端、无四段/裁剪证据」→ `exit 1`。
- **回填**：修复已同步进本项目 `scripts/check-*.mjs`，并回提脚手架仓（见 PR，附 LESSONS 条目）。

## M1 调研

| 交付物 | 证据 | 状态 |
|---|---|---|
| `docs/USER-RESEARCH.md` | 19441 bytes：L1–L5 证据分层（官方目录/指南 → 综述 → 病友组织 → 媒体 → 论坛未取得）、F1–F9 发现、N1–N12 需求编号、10 条缺口 | ✅ |
| `docs/BRIEF.md` | 9920 bytes：两类主体差异、S2→S1→S3 一期闭环、5 条"算成功"+5 条"像成功但不算"、**0 访谈**声明 | ✅ |
| `docs/SCENARIOS.md` | 17343 bytes：9 个场景（触发→动作→产物）+ 角色标注 + 覆盖矩阵 + 未选原因 | ✅ |
| `docs/DIFF-MATRIX.md` | 16170 bytes：D1–D7，每条「场景 S → 功能 F → 验收 A」，含"换名复用会长什么样"反例 | ✅ |
| `research/PRIMER-DRAFT.md` | 14557 bytes：36 号四段内容底稿，每段带来源行，趋势段只写带日期/版本号的事实 | ✅ |
| `research/SOURCES-LEDGER.md` | 19738 bytes：S01–S29（原件 20 / 未取得 9 / 官方一手 7）+ G-01…G-10 缺口与引用纪律 | ✅ |

> 关键如实标注：**0 访谈、0 医学核对**；《86 个罕见病病种诊疗指南（2025 年版）》第 72 章 **未取得原件（据二次来源）**；RTT 列入《第二批罕见病目录》**序号 72**；ICD-11 **LD90.4 未取得 WHO 原件（据镜像页 + Orphanet 交叉）**；产品内**不出现任何中国流行病学数字**。

## M2 HTML 原型

| 交付物 | 证据 | 状态 |
|---|---|---|
| `prototypes/v0.1/index.html` | 116917 bytes / 1990 行；单文件（内联 CSS/JS）；`import=0`、`fetch=0`、`http=0`（全文连 `http` 字样都没有） | ✅ |
| `prototypes/v0.1/demo-data.js` | 23326 bytes；`window.RETT_DEMO`：档案 A 刚确诊（10 观察 / 3 事件 / 1 用药）、档案 B 长期随访（36 / 40 / 3），切换整页联动 | ✅ |
| `prototypes/v0.1/primer-data.js` | 18254 bytes；四段 + `sources`（kind/url/secondaryUrl/entry）+ L13 固定出口并进 `points` | ✅ |
| `docs/PROTOTYPE-REVIEW.md` | 26099 bytes：路径/版本/摘要、逐条"怎么验的"自检表、**G2 未签**、4 条偏离、未验证 12 条、待拍板 10 条 | ✅ |
| 结构门禁 | `node scripts/check-primer-links.mjs` → PASS（含 L8 二次来源可点、L13 固定出口、L9 入口页不冒充原件） | ✅ |
| 项目检查链 | `npm run check` → **exit 0**（7 条 SKIP 各带原因） | ✅ |
| 闭环审计 | `npm run audit:loop` → **15 pass / 6 skip / 0 fail（21 条）** | ✅ |

### 浏览器层证据（子任务实做，非推断）

- **环境**：本机 Chrome（`--headless=new` + CDP），对 `file://` 直接打开的原型跑 44 条断言 → `SUMMARY pass=44 fail=0 total=44`；DOM dump 135,896 bytes（说明 JS 已执行，不是静态壳）。
- **关键实测**：指标卡翻面 `276.0 → 276.0`（固定高度）且内层 `matrix3d(...)`；`history.length 1 → 2` 且 Esc 一次退一层；关闭后 `activeElement = BUTTON`（焦点回触发元素）；四段标题顺序 ✔；来源行右边界三行同为 `1286`（未溢出）；路径 `getBBox().height` 两行同为 `184`；关泳道前后 `path[d]` 完全相同（说明泳道不影响曲线）；减少动效下 `stroke-dashoffset=0px / dasharray=none`；单点序列 `cobb{dots:1, path:0}`（单点不连线）；切换档案 36.4kg → 12.9kg 且翻面状态清零。
- **两档宽度实测**（CDP `Emulation.setDeviceMetricsOverride`）：390 → `scrollWidth=390=clientWidth`，events / growth / care 三页签均 390；1440 → `1425=1425`（差 15px 为滚动条）。图表横向滚动只发生在 `.chart-wrap` 内。
- **仍属推断**：DSH Desktop 的 customFrame iframe（业务区约占窗口 60%–75%）那一档未量过 —— 本机未装 Desktop。

## 闸口状态

| 闸口 | 状态 | 证据 |
|---|---|---|
| G1 需求与范围 | ☐ **未签** | 本阶段只交草案：BRIEF / SPEC / SCENARIOS / DIFF-MATRIX |
| G2 HTML 原型 | ☐ **未签** | 原型未提交用户确认；按规范**未签不写业务实现** |
| G3 数据契约 | ☐ **未签** | 未建表、未写迁移 |

## 未验证清单（分层，不许互相替代）

- **代码/静态层**：可通过 `npm run check`（已通过）；但本阶段尚无业务实现代码，故"通过"只代表骨架与结构合规。
- **浏览器层**：本机无 `puppeteer-core` / `playwright`，`probe-page-view`、`probe-disease-primer` **未实跑**；原型只做静态自检（无 import / 无外链 / 结构断言）。
- **打包层**：未 `npm pack`（本阶段不发包）。
- **装机层**：未安装进 DSH Desktop（本机未装 Desktop，`check-install` 只报判定基准）。
- **Desktop 真加载 / 业务闭环（V2/V3）**：未验证，也无证据。
- **医学层**：0 访谈、0 医学核对；所有医学表述来自公开来源摘录，**未经 🩺 复核**，不得当作已核实结论。

## 浏览器层实测（验收方补齐，2026-11-25）

家族官方探针 `probe-page-view` / `probe-disease-primer` 依赖 `puppeteer-core`，本机无该依赖（exit 2）。
为不让"浏览器层"继续空着，本仓加入 **零依赖 CDP 探针** `scripts/probe-cdp-universal.mjs`
（Node 内置 `child_process` + 全局 `WebSocket`，自动找 Chrome、临时 profile、跑完清理）。

```bash
node scripts/probe-cdp-universal.mjs              # 正测
node scripts/probe-cdp-universal.mjs --self-test  # 反向对照：空壳夹具必须报 FAIL
```

**实测结果：`SUMMARY pass=11 fail=0 total=11`**

| 断言 | 内容 | 实测 |
|---|---|---|
| B1 | 页面能打开且 JS 执行 | DOM 渲染 3070 字符正文 |
| B2 | 零外部网络请求 | 零外部 http(s) 请求 |
| B3 | 无 ES module import / 无 fetch( | 无 ES module import、无 fetch( |
| B4 | 五个以上一级页签 | 5 个页签：events,hand,growth,care,primer |
| B5 | 指标卡 preserve-3d 与卡高 | preserve-3d 存在；卡高 274 |
| B6 | 一图秀有真实 svg 图表 | 图表 svg=3 path=2 circle=11 |
| B7 | 整页视图 history 导航 | history.length=2，pushState 与 history.back 均存在 |
| B8 | 减少动效下曲线仍可见 | 减少动效生效；可见 path 2/2 |
| B9 | 两档宽度无整页横向溢出 | 390 宽：scrollWidth=390 ≤ clientWidth=390 |
| B9 | 两档宽度无整页横向溢出 | 1440 宽：scrollWidth=1440 ≤ clientWidth=1440 |
| B10 | 版本 chip 可见 | 版本 chip 可见：v0.1.0 |

**诚实边界（不许读成"官方探针已过"）**：
1. 自研探针 ≠ 官方 A1–A10 / P1–P8 细则；官方探针仍未跑。
2. 探针只验**结构**，不验**交互状态切换**（如两套档案切换不串档仍属"未点击走查"）。
3. 390 / 1440 是 CDP 设备模拟，不是真机。
