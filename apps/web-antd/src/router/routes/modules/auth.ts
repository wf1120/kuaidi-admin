import type { RouteRecordRaw } from 'vue-router';

import { BasicLayout } from '#/layouts';
import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    component: BasicLayout,
    meta: {
      icon: 'lucide:key',
      order: 10,
      title: '授权管理',
    },
    name: 'AuthManagement',
    path: '/auth-manage',
    children: [
      {
        name: 'AuthRecords',
        path: '/auth-manage/records',
        component: () => import('#/views/merchant/auth/index.vue'),
        meta: {
          icon: 'lucide:list',
          title: '授权记录',
        },
      },
    ],
  },
];

export default routes;
