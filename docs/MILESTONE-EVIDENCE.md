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

## M1 调研（进行中由调研子任务产出）

| 交付物 | 证据 | 状态 |
|---|---|---|
| `docs/USER-RESEARCH.md` | 待回填（含证据分层、缺口清单、"0 访谈"声明） | 🔵 |
| `docs/BRIEF.md` | 待回填 | 🔵 |
| `docs/SCENARIOS.md` | 待回填（6–10 条触发→动作→产物） | 🔵 |
| `docs/DIFF-MATRIX.md` | 待回填（≥3 条场景→功能→验收） | 🔵 |
| `research/PRIMER-DRAFT.md` | 待回填（36 号四段 + 来源） | 🔵 |
| `research/SOURCES-LEDGER.md` | 待回填（S 编号 → 来源三要素） | 🔵 |

## M2 HTML 原型（进行中由原型子任务产出）

| 交付物 | 证据 | 状态 |
|---|---|---|
| `prototypes/v0.1/index.html` | 待回填（file:// 可开、零外部依赖、5 页签、两套档案） | 🔵 |
| `prototypes/v0.1/demo-data.js` | 已生成 22892 bytes（2026-11-25 14:41）；内容待集成复核 | 🔵 |
| `prototypes/v0.1/primer-data.js` | 待回填 | 🔵 |
| `docs/PROTOTYPE-REVIEW.md` | 待回填（含 **G2 未签**） | 🔵 |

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
