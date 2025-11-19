import { createRouter, createWebHistory } from 'vue-router'
import MassagesView from '@/views/MassagesView.vue'
import ExceptionsView from '@/views/ExceptionsView.vue'
import ModulesView from '@/views/ModulesView.vue'
import PublishView from '@/views/PublishView.vue'
import { useQueuesStore } from '@/stores/queues'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/massages',
    },
    {
      path: '/massages',
      name: 'massages',
      component: MassagesView,
    },
    {
      path: '/massages/:queueName',
      name: 'massages-named',
      component: MassagesView,
      beforeEnter: (to) => {
        const queueName = to.params.queueName as string
        if (queueName) {
          const queuesStore = useQueuesStore()
          queuesStore.selectedQueue = { queueName, schemaName: '' }
        }
        return { name: 'massages' }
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
