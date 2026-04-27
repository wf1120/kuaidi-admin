import { requestClient } from '#/api/request';

/**
 * 发送短信验证码
 * @param phone 手机号
 */
export async function sendSmsCodeApi(phone: string) {
  return requestClient.post('/sms/send-code', null, { params: { phone } });
}

/**
 * 发送指定模板的短信
 * @param phone 手机号
 * @param templateType 模板类型: register | consumable-reminder | overweight-reminder
 */
export async function sendSmsWithTemplateApi(
  phone: string,
  templateType: string,
) {
  return requestClient.post('/sms/send-code-with-template', {
    phone,
    templateType,
  });
}
