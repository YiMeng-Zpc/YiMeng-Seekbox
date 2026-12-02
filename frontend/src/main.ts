import { createApp } from 'vue'
import App from './App.vue'

import './assets/styles/pansou.css'
// YiMeng搜盘 炫彩特效主题（在基础主题之后加载，覆盖为深色炫彩）
import './fx/fx.css'

// 创建应用实例
const app = createApp(App)

// 挂载应用
app.mount('#app')
