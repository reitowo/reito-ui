# CI 与 npm 发布规则

## 质量检查

`ci.yml` 对 main 的 push、面向 main 的 PR 和手动触发运行共享 `validate.yml`：

1. npm ci，固定 Node 24.11.1。
2. 完整构建后运行 npm run check，确保类型声明已生成。
3. git diff --exit-code 检查生成目录漂移。
4. 编译消费端单独运行。CI 的四个分片复用构建产物，由 Playwright 自动发现其余全部测试文件。
5. 检查两个 tgz 的公开入口、文件、许可证和发布地址。从解包后的库构建 Timeline，验证它的依赖范围。发布流程使用通过检查的 npm-packages artifact。

PR 不使用发布凭据。失败保留 Playwright 诊断。CI 同分支新提交取消旧检查；发布流程串行且不取消。

## npm 发布

`publish.yml` 只在推送 `v*` 标签时运行。标签必须是稳定版本 `vX.Y.Z`，与根包、全部工作区包和内部依赖一致，提交必须已包含在 origin/main。质量检查通过后发布其实际产物，先 tokens 后 ui。相同版本已存在时只允许完整性一致的包跳过，禁止替换不同内容。

第一次发布后，在 **两个 npm 包各自的 Settings → Trusted Publisher** 配置：

| 字段 | 值 |
| --- | --- |
| Provider | GitHub Actions |
| Organization or user | ringkits |
| Repository | ui |
| Workflow filename | publish.yml |
| Environment name | npm |
| Allowed actions | 允许直接 npm publish |

使用 GitHub 托管 Ubuntu runner、npm 11.6.2、OIDC 和 provenance；不需要 GitHub NPM_TOKEN secret。仅提交 workflow 不会自动完成 npm 网站上的信任绑定。

在下一次打标签前配置两个包的 Trusted Publisher。新绑定需在两天内完成首次实际发布，才能绑定到 GitHub 仓库的固定标识。重跑已发布版本只校验包的完整性。

后续先同步版本、提交合并到 main，再显式打标签发布：

```sh
git tag v0.5.2
git push origin v0.5.2
```

示例版本号需与实际包一致。普通 main push 更新 Pages 和运行 CI，不自动发布 npm。此配置未自动开启 GitHub 分支保护；如需强制禁止跳过 CI，可将 validate 与 interactions 各分片设为 main 的 required status checks。

官方说明：https://docs.npmjs.com/trusted-publishers/
