# 剧情支付演示（离线影视道具原型）

一个用于拍摄、排练的手机竖屏交互原型。它模拟购物付款、第三方收银台、银行卡切换、支付失败、银行账户余额和交易流水。

> **重要说明：** 本项目使用虚构品牌、虚构银行卡和虚构交易数据。所有支付均为本地模拟，不连接银行、不连接支付平台、不发起真实扣款，也不应作为真实付款凭证使用。

## 1. 当前实现的剧情流程

1. 打开购物 APP 的订单付款页，点击「立即付款」。
2. 进入「云付收银台」，默认使用海川银行储蓄卡（尾号 3417）。
3. 点击「确认付款」，进入「付款失败」页面，显示银行卡余额不足。
4. 点击「更换付款方式」，选择青禾银行储蓄卡（尾号 6208）。
5. 回到收银台，再次点击「确认付款」，再次显示支付失败。
6. 点击「查看支付详情」，再点击「打开青禾银行」。
7. 通过一个短暂的银行启动过渡页，直接进入青禾银行账户首页，不返回手机桌面。
8. 首页显示账户可用余额 **¥2.30**。
9. 点击「收支明细」，进入近一个月分类账单；12个消费类别同时显示，不需要上下滑动，也不显示具体年月日和时分秒。

所有页面均可离线运行。顶部的圆形重置按钮可以随时回到付款起始页，方便重复拍摄。

## 2. 月度流水与账目核算

- 页面采用**单屏近一个月分类账单**，12 个类别同时显示，不需要上下滑动。
- 银行首页「最近交易」显示回家后的日常账单：邻家优选、禾味到家、拾物商城，均为虚构商户名称；房车旅途费用仅在近一个月分类汇总中体现。
- 近一个月支出合计：**¥13,001.30**。
- 期初余额：**¥13,003.60**。
- 期末可用余额：**¥2.30**。
- 核算关系：期初余额 13,003.60 − 支出 13,001.30 = 期末余额 2.30。
- 分类金额沿用用户提供的账单参考图，不自行更改。
- 房车为角色自有车辆，没有房车租赁费；房车相关费用包括加油、保养维修、停车、水电加注、洗车和高速通行。
- 其余类别包括旅途住宿、餐饮补给、其他餐饮、景区体验、户外装备，以及回母亲家时的家庭开销。
- 页面只显示「近一个月」汇总，不显示具体年月日或时分秒。
- 每个类别附一行简短消费说明，金额为类别合计，不伪装成单笔加油或单次消费。

以上均为虚构影视道具账目，并非真实银行流水或支付凭证。

## 3. 项目结构

```text
qinghe-prop-payment-app/
├── .github/
│   └── workflows/
│       └── android-debug.yml
├── resources/
│   └── icon.svg
├── scripts/
│   ├── check-project.mjs
│   └── strip-network-permission.mjs
├── www/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── .gitignore
├── .npmrc
├── capacitor.config.json
├── package.json
└── README.md
```

## 4. 本地浏览器预览

无需安装依赖即可预览：

- 直接打开 `www/index.html`；或
- 在项目根目录执行：

```bash
python -m http.server 4173 --directory www
```

然后在浏览器访问 `http://localhost:4173`。

前端没有使用远程图片、外部字体、CDN、在线接口或网络请求。页面图形使用本地 CSS 和内联 SVG。

## 5. Android / Capacitor 环境

本项目使用 Capacitor 9，Android 桌面应用名称为「拾物生活」。按 Capacitor 9 官方环境要求：

- Node.js 24 或更高版本。
- Android Studio 2026.1.4 或更高版本。
- Android SDK Platform API 26 或更高；当前 CI 配置安装 API 37。
- 本地构建建议使用 Android Studio 自带的 JDK，CI 使用 Java 21。

参考：
- Capacitor 环境要求：https://capacitorjs.com/docs/getting-started/environment-setup
- Capacitor Android：https://capacitorjs.com/docs/android
- Capacitor 安装与同步：https://capacitorjs.com/docs/getting-started

## 6. 本地生成 Android 平台并构建 Debug APK

在项目根目录打开终端：

```bash
# 1. 安装依赖（第一次会生成 package-lock.json）
npm install

# 2. 检查前端文件和离线资源
npm run check

# 3. 首次创建 Android 原生工程
npx cap add android

# 4. 将本地网页资源同步到 Android 工程
npx cap sync android

# 5. 移除本应用不需要的网络权限，并检查结果
npm run android:strip-permissions

# 6. 构建 Debug APK
cd android
./gradlew assembleDebug
```

Windows PowerShell 最后一步可运行：

```powershell
cd android
.\gradlew.bat assembleDebug
```

APK 默认输出位置：

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

安装到已连接的 Android 手机：

```bash
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

也可以在 Android Studio 中打开 `android/` 文件夹，选择模拟器或真机后点击 Run。

### 更新前端代码后

修改 `www/` 中的 HTML、CSS 或 JS 后，执行：

```bash
npx cap sync android
npm run android:strip-permissions
```

然后重新构建即可。

## 7. GitHub Actions 自动构建 APK

项目已包含：

```text
.github/workflows/android-debug.yml
```

工作流在推送到 `main` 或 `master` 分支时触发，也支持在 GitHub Actions 页面手动运行。

自动构建步骤：

1. 检出代码。
2. 安装 Node.js 24、Java 21 和 Android SDK。
3. 安装 npm 依赖。
4. 检查离线网页资源。
5. 自动执行 `npx cap add android` 生成原生工程。
6. 执行 `npx cap sync android`。
7. 移除 `INTERNET` 和 `ACCESS_NETWORK_STATE` 权限并复核。
8. 执行 Gradle `assembleDebug`。
9. 将 `app-debug.apk` 上传为名为 `qinghe-prop-payment-debug-apk` 的 Artifact，保留 14 天。

### 首次推送建议

1. 在 GitHub 新建一个空仓库。
2. 将本项目全部文件上传或推送到仓库。
3. 本地第一次执行 `npm install` 后，会生成 `package-lock.json`。建议将该文件一并提交，以便后续 CI 使用 `npm ci` 锁定依赖版本。
4. 将代码推送到 `main`。
5. 打开仓库的 **Actions** 页面，进入 **Android Debug APK** 工作流。
6. 等待构建完成，在该次运行的 **Artifacts** 区域下载 `qinghe-prop-payment-debug-apk`。

工作流在没有 `package-lock.json` 时会先使用 `npm install`；提交锁文件后会自动切换到 `npm ci`。

## 8. 离线与权限策略

- 网页、CSS、JavaScript、图标均打包在应用内。
- 不使用外部 CDN、远程字体、远程图片或 API。
- 不使用真实支付 SDK、银行 SDK、定位、相机、通讯录或存储权限。
- Android 原生工程生成后，`scripts/strip-network-permission.mjs` 会移除 `INTERNET` 和 `ACCESS_NETWORK_STATE` 权限，并在残留权限时中止构建。
- 因为不需要联网，安装后可在飞行模式下进行剧情操作。

注意：npm 安装和首次 Android SDK / Gradle 构建仍需要开发环境联网下载依赖；**安装完成后的 APK 本身不依赖网络**。

## 9. 交互测试清单

- [ ] 打开后直接显示购物订单付款页。
- [ ] 点击「立即付款」进入云付收银台。
- [ ] 第一次确认付款后显示「银行卡余额不足」。
- [ ] 点击「更换付款方式」进入银行卡选择页。
- [ ] 选择青禾银行储蓄卡（尾号 6208）后返回收银台。
- [ ] 第二次确认付款后再次显示失败。
- [ ] 点击「查看支付详情」进入详情页。
- [ ] 点击「打开青禾银行」直接进入银行 APP 风格界面，不出现手机桌面。
- [ ] 银行首页显示余额 ¥2.30。
- [ ] 点击「收支明细」进入交易流水页。
- [ ] 收支明细页同时显示 12 个消费类别，不需要上下滑动。
- [ ] 分类合计为 13,001.30 元，期末余额为 2.30 元。
- [ ] 房车为自有车辆，不出现租赁费；房车相关类别包括加油、保养维修、停车、水电加注、洗车和高速费。
- [ ] 每类都有简短消费说明，另含住宿、旅途餐饮、景区体验、户外装备和回母亲家开销。
- [ ] 购物订单页不显示收货人、手机号或详细地址，显示配送服务卡片。
- [ ] 购物订单页左上角显示返回箭头，右上角不显示无功能图标。
- [ ] 商品图片正常从本地 assets 目录加载。
- [ ] 银行首页最近交易显示回家后的网购、超市和外卖账单。
- [ ] 关闭网络或打开飞行模式后，已安装 APK 仍能完成以上操作。

## 10. 关于“银行 APP 跳转”的实现边界

为方便拍摄和单 APK 安装，本版在同一个 APK 内模拟支付收银台唤起银行 APP 的过渡：点击「打开青禾银行」后，短暂显示银行启动页，再直接进入银行首页，不经过 Android 桌面。

这不是调用真实的外部银行应用，也不伪造真实银行系统回执。若后续明确要求把购物端和银行端拆成两个独立 APK，再通过 Android Intent / App Link 互相跳转，需要另外配置两个 applicationId、跳转白名单和安装顺序。

## 11. 后续可调整项

- 商品名称、订单金额、收货地址。
- 两张道具银行卡名称及尾号。
- 支付失败提示文案。
- 银行流水名称、金额、分组和条数。
- APP 配色、图标、启动动画。
- 竖屏锁定、状态栏样式、应用图标及启动页。


## 12. 上传到你自己的 GitHub 仓库

本项目压缩包是**源码项目**，不要把 ZIP 文件作为单独文件提交到仓库根目录。应先解压，再把解压目录中的所有内容（包括隐藏的 `.github` 文件夹）放到仓库根目录。

仓库地址示例：

```text
https://github.com/yorkliao429-hub/7-16-gouwu
```

### 推荐方式：GitHub Desktop

1. 安装并登录 GitHub Desktop。
2. 选择 **File → Clone repository**，克隆上面的仓库。
3. 解压项目 ZIP。
4. 将解压目录中的全部内容复制到克隆仓库的根目录，允许覆盖同名项目文件；保留仓库中与本项目无关的其他文件。
5. 确认 `.github/workflows/android-debug.yml` 存在。
6. 在 GitHub Desktop 填写提交说明，例如 `Add offline Android app and APK workflow`。
7. 点击 **Commit to main**，然后 **Push origin**。

### 使用 GitHub 网页上传

1. 打开仓库主页。
2. 选择 **Add file → Upload files**。
3. 将解压目录中的项目文件和 `.github` 文件夹拖入上传区域。
4. 确认 `.github/workflows/android-debug.yml` 的路径没有改变。
5. 填写提交说明并提交到默认分支（通常是 `main`）。

GitHub 网页上传单文件限制为 25 MiB，单次最多上传 100 个文件；本项目文件均小于此限制。

### 获取 APK

提交到 `main` 后，打开仓库 **Actions → Android Debug APK**，等待构建成功。在该次运行页面底部的 **Artifacts** 下载 `qinghe-prop-payment-debug-apk`，解压后得到 `app-debug.apk`。

后续修改源码并推送到 `main`，工作流会再次自动构建。
