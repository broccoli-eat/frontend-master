import { createRouter, createWebHistory } from 'vue-router'
import { getLocalStorage } from '@/utils/utils'
import Constants from '@/utils/constants'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/Login.vue')
    },
    {
      path: '/',
      name: 'index',
      component: () => import('../views/index.vue'),
      redirect: '/welcome',
      children: [
        {
          path: '/welcome',
          name: 'welcome',
          component: () => import('../views/WelcomeVue.vue')
        },
        {
          path: '/admin',
          name: 'admin',
          component: () => import('../views/admin/List.vue')
        },
        {
          path: '/recipe',
          name: 'recipe',
          component: () => import('../views/recipe/List.vue')
        },
        {
          path: '/user',
          name: 'user',
          component: () => import('../views/user/List.vue')
        },
        {
          path: '/my-recipes',
          name: 'my-recipes',
          component: () => import('../views/user/MyRecipes.vue')
        },
        {
          path: '/favorite-recipes',
          name: 'favorite-recipes',
          component: () => import('../views/user/FavoriteRecipes.vue')
        },
        {
          path: '/profile',
          name: 'profile',
          component: () => import('../views/user/Profile.vue')
        },
        {
          path: '/recipe/detail/:id',
          name: 'recipe-detail',
          component: () => import('../views/recipe/Detail.vue')
        },
        {
          path: '/add-recipe',
          name: 'add-recipe',
          component: () => import('../views/recipe/Addorupdate.vue')
        },
        {
          path: '/review-audit',
          name: 'review-audit',
          component: () => import('../views/admin/ReviewAudit.vue')
        },
        {
          path: '/recipe-audit',
          name: 'recipe-audit',
          component: () => import('../views/admin/RecipeAudit.vue')
        }
      ]
    }
  ]
})

router.beforeEach((to, from, next) => {
  const adminToken = getLocalStorage(Constants.USER_TOKEN);
  const userToken = getLocalStorage(Constants.USER_TOKEN_KEY);
  
  if (to.path === '/login') {
    next();
  } else {
    // 只要有任一token存在，就允许访问
    if (adminToken === null || adminToken === '' || adminToken === undefined) {
      if (userToken === null || userToken === '' || userToken === undefined) {
        // 两种token都不存在，重定向到登录页
        next('/login');
      } else {
        // 用户token存在，允许访问
        next();
      }
    } else {
      // 管理员token存在，允许访问
      next();
    }
  }
})

export default router