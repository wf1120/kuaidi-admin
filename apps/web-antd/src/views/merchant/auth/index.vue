<script lang="ts" setup>
import type { MerchantAuthRecord } from '#/api/merchant/auth';

import { onMounted, ref } from 'vue';

import { Page } from '@vben/common-ui';

import { Button, message, Table } from 'ant-design-vue';

import { getAuthRecordsListApi, getWechatAuthQrcodeUrlApi } from '#/api/merchant/auth';

defineOptions({ name: 'AuthManagement' });

const loading = ref(false);
const dataSource = ref<MerchantAuthRecord[]>([]);

// 表格列定义
const columns = [
  {
    title: '授权名称',
    dataIndex: 'authName',
    key: 'authName',
    width: 180,
  },
  {
    title: '授权类型',
    dataIndex: 'authType',
    key: 'authType',
    width: 120,
  },
  {
    title: '授权状态',
    dataIndex: 'authStatus',
    key: 'authStatus',
    width: 120,
  },
  {
    title: '授权时间',
    dataIndex: 'authTime',
    key: 'authTime',
    width: 180,
  },
  {
    title: '过期时间',
    dataIndex: 'expireTime',
    key: 'expireTime',
    width: 180,
  },
  {
    title: '备注',
    dataIndex: 'remark',
    key: 'remark',
    ellipsis: true,
  },
];

// 授权微信小程序
async function handleAuthorizeWechat() {
  try {
    const authUrl = await getWechatAuthQrcodeUrlApi();
    if (authUrl) {
      // 在新窗口打开授权链接
      window.open(authUrl, '_blank');
    } else {
      message.error('获取授权链接失败');
    }
  } catch (error: any) {
    message.error(error?.message || '获取授权二维码失败');
  }
}

// 获取授权记录列表
async function fetchAuthRecords() {
  loading.value = true;
  try {
    const data = await getAuthRecordsListApi();
    dataSource.value = data || [];
  } catch (error: any) {
    message.error(error?.message || '获取授权记录失败');
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  fetchAuthRecords();
});
</script>

<template>
  <Page
    description="查看和管理授权记录"
    title="授权管理"
  >
    <template #extra>
      <Button
        size="large"
        type="primary"
        @click="handleAuthorizeWechat"
      >
        授权微信小程序
      </Button>
    </template>
    <Table
      :columns="columns"
      :data-source="dataSource"
      :loading="loading"
      :pagination="{
        showSizeChanger: true,
        showQuickJumper: true,
        showTotal: (total: number) => `共 ${total} 条`,
      }"
      row-key="id"
      size="middle"
    />
  </Page>
</template>
