# 车 专 — Personal Blog

个人技术博客，深色科技风，Vercel / Linear / Apple 风格。

## 网页写作

站长直接访问 `/write`，输入站长密钥后进入编辑器。登录有效期为 8 小时，登录后博客页才会显示「写作」入口。点击「退出登录」可以结束当前浏览器的登录。

同一 IP 在任意 15 分钟内连续输错 5 次后，从第 5 次起暂停新登录 15 分钟。登录页显示剩余时间，等待期间再次提交不会延长锁定。登录成功时清除失败记录。本地调试共用一个计数，Vercel 按访客 IP 分别计数。登录保护使用下方的 Redis，连接中断时暂停新登录，已有会话仍可使用和退出。

本地在 `.env.local` 设置 `BLOG_WRITE_KEY`，线上在 Vercel 的 Production 环境单独设置。使用至少 20 位的随机密钥，修改后重启服务或重新部署。密钥缺失或长度不足时，服务器会关闭写作和发布。更换密钥会让先前的登录失效。

写作中心使用下方的 Upstash Redis 连接。配置站长密钥和 Redis 并部署一次后，在正式站登录即可写作和发布。每次发布直接保存到 Redis，读者刷新后就能看到。原有 Markdown 文章继续从仓库读取。

- 在编辑器写 Markdown 或导入 UTF-8 编码的 `.md`、`.markdown`、`.txt` 文件。编辑器在当前浏览器自动保存一份草稿，点「保存云端草稿」可换设备继续。
- 正式站点「发布到正式站」并确认。技术文章、生活随笔进入博客和搜索，片刻进入生活时间轴。编辑已发布内容时，保存草稿会保留公开原文，点「更新到正式站」后读者才看到改动。
- 从「我的文章」打开当前环境中通过网页创建的内容，可以修改、撤回至草稿或删除。点「下载」可将当前文本保存为单篇 Markdown。
- 本地、Vercel 预览站和正式站使用独立的数据前缀。要把本地写好的文章发到正式站，先下载 Markdown，再到正式站导入并发布。

### 在线文章备份

- **下载到电脑**　登录后打开「我的文章 → 下载备份 ZIP」。压缩包包含当前环境的技术文章、生活随笔、片刻和云端草稿。只存在浏览器里的改动请先点「保存云端草稿」。仓库中的原始文章由 Git 管理，正文中的外链和图片保留引用。
- **自动备份**　私有仓库 `Car-Brick/My-Blog-Backup` 的 GitHub Actions 每天北京时间 03:17 向正式站请求备份，也可在 Actions → 每日备份 → Run workflow 手动执行。网站验证 GitHub 签发的短期身份、仓库和所有者编号、私有状态、分支及工作流。首次上线后检查 `snapshot/manifest.json` 和任务日志。只在内容变化时提交，在本地备份仓库运行 `git pull --ff-only` 即可同步。
- **恢复单篇**　解压后从对应栏目或「草稿」目录选取 Markdown，在写作中心导入并检查后保存或发布。备份保留文章编号。恢复已有文章时，先从「我的文章」打开同一篇，再导入。要同时恢复已删除文章的两个版本，先导入并发布公开版，再在这一篇中导入草稿，点「保存云端草稿」。
- **历史版本**　删除在线内容后，旧版本仍可从已有 ZIP 和私有仓库的提交历史中找回。两者均包含私人草稿。

## 首页浏览量与点赞

首页统计使用 Upstash Redis 保存全站数据。在 Upstash 创建 Redis 数据库后，将连接信息配置到 `.env.local` 和 Vercel 项目环境变量中：

```bash
UPSTASH_REDIS_REST_URL=https://your-database.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-token
```

浏览量按浏览器访客 Cookie 在 24 小时内去重；点赞状态保存在当前浏览器中，支持点赞和取消点赞。未配置 Redis 时，页面仍可正常展示，浏览量显示为 0，点赞请求不会写入。

## Tech Stack

| 类别 | 技术 |
|------|------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | TailwindCSS v4 |
| Animation | Framer Motion |
| Content | Markdown + gray-matter + react-markdown |
| Fonts | Geist (Latin) + Noto Sans SC (CJK) |

## Getting Started

```bash
npm install
npm run dev
```

访问 `http://localhost:3000`。

## Project Structure

```
content/blog/                          # Markdown 文章目录
├── building-reliable-distributed-systems.md
├── ai-infrastructure-future.md
└── rethinking-backend-architecture.md

src/
├── app/
│   ├── layout.tsx                     # 根布局：字体、metadata、Navbar
│   ├── template.tsx                   # 页面切换动画 (fade-up)
│   ├── page.tsx                       # 首页 → Hero
│   ├── globals.css                    # 全局样式 + 暗色排版
│   ├── about/page.tsx                 # 关于
│   ├── projects/page.tsx              # 项目
│   ├── blog/
│   │   ├── page.tsx                   # 博客列表（自动读取 content/blog/）
│   │   └── [slug]/page.tsx            # 文章详情（Markdown 渲染）
│   └── interview/page.tsx             # 面试经历
│
├── components/
│   ├── Hero/
│   │   ├── Hero.tsx                   # 首页 10 层视觉效果
│   │   ├── ParticleBackground.tsx     # Canvas 粒子背景
│   │   ├── TypewriterText.tsx         # 打字机效果
│   │   └── HeroButton.tsx             # Apple 风格按钮
│   ├── Navbar/
│   │   └── Navbar.tsx                 # 毛玻璃导航栏
│   └── PageShell.tsx                  # 页面统一布局（容器/标题/间距）
│
└── lib/
    └── posts.ts                       # Markdown 读取与解析工具
```

## Routes

| 路由 | 页面 | 说明 |
|------|------|------|
| `/` | Hero | 首页，10 层视觉特效 |
| `/about` | 关于 | 个人简介 + 技能标签 |
| `/projects` | 项目 | 项目卡片网格 |
| `/blog` | 博客 | 文章列表，合并 Markdown 与在线文章 |
| `/blog/[slug]` | 文章详情 | Markdown 渲染 + 代码高亮 |
| `/interview` | 面试经历 | 面试时间线 |

## How to Add a Blog Post

在 `content/blog/` 下创建 `my-slug.md`：

```md
---
title: "文章标题"
date: "2026-05-26"
summary: "文章摘要，会显示在博客列表页。"
---

## 正文标题

正文内容，支持 Markdown + GFM（表格、删除线等）。

​```go
func main() {
    fmt.Println("hello")
}
​```
```

刷新页面即可看到新文章，无需重启或重新构建。

## Design Principles

- **No cheap effects** — 无霓虹、无赛博朋克、无过度发光
- **Dark theme** — `#08080d` 底色，全局统一
- **Glass morphism** — Navbar 毛玻璃，滚动增强 blur
- **GPU-composited** — 鼠标光晕使用 `transform: translate()` 避免布局抖动
- **Chinese-first** — 中文内容 + 英文技术标签，中英混排页面标题

## Commands

```bash
npm run dev      # 开发模式
npm run build    # 生产构建
npm run start    # 运行生产版本
npm run lint     # 代码检查
```
