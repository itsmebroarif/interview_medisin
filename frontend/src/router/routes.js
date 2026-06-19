const routes = [
  {
    path: '/login',
    component: () => import('@/pages/LoginPage.vue')
  },
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      { path: '', component: () => import('@/pages/DashboardPage.vue') }
    ]
  },
  {
    path: '/patients/create',
    redirect: '/'
  },
  {
    path: '/visits',
    redirect: '/'
  },
  {
    path: '/visits/create',
    redirect: '/'
  },
  {
    path: '/:catchAll(.*)*',
    component: () => import('@/pages/ErrorNotFound.vue')
  }
]

export default routes
