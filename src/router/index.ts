import { createRouter, createWebHistory } from 'vue-router'
import { authGuard } from './guards'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/modules/auth/pages/LoginPage.vue'),
      meta: { layout: 'guest' },
    },
    {
      path: '/',
      name: 'dashboard',
      component: () => import('@/modules/auth/pages/DashboardPage.vue'),
    },
    {
      path: '/orders',
      name: 'orders',
      component: () => import('@/modules/orders/pages/OrdersPage.vue'),
    },
    {
      path: '/orders/criar',
      name: 'orders.create',
      component: () => import('@/modules/orders/pages/CreateOrderPage.vue'),
    },
    {
      path: '/orders/:id',
      name: 'orders.detail',
      component: () => import('@/modules/orders/pages/OrderDetailPage.vue'),
    },
  ],
})

router.beforeEach(authGuard)

export default router
