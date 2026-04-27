<script lang="ts" setup>
import { computed, h, ref } from 'vue';
import { useRouter } from 'vue-router';

import { LOGIN_PATH } from '@vben/constants';
import { AuthenticationRegister, type VbenFormSchema, z } from '@vben/common-ui';

import { Button, message } from 'ant-design-vue';

import { registerApi } from '#/api/core/auth';
import { sendSmsCodeApi } from '#/api/system/sms';

defineOptions({ name: 'Register' });

const router = useRouter();
const loading = ref(false);
const smsLoading = ref(false);
const countdown = ref(0);
const formRef = ref<any>(null);
const phoneValue = ref('');

let timer: NodeJS.Timeout | null = null;

// 发送短信验证码
async function handleSendSms() {
  const phone = phoneValue.value.trim();

  if (!phone) {
    message.error('请输入手机号');
    return;
  }

  // 简单手机号验证
  if (!/^1[3-9]\d{9}$/.test(phone)) {
    message.error('手机号格式不正确');
    return;
  }

  smsLoading.value = true;
  try {
    await sendSmsCodeApi(phone);
    message.success('验证码已发送');

    // 开始倒计时
    countdown.value = 60;
    timer = setInterval(() => {
      countdown.value--;
      if (countdown.value <= 0 && timer) {
        clearInterval(timer);
        timer = null;
      }
    }, 1000);
  } catch (error: any) {
    message.error(error?.message || '发送失败');
  } finally {
    smsLoading.value = false;
  }
}

const formSchema = computed((): VbenFormSchema[] => {
  return [
    {
      component: 'VbenInput',
      componentProps: {
        placeholder: '请输入11位手机号',
        maxlength: 11,
        onChange: (e: any) => {
          phoneValue.value = e?.target?.value || '';
        },
      },
      fieldName: 'phone',
      label: '手机号',
      rules: z
        .string()
        .regex(/^1[3-9]\d{9}$/, { message: '手机号格式不正确' }),
    },
    {
      component: 'VbenInputPassword',
      componentProps: {
        placeholder: '请输入密码',
        passwordStrength: true,
      },
      fieldName: 'password',
      label: '密码',
      rules: z.string().min(6, { message: '密码至少6位' }),
    },
    {
      component: 'VbenInputPassword',
      componentProps: {
        placeholder: '请再次输入密码',
      },
      dependencies: {
        rules(values) {
          const { password } = values;
          return z
            .string({ required_error: '请确认密码' })
            .min(1, { message: '请确认密码' })
            .refine((value) => value === password, {
              message: '两次密码不一致',
            });
        },
        triggerFields: ['password'],
      },
      fieldName: 'confirmPassword',
      label: '确认密码',
    },
    {
      component: 'VbenInput',
      componentProps: {
        placeholder: '请输入6位验证码',
        maxlength: 6,
      },
      fieldName: 'smsCode',
      label: '验证码',
      rules: z.string().length(6, { message: '请输入6位验证码' }),
      suffix: () =>
        h(
          Button,
          {
            type: 'link',
            size: 'small',
            disabled: countdown.value > 0 || smsLoading.value,
            loading: smsLoading.value,
            onClick: handleSendSms,
          },
          {
            default: () =>
              countdown.value > 0 ? `${countdown.value}s` : '获取验证码',
          },
        ),
    },
  ];
});

async function handleSubmit(value: Recordable<any>) {
  // 验证密码一致性
  if (value.password !== value.confirmPassword) {
    message.error('两次密码不一致');
    return;
  }

  loading.value = true;
  try {
    await registerApi({
      phone: value.phone,
      password: value.password,
      smsCode: value.smsCode,
    });

    message.success('注册成功,请登录');

    // 跳转到登录页
    setTimeout(() => {
      router.push(LOGIN_PATH);
    }, 500);
  } catch (error: any) {
    message.error(error?.message || '注册失败');
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <AuthenticationRegister
    :form-schema="formSchema"
    :loading="loading"
    @submit="handleSubmit"
    @register="formRef = $event"
  />
</template>
