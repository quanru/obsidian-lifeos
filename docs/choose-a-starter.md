# Which Obsidian LifeOS vault should I open?

Download a language ZIP from [the example vault releases](https://github.com/quanru/obsidian-example-lifeos/releases/latest). The **1.21.0** packages contain four independent vaults. Extract the archive, open the outer language folder, then use **Open folder as vault** on **one** of the four folders below.

| What you want to do | Folder to open | First thing to try |
| --- | --- | --- |
| See a project alongside periodic notes | `LifeOS Vault` | Follow the first project from the dated example. |
| Start your own projects, areas, resources and archive | `LifeOS Blank Vault` | Create one project with a finish condition. |
| Collect notes about a subject without adopting PARA | `LifeOS Theme Vault` | Inspect the sample theme index and a source note. |
| Start a collection with your own topics | `LifeOS Theme Blank Vault` | Give the first topic a tag you can reuse in daily notes. |

**Blank** keeps setup files and templates. It is normal to see Markdown files before you add any notes.

## What if I followed an older Periodic PARA tutorial?

The plugin ID is still [periodic-para](../manifest.json). The historic English branch has a folder called `0. PeriodicNotes`. In the 1.21.0 English starter the corresponding folder is `0. Periodic Notes`. That space matters if you copy a path by hand.

- Want a clean trial? Use the language release asset, such as [LifeOS.zip](https://github.com/quanru/obsidian-example-lifeos/releases/download/1.21.0/LifeOS.zip). The automatically generated source archive contains the entire repository.
- Already using the older layout? Keep it intact. Open the new starter as a separate vault, compare a dated note and its template, and test any change on a copy. A plugin update alone does not require replacing your notes.
- See all four vault names in Obsidian's file explorer? You may have opened the parent folder. Open the intended child folder directly. It should have its own `INSTALL.md` and `.obsidian` directory.

## Check your choice without changing anything

Open `.lifeos/template-profile.json` in the chosen folder if you want to verify the template mode. The `template` field is `para` or `theme`. The `locale` field identifies the template language. The same profile can occur in both example and blank folders. Use the folder name to distinguish the two.

You can inspect Markdown immediately. For the 1.21.0 walkthroughs, install and enable LifeOS 1.29.2 or newer. Install and enable Dataview for task, record and file queries. Neither plugin binary ships in these ZIPs.

## 中文速查：解压以后四个文件夹选哪个？

[简体中文 1.21.0](https://github.com/quanru/obsidian-example-lifeos/releases/download/1.21.0/LifeOS_ZH.zip) 解压后，先进入 `LifeOS_ZH`。只想体验「学习 TypeScript」的读者，选择 `LifeOS Theme Vault`，打开「主题汇总上手」。习惯按项目和领域整理的读者，选择 `LifeOS Vault`。准备自己写时，再单独打开对应的 Blank 版本。

复核范围是 1.21.0 的十份语言包，共四十个库。四种目录结构各语言都有。10 月 15 日的双主题练习只在英文和简体中文的普通主题示例库中找到。其他语言没有这篇日记时，先核对版本和语言，避免反复初始化。

[核对一条主题任务的来源](check-theme-results.md) · [十种语言的目录和标题对照](https://github.com/quanru/obsidian-example-lifeos/blob/main/vault-language-map.md) · [快速记录](getting-started.md)
