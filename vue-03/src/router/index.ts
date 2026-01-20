import { createRouter, createWebHistory } from 'vue-router'
import Home from '../yemian/home.vue'
import Login from '../yemian/auth/login.vue'
import Profile from '../yemian/user/profile.vue'
import Kucun from '../yemian/cangku/kucun.vue'
import Chuku from '../yemian/cangku/chuku.vue'
import Ruku from '../yemian/cangku/ruku.vue'
import Tianjia from '../yemian/cangku/tianjia.vue'
import Luyoupz from '../yemian/xitong/luyoupz.vue'
import Apigl from '../yemian/xitong/apigl.vue'
import Liucheng from '../yemian/xitong/liucheng.vue'
import Menugl from '../yemian/xitong/menugl.vue'
import Yonghugl from '../yemian/xitong/yonghugl.vue'
import Zhanghugl from '../yemian/xitong/zhanghugl.vue'
import { useUserStore } from '@/stores/user'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: Login,
      meta: { public: true }
    },
    {
      path: '/',
      name: 'home',
      component: Home,
      redirect: '/kucun',
      meta: { requiresAuth: true },
      children: [
        {
          path: 'kucun',
          name: 'kucun',
          component: Kucun,
          meta: { requiresAuth: true }
        },
        {
          path: 'chuku',
          name: 'chuku',
          component: Chuku,
          meta: { requiresAuth: true }
        },
        {
          path: 'ruku',
          name: 'ruku',
          component: Ruku,
          meta: { requiresAuth: true }
        },
        {
          path: 'tianjia',
          name: 'tianjia',
          component: Tianjia,
          meta: { requiresAuth: true }
        },
        {
          path: 'luyoupz',
          name: 'luyoupz',
          component: Luyoupz,
          meta: { requiresAuth: true }
        },
        {
          path: 'apigl',
          name: 'apigl',
          component: Apigl,
          meta: { requiresAuth: true }
        },
        {
          path: 'liucheng',
          name: 'liucheng',
          component: Liucheng,
          meta: { requiresAuth: true }
        },
        {
          path: 'menugl',
          name: 'menugl',
          component: Menugl,
          meta: { requiresAuth: true }
        },
        {
          path: 'yonghugl',
          name: 'yonghugl',
          component: Yonghugl,
          meta: { requiresAuth: true }
        },
        {
          path: 'zhanghugl',
          name: 'zhanghugl',
          component: Zhanghugl,
          meta: { requiresAuth: true }
        },
        {
          path: 'profile',
          name: 'profile',
          component: Profile,
          meta: { requiresAuth: true }
        }
      ]
    }
  ],
})

router.beforeEach(async (to, from, next) => {
  const userStore = useUserStore()
  const requiresAuth = to.matched.some(record => record.meta?.requiresAuth)

  if (!userStore.isAuthenticated && requiresAuth) {
    return next({ path: '/login', query: { redirect: to.fullPath } })
  }

  if (to.name === 'login' && userStore.isAuthenticated) {
    return next((to.query.redirect as string) || '/kucun')
  }

  if (userStore.isAuthenticated && !userStore.userInfo) {
    await userStore.fetchUserInfo()
  }

  return next()
})

export default router
