# DISEASE-PRIMER · Rett 综合征（项目清单）

> 规范：[docs/36-DISEASE-PRIMER.md](36-DISEASE-PRIMER.md)。本文件只记本项目口径与数据位置。

## 入口（两个，同一份数据）

| 入口 | 位置 | 形态 |
|---|---|---|
| README 的 `## 疾病概要` | `README.md` | 四段正文（可复制） |
| 看板顶栏「?」按钮 | 原型 `prototypes/v0.1/index.html` | **整页视图**（非弹窗），`open` 压一条 history、`close` 走 `history.back()` |

## 数据来源与位置

- 唯一数据源：`prototypes/v0.1/primer-data.js` → `window.DISEASE_PRIMER`
- 四段固定顺序：**定义 → 医学资料规范和指南情况 → 目前治疗全景概要 → 发展趋势**
- 每条带来源字段（S 编号 → `research/SOURCES-LEDGER.md`）；链接为文件本身时声明 `kind`，栏目页/详情页记 `hub`

## 本项目口径

- 病种：**Rett 综合征（RTT，MECP2 相关）**；《86 个罕见病病种诊疗指南（2025 年版）》**第 72 篇**（未取得原件，据国家卫健委官方通知目录页二次来源）。
- 第 ② 层（解释）内容；**第 ③ 层判断一句都不生成**；"选哪个方案"固定出口「这一句需要问你的医生」。
- 「发展趋势」只写**已发生的事实**（指南版本更替、监管批件、在研登记数量与阶段分布、分类体系更新），带日期或版本号；不写展望/推荐/优劣。
- 未取得原件的一律写「未取得原件，据二次来源」；页码不明写「页码待核」。

## 验收（P1–P8 探针）

```bash
# 需 puppeteer-core + Chrome；本机无依赖，未实跑（未验证）
node scripts/probe-disease-primer.mjs --url http://127.0.0.1:<port>/prototypes/v0.1/index.html
```

静态可查项（已做）：
- P1 四段齐全且顺序固定；P2 每段有来源；P3 无第 ③ 层判断；P4「发展趋势」无展望词；
- P5 链接字段有 `kind`/`hub` 区分；P6 未取得原件显式标注；P7 固定出口句存在；P8 整页视图（非弹窗）且 `close` 走 history。

> 待 🩺 复核：四段医学表述均来自公开来源摘录，**0 访谈、0 医学核对**。
