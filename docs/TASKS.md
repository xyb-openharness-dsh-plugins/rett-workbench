# TASKS · Rett 综合征工作台

> 状态口径：`☐ 未开始` / `🔵 进行中` / `✅ 完成（有证据）`。**没证据不算完成**（见 `docs/MILESTONE-EVIDENCE.md`）。
> 闸口：G1（需求）/ G2（原型）/ G3（数据契约）三签未过前，不写生产业务实现。

## M0 起盘

| # | 任务 | 状态 | 证据 |
|---|---|---|---|
| 0.1 | 认领 Issue（`.github` #126） | ✅ | `https://github.com/xyb-openharness-dsh-plugins/.github/issues/126` |
| 0.2 | 建仓 `rett-workbench`（private 孵化） | ✅ | GitHub org 仓库存在 |
| 0.3 | 脚手架 init（283 文件） | ✅ | `init_exit=0`、`files=283` |
| 0.4 | 骨架 `npm run check` 全绿 | ✅ | exit 0；7 条 SKIP 各带原因 |
| 0.5 | 闭环审计 `npm run audit:loop` | ✅ | 14 pass / 6 skip / 0 fail（修复元数据误判后） |

## M1 调研（G1 输入）

| # | 任务 | 状态 | 证据 |
|---|---|---|---|
| 1.1 | 医学与产品调研 `docs/USER-RESEARCH.md` | 🔵 | 由调研子任务产出，含证据分层与缺口 |
| 1.2 | 需求起点 `docs/BRIEF.md` | 🔵 | 同上；含「0 访谈」声明 |
| 1.3 | 场景清单 `docs/SCENARIOS.md` | 🔵 | 6–10 条「触发→动作→产物」 |
| 1.4 | 差异化矩阵 `docs/DIFF-MATRIX.md` | 🔵 | ≥3 条「场景→功能→验收」 |
| 1.5 | 疾病概要草案 `research/PRIMER-DRAFT.md` | 🔵 | 36 号四段 + 来源标注 |
| 1.6 | 来源账本 `research/SOURCES-LEDGER.md` | 🔵 | S 编号 → 标题/机构/URL/日期/是否原件 |

## M2 HTML 原型（G2 输入）

| # | 任务 | 状态 | 证据 |
|---|---|---|---|
| 2.1 | 单文件可交互原型 `prototypes/v0.1/index.html` | 🔵 | file:// 可开、零外部依赖 |
| 2.2 | 两套演示档案 `prototypes/v0.1/demo-data.js` | 🔵 | A 记录少 / B 记录多，切换不串档 |
| 2.3 | 疾病概要数据 `prototypes/v0.1/primer-data.js` | 🔵 | 四段 + 来源字段 |
| 2.4 | 原型确认记录 `docs/PROTOTYPE-REVIEW.md` | 🔵 | 路径/版本/自检/**G2 未签** |

## G1–G3 闸口（人工签认，不得自动签）

| 闸口 | 需要谁签 | 状态 | 备注 |
|---|---|---|---|
| G1 需求与范围 | 维护者 + 用户（+🩺 医学核对更佳） | ☐ 未签 | 本阶段交付 BRIEF/SPEC/SCENARIOS/DIFF-MATRIX 供签 |
| G2 HTML 原型版本/模块范围 | 用户 | ☐ 未签 | 确认后才写业务实现 |
| G3 数据契约 | 维护者 + 💻 | ☐ 未签 | 未签不建表、不写迁移 |

## 后续（签认后才排期）

- M5 实现（差异化模块：癫痫/呼吸分轨、手功能分列、复诊准备页、基因档案只归集）
- V1 检查链全绿 / V2 Desktop 真加载 / V3 真机业务闭环
- 装机包与 market 投稿（另按 `docs/10-MARKET-PUBLISHING.md`）
