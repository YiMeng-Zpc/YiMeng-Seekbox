<script setup lang="ts">
// YiMeng搜盘 反馈页：仅展示 YiMeng 作者与项目信息，无第三方赞赏/公众号
defineEmits<{ home: [] }>();
</script>

<template>
  <main class="support-page">
    <div class="support-content">
      <div class="page-heading">
        <div>
          <p class="eyebrow">感谢相遇</p>
          <h1>问题 / 需求反馈</h1>
          <p class="intro">感谢你使用 YiMeng搜盘。你的反馈，是我继续改进的动力。</p>
        </div>
        <button type="button" class="home-link" @click="$emit('home')">← 返回首页</button>
      </div>
      <div class="support-cards">
        <section class="support-card appreciation">
          <div class="card-copy">
            <span class="card-icon" aria-hidden="true">✦</span>
            <h2>项目源码</h2>
            <p>YiMeng搜盘由 YiMeng 定制，欢迎查看源码、提交 Issue 或点亮 Star。</p>
          </div>
          <div class="code-area">
            <a class="repo-link" href="https://github.com/YiMeng-Zpc/YiMeng-Seekbox" target="_blank" rel="noopener noreferrer">GitHub · YiMeng-Seekbox ↗</a>
          </div>
        </section>
        <section class="support-card official">
          <div class="card-copy">
            <span class="card-icon" aria-hidden="true">◇</span>
            <h2>作者信息</h2>
            <p>作者 YiMeng · 基于开源项目二次创作，保留开源精神。</p>
          </div>
          <div class="code-area">
            <a class="repo-link" href="https://github.com/YiMeng-Zpc" target="_blank" rel="noopener noreferrer">GitHub · YiMeng-Zpc ↗</a>
          </div>
        </section>
      </div>
      <div class="project-footer"><div><strong>关注项目</strong><p>查看源码、反馈问题，或点亮一颗 Star。</p></div><a href="https://github.com/YiMeng-Zpc/YiMeng-Seekbox" target="_blank" rel="noopener noreferrer">GitHub · Star ↗</a></div>
    </div>
  </main>
</template>

<style scoped>
.support-page { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 36px 24px 48px; color: hsl(var(--foreground)); }
.support-content { max-width: 760px; margin: 0 auto; }
.page-heading { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; margin-bottom: 20px; }
.eyebrow { margin: 0 0 7px; color: #00846c; font-size: 12px; font-weight: 700; letter-spacing: .14em; }
h1 { margin: 0; font-size: 25px; font-weight: 700; letter-spacing: -.03em; }
.intro { margin: 7px 0 0; color: hsl(var(--muted-foreground)); font-size: 13px; line-height: 1.6; }
.home-link { flex-shrink: 0; padding: 8px 11px; border: 1px solid hsl(var(--border)); border-radius: 8px; background: white; color: hsl(var(--muted-foreground)); font-size: 13px; cursor: pointer; }
.home-link:hover { color: #00846c; border-color: #92cfc0; }
.support-cards { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.support-card { display: flex; flex-direction: column; min-width: 0; padding: 20px; border: 1px solid hsl(var(--border)); border-radius: 12px; background: white; box-shadow: 0 5px 18px rgba(20, 45, 40, .035); }
.appreciation { border-color: #cfe8df; background: linear-gradient(150deg, #f4fbf8, #fff 55%); }
.card-icon { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 10px; color: #00846c; background: #e2f3ed; font-size: 21px; }
h2 { margin: 12px 0 6px; font-size: 16px; font-weight: 700; }
.card-copy p { min-height: 40px; margin: 0; color: hsl(var(--muted-foreground)); font-size: 13px; line-height: 1.7; }
.code-area { display: flex; flex-direction: column; align-items: center; gap: 8px; margin-top: 14px; color: hsl(var(--muted-foreground)); font-size: 12px; }
.repo-link { display: inline-block; padding: 10px 14px; border-radius: 8px; background: #e2f3ed; color: #006b58; font-size: 13px; font-weight: 600; text-decoration: none; }
.repo-link:hover { background: #cfe8df; }
.project-footer { display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-top: 14px; padding: 14px 18px; border: 1px solid hsl(var(--border)); border-radius: 12px; background: white; }
.project-footer strong { font-size: 13px; }.project-footer p { margin: 5px 0 0; color: hsl(var(--muted-foreground)); font-size: 12px; }.project-footer a { flex-shrink: 0; color: #00846c; font-size: 13px; font-weight: 600; text-decoration: none; }
a:focus-visible, button:focus-visible { outline: 2px solid #00846c; outline-offset: 3px; }
@media(max-width: 600px) { .support-page { padding: 22px 14px 36px; }.page-heading { align-items: flex-start; margin-bottom: 16px; } h1 { font-size: 23px; }.intro { font-size: 13px; }.support-cards { grid-template-columns: 1fr; gap: 12px; }.support-card { padding: 17px; }.card-copy p { min-height: 0; }.project-footer { padding: 14px; } }
</style>
