import { requestClient } from '#/api/request';

/**
 * 授权记录实体
 */
export interface MerchantAuthRecord {
  id?: number;
  merchantSn: string;
  authName: string;
  authType: string;
  authStatus: string;
  authTime?: string;
  expireTime?: string;
  remark?: string;
  createTime?: string;
  updateTime?: string;
}

/**
 * 获取授权记录列表
 */
export async function getAuthRecordsListApi() {
  return requestClient.get<MerchantAuthRecord[]>('/merchant/auth/list');
}

/**
 * 获取微信小程序授权二维码URL
 */
export async function getWechatAuthQrcodeUrlApi() {
  return requestClient.get<string>('/wechat/auth/qrcode-url');
}
