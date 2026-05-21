import { createRouter, createWebHistory } from 'vue-router'
import routes from './routes'

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to, _from, next) => {
  document.title = `${to.meta.title || 'CampusHub'} - CampusHub`

  if (to.meta.requiresAuth) {
    const token = localStorage.getItem('token')
    if (!token) {
      next({ name: 'Login', query: { redirect: to.fullPath } })
      return
    }
  }

  if ((to.name === 'Login' || to.name === 'Register') && localStorage.getItem('token')) {
    next({ name: 'Home' })
    return
  }

  next()
})

export default router
