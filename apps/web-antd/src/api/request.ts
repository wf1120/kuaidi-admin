/**
 * 该文件可自行根据业务逻辑进行调整
 */
import type { HttpResponse } from '@vben/request';

import { useAppConfig } from '@vben/hooks';
import { preferences } from '@vben/preferences';
import {
  errorMessageResponseInterceptor,
  RequestClient,
} from '@vben/request';
import { useAccessStore } from '@vben/stores';

import { message } from 'ant-design-vue';

import { useAuthStore } from '#/store';

const { apiURL } = useAppConfig(import.meta.env, import.meta.env.PROD);

function createRequestClient(baseURL: string) {
  const client = new RequestClient({
    baseURL,
  });

  /**
   * 重新认证逻辑
   */
  async function doReAuthenticate() {
    console.warn('Access token is invalid or expired. ');
    const accessStore = useAccessStore();
    const authStore = useAuthStore();
    accessStore.setAccessToken(null);
    
    // 显示登录过期提示
    message.warning('登录已过期，请重新登录');
    
    if (
      preferences.app.loginExpiredMode === 'modal' &&
      accessStore.isAccessChecked
    ) {
      accessStore.setLoginExpired(true);
    } else {
      await authStore.logout();
    }
  }

  // 请求头处理 - 适配 Sa-Token
  client.addRequestInterceptor({
    fulfilled: async (config) => {
      const accessStore = useAccessStore();

      // 后端配置: sa-token.token-name=token
      if (accessStore.accessToken) {
        config.headers['token'] = accessStore.accessToken;
        console.log('[Request] URL:', config.url, '| Token:', accessStore.accessToken.substring(0, 20) + '...');
      } else {
        console.warn('[Request] URL:', config.url, '| No token found');
      }
      config.headers['Accept-Language'] = preferences.app.locale;
      return config;
    },
  });

  // response数据解构 - 适配后端响应格式 code: 200
  client.addResponseInterceptor<HttpResponse>({
    fulfilled: (response) => {
      const { data: responseData, status } = response;

      const { code, data, msg } = responseData;
      // 后端返回 code: 200 表示成功
      if (status >= 200 && status < 400 && code === 200) {
        return data;
      }

      // 401 未授权错误处理
      if (status === 401 || code === 401) {
        doReAuthenticate();
        throw new Error('未授权，请重新登录');
      }

      throw Object.assign({}, response, { response });
    },
  });

  // 通用的错误处理
  client.addResponseInterceptor(
    errorMessageResponseInterceptor((msg: string, error) => {
      // 检查是否为 token 无效/过期错误，如果是则不显示后端错误信息
      const status = error?.response?.status;
      const code = error?.response?.data?.code;
      
      if (status === 401 || code === 401) {
        // 401 错误由上面的拦截器处理，这里不再显示错误信息
        return;
      }
      
      const responseData = error?.response?.data ?? {};
      const errorMessage = responseData?.msg || responseData?.message || '';
      message.error(errorMessage || msg);
    }),
  );

  return client;
}

export const requestClient = createRequestClient(apiURL);

export const baseRequestClient = new RequestClient({ baseURL: apiURL });
