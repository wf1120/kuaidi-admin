import { baseRequestClient, requestClient } from '#/api/request';

export namespace AuthApi {
  /** 登录接口参数 */
  export interface LoginParams {
    password?: string;
    phone?: string;
  }

  /** 登录接口返回值 - 适配Sa-Token */
  export interface LoginResult {
    token: string;          // Sa-Token
    merchantSn: string;     // 商户编号
    phone: string;
    roleId?: number;        // 角色ID
  }

  /** 用户信息 */
  export interface UserInfo {
    merchantSn: string;
    roleId?: number;
    permissions?: string[]; // 权限码列表
    phone: string;
  }

  /** 注册接口参数 */
  export interface RegisterParams {
    phone: string;
    password: string;
    smsCode: string;
  }
}

/**
 * 登录 - 对接真实API
 */
export async function loginApi(data: AuthApi.LoginParams) {
  return requestClient.post<AuthApi.LoginResult>('/merchant/login', null, { params: data });
}

/**
 * 退出登录
 */
export async function logoutApi() {
  return requestClient.post('/user/logout');
}

/**
 * 获取用户信息
 */
export async function getUserInfoApi() {
  return requestClient.get<AuthApi.UserInfo>('/user/info');
}

/**
 * 获取用户权限码
 * TODO: 等待后端提供 permissions 字段,暂时从用户信息中提取
 */
export async function getAccessCodesApi() {
  const userInfo = await getUserInfoApi();
  return userInfo.permissions || [];
}

/**
 * 注册接口
 */
export async function registerApi(data: AuthApi.RegisterParams) {
  return requestClient.post('/merchant/register', null, { params: data });
}
