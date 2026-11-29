import { createApp } from 'vue'
import { createPinia } from 'pinia'
import './styles/fonts.css'
import './styles/tokens.css'
import './styles/motion.css'
import './styles/base.css'
import './styles/archive-home.css'
import './styles/archive-map.css'
import './styles/archive-event.css'
import './styles/content-dev.css'
import App from './App.vue'
import { router } from './router'
import { useProgressStore } from './stores/progress'

const app = createApp(App)
app.use(createPinia())
app.use(router)
router.beforeEach((to) => {
  if (to.path === '/summit' && !useProgressStore().summitUnlocked) {
    return { path: '/', query: { locked: 'summit' } }
  }
  return true
})
app.mount('#app')
