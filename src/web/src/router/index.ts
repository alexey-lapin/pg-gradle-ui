import { createRouter, createWebHistory } from 'vue-router'
import QueuesView from '@/views/QueuesView.vue'
import ExceptionsView from '@/views/ExceptionsView.vue'
import ModulesView from '@/views/ModulesView.vue'
import PublishView from '@/views/PublishView.vue'
import { useQueuesStore } from '@/stores/queues'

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
      path: '/queues/:queueName',
      name: 'queues-named',
      component: QueuesView,
      beforeEnter: (to) => {
        const queueName = to.params.queueName as string
        if (queueName) {
          const queuesStore = useQueuesStore()
          queuesStore.selectedQueue = { queueName, schemaName: '' }
        }
        return { name: 'queues' }
      },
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
