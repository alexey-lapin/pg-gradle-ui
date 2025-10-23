import { createRouter, createWebHistory } from 'vue-router'
import QueuesView from '@/views/QueuesView.vue'
import ExceptionsView from '@/views/ExceptionsView.vue'
import ModulesView from '@/views/ModulesView.vue'
import PublishView from '@/views/PublishView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/queues',
    },
    {
      path: '/queues',
      name: 'queues',
      component: QueuesView,
    },
    {
      path: '/publish',
      name: 'publish',
      component: PublishView,
    },
    {
      path: '/exceptions',
      name: 'exceptions',
      component: ExceptionsView,
    },
    {
      path: '/modules',
      name: 'modules',
      component: ModulesView,
    },
  ],
})

export default router
