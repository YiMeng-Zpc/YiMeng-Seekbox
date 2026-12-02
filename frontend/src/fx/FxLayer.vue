<script setup lang="ts">
import { onMounted, onUnmounted, watch } from 'vue'
import { fx } from './fx'

// 监听 DOM 变化，为新出现的卡片与统计数字补挂特效
let observer: MutationObserver | null = null

onMounted(() => {
  fx.start()
  observer = new MutationObserver(() => fx.refresh())
  observer.observe(document.body, { childList: true, subtree: true })
})

onUnmounted(() => {
  observer?.disconnect()
})

defineExpose({ toast: (m: string, t?: 'success' | 'error' | 'info') => fx.toast(m, t) })
</script>

<template>
  <span class="ym-fx-mount"></span>
</template>
