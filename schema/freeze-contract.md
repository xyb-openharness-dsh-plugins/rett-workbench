# Schema 冻结契约（小蕾宝 RettPal · Rett 综合征 · 罕见病 R3 #72）

- 冻结迁移文件：`schema/0001_initial.sql`
- 全量镜像文件：`schema/schema.sql`
- SHA-256：`0a7ba7bf3795e7a284e2383d17a790c8e391ecf2c4619e6c25c5b8ed8a321a75`
- 冻结日期：`2026-11-28`

## 不可变契约

1. `0001_initial.sql` 冻结后禁止原地修改，后续变更只能新增 `0002_*.sql` 增量迁移。
2. `schema/schema.sql` 必须与 `schema/0001_initial.sql` 保持逐字节一致。
3. 全库 25 张表严禁出现任何判读类、推算类或入选资格类列名；`MECP2` (Xq28) 基因变异与 Hagberg 四期照抄原话，手部刻板搓手与有目的手功能两栏分列，清醒期呼吸事件与癫痫发作分轨不合并，心电图 QTc 仅抄原值不生成禁药清单，眼控 AAC 强制标注 `patient` / `caregiver_proxy` / `device` 三值来源。
4. 所有私密敏感表均带 `is_private` 字段（`feelings_logs` 缺省为 `1`），看板摘要 / 复诊导出 / AI 对话上下文三出口共享 `lib/privacy.mjs` 强制隔离。
