import type { Recordable, UserInfo } from '@vben/types';

import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { DEFAULT_HOME_PATH, LOGIN_PATH } from '@vben/constants';
import { resetAllStores, useAccessStore, useUserStore } from '@vben/stores';

import { notification } from 'ant-design-vue';
import { defineStore } from 'pinia';

import { getAccessCodesApi, getUserInfoApi, loginApi, logoutApi } from '#/api';
import { $t } from '#/locales';

export const useAuthStore = defineStore('auth', () => {
  const accessStore = useAccessStore();
  const userStore = useUserStore();
  const router = useRouter();

  const loginLoading = ref(false);

  /**
   * 异步处理登录操作 - 适配Sa-Token
   * Asynchronously handle the login process
   * @param params 登录表单数据
   */
  async function authLogin(
    params: Recordable<any>,
    onSuccess?: () => Promise<void> | void,
  ) {
    // 异步处理用户登录操作并获取 token
    let userInfo: null | UserInfo = null;
    try {
      loginLoading.value = true;
      // Sa-Token 返回: { token, merchantSn, phone, roleId }
      const loginResult = await loginApi(params);
      console.log('Login result:', loginResult);

      // 如果成功获取到 token
      if (loginResult.token) {
        console.log('Setting access token:', loginResult.token);
        accessStore.setAccessToken(loginResult.token);
        console.log('Access token after set:', accessStore.accessToken);

        // 获取用户信息并存储
        const fetchUserInfoResult = await fetchUserInfo();
        userInfo = fetchUserInfoResult;

        // 获取权限码
        const accessCodes = await getAccessCodesApi();

        userStore.setUserInfo(userInfo);
        userStore.setUserRoles([userInfo.roleId?.toString() || 'user']);
        accessStore.setAccessCodes(accessCodes);

        if (accessStore.loginExpired) {
          accessStore.setLoginExpired(false);
        } else {
          onSuccess
            ? await onSuccess?.()
            : await router.push(userInfo.homePath || DEFAULT_HOME_PATH);
        }

        if (userInfo?.phone) {
          notification.success({
            description: `${$t('authentication.loginSuccessDesc')}:${userInfo?.phone}`,
            duration: 3,
            message: $t('authentication.loginSuccess'),
          });
        }
      }
    } finally {
      loginLoading.value = false;
    }

    return {
      userInfo,
    };
  }

  async function logout(redirect: boolean = true) {
    try {
      await logoutApi();
    } catch {
      // 不做任何处理
    }
    resetAllStores();
    accessStore.setLoginExpired(false);

    // 回登录页带上当前路由地址
    await router.replace({
      path: LOGIN_PATH,
      query: redirect
        ? {
            redirect: encodeURIComponent(router.currentRoute.value.fullPath),
          }
        : {},
    });
  }

  async function fetchUserInfo() {
    let userInfo: null | UserInfo = null;
    try {
      userInfo = await getUserInfoApi();
      userStore.setUserInfo(userInfo);
    } catch (error) {
      // 获取用户信息失败,可能是 token 无效或过期
      console.error('Failed to fetch user info:', error);
      // 清除 token,让用户重新登录
      accessStore.setAccessToken(null);
      accessStore.setIsAccessChecked(false);
      // 重定向到登录页
      await router.replace({
        path: LOGIN_PATH,
        query: {
          redirect: encodeURIComponent(router.currentRoute.value.fullPath),
        },
      });
      return null;
    }
    return userInfo;
  }

  function $reset() {
    loginLoading.value = false;
  }

  return {
    $reset,
    authLogin,
    fetchUserInfo,
    loginLoading,
    logout,
  };
});
