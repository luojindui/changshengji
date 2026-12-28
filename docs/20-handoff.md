# 《长生纪》开发交接 · V2.0.2

[交付目标](21-milestones.md) · [版本路线](19-road-to-2.md) · [V1.9 评测](reviews/v1.9.md) · [V2.0 评测](reviews/v2.0.md)

## V2.0.2 满屏历练

- **[V2.0.2 已上线](https://luojindui.github.io/changshengji/)**。发布时 `main` 为 [`9ca13ec`](https://github.com/luojindui/changshengji/commit/9ca13ec122a97b9935cd689581a0d96c08bc7ad1)，`gh-pages` 为 [`08ffb38`](https://github.com/luojindui/changshengji/commit/08ffb381ff25117cd6db25327164c96b162654dd)。[Pages 部署](https://github.com/luojindui/changshengji/actions/runs/52247095412) 于 2026-12-28 成功。公开首页返回 HTTP 200，标题含 V2.0.2，SHA256 与[最终指纹](reviews/v2.0.2/decision.json)一致。
- 线上使用匿名 Chrome 模拟触控，在 390×844 建角、播种、浇灌，刷新后恢复存档。390×844、640×320、1200×940 三组窗口均能开关五个主面板，未见页面滚动或控件越界。
- 首个候选 `088c601`，首轮修订 `d27d3fd`，补足横屏安全区 `25fac67`，调整悬停样式、增加归山近况 `ec7f101`，校准 WebKit 翻页、白狐步态与横屏快捷按钮后冻结 `d87f498`。[四轮评测](reviews/v2.0.2.md)（`32278ad`）依次为 84、84、83、86 分。线上使用评测通过的单文件 `dist/play.html`，沿用 V2.0 引擎与存档。
- `src/App.vue` 管理面板切换、关闭、焦点恢复与浏览器全屏。`Expedition.vue` 组合历练场景、目标和快捷按钮，`JourneyDock.vue` 管理五个常驻入口。低矮横屏将导航移到右侧。切换和关闭面板时继续模拟。存档、设置和归来结算单独打开。
- `PageTabs.vue` 切换同一面板的分区，`PanelPages.vue` 按可用高度给整行内容分页，隐藏页使用 `inert`。从四页起可选页。翻页位移按实际小数宽度计算，避免 WebKit 连续翻页后向左偏移。新增内容时把可独立换页的操作行分开放，避免整段表单高于短屏。固定页脚和安全区均要留出空间。
- `scripts/game_ui.py` 通过真实按钮翻页，`scripts/viewport-review.py` 检查可见控件范围、中心命中、滚动及跨面板跳转。除了默认尺寸，可追加 `568x320 667x375 375x620 844x390 1024x600 1366x768`。单独运行 `--safe` 需 Chrome 支持 CDP 安全区模拟。`--webkit` 使用 Playwright 配套内核，不能同时启用 `--safe`。本次 macOS 14 的 WebKit 复测用单独的 Playwright 1.58.0 和 WebKit 26.0。
- 最终构建通过 141 个单测。Chrome 共检查 26 组窗口及安全区组合、3165 个页面状态，WebKit 共 8 组、1036 个状态。已用四个历史版本的临时金丹档续玩至结婴。迷你模式一次等待接敌超时，此后同构建重跑和逐个灵根复核均通过，原因未定。实机刘海、手势区、软键盘与浏览器工具栏收放仍需上机观察。

## V2.0.1 界面优化

- 本地候选 `c12b0cc`，独立评测后修订 `57eeae1`。已完成[两轮评测](reviews/v2.0.1.md)，随 V2.0.2 一并推送。未改变 V2.0 引擎、平衡和存档格式。
- 界面从 `src/App.vue` 进入。卷首与场景拆到 `JourneyHeader.vue`、`JourneyScene.vue`，共用图标在 `InkIcon.vue`，页内样式按共用控件、导航、历练和入世拆分。保留单文件构建与原有水墨、像素素材。
- 关注短屏桌面跳转后的导航位置、收获后的指引和战斗轮廓。横屏迷你撤退、雷鹏血条、十字道号与弱动态缩放已在临时 Chrome 复核。

## 本地和线上

- V1.9「故人同行」功能 `b76252e`、修订 `242cba8`、报告 `b632213`，两轮 82 → 84 分。V2.0「结婴篇」功能 `89bf21a`、修订 `9035335`，两轮 83 → 84 分。两版均保留独立评测和游戏构建指纹。
- 原定三章目标已在 V2.0 完成。线上已从 V1.8 升至 V2.0.2，上一版源码 `44a44e4`，Pages `401020c`。后续路线等单独讨论。
- 本地直接打开 `dist/play.html`，根目录的 `index.html` 是概念图。重新构建会清空 dist，评测时另用副本。切换站点或本地文件前先导出存档，浏览器可能隔离存储。

## 代码与玩法

- `src/companions.ts` 记录出发时同伴、交情、山河结局和预计结束时间。到时记录结果，领取时按流水号校验并记入最近十二程。人物志、编年史与归来页可追溯。同伴关系沿用 world，不替换修士之间的 encounters 与 karma。
- `src/ascent.ts` 负责两道天关、护法、首胜、立愿和后续纪事回报。`src/engine.ts` 的 rank 7 到 10 分别为金丹初期、中期、圆满和元婴初期。天关与试剑共用战斗回合，敌人 6、7 使用独立像素帧。第三章可独行，需先领过一次同行报酬并至少淬炼至二重。
- `src/Ascent.vue`、`src/TrialCard.vue` 负责护法选择、试算、结婴和行卷。金丹圆满修满且集齐两件信物，交锋结束后由玩家选择一愿。首胜与行卷独立保存，普通见闻轮换不影响回看。结婴后继续游历，可重打天关。
- `src/save.ts` 为前版补齐状态，不追发前版没有的奖励。`src/journey.ts` 计算离线增量。存档依旧为浏览器 IndexedDB 三槽，导入前由 check 校验。仅用合成档及匿名临时浏览器测试。

## 验证与发布

先读 [AI 评测团队手册](17-ai-review.md) 和 [发布流程](18-pages.md)。Node 22，按锁文件安装依赖，Python 3.12、Playwright 和 Chrome。以下命令在仓库根目录运行。

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm build
python scripts/playthrough.py
for name in jade storage karma return spring encounters relic annals companions ascent; do
  python "scripts/$name-review.py" || exit 1
done
python scripts/ascent-review.py --road
python scripts/spring-review.py --donate
python scripts/viewport-review.py
python scripts/viewport-review.py --safe
# 在已安装配套 WebKit 的独立测试环境执行
python scripts/viewport-review.py --webkit
node scripts/ascent-sample.mjs
python scripts/test_review.py
python scripts/review.py check docs/reviews/v2.0.2
```

`ascent-review.py` 可选传入前版 HTML 文件，用旧版正常玩到金丹后再打开当前构建。模拟时间不能代替真实休眠或留存。未覆盖真机锁屏和 Safari。按当次授权安排远程操作，发布前后核对同一份构建，线上另跑 `python scripts/pages-check.py`。

## 跟进项

- V2.0.2 的非阻断项见[问题与复测](reviews/v2.0.2.md#问题与复测)，包括窄屏答复断泉时要翻页比较两种选择、问雷关中期武器选择与修满后长期挂机的重复掉落。
- 采芝排队时间和问雷眩晕统计见 V2.0 评测。未关闭项按优先级保留，不影响已测的完整通关。
- V1.9 留下的命中时序、浇灌按钮位移和同行历史措辞已调整，战斗数值与实际表现以本轮评测范围为准。

<details>
<summary>V1.8 上线时的交接记录，以下命令适用于当时版本</summary>

### 历史版本

- [公开游戏](https://luojindui.github.io/changshengji/) · [源码](https://github.com/luojindui/changshengji) · [线上分支](https://github.com/luojindui/changshengji/commits/gh-pages/)
- V1.7 已发布。游戏提交 `1a7ce2c`，报告提交 `28afddb`，Pages `f8e26ff`。[山河纪事评测](reviews/v1.7.md) 记录了三轮结果和刷新修复。
- **V1.8 已上线**。功能提交 `5421bcc`，通过评测的游戏提交 `e26aea7`，评测与交接 `d7bd175`，Pages `401020c`。线上首页 HTTP 200，标题含 V1.8，SHA256 与评分文件一致。临时 Chrome 390×844 模拟触控建角、播种、浇灌通过。
- 双轮评测 82 → 84 分，121 项单测、9 个浏览器脚本通过。[评测记录](reviews/v1.8.md) 与 [最终评分及构建 SHA256](reviews/v1.8/decision.json) 一起保留。源码分支可能还有文档提交，用 `git log -5 --oneline` 查看。
- 从仓库根目录运行 `git status -sb` 和 `git ls-remote origin refs/heads/main refs/heads/gh-pages` 核对远端。发布前后使用同一份 dist/play.html，运行 `python scripts/pages-check.py` 核验公开首页 SHA256 和匿名手机建角、播种、浇灌。

### 玩法和代码入口

- 当前主线到金丹初期。新档可在人物的试剑场预演三形。实际金丹角色可从历练或归来结算直达法宝。界面在 `src/App.vue`、`src/Forge.vue` 和 `src/SoulForge.vue`。
- `src/artifact.ts` 管理三形、温养、费用和校验。升至二至四重分别需 600、3600、14400 秒，消耗 120/240/360 灵石与 4/8/12 玄铁。满后等待手动确认，超出的时间不结转。三形共享进度，重复操作检查原重数。
- `src/engine.ts` 的 encounter 将选定的 form 和 level 快照为 active、power。当前战斗不随换形或升级改变。试剑与实战共用回合逻辑。`src/journey.ts` 计算归来增量，`src/save.ts` 为缺少 artifact 的旧档补一重照夜剑。读取旧档时勿给进行中的战斗追补效果。
- 若以后接手故人同行，先读 `src/encounters.ts`、`src/karma.ts`、`src/annals.ts` 和 `src/world.ts`，避免重复实现已有的修士往来。建议先写同伴选择、分段离线、旧档、重复领取四类测试。后续内容尚未实现。

### 当时的已知问题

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

</details>
