# Markdown 单文件读写审阅

2026-12-03 审阅了当前工作区的文件打开、编辑状态和保存流程。行号对应审阅时的代码。

## [P1] 切换文件会丢弃未保存的修改

打开 A，修改后直接打开 B。`loadDocument()` 会替换文档状态，并通过 `revision` 重建编辑器，A 的修改和撤销历史随即丢失。关闭窗口时也缺少未保存提示。 [FileOperator.svelte 第 12 行](../src/lib/components/FileOperator.svelte#L12) · [页面编辑器绑定](../src/routes/+page.svelte#L9)

- [ ] 切换文件和关闭窗口前检查 `isDocumentDirty()`，提供保存、放弃和取消选项。选择保存时，写入成功后再继续切换或关闭。
- [ ] 保存成功后，确认仍是同一次加载的文档，再用本次实际写入的文本更新 `savedContent`。确认保存期间的新编辑仍被标记为未保存。

## [P2] 打开空文件后，保存仍指向上一份文件

先打开非空的 A，再选择零字节的 B。`if (md?.content)` 将空字符串视为假值，编辑器仍显示 A，点击保存也仍会写入 A。 [FileOperator.svelte 第 14 行](../src/lib/components/FileOperator.svelte#L14)

- [ ] 按 `md` 是否为 `null` 判断打开结果。验证空文件能成为当前文档，编辑后保存到它自己的路径，取消对话框时保留当前文档。

## [P2] 保存中途失败可能损坏原文件

`writeTextFile()` 默认先截断目标文件，再写入新内容。写入遇到磁盘空间不足时，目标文件可能变成空文件或只保留部分内容。保存请求也可以重叠，较早一次保存如果最后写入，会覆盖较新的版本。 [fs.ts 第 24 行](../src/lib/services/fs.ts#L24) · [Tauri 写入实现](https://github.com/tauri-apps/plugins-workspace/blob/fs-v2.7.1/plugins/fs/src/commands.rs#L1096-L1135)

- [ ] 在同目录的临时文件写入成功后，再原子替换目标文件。验证模拟写入失败后，磁盘上仍保留上次成功保存的内容。
- [ ] 串行处理保存请求。验证编辑过程中连续保存，最终文件包含最新保存的文本。

## [P2] 保存会覆盖其他程序的修改

打开文件后，用另一个编辑器修改它，或者切换 Git 分支使文件发生变化。此时点击保存，内存里的旧文本会覆盖磁盘上的更新。 [FileOperator.svelte 第 20 行](../src/lib/components/FileOperator.svelte#L20)

- [ ] 保存前检查磁盘内容是否与最近一次加载或成功保存时一致。发现变化时提示冲突，让用户决定是否覆盖。

## [P2] 未编辑直接保存也可能改坏文件内容

`readTextFile()` 默认使用 UTF-8 解码，GBK 文件中无法解码的字节会变成 `�`，随后被作为 UTF-8 写回。测试中，原样保存还会移除 UTF-8 BOM，并把 CRLF 转为 LF。 [fs.ts 第 19 行](../src/lib/services/fs.ts#L19) · [document.svelte.ts 第 9 行](../src/lib/states/document.svelte.ts#L9) · [Tauri 文本解码实现](https://github.com/tauri-apps/plugins-workspace/blob/fs-v2.7.1/plugins/fs/guest-js/index.ts#L798-L811)

- [ ] 严格解码 UTF-8。遇到不支持的编码时提示用户，并保留原文件。
- [ ] 保留原有 BOM 和换行格式。用带 BOM 和 CRLF 的 UTF-8 文件验证打开后直接保存，文件字节保持一致。

## [P2] 读写失败时界面没有反馈

启动后直接点击保存会传入空路径。打开或保存遇到权限问题等错误时，事件处理器会抛出异常，界面没有提示。 [FileOperator.svelte 第 25 行](../src/lib/components/FileOperator.svelte#L25)

- [ ] 没有当前文件路径时禁用保存。捕获读写异常并显示提示，保存失败时保留用户的编辑内容。

## 验证记录

| 检查 | 结果 |
| --- | --- |
| `pnpm check` | 通过，0 个错误、0 条警告 |
| `pnpm build` | 构建通过，Vite 提示主页面 JS 约 614 kB，超过 500 kB 的告警阈值 |
| 在 `src-tauri` 运行 `cargo check --locked --offline` | 通过 |

临时脚本通过模拟 Tauri IPC 验证了正常读写和取消打开，并复现了空文件、未保存切换、外部修改覆盖和编码改写。连续保存的覆盖风险通过模拟写入乱序复现。原生写盘的截断行为依据 Tauri 插件源码确认。
