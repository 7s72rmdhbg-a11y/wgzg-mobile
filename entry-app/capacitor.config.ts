import type { CapacitorConfig } from '@capacitor/cli';

/**
 * 厂区准入登记系统 —— 手机壳配置
 * 模式：远程网址（server.url）。壳内 WebView 直接加载部署好的后端网页，
 * 后端网页更新后，重新 `cap sync` / 出包即可同步；无需把前端静态产物打进安装包。
 *
 * 上线前必须把 server.url 替换成家里电脑/服务器的可访问地址（建议 https）。
 */
const config: CapacitorConfig = {
  appId: 'com.wgzg.registry',
  appName: '准入登记',
  webDir: 'www',
  server: {
    // 例：https://entry.your-domain.com  或  http://192.168.x.x:3000（仅限内网调试，真机跨网必须 https）
    url: 'https://4mkb35ed6r3z6.doubaoapps.com/app/app_17k6bjw2zyd',
    cleartext: false,
    androidScheme: 'https',
  },
  android: {
    webViewDebuggingEnabled: false,
    allowMixedContent: false,
  },
  ios: {
    // 全屏 WebView：按安全区自动缩进，避免标题被状态栏压住、底栏压 Home 横条
    contentInset: 'always',
    scheme: 'capacitor',
    limitsNavigationsToAppBoundDomains: false,
  },
  backgroundColor: '#f5f0dc',
};

export default config;
