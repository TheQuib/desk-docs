import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import Card from './components/Card.vue'
import CardGroup from './components/CardGroup.vue'
import Steps from './components/Steps.vue'
import Step from './components/Step.vue'
import Tabs from './components/Tabs.vue'
import Tab from './components/Tab.vue'
import Update from './components/Update.vue'
import ReleaseFeed from './components/ReleaseFeed.vue'
import Screenshot from './components/Screenshot.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    for (const [name, c] of Object.entries({ Card, CardGroup, Steps, Step, Tabs, Tab, Update, ReleaseFeed, Screenshot })) app.component(name, c)
  },
} satisfies Theme
