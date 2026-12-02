<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { cloudError, cloudRequestID, createCloudTransfer, getJobRecovery, listCloudFolders, listCloudProviders, changeSubscriptionDestination, type CloudAccount, type CloudFolder, type CloudJob, type CloudSubscription, type ProviderInfo, type TransferRequest } from '@/api/cloud';
import { useCloudDialog } from '@/utils/cloudDialog';
const props = defineProps<{ account: CloudAccount; job?: CloudJob; subscription?: CloudSubscription }>();
const emit = defineEmits<{ close: []; done: [message: string] }>();
const element = ref<HTMLElement | null>(null);
useCloudDialog(element, computed(() => true));
const loading = ref(true), busy = ref(false), folderLoading = ref(false), error = ref('');
const providers = ref<ProviderInfo[]>([]), path = ref<CloudFolder[]>([]), folders = ref<CloudFolder[]>([]);
const original = ref<TransferRequest | null>(null);
const acknowledge = ref(false);
const newRequestID = cloudRequestID();
let disposed = false, generation = 0;
const current = computed(() => path.value[path.value.length - 1]);
const destinationName = computed(() => path.value.length > 1 ? '/' + path.value.slice(1).map(item => item.name).join('/') : '/');
const changed = computed(() => !!original.value && !!current.value && current.value.id !== original.value.destination_id);
const browse = async (next: CloudFolder[]) => {
 const turn = ++generation; folderLoading.value = true; error.value = '';
 try { const result = await listCloudFolders(props.account.id, next[next.length - 1].id); if (!disposed && turn === generation) { folders.value = result; path.value = next; } }
 catch (err) { if (!disposed && turn === generation) error.value = cloudError(err); }
 finally { if (!disposed && turn === generation) folderLoading.value = false; }
};
onMounted(async () => {
 try {
  const [list, req] = await Promise.all([listCloudProviders(), props.subscription ? Promise.resolve(props.subscription) : getJobRecovery(props.job!.id)]);
  if (disposed) return;
  providers.value = list; original.value = req;
  const provider = list.find(item => item.id === props.account.provider);
  if (!provider) throw new Error('不支持的网盘');
  await browse([{ id: provider.root_id, name: '根目录' }]);
 } catch (err) { if (!disposed) error.value = cloudError(err); }
 finally { if (!disposed) loading.value = false; }
});
const submit = async () => {
 if (!original.value || !changed.value || !acknowledge.value || folderLoading.value || busy.value) return;
 busy.value = true; error.value = '';
 try {
  if (props.subscription) {
   await changeSubscriptionDestination(props.subscription.id, { destination_id: current.value.id, destination_name: destinationName.value });
   if (!disposed) emit('done', '目录已更改，追更已暂停。核对旧目录后，可手动恢复追更。');
  } else {
   await createCloudTransfer({ ...original.value, destination_id: current.value.id, destination_name: destinationName.value, request_id: newRequestID });
   if (!disposed) emit('done', '已提交新的转存任务，请在转存记录查看结果。');
  }
 } catch (err) { if (!disposed) error.value = cloudError(err); }
 finally { if (!disposed) busy.value = false; }
};
onUnmounted(() => { disposed = true; generation++; });
</script>
<template>
 <div class="cloud-overlay" @click.self="!busy && emit('close')" @keydown.esc.stop="!busy && emit('close')">
  <section ref="element" class="cloud-dialog" role="dialog" aria-modal="true" aria-labelledby="recovery-title" tabindex="-1">
   <header class="cloud-header"><div><h2 id="recovery-title">重新选择保存目录</h2><p>{{ account.name }} · {{ subscription?.title || job?.title }}</p></div><button class="cloud-close" type="button" aria-label="关闭目录选择" :disabled="busy" @click="emit('close')">×</button></header>
   <div class="cloud-body">
    <p class="cloud-note">原任务可能已经在网盘写入文件。请先到原目录核对；选择新目录后，原目录的文件和记录会保留，新的目录可能再次保存相同文件。</p>
    <p v-if="subscription" class="cloud-help">更改后计划会暂停；确认无误后请手动恢复追更。新目录的累计数量从零开始。</p>
    <p v-if="original" class="cloud-help">原目录：{{ original.destination_name || '/' }}</p>
    <p v-if="loading" role="status">正在读取目录…</p><p v-if="error" class="cloud-error" role="alert">{{ error }}</p>
    <template v-if="path.length"><div class="cloud-path"><span>当前选择：{{ destinationName }}</span><button class="cloud-button" type="button" :disabled="path.length < 2 || folderLoading || busy" @click="browse(path.slice(0, -1))">返回上级</button></div>
     <p v-if="folderLoading" role="status">正在读取网盘文件夹…</p><div v-else class="cloud-folder-list"><button v-for="folder in folders" :key="folder.id" type="button" class="cloud-folder" :disabled="busy" @click="browse([...path, folder])"><span>▱ {{ folder.name }}</span><span>›</span></button><p v-if="!folders.length" class="cloud-empty">此处没有子文件夹。</p></div>
     <label class="cloud-field"><span><input v-model="acknowledge" type="checkbox"> 我已核对原目录，了解新目录可能再次保存相同文件</span></label>
    </template>
   </div><footer class="cloud-footer"><button class="cloud-button" type="button" :disabled="busy" @click="emit('close')">取消</button><button class="cloud-button primary" type="button" :disabled="!changed || !acknowledge || loading || folderLoading || busy" @click="submit">{{ busy ? '正在处理…' : subscription ? '保存新目录并暂停' : '向新目录转存' }}</button></footer>
  </section>
 </div>
</template>
<style scoped src="@/assets/styles/cloud.css"></style>
