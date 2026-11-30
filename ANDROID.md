# 日日好圖 Android App

## 下載與安裝（給試用者）

1. 用 **Android 手機**打開下載連結：
   `https://github.com/joehung0311/<專案名稱>/releases/latest/download/rrht.apk`
2. 下載完成後點開 `rrht.apk`
3. 手機如果說「為了安全，已封鎖安裝不明的 App」：按「設定」→ 開啟「允許來自這個來源」→ 返回再按「安裝」
4. 桌面出現「日日好圖」圖示就完成了

> iPhone 不能安裝 APK。iPhone 使用者請等網站上線後，用 Safari「加入主畫面」。

## 測試版（beta）

- 推送到 `beta/**` 分支時，GitHub 會打包「測試版」，發布在標籤 `v版本號`（例如 `v1.2.3-beta.1`），標示為 Pre-release，**不會**更新給大家下載的 `android-latest`。
- 測試版下載：`https://github.com/joehung0311/greeting-studio/releases/download/v1.2.3-beta.1/rrht-beta.apk`
- 測試版和正式版是同一個套件名稱、同一個簽章，可以直接覆蓋安裝，資料保留。
- 注意：Android 不允許「降版安裝」。裝了測試版（versionCode 123）之後，要退回 V1.2.1（versionCode 121）必須先解除安裝，**手機裡的我的圖片和收藏會一起被刪除**，請先把重要圖片存到相簿。
- V1.2.1 穩定版還原點：標籤 `v1.2.1`（含當時的 APK）與分支 `stable/v1.2.1`。

## 更新

推送新版到 main 後，GitHub 會自動重新打包。試用者再下載一次 `rrht.apk` 安裝，會直接覆蓋更新，資料（我的圖片、收藏）會保留。

更新前請把 `android/app/build.gradle` 的 `versionCode` 加 1、`versionName` 改成新版本。

## 檔案說明

| 檔案 | 說明 |
|---|---|
| `android/app/src/main/java/tw/baihua/rrht/MainActivity.java` | App 外殼：WebView、存相簿、分享、選照片、開外部連結 |
| `android/app/src/main/res/mipmap-*` | App 圖示 |
| `android/app/trial.keystore` | 試用版簽章（公開，只適合試用） |
| `.github/workflows/android.yml` | 自動打包設定 |

網站檔案（index.html、css、js、assets）在打包時才複製進 App，不用手動放。

## 上架 Google Play 前要做的事

1. 建立私人簽章金鑰，不要放進公開專案（改用 GitHub Secrets）
2. 改打包成 AAB 格式（`gradle bundleRelease`）
3. 準備隱私權政策、商店截圖與說明
