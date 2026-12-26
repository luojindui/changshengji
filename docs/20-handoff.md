# 《长生纪》开发交接 · V1.8

本轮止于 V1.8。V1.9 和 V2.0 尚未启动。不要自动创建或恢复长期目标。[后续设计草案](19-road-to-2.md) 供下一次明确委托时参考。

## 先核对版本

- [公开游戏](https://luojindui.github.io/changshengji/) · [源码](https://github.com/luojindui/changshengji) · [线上分支](https://github.com/luojindui/changshengji/commits/gh-pages/)
- V1.7 已发布。游戏提交 `1a7ce2c`，报告提交 `28afddb`，Pages `f8e26ff`。[山河纪事评测](reviews/v1.7.md) 记录了三轮结果和刷新修复。
- **V1.8 已上线**。功能提交 `5421bcc`，通过评测的游戏提交 `e26aea7`，评测与交接 `d7bd175`，Pages `401020c`。线上首页 HTTP 200，标题含 V1.8，SHA256 与评分文件一致。临时 Chrome 390×844 模拟触控建角、播种、浇灌通过。
- 双轮评测 82 → 84 分，121 项单测、9 个浏览器脚本通过。[评测记录](reviews/v1.8.md) 与 [最终评分及构建 SHA256](reviews/v1.8/decision.json) 一起保留。源码分支可能还有文档提交，用 `git log -5 --oneline` 查看。
- 从仓库根目录运行 `git status -sb` 和 `git ls-remote origin refs/heads/main refs/heads/gh-pages` 核对远端。发布前后使用同一份 dist/play.html，运行 `python scripts/pages-check.py` 核验公开首页 SHA256 和匿名手机建角、播种、浇灌。

## 玩法和代码入口

- 当前主线到金丹初期。新档可在人物的试剑场预演三形。实际金丹角色可从历练或归来结算直达法宝。界面在 `src/App.vue`、`src/Forge.vue` 和 `src/SoulForge.vue`。
- `src/artifact.ts` 管理三形、温养、费用和校验。升至二至四重分别需 600、3600、14400 秒，消耗 120/240/360 灵石与 4/8/12 玄铁。满后等待手动确认，超出的时间不结转。三形共享进度，重复操作检查原重数。
- `src/engine.ts` 的 encounter 将选定的 form 和 level 快照为 active、power。当前战斗不随换形或升级改变。试剑与实战共用回合逻辑。`src/journey.ts` 计算归来增量，`src/save.ts` 为缺少 artifact 的旧档补一重照夜剑。读取旧档时勿给进行中的战斗追补效果。
- 若以后接手故人同行，先读 `src/encounters.ts`、`src/karma.ts`、`src/annals.ts` 和 `src/world.ts`，避免重复实现已有的修士往来。建议先写同伴选择、分段离线、旧档、重复领取四类测试。后续内容尚未实现。

## 已知问题

- 试剑表尚未并排比较两种方案的逐击伤害。手机上「满后手动淬炼」提示仍偏小。下一次调整界面时优先复核这两项。
- 金丹对两个现有首领的 480 场样本全部获胜，只能说明回合数和剩余气血的差异。尚未验证高难敌人的平衡、真机锁屏或 Safari。详细证据见[评测交接事项](reviews/v1.8.md#交接事项)。

## 复现与发布

使用 Node 22、锁定的 pnpm 依赖、Python 3.11、Playwright 与 Chrome。先读 [评测手册](17-ai-review.md) 和 [发布流程](18-pages.md)。在仓库根目录执行下列 PowerShell 命令。构建会清空 dist，评测期间只在独立副本重建。

```powershell
$env:PYTHONUTF8=1
pnpm install --frozen-lockfile
pnpm test
pnpm build
python scripts/playthrough.py
foreach ($name in 'jade','storage','karma','return','spring','encounters','relic','annals') {
    python "scripts/$name-review.py"
    if ($LASTEXITCODE) { throw $name }
}
python scripts/review.py check docs/reviews/v1.8
```

`src/artifact.test.ts` 对照三形四重的逐回合结果。`scripts/playthrough.py` 从新档走完两章并验证手机法宝操作。测试限临时档。不要提交 .reviews、dist、浏览器数据或凭据。各阶段单独提交，沿用仓库本地 Git 身份。新版本按手册独立评测、修复、换人复测，按用户当次授权发布。纯文档改动不重发游戏。
