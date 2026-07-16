import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { noAuth: true },
  },
  {
    path: '/',
    component: () => import('@/components/AdminLayout.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: { title: 'Dashboard', icon: 'HomeFilled' },
      },
      {
        path: 'products',
        name: 'ProductList',
        component: () => import('@/views/products/ProductList.vue'),
        meta: { title: 'Products', icon: 'Goods' },
      },
      {
        path: 'products/create',
        name: 'ProductCreate',
        component: () => import('@/views/products/ProductForm.vue'),
        meta: { title: 'Create Product', hidden: true },
      },
      {
        path: 'products/:id/edit',
        name: 'ProductEdit',
        component: () => import('@/views/products/ProductForm.vue'),
        meta: { title: 'Edit Product', hidden: true },
      },
      {
        path: 'contacts',
        name: 'ContactList',
        component: () => import('@/views/contacts/ContactList.vue'),
        meta: { title: 'Contact Submissions', icon: 'Message' },
      },
      {
        path: 'buyers',
        name: 'BuyerList',
        component: () => import('@/views/buyers/BuyerList.vue'),
        meta: { title: 'Buyer Logos', icon: 'Avatar' },
      },
      {
        path: 'buyers/create',
        name: 'BuyerCreate',
        component: () => import('@/views/buyers/BuyerForm.vue'),
        meta: { title: 'Add Buyer Logo', hidden: true },
      },
      {
        path: 'buyers/:id/edit',
        name: 'BuyerEdit',
        component: () => import('@/views/buyers/BuyerForm.vue'),
        meta: { title: 'Edit Buyer Logo', hidden: true },
      },
      {
        path: 'factory-images',
        name: 'FactoryImageList',
        component: () => import('@/views/factory-images/FactoryImageList.vue'),
        meta: { title: 'Factory Images', icon: 'Picture' },
      },
      {
        path: 'factory-images/create',
        name: 'FactoryImageCreate',
        component: () => import('@/views/factory-images/FactoryImageForm.vue'),
        meta: { title: 'Add Factory Image', hidden: true },
      },
      {
        path: 'factory-images/:id/edit',
        name: 'FactoryImageEdit',
        component: () => import('@/views/factory-images/FactoryImageForm.vue'),
        meta: { title: 'Edit Factory Image', hidden: true },
      },
      {
        path: 'brands',
        name: 'BrandList',
        component: () => import('@/views/brands/BrandList.vue'),
        meta: { title: 'Brands', icon: 'CollectionTag' },
      },
      {
        path: 'brands/create',
        name: 'BrandCreate',
        component: () => import('@/views/brands/BrandForm.vue'),
        meta: { title: 'Add Brand', hidden: true },
      },
      {
        path: 'brands/:id/edit',
        name: 'BrandEdit',
        component: () => import('@/views/brands/BrandForm.vue'),
        meta: { title: 'Edit Brand', hidden: true },
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// Navigation guard - auth check
router.beforeEach((to, _from, next) => {
  const token = localStorage.getItem('admin_token')

  if (to.meta.noAuth) {
    // Already logged in, redirect to dashboard
    if (token && to.name === 'Login') {
      next('/dashboard')
    } else {
      next()
    }
  } else {
    if (!token) {
      next('/login')
    } else {
      next()
    }
  }
})

export default router
