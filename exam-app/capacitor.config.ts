import type { CapacitorConfig } from '@capacitor/cli';

/**
 * 安全准入考试系统 —— 手机壳配置
 * 模式：远程网址（server.url）。壳内 WebView 直接加载部署好的后端网页，
 * 后端网页更新后，重新 `cap sync` / 出包即可同步；无需把前端静态产物打进安装包。
 *
 * 上线前必须把 server.url 替换成家里电脑/服务器的可访问地址（建议 https）。
 * 注意：考试管理端当前为免登录，App 对外发布前必须在网络层加鉴权或内网/组网限制。
 */
const config: CapacitorConfig = {
  appId: 'com.wgzg.exam',
  appName: '安全考试',
  webDir: 'www',
  server: {
    // 例：https://exam.your-domain.com  或  http://192.168.x.x:3000（仅限内网调试，真机跨网必须 https）
    url: 'https://4mkb35ed6r3z6.doubaoapps.com/app/app_17jreaffttd',
    cleartext: false,
    androidScheme: 'https',
  },
  android: {
    webViewDebuggingEnabled: false,
    allowMixedContent: false,
  },
  ios: {
    // 全屏 WebView：让 WKWebView 按安全区自动缩进，避免标题被状态栏压住、底栏压 Home 横条
    contentInset: 'always',
    scheme: 'capacitor',
    limitsNavigationsToAppBoundDomains: false,
  },
  backgroundColor: '#f5f0dc',
};

export default config;
