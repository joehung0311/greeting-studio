# 日日好圖｜底圖素材規格與授權紀錄

> 版本：V1.2.1 起適用（V1.2.3 起已收錄 40 張圖片底圖；新批次規格見 docs/assets/RRHT-ASSET-SPEC-V1.1.md）｜素材由作者（Nea）與 ChatGPT 製作，程式整合由開發端處理。
> 原有 13 張 Canvas 程式繪製底圖全部保留，與圖片底圖並存。

---

## 一、技術規格（給製作素材的人）

### 1. 檔名命名規則

**交付時**：檔名不拘，但請在清單（第四節）填上對應的「素材代號」。

**放進 App 時**（由開發端轉換）：

```
{分類代碼}-{主題英文}-{兩位流水號}.webp
例：flower-rose-01.webp、festival-midautumn-01.webp
```

- 只用小寫英文、數字、連字號，不用中文和空白（避免不同手機出錯）
- 流水號不重複使用；刪除的素材，代號保留不再給別的圖

| 分類 | 代碼 |
|---|---|
| 真實花卉 | `flower` |
| 臺灣自然風景 | `taiwan` |
| 節慶專用 | `festival` |
| 水墨及藝術 | `ink` |
| 生活療癒 | `life` |
| 傳統吉祥（程式繪製為主） | `lucky` |
| 原創可愛角色（程式繪製為主） | `cute` |

### 2. 建議解析度

| 項目 | 規格 |
|---|---|
| 交付原圖 | **2048 × 2048 像素**（最低 1536 × 1536） |
| App 內的大圖 | 開發端縮成 1440 × 1440（足夠輸出 1080 像素的祝福圖） |
| App 內的縮圖 | 開發端產生 320 × 320，只用在選單 |

### 3. 建議圖片比例

- **主要：1:1 正方形**。App 預設輸出就是 1:1（LINE 分享推薦）。
- 構圖請把**主角放在畫面中央約 60% 的範圍內**。這樣同一張圖裁成直式 9:16、2:3 或橫式 16:9 時，主角不會被切掉（裁切方式見第 8 點）。
- **可選**：同一張圖若另外做直式 9:16 版本（1152 × 2048），檔名加 `-tall`，App 選直式比例時會優先使用。

### 4. 圖片格式

| 階段 | 格式 |
|---|---|
| 交付 | **PNG**，或品質 90 以上的 **JPG** |
| App 內 | 開發端轉成 **WebP**（大圖品質約 80、縮圖約 70），每張大圖約 150～250 KB |

- 不要有透明背景
- **畫面上不可出現任何文字、數字、浮水印、簽名或 Logo**
- 不要出現真人臉孔、品牌商標、知名卡通角色

### 5. 資料夾結構

```
assets/backgrounds/
├── backgrounds.json        ← 所有底圖的資料（metadata）
├── full/                   ← 大圖（選定後才載入）
│   ├── flower-rose-01.webp
│   └── …
└── thumb/                  ← 縮圖（選單用，捲到才載入）
    ├── flower-rose-01.webp
    └── …
```

- **原始大檔不放進 App**，請保留在你的雲端（例如 Google Drive 的既有素材資料夾），以後要重新壓縮時使用。
- 全部檔案打包進 APK，**離線可用**；網站版第一次開啟後也會存在手機裡。

### 6. Metadata 格式（backgrounds.json 中的一筆）

```json
{
  "id": "flower-rose-01",
  "category": "flower",
  "title": "晨露玫瑰",
  "tags": ["玫瑰", "粉紅", "柔光", "特寫"],
  "themes": ["morning", "happy", "valentine", "mother", "birthday"],
  "season": "all",
  "tone": "light",
  "ink": "#B02E5A",
  "focal": { "x": 0.5, "y": 0.62 },
  "safe": [{ "x": 0.08, "y": 0.06, "w": 0.84, "h": 0.30, "pos": "top" }],
  "files": { "full": "full/flower-rose-01.webp", "thumb": "thumb/flower-rose-01.webp", "tall": null },
  "source": { "type": "ai-generated", "tool": "ChatGPT", "creator": "Nea", "created": "2026-12-01" },
  "license": { "status": "owned", "note": "作者以 ChatGPT 生成，供日日好圖使用與散布" },
  "review": "approved"
}
```

| 欄位 | 說明 |
|---|---|
| `themes` | 適合的祝福主題（早安、母親節等），快速製圖會依此自動搭配 |
| `tone` | `light`（淺色畫面）或 `dark`（深色），決定預設文字顏色 |
| `ink` | 建議文字顏色 |
| `focal` | 主角中心點（0～1），裁切時盡量保留 |
| `safe` | 可以放字的區域（0～1），可以有多個 |
| `source` | 來源類型：`ai-generated`（AI 生成）／`photo`（自己拍）／`canvas`（程式繪製） |
| `license.status` | `owned`（作者擁有）／`licensed`（取得授權，`note` 寫授權條款）／`pending`（尚未確認，**不會放進 App**） |
| `review` | `approved` 才會出現在 App；`draft` 只在開發中測試 |

### 7. 文字安全區標記方式

**製作時**：生成或拍攝時，請讓畫面**上方約 1/3**（或下方 1/3）保持乾淨、顏色單純，例如天空、牆面、柔和背景。

**交付時**：在第四節的清單填「放字位置」：`上`、`中`、`下`，或「左上」這類描述就好，不用自己算座標。

**開發端**：轉成 `safe` 座標；App 的「自動選擇文字位置」會優先使用安全區，並依 `tone` 和 `ink` 決定文字顏色與描邊。

### 8. 不同比例的裁切方式

App 輸出比例有 1:1、9:16、2:3、16:9 四種，同一張底圖用「**以主角為中心的填滿裁切**」：

1. 先把圖片等比例放大到能填滿輸出尺寸
2. 以 `focal`（主角中心點）為準決定保留範圍，不會切到畫面外
3. 文字安全區跟著換算；如果安全區被裁掉一半以上，自動改用「自動排版」找位置
4. 有 `-tall` 直式版本時，直式比例優先使用直式版本，不用裁切
5. 使用者仍可手動改文字位置（V1.2.3 起可直接拖曳）

---

## 二、品質原則

- 構圖、視角、媒材、色彩要有明顯差異，**不要同一套模板只換顏色或主角**
- 每張都要「沒加字也好看」，加字後也不擋到主角
- 長輩看得清楚：避免過暗、過度雜亂的畫面
- 不以大量低品質或重複圖片湊數

---

## 三、授權紀錄規則

- 只收：**作者自己用 AI 生成**、**作者自己拍攝**、**取得書面授權**、**開發端程式繪製**的圖片
- **不使用來源不明的網路圖片**
- 使用 AI 生成時，請確認該平台的服務條款允許你使用及散布生成結果，並在清單中註明平台名稱
- 授權未確認（`pending`）的素材不會打包進 App

---

## 四、第一批 20 張素材清單

請製作時填「交付檔名」「放字位置」「來源」三欄，完成後連同圖片一起交給開發端。

| 素材代號 | 分類 | 內容 | 適合主題（自動搭配用） | 交付檔名 | 放字位置 | 來源 |
|---|---|---|---|---|---|---|
| flower-rose-01 | 真實花卉 | 玫瑰 | 早安、幸福快樂、情人節、母親節、生日 | | | |
| flower-lotus-01 | 真實花卉 | 荷花 | 早安、平安健康、人生智慧、端午 | | | |
| flower-sunflower-01 | 真實花卉 | 向日葵 | 早安、加油打氣、美好的一天 | | | |
| flower-sakura-01 | 真實花卉 | 櫻花 | 早安、週末、新年、美好的一天 | | | |
| taiwan-alishan-01 | 臺灣自然風景 | 阿里山雲海 | 早安、平安健康、人生智慧 | | | |
| taiwan-sunrise-01 | 臺灣自然風景 | 海岸日出 | 早安、新年、加油打氣 | | | |
| taiwan-ricefield-01 | 臺灣自然風景 | 稻田 | 午安、週末、感恩 | | | |
| taiwan-trail-01 | 臺灣自然風景 | 山林步道 | 平安健康、週末、人生智慧 | | | |
| festival-cny-01 | 節慶專用 | 春節 | 春節、新年、財運 | | | |
| festival-midautumn-01 | 節慶專用 | 中秋 | 中秋節 | | | |
| festival-dragonboat-01 | 節慶專用 | 端午 | 端午節 | | | |
| festival-mother-01 | 節慶專用 | 母親節 | 母親節、感恩 | | | |
| festival-chongyang-01 | 節慶專用 | 重陽 | 重陽節、平安健康 | | | |
| festival-xmas-01 | 節慶專用 | 聖誕 | 聖誕節 | | | |
| ink-landscape-01 | 水墨及藝術 | 山水 | 人生智慧、平安健康、晚安 | | | |
| ink-bamboo-01 | 水墨及藝術 | 竹 | 人生智慧、平安健康、父親節 | | | |
| ink-plum-01 | 水墨及藝術 | 梅 | 人生智慧、新年、冬至 | | | |
| life-tea-01 | 生活療癒 | 熱茶 | 午安、關心朋友、感恩 | | | |
| life-coffee-01 | 生活療癒 | 咖啡 | 早安、午安、週末 | | | |
| life-window-01 | 生活療癒 | 窗邊陽光 | 早安、美好的一天、天氣問候 | | | |

**交付方式建議**：把 20 張圖和填好的清單放在同一個資料夾，壓縮成 ZIP 傳給開發端；或分批傳，每批附上清單。

---

## 五、目前收錄的底圖（授權紀錄）

| 代號 | 類型 | 來源 | 授權 |
|---|---|---|---|
| sunrise、mountain、lotus、rose、sunflower、coffee、tea、cat、dog、redgold、flowers、plain、night（13 張） | Canvas 程式繪製 | 開發端原創程式碼（`js/templates.js`） | 本專案自有 |
| App 圖示、首頁封面「日日好圖」插畫 | 圖片 | 作者提供 | 作者自有 |

| 圖片底圖 40 張（Vol.01 20 張、Vol.02 20 張），檔案在 `assets/backgrounds/` | AI 生成（`ai-generated`） | 作者 Nea 規劃需求，以 OpenAI ChatGPT Work 自行生成；生成日期 2026-11-30；批次 RRHT-ASSETS-VOL01、RRHT-ASSETS-VOL02 | `ai_generated_authorized`：作者 2026-11-30 確認可用於 App 內建、離線使用、裁切轉檔與文字合成、使用者製作分享、公開發布及商業使用；`exclusive: false`，不宣稱具有排他性著作權 |
| 內建字型 7 套（`fonts/`） | 開源字型 | Fontsource：Noto Sans TC、霞鶩文楷 TC、jf 粉圓、Cactus Classical Serif、芫荽、Chiron GoRound TC、Noto Sans KR | SIL Open Font License 1.1（各資料夾附 LICENSE.txt） |

- 每張圖片底圖的完整紀錄（來源、授權、原生圖與交付圖 SHA-256、QC 分數）在 `assets/backgrounds/backgrounds.json` 的 `source`、`license`、`provenance` 欄位；兩批的完整 manifest 在 `docs/assets/`。
- 原始 PNG、originals、提示詞與 QC 報告歸檔在作者的 Google Drive，**不放進 GitHub 或 APK**。
- 之後的批次請依 `docs/assets/RRHT-ASSET-SPEC-V1.1.md` 生產，交付前執行 `tools/check_batch.py`；整合時用 `tools/merge_bg.py` 合併。
