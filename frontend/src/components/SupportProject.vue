<script setup lang="ts">
// YiMeng搜盘 项目信息卡片：仅展示 YiMeng 作者与项目仓库，无第三方赞赏/公众号
</script>
<template>
  <section class="project-support" aria-label="支持项目">
    <div class="support-grid">
      <div class="project-links">
        <h2>支持项目</h2>
        <p>查看源码、反馈问题，或点亮一颗 Star。</p>
        <div class="project-actions">
          <a class="star-link" href="https://github.com/YiMeng-Zpc/YiMeng-Seekbox" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">☆</span> GitHub · Star <span aria-hidden="true">↗</span></a>
          <a class="explore-link" href="https://github.com/YiMeng-Zpc" target="_blank" rel="noopener noreferrer">YiMeng <span aria-hidden="true">↗</span></a>
        </div>
        <p class="credit-line">YiMeng搜盘 由 YiMeng 定制 · 开源项目二次创作</p>
      </div>
      <div class="code-card">
        <div><h3>作者信息</h3><p>YiMeng</p></div>
        <a href="https://github.com/YiMeng-Zpc" target="_blank" rel="noopener noreferrer" aria-label="访问作者 GitHub"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='112' height='112' viewBox='0 0 24 24' fill='%23008b6b'%3E%3Cpath d='M12 2C6.48 2 2 6.58 2 12.23c0 4.51 2.87 8.34 6.84 9.69.5.09.68-.22.68-.49v-1.7c-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.63.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.89 1.55 2.34 1.1 2.91.84.09-.66.35-1.1.63-1.35-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.3 9.3 0 0 1 12 6.52c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.79-4.57 5.05.36.32.68.94.68 1.9v2.82c0 .27.18.58.69.48A10.24 10.24 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z'/%3E%3C/svg%3E" alt="GitHub 图标" width="112" height="112"></a>
      </div>
      <div class="code-card">
        <div><h3>项目源码</h3><p>YiMeng-Seekbox</p></div>
        <a href="https://github.com/YiMeng-Zpc/YiMeng-Seekbox" target="_blank" rel="noopener noreferrer" aria-label="访问项目仓库"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='112' height='112' viewBox='0 0 24 24' fill='none' stroke='%237b5cff' stroke-width='1.6'%3E%3Cpath d='M4 6h16M4 12h16M4 18h10' stroke-linecap='round'/%3E%3C/svg%3E" alt="项目图标" width="112" height="112"></a>
      </div>
    </div>
  </section>
</template>
<style scoped>
.project-support { margin-top: auto; padding: 20px 24px; border: 1px solid hsl(var(--border)); border-radius: 8px; background: hsl(var(--card)); text-align: left; }
.support-grid { display: grid; grid-template-columns: 1.15fr 1fr 1fr; align-items: center; }
h2,h3 { margin: 0; font-size: 13px; font-weight: 600; } p { margin: 7px 0 0; color: hsl(var(--muted-foreground)); font-size: 11px; line-height: 1.6; }
.credit-line { margin-top: 12px; padding-top: 10px; border-top: 1px dashed hsl(var(--border)); font-size: 10px; }
.credit-line a { color: hsl(var(--primary)); text-decoration: underline; }
a { text-decoration: none; }.project-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }.project-actions a { display: inline-flex; align-items: center; gap: 7px; min-height: 32px; padding: 6px 10px; border: 1px solid hsl(var(--border)); border-radius: 5px; color: hsl(var(--foreground)); font-size: 12px; }.project-actions .star-link { color: #006b58; border-color: #cfe8df; background: #f4fbf8; }.project-actions a:hover { border-color: hsl(var(--primary)); }
.code-card { display: flex; flex-direction: row-reverse; justify-content: flex-end; align-items: center; gap: 16px; padding-left: 24px; margin-left: 24px; border-left: 1px solid hsl(var(--border)); }.code-card > a { flex-shrink: 0; display: block; }
img { display: block; width: 112px; height: 112px; object-fit: contain; background: transparent; }
a:focus-visible { outline: 2px solid hsl(var(--primary)); outline-offset: 3px; }
@media(min-width:761px) and (max-width:1100px) { .project-support { padding: 16px; }.support-grid { grid-template-columns: 1.15fr 1fr 1fr; }.code-card { margin-left: 14px; padding-left: 14px; gap: 6px; }.code-card img { width: 96px; height: 96px; }.project-actions { gap: 6px; }.project-actions a { padding: 6px; font-size: 11px; } }
@media(max-width:760px) { .project-support { margin-top: 0; padding: 16px; }.support-grid { grid-template-columns: 1fr 1fr; gap: 18px 14px; }.project-links { grid-column: 1 / -1; padding-bottom: 16px; border-bottom: 1px solid hsl(var(--border)); }.code-card { margin: 0; padding: 0; border: 0; flex-direction: column; align-items: start; gap: 10px; }.code-card img { width: 112px; height: 112px; }.project-actions { margin-top: 10px; } }
</style>
