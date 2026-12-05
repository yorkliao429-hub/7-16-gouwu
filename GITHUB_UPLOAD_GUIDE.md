# 上传到 GitHub（先看这里）

目标仓库：<https://github.com/yorkliao429-hub/7-16-gouwu>

## 推荐：GitHub Desktop

1. 在 GitHub Desktop 登录 GitHub。
2. 选择 File → Clone repository，克隆 `yorkliao429-hub/7-16-gouwu`。
3. 解压本项目 ZIP。
4. 将解压目录里的**全部内容**复制到克隆仓库根目录，包含 `.github` 隐藏目录。不要把 ZIP 文件本身上传为一个普通文件。
5. 保留仓库里与本项目无关的文件；同名项目文件选择覆盖。
6. 提交到 `main`，再点击 Push origin。

## 网页上传

在仓库主页选择 Add file → Upload files，将解压后的项目文件和 `.github` 文件夹拖入，确认工作流路径为 `.github/workflows/android-debug.yml`，然后提交到默认分支。

## 下载 APK

提交后打开仓库 Actions，选择 Android Debug APK 工作流，等运行成功后下载 Artifact：`qinghe-prop-payment-debug-apk`。解压 Artifact 后即为 `app-debug.apk`。

后续推送到 `main` 会自动再次编译。
