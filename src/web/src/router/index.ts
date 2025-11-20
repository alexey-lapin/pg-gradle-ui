import { createRouter, createWebHistory } from 'vue-router'
import MassagesView from '@/views/MassagesView.vue'
import ExceptionsView from '@/views/ExceptionsView.vue'
import ModulesView from '@/views/ModulesView.vue'
import PublishView from '@/views/PublishView.vue'
import { useQueuesStore } from '@/stores/queues'
import { useSchemaStore } from '@/stores/schema'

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
      path: '/massages/:schemaName/:queueName',
      name: 'massages-named',
      component: MassagesView,
      beforeEnter: (to) => {
        const schemaName = to.params.schemaName as string
        if (schemaName) {
          const schemaStore = useSchemaStore()
          schemaStore.selectedSchema = schemaName
        }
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
