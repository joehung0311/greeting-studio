# GitHub Pages 部署說明

目標網址：`https://joehung0311.github.io/greeting-studio/`

> 這是**新的 Repository**，請不要上傳到 `sticker-studio`，以免覆蓋原本的貼圖工作室。

## 方法 A：用網頁上傳（不用指令）

1. 登入 GitHub，右上角「＋」→「New repository」。
2. Repository name 填 `greeting-studio`，選 **Public**，按「Create repository」。
3. 在新 Repository 頁面按「uploading an existing file」。
4. 解壓縮 ZIP，把資料夾**裡面的所有檔案和資料夾**拖進上傳區（至少要有 `index.html`、`manifest.webmanifest`、`sw.js`、`css`、`js`、`assets`、`.nojekyll`；`shared`、`tools`、說明文件也建議一起上傳）。
   - `index.html` 必須在最外層，不能多包一層資料夾。
   - `.nojekyll` 是隱藏檔，Mac 按 `⌘＋Shift＋.` 可顯示；沒傳上去也能運作，只是建議保留。
5. 按「Commit changes」。
6. 到「Settings」→ 左側「Pages」→ Source 選「Deploy from a branch」→ Branch 選 `main`、資料夾 `/ (root)` → Save。
7. 等 1–3 分鐘，重新整理 Pages 設定頁，看到網址即完成。

## 方法 B：用 git 指令

```bash
cd greeting-studio
git init
git add .
git commit -m "baihua 長輩圖工作室 V1.0"
git branch -M main
git remote add origin https://github.com/joehung0311/greeting-studio.git
git push -u origin main
```

再依方法 A 第 6 步開啟 Pages。

## 上線後檢查

- [ ] 網址能打開首頁，字型正常（不是方塊字）
- [ ] 手機（iPhone Safari、Android Chrome）走完六步驟
- [ ] 「前往 ChatGPT 製作」顯示「已經幫你複製好了」，到 ChatGPT 長按可以貼上
- [ ] 「使用現成底圖製作」能存成 PNG／JPG，並在相簿或下載資料夾找到
- [ ] 關掉網頁重新打開，「繼續上次製作」能接著做

剪貼簿功能需要 HTTPS，GitHub Pages 預設就是 HTTPS，不用另外設定。

## App 安裝檢查（V1.1.0）

- [ ] iPhone 用 Safari 開啟 → 分享 → 加入主畫面，桌面出現「日日好圖」圖示，點開沒有網址列
- [ ] Android 用 Chrome 開啟，首頁按「放到手機桌面」可以安裝
- [ ] 安裝後開飛航模式，點圖示仍可打開，並用現成底圖做圖、存圖
- [ ] 從 LINE 傳網址給自己並點開，首頁會教你改用 Safari／Chrome

## 更新網站

> ⚠️ 每次更新都要把 `sw.js` 第一行的 `VERSION` 改成新版本號，否則已安裝 App 的人可能一直看到舊版。


修改檔案後重新上傳（或 `git push`），1–3 分鐘後生效。如果手機還看到舊版，請重新整理或清除該網站的快取。
