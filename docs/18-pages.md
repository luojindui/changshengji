# GitHub Pages 发布流程

按项目所有者的持续授权，每次完成游戏版本并通过评测后推送 main，更新 gh-pages，再核实线上结果。若当次要求暂停发布，以最新指令为准。纯文档和工具更新只推送源码。

1. 执行 [AI 评测流程](17-ai-review.md)，在 docs/reviews/v版本号/decision.json 保存最终候选的评分、提交与指纹。核对原始报告及复测证据。
2. 保持评测通过的 dist/play.html 不变，提交全部本轮改动。在 main 执行 `python scripts/release.py`。脚本检查评测、代码差异和远程分支，仅在显式传入发布参数时推送。
3. 执行 `python scripts/release.py --publish`。源码和 Pages 分支原子推送，网页直接采用已核验的原始文件作为 index.html，不做换行转换。重复运行不会为相同网页新建部署提交。
4. 等待 GitHub Pages 构建，运行 `python scripts/pages-check.py`。使用 curl 校验公开首页 SHA256，临时 Chrome 模拟手机建角、播种、浇灌。若仍缓存旧版，等待缓存刷新后再核验。通过前不能宣告上线。

运行环境需要 Python 3.11、Git、curl、Playwright 和 Chrome。线上测试使用临时浏览器上下文，不访问现有存档。
