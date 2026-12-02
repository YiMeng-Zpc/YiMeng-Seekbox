<script setup lang="ts">
// YiMeng搜盘 作者信息卡片：仅展示 YiMeng 作者与项目仓库，无第三方赞赏/公众号
</script>

<template>
  <section class="support-card" aria-label="作者信息">
    <div class="support-copy">
      <span class="support-title">YiMeng搜盘</span>
      <p>由 YiMeng 定制 · 基于开源项目二次创作</p>
    </div>
    <a class="support-button" href="https://github.com/YiMeng-Zpc/YiMeng-Seekbox" target="_blank" rel="noopener noreferrer">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
        <path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.51 2.87 8.34 6.84 9.69.5.09.68-.22.68-.49v-1.7c-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.63.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.89 1.55 2.34 1.1 2.91.84.09-.66.35-1.1.63-1.35-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.3 9.3 0 0 1 12 6.52c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.79-4.57 5.05.36.32.68.94.68 1.9v2.82c0 .27.18.58.69.48A10.24 10.24 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z" stroke-linejoin="round" />
      </svg>
      项目源码
    </a>
  </section>
</template>

<style scoped>
.support-card { display: flex; align-items: center; flex-direction: column; justify-content: center; gap: .9rem; min-width: 0; max-width: 100%; padding: 1rem 1.1rem; border: 1px solid hsl(var(--border)); border-radius: .75rem; background: hsl(var(--card)); text-align: center; }
.support-copy { min-width: 0; }
.support-title { font-size: .8125rem; font-weight: 600; color: hsl(var(--foreground)); }
.support-copy p { margin: .3rem 0 0; color: hsl(var(--muted-foreground)); font-size: .75rem; line-height: 1.6; }
.support-button { display: inline-flex; flex-shrink: 0; align-items: center; justify-content: center; gap: .4rem; padding: .5rem .7rem; border: 1px solid hsl(var(--primary) / .2); border-radius: .45rem; background: hsl(var(--primary) / .06); color: hsl(var(--primary)); font-size: .75rem; font-weight: 600; cursor: pointer; text-decoration: none; }
.support-button:hover { background: hsl(var(--primary) / .12); }
.support-button svg { width: 1rem; height: 1rem; }
a:focus-visible { outline: 2px solid hsl(var(--primary)); outline-offset: 3px; }
@media (max-width: 480px) { .support-card { flex-direction: column; gap: .8rem; width: 100%; text-align: center; } }
</style>
