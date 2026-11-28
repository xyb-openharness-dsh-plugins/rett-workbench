# 硬约束 → 可验证动作（2026-11-28）

> 本文件把小蕾宝 RettPal（Rett 综合征 · 罕见病 R3 #72）交付的每条硬约束映射到可复算命令或实测输出。

| # | 硬约束（原话） | 验证动作（可复算） | 结果 |
|---|---|---|---|
| 1 | 0 主观判断列与 25 张 SQLite 表 | `node scripts/check-schema-words.mjs .` + `test/schema.test.mjs` | 待 M6 复算 |
| 2 | 禁词零命中（不做诊断/处置/预后/推荐） | `node scripts/check-wording.mjs .` | 待 M6 复算 |
| 3 | 固定出口「这一句需要问你的医生」 | `node scripts/check-primer-links.mjs` + 页面固定出口文本 | 待 M6 复算 |
| 4 | 癫痫与清醒期呼吸分轨 / 手功能两栏 / 跨体位不连线 | `test/db-crud.test.mjs` + `prototypes/v0.1/app.js` 分轨呈现 | 待 M6 复算 |
| 5 | 私密三出口隔离（is_private=1） | `test/readmodels-privacy.test.mjs` | 待 M6 复算 |
| 6 | 前任病种零残留与前缀同源 | `node scripts/check-derivative-leftovers.mjs .` + `node scripts/check-route-prefix.mjs` | 待 M6 复算 |
| 7 | 双门禁前置与 ui-parity 一致 | `node scripts/check-frontend-syntax.mjs . && node scripts/check-css-classes.mjs .` + `test/ui-parity.test.mjs` | 待 M6 复算 |
| 8 | 高保真视觉实渲截图审阅 | `node scripts/capture-shots.mjs` 生成 `docs/shots/*.png` | 待 M7 验收 |
