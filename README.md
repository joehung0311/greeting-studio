# 日日好圖｜baihua 長輩圖工作室（baihua Greeting Studio）V1.2.4-beta.1

> 簡單點一點，每天送祝福。｜白話實驗室出品

V1.1.0 起可以像 App 一樣安裝到手機桌面，桌面名稱為「日日好圖」，第一次開啟後沒有網路也能使用。

給一般民眾、中高齡使用者與 AI 初學者的祝福圖製作工具。不用註冊、不用 API Key、不用後端，打開網頁就能用。

這是全新獨立的專案，跟原本的 `sticker-studio` 沒有共用任何檔案，不會覆蓋它。

---

## 一、功能總覽

| 區塊 | 做什麼 |
|---|---|
| 首頁 | ⚡ 快速製圖（第一屏）、🎨 自由創作（六步驟）、繼續上次、我的圖片；右上角「🔠 大字」可切換超大字並記住 |
| 快速製圖（V1.2.2） | 選語言 → 選用途（含今日推薦）→ 自動配好底圖和祝福語 → 換一張圖／換一句話／改文字 → 存到手機或傳 LINE；可帶著設定進入進階編輯 |
| 六步驟製作 | 祝福主題 → 圖片 → 畫風（含配色）→ 文字（語言、祝福語、字體、位置）→ 比例與張數 → 完成 |
| 前往 ChatGPT／Gemini | 自動複製繪圖指令、顯示大字操作說明、提供開啟按鈕；複製失敗時改用手動複製 |
| 使用現成底圖製作 | 40 張原創圖片底圖（7 個分類，V1.2.3）＋13 款 Canvas 程式繪製底圖＋自己的照片＋AI 做好的底圖；10 種文字樣式、外框／陰影、直排、用手指移動文字；存成 PNG／JPG |
| 離線字型（V1.2.3） | 7 套開源字型內建（繁中 6 套＋韓文 1 套，SIL OFL 1.1），台語「𠢕」等擴充字可正確顯示與匯出 |
| 系列圖片 | 3／5／7 張，各自獨立；7 張自動排好星期一到星期日，可逐張複製、標記完成、修改、重新製作 |
| 我的圖片 | 已存圖片（下載、重新編輯、刪除）、創作紀錄（用同一組設定再做一次）、清除全部 |

### 長輩友善設計
- 內文 19px、主要按鈕 20px 以上；點選區域至少 48px（多數 56–64px）。
- 每一步都有預設值；「🪄 全部幫我搭配」一鍵跳到完成。
- 每選完一步自動展開下一步；已完成步驟收合並顯示選擇結果，可隨時點「修改」。
- 介面不出現 API、Prompt、Token、JSON 等用語（對使用者稱為「繪圖指令」「製作內容」）。
- 刪除、重新製作用「再按一次確認」，不跳彈出視窗。
- 儲存成功／失敗都有白話訊息。

---

## 二、檔案結構

```
greeting-studio/
├── index.html          單一頁面（首頁、製作、編輯器、我的圖片）
├── css/style.css       樣式
├── css/fonts.css       內建字型設定（tools/build_fonts.py 產生）
├── fonts/              7 套離線字型（SIL OFL 1.1，切片 woff2，約 23 MB）
├── js/
│   ├── data.js         選項資料（主題、底圖、畫風、比例…）
│   ├── greetings/      祝福語資料庫（V1.0.1）
│   │   ├── core.js             選擇引擎：主題×語言×長度×風格排序、換一批、通用祝福
│   │   ├── greetings-zh.js     繁體中文 300 句
│   │   ├── greetings-taigi.js  台語（由 shared/taigi.json 自動產生）
│   │   ├── greetings-kinmen.js 金門話（由 shared/kinmen.json 自動產生）
│   │   ├── greetings-en.js / -ja.js / -ko.js  英日韓各約 200 句
│   │   └── greetings-bilingual.js  中英雙語 150 組
│   ├── store.js        localStorage／IndexedDB 本機儲存
│   ├── templates.js    13 種原創底圖（Canvas 程式繪製）
│   ├── render.js       底圖＋文字合成、斷行、匯出
│   ├── prompt.js       祝福語挑選、系列規劃、繪圖指令產生
│   ├── editor.js       共用 UI 工具、現成底圖加字編輯器、存圖與分享
│   ├── quick.js        快速製圖、今日推薦（V1.2.2）
│   ├── backgrounds.js  圖片底圖載入、安全區排版、16:9 分欄（V1.2.3）
│   └── app.js          主流程、路由、六步驟、我的圖片
├── manifest.webmanifest  App 設定（名稱、圖示、桌面捷徑）
├── sw.js               離線快取（更新網站時要改裡面的 VERSION）
├── js/pwa.js           安裝到桌面的引導、註冊離線快取
├── assets/cover.webp／cover.png  首頁封面
├── assets/og-image.jpg 分享預覽圖
├── assets/icons/       App 圖示（一般、maskable、iPhone）
├── assets/backgrounds/ 40 張圖片底圖：backgrounds.json＋full/（1440 WebP）＋thumb/（320 WebP）
├── docs/assets/        素材批次 manifest、底圖生產規格 V1.1
├── tools/check_batch.py、tools/merge_bg.py、tools/build_fonts.py  素材驗收、合併、字型建置
├── .nojekyll
├── shared/             白話實驗室共用語料（台語、金門話；貼圖工作室與長輩圖共用，格式見 shared/README.md）
├── tools/stats.js      語料統計（node tools/stats.js）
├── tools/build_shared_corpus.py  從貼圖工作室與教育部開放資料建置共用語料
├── tools/shared_to_sticker.py    共用語料還原成貼圖工作室格式
├── README.md
├── CHANGELOG.md        修改紀錄
├── CORPUS.md           語料句數、主題覆蓋、覆核狀態、來源清單
├── TEST-REPORT.md      功能測試結果
└── DEPLOY.md           GitHub Pages 部署說明
```

全部原生 HTML／CSS／JavaScript，沒有任何 npm 套件或建置步驟。

---

## 三、本機試用

瀏覽器直接開 `index.html` 多數功能可用，但剪貼簿與 IndexedDB 在 `file://` 下可能受限，建議用簡易伺服器：

```bash
cd greeting-studio
python3 -m http.server 8000
# 打開 http://localhost:8000
```

---

## 四、技術說明

### 本機儲存
| 資料 | 位置 | Key |
|---|---|---|
| 製作進度、所有設定、系列進度、編輯器狀態 | localStorage | `bhgs.state.v1` |
| 創作紀錄（最多 30 筆，只存設定文字） | localStorage | `bhgs.history.v1` |
| 我的常用祝福語（依語言分類，最多 200 筆） | localStorage | `bhgs.myGreetings.v1` |
| 已存圖片（PNG Blob）、使用者照片 | IndexedDB | 資料庫 `baihua-greeting-studio` |

照片在裝置上縮到最長邊 2048px 後存入 IndexedDB，不會上傳到任何伺服器。

### 圖片輸出
- 以實際輸出尺寸繪製：1:1＝1080×1080、9:16＝1080×1920、2:3＝1080×1620、16:9＝1920×1080；畫面上只是縮小顯示，所以輸出不會模糊。
- 字體透過 Google Fonts 載入（Noto Sans TC、Noto Serif TC、LXGW WenKai TC、Huninn），繪圖前用 `document.fonts.load()` 等字型下載好；網路不通時自動改用系統中文字型。
- 中文斷行：先依逗號自然分段，太長再逐字斷，標點不會出現在行首；字太多會自動縮小。

### 前往 AI 平台
- 開啟網址只用 `https://chatgpt.com/` 與 `https://gemini.google.com/app`，**沒有使用任何網址參數自動帶入或送出指令**。
- 網站不會呼叫任何 AI API，也不會假裝已經產生圖片。

---

## 四之零、Android App（APK）

見 **ANDROID.md**：GitHub 會自動打包，試用者從 Releases 下載 `rrht.apk` 安裝。

## 四之一、App（PWA）說明

- **安裝**：iPhone 用 Safari 開啟 → 分享 → 加入主畫面；Android 用 Chrome 開啟 → 首頁按「放到手機桌面」。首頁會依裝置顯示步驟。
- **離線**：第一次開啟時會把網站檔案存在手機裡。沒有網路時仍可打開、用現成底圖做圖；前往 ChatGPT／Gemini 需要網路。網路字型沒下載過時，會改用手機內建字型。
- **更新網站時**：一定要把 `sw.js` 第一行的 `VERSION` 改成新版本（例如 `v1.1.1`），使用者下次開啟才會拿到新檔案。
- **換圖示**：把新圖放到 `assets/icons/`，檔名與尺寸照舊；iPhone 桌面圖示可能要刪掉重新加入才會更新。
- 從 LINE 點開的連結不能直接安裝，網站會教使用者改用 Safari／Chrome 開啟。

## 五、⚠️ 上線前請作者確認的事項

1. **台語、金門話沿用貼圖工作室語料**（查核層級原樣保留）。另有 102 句台語是長輩圖 V1.0.1 撰寫的「待覆核」句，網站不會自動選用，覆核後才能改狀態。
2. **金門話暫停開放（V1.1.1）**：目前只有單詞，沒有足夠的祝福用語。語料檔保留，重新開放方式見 CHANGELOG。
3. **「𠢕」字與臺羅符號**請在實機確認顯示；「𠢕」顯示不出來時網站會提醒，並可改用異用字「賢早」。
4. **英、日、韓文**為原創撰寫，建議請熟悉該語言的人校閱。
5. **「手寫書法」字體**是霞鶩文楷（楷書手寫風），不是毛筆書法字。
6. ChatGPT／Gemini 入口網址若改版，請修改 `js/app.js` 開頭的 `PLATFORMS`。

詳細語料資料見 **CORPUS.md**，測試結果見 **TEST-REPORT.md**。

## 六、測試

請見 TEST-REPORT.md。

---

© 2026 baihua 白話實驗室　世界很吵，我們只說人話。
