<script setup lang="ts">
import { computed, ref } from 'vue';
import { type CloudAccount, type CloudJob } from '@/api/cloud';
import { getDiskTypeName } from '@/utils/diskTypes';
import CloudExecutionLog from './CloudExecutionLog.vue';

const props = defineProps<{ jobs: CloudJob[]; accounts: CloudAccount[] }>();
const emit = defineEmits<{ recover: [job: CloudJob]; reconnect: [id: string] }>();
const query = ref('');
const filtered = computed(() => {
  const text = query.value.trim().toLowerCase();
  if (!text) return props.jobs;
  return props.jobs.filter(job => {
    const account = props.accounts.find(item => item.id === job.account_id);
    return `${job.title || ''} ${account?.name || ''} ${getDiskTypeName(job.provider)} ${job.error || ''}`.toLowerCase().includes(text);
  });
});
</script>

<template>
  <section class="records" aria-label="转存执行记录">
    <div class="records-toolbar">
      <p><strong>{{ jobs.length }}</strong> 条执行记录 <span>· 包含追更与一次转存</span></p>
      <input v-if="jobs.length" v-model="query" type="search" placeholder="搜索任务、网盘或账号" aria-label="搜索转存记录">
    </div>
    <div class="records-list">
      <p v-if="jobs.length && !filtered.length" class="records-empty">没有匹配的转存记录。</p>
      <CloudExecutionLog v-else :jobs="filtered" :accounts="accounts" standalone @recover="job => emit('recover', job)" @reconnect="id => emit('reconnect', id)" />
    </div>
  </section>
</template>

<style scoped>
.records { min-width: 0; color: hsl(var(--foreground)); }
.records-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 12px; }
.records-toolbar p { margin: 0; color: hsl(var(--muted-foreground)); font-size: 12px; }
.records-toolbar strong { color: hsl(var(--foreground)); font-size: 15px; }
.records-toolbar input { width: 230px; padding: 8px 10px; border: 1px solid hsl(var(--border)); border-radius: 7px; background: hsl(var(--card)); color: hsl(var(--foreground)); font: inherit; font-size: 13px; }
.records-list { overflow: hidden; border: 1px solid hsl(var(--border)); border-radius: 10px; background: hsl(var(--card)); }
.records-empty { margin: 0; padding: 28px 20px; color: hsl(var(--muted-foreground)); font-size: 13px; text-align: center; }
input:focus-visible { outline: 2px solid hsl(var(--primary)); outline-offset: 2px; }
@media(max-width: 600px) { .records-toolbar { align-items: stretch; flex-direction: column; gap: 9px; }.records-toolbar input { width: 100%; } }
</style>
