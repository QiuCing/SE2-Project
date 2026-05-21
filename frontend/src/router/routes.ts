import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('@/layouts/DefaultLayout.vue'),
    children: [
      { path: '', name: 'Home', component: () => import('@/views/Home.vue'), meta: { title: '校园集市' } },
      { path: 'items/:id', name: 'ItemDetail', component: () => import('@/views/item/ItemDetail.vue'), meta: { title: '商品详情' } },
      { path: 'reviews', name: 'Reviews', component: () => import('@/views/review/ReviewList.vue'), meta: { title: '评价' } },
    ],
  },
  {
    path: '/auth',
    component: () => import('@/layouts/AuthLayout.vue'),
    children: [
      { path: 'login', name: 'Login', component: () => import('@/views/auth/Login.vue'), meta: { title: '登录' } },
      { path: 'register', name: 'Register', component: () => import('@/views/auth/Register.vue'), meta: { title: '注册' } },
    ],
  },
  {
    path: '/',
    component: () => import('@/layouts/DefaultLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: 'items/new', name: 'ItemPublish', component: () => import('@/views/item/ItemPublish.vue'), meta: { title: '发布商品' } },
      { path: 'items/:id/edit', name: 'ItemEdit', component: () => import('@/views/item/ItemEdit.vue'), meta: { title: '编辑商品' } },
      { path: 'orders', name: 'OrderList', component: () => import('@/views/order/OrderList.vue'), meta: { title: '我的订单' } },
      { path: 'orders/:id', name: 'OrderDetail', component: () => import('@/views/order/OrderDetail.vue'), meta: { title: '订单详情' } },
    ],
  },
  { path: '/403', name: 'Forbidden', component: () => import('@/views/error/Forbidden.vue'), meta: { title: '无权限' } },
  { path: '/:pathMatch(.*)*', name: 'NotFound', component: () => import('@/views/error/NotFound.vue'), meta: { title: '页面不存在' } },
]

export default routes
