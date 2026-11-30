# 日日好圖｜底圖生產規格 V1.1

> 適用：RRHT-ASSETS-VOL02 起所有底圖批次｜生效：2026-11-30｜取代 ASSETS.md V1.2.1 第一、三節的素材規格
> 製作端：Nea＋ChatGPT Work｜驗收與整合端：日日好圖開發端
> 與 V1.0 的差異見文末「變更紀錄」。

本規格的目標是讓素材包**不需要人工轉換就能直接整合**。製作端交付前，請先用附件 `check_batch.py` 自我驗收，結果須為「合格」（FAIL 為 0）。

---

## 一、交付包結構

```
RRHT-ASSETS-VOL02/
├── manifest.json            ← 唯一資料來源，格式見第五節
├── images/<分類>/<代號>.png  ← 正式交付圖（2048×2048）
├── originals/<代號>.png      ← 原生生成圖（不放進 App，只歸檔）
├── contact-sheet.jpg        ← 編號＋中文名稱的總覽圖
└── docs/
    ├── PROMPTS.md  QC-REPORT.md  PRODUCTION-LOG.md  WORKFLOW.md  README.md
    └── CHECK-RESULT.txt     ← check_batch.py 的完整輸出
```

- 檔名只用小寫英文、數字、連字號。
- 交付包**不需要**附 WebP，WebP 由開發端轉換（第七節）。

---

## 二、素材命名

```
{分類代碼}-{主題英文}-{兩位流水號}
例：flower-orchid-01、taiwan-sunmoonlake-01、flower-rose-02
```

| 分類 | 代碼 | 說明 |
|---|---|---|
| 真實花卉 | `flower` | |
| 臺灣自然風景 | `taiwan` | 不出現特定建築名稱文字、招牌 |
| 節慶專用 | `festival` | |
| 水墨及藝術 | `ink` | |
| 生活療癒 | `life` | |
| 傳統吉祥 | `lucky` | 可做圖片版，會和程式繪製版並存 |
| 原創可愛角色 | `cute` | 只做原創角色，不可近似知名角色 |

**流水號規則**
- 同一主題的第二張接著編號，例如 Vol.01 已有 `flower-rose-01`，下一張就是 `flower-rose-02`。
- 代號一經使用不可重複使用，退件或刪除的代號保留作廢。
- 已用代號清單（Vol.01）：flower-rose-01、flower-lotus-01、flower-sunflower-01、flower-sakura-01、taiwan-alishan-01、taiwan-sunrise-01、taiwan-ricefield-01、taiwan-trail-01、festival-cny-01、festival-midautumn-01、festival-dragonboat-01、festival-mother-01、festival-chongyang-01、festival-xmas-01、ink-landscape-01、ink-bamboo-01、ink-plum-01、life-tea-01、life-coffee-01、life-window-01

---

## 三、App 正式主題代號（`themes` 只能使用下表）

| 代號 | 中文 | 群組 | 代號 | 中文 | 群組 |
|---|---|---|---|---|---|
| `morning` | 早安 | 每日問候 | `wisdom` | 人生智慧 | 日常祝福 |
| `noon` | 午安 | 每日問候 | `newyear` | 新年快樂 | 節日 |
| `night` | 晚安 | 每日問候 | `cny` | 春節 | 節日 |
| `niceday` | 美好的一天 | 每日問候 | `lantern` | 元宵節 | 節日 |
| `weekend` | 週末愉快 | 每日問候 | `qingming` | 清明節 | 節日 |
| `health` | 平安健康 | 日常祝福 | `dragonboat` | 端午節 | 節日 |
| `happy` | 幸福快樂 | 日常祝福 | `midautumn` | 中秋節 | 節日 |
| `thanks` | 感恩有你 | 日常祝福 | `chongyang` | 重陽節 | 節日 |
| `wish` | 心想事成 | 日常祝福 | `winter` | 冬至 | 節日 |
| `wealth` | 財運亨通 | 日常祝福 | `mother` | 母親節 | 節日 |
| `cheer` | 加油打氣 | 日常祝福 | `father` | 父親節 | 節日 |
| `birthday` | 生日快樂 | 日常祝福 | `xmas` | 聖誕節 | 節日 |
| `care` | 關心朋友 | 日常祝福 | `valentine` | 情人節 | 節日 |
| `weather` | 天氣與生活關懷 | 日常祝福 | | | |
| `funny` | 幽默問候 | 日常祝福 | | | |

- 每張圖填 1～6 個主題，第一個放**最適合**的主題，快速製圖會優先使用。
- 星期一到星期日（`wd1`～`wd7`）不需要填，App 會用 `morning` 的底圖。
- **V1.0 舊代號不可再用**：`good_day`→`niceday`、`encouragement`→`cheer`、`new_year`→`newyear`、`gratitude`→`thanks`、`fortune`→`wealth`、`christmas`→`xmas`、`winter_solstice`→`winter`。

**目前底圖較少的主題**（Vol.02 起優先補齊）：
`night`、`weekend`、`wish`、`funny`、`lantern`、`qingming`、`valentine`、`father`、`birthday`、`weather`

---

## 四、圖片規格

| 項目 | 規格 |
|---|---|
| 比例 | 1:1 正方形 |
| 交付尺寸 | 2048×2048（最低 1536×1536） |
| 原生解析度 | 盡量使用生成工具可輸出的最大尺寸，**最低 1024**；放大方式（如 Lanczos）要寫在 manifest |
| 格式 | PNG（或品質 90 以上的 JPG），sRGB，不可有透明區 |
| 主角位置 | 主角放在畫面中央約 60% 範圍內 |
| 禁止 | 任何文字、數字、浮水印、簽名、Logo；真人臉孔；品牌商標；知名卡通角色；特定建築的名稱招牌 |
| 選配 | `-tall` 直式版 1152×2048，檔名例：`flower-rose-01-tall.png` |

---

## 五、manifest.json 格式

### 最上層

```json
{
  "project": "RRHT-ASSETS-VOL02",
  "schema_version": "1.1",
  "date": "2026-12-15",
  "spec": "日日好圖底圖生產規格 V1.1",
  "planned": 20,
  "approved": 20,
  "assets": [ … ]
}
```

### 每一張（`assets` 的一筆）

```json
{
  "id": "flower-orchid-01",
  "category": "flower",
  "title": "白色蝴蝶蘭",
  "tags": ["蝴蝶蘭", "白", "淡紫", "柔光"],
  "themes": ["morning", "health", "thanks"],
  "season": "all",
  "tone": "light",
  "ink": "#3E2E4F",
  "focal": { "x": 0.50, "y": 0.62 },
  "safe": [{ "x": 0.08, "y": 0.05, "w": 0.84, "h": 0.26, "pos": "top" }],
  "files": { "full": "full/flower-orchid-01.webp", "thumb": "thumb/flower-orchid-01.webp", "tall": null },
  "source": {
    "type": "ai-generated",
    "tool": "OpenAI ChatGPT Work",
    "creator": "Nea",
    "created": "2026-12-15",
    "batch": "RRHT-ASSETS-VOL02"
  },
  "license": { … 見第八節 … },
  "review": "approved",
  "production": {
    "style": "精緻微距花卉攝影",
    "qc": { "score": 94, "notes": "…" },
    "upscaled": true,
    "resize_method": "Lanczos",
    "delivery": { "path": "images/flower/flower-orchid-01.png", "format": "PNG", "width": 2048, "height": 2048, "bytes": 0, "sha256": "…" },
    "original": { "path": "originals/flower-orchid-01.png", "format": "PNG", "width": 1254, "height": 1254, "bytes": 0, "sha256": "…" }
  }
}
```

| 欄位 | 規則 |
|---|---|
| `id` | 等於檔名主檔名；以 `category` 開頭 |
| `title` | 繁體中文 2～8 字，會顯示在 App 選單 |
| `tags` | 3～6 個中文詞，用於搜尋 |
| `themes` | 只能用第三節代號 |
| `season` | `all`／`spring`／`summer`／`autumn`／`winter` |
| `tone` | `light`（安全區是淺色）／`dark`（安全區是深色），以**安全區**的亮度判斷，不是整張圖 |
| `ink` | 建議文字顏色，`#RRGGBB` 大寫 |
| `focal` | 主角中心點，0～1，左上角為 (0,0) |
| `safe` | 可以放字的區域，0～1；`pos` 只能 `top`／`middle`／`bottom`；可以有多個，第一個最優先 |
| `files` | 固定寫 `full/<id>.webp`、`thumb/<id>.webp`；有直式版時 `tall` 寫 `tall/<id>.webp`，否則 `null` |
| `review` | `approved`（通過驗收）／`draft`（測試）／`rejected`（退件，保留代號） |
| `production` | App 不讀取，只做歸檔和追溯；可以再擴充（例如生成次數、裁切模擬），但上表列出的子欄位要有 |

---

## 六、文字安全區與各比例裁切

### 安全區規格

- 預設把畫面**上方約 1/4～1/3** 留成乾淨、顏色單純的區域，例如天空、牆面、紙面；也可以留在下方。
- `safe` 建議：
  - 寬度 `w` ≥ 0.60
  - 高度 `h` ≥ 0.22（低於 0.18 會在驗收時警告，因為長句會縮字）
  - 安全區左右要大致**對稱於畫面中線**
- 文字顏色與安全區平均色的對比：
  - ≥ 4.5:1 合格
  - 3.0～4.5 警告
  - < 3.0 不合格
- 安全區雜亂度（亮度標準差）：
  - ≤ 20 合格
  - 20～28 警告
  - > 28 不合格
- 安全區顏色盡量單純。16:9 時，App 會用這區的平均色做文字色帶。

### 各比例裁切（App 的實際算法）

App 以 `focal` 為中心做「填滿裁切」，裁切窗不會超出畫面：

| 輸出比例 | 輸出尺寸 | 從正方形保留的範圍 | App 排版方式 | 製作注意 |
|---|---|---|---|---|
| 1:1 | 1080×1080 | 全部 | 照安全區放字 | — |
| 9:16 | 1080×1920 | 寬 56%、高 100% | 照安全區放字 | 安全區中間 56% 寬的部分要乾淨；保留 ≥ 50% 才合格 |
| 2:3 | 1080×1620 | 寬 67%、高 100% | 照安全區放字 | 同上 |
| 16:9 | 1920×1080 | 寬 100%、高 56% | **自動改成左右分欄**：整張圖放一側，另一側放同色系文字色帶 | 不需要為 16:9 另外留白；主角在左或右不影響 |

- 9:16 會把左右兩側各裁掉約 22%，**主角和安全區不要貼近左右邊緣**。
- `focal.x` 偏離 0.5 時，裁切窗會跟著移動，安全區也要跟著主角的位置安排。
- 有 `-tall` 直式版時，9:16 和 2:3 優先使用直式版，不裁切。

---

## 七、WebP 轉檔及縮圖（由開發端執行，製作端不用做）

| 項目 | 大圖 full | 縮圖 thumb | 直式 tall（選配） |
|---|---|---|---|
| 來源 | 交付圖 | 交付圖 | `-tall` 交付圖 |
| 尺寸 | 1440×1440 | 320×320 | 810×1440 |
| 縮放 | Lanczos | Lanczos | Lanczos |
| 格式 | WebP 品質 80、method 6 | WebP 品質 70、method 6 | WebP 品質 80 |
| 容量參考 | 平均約 120 KB；> 400 KB 警告 | 平均約 8 KB；> 30 KB 警告 | — |

- 容量目標：APK 維持在 50 MB 以內，但**不為了容量降低畫質或文字可讀性**；底圖庫長期目標 100～150 張。
- 原始 PNG、originals、提示詞只歸檔在 Google Drive，不放進 GitHub 或 APK。

---

## 八、AI 生成素材授權紀錄

```json
"license": {
  "status": "ai_generated_authorized",
  "confirmed_by": "Nea",
  "confirmed": "2026-12-15",
  "scope": ["app-bundled", "offline", "crop-convert-composite", "user-export-share", "public-release", "commercial"],
  "exclusive": false,
  "note": "作者規劃需求並以 OpenAI ChatGPT Work 自行生成，同意用於日日好圖 App；AI 生成素材，不宣稱具有排他性著作權。"
}
```

| `status` | 意義 | 會不會放進 App |
|---|---|---|
| `ai_generated_authorized` | 作者以 AI 自行生成，且已確認使用範圍 | 會 |
| `owned` | 作者自己拍攝或繪製 | 會 |
| `licensed` | 取得第三方書面授權，`note` 寫授權條款 | 會 |
| `pending` | 尚未確認 | **不會** |

| `scope` 值 | 意義 |
|---|---|
| `app-bundled` | App 內建底圖 |
| `offline` | 離線使用 |
| `crop-convert-composite` | 裁切、轉檔、縮圖及文字合成 |
| `user-export-share` | 使用者製作、儲存及分享（含 LINE） |
| `public-release` | App 公開發布 |
| `commercial` | 商業使用 |

**規則**
- AI 生成素材的 `exclusive` 一律為 `false`，不宣稱具有排他性著作權。
- `confirmed` 是作者確認授權的日期，不是生成日期（生成日期寫在 `source.created`）。
- 製作端在作者確認前，請填 `pending`；作者確認後再改，不可預先填 `ai_generated_authorized`。
- 不收錄來源不明的網路圖片，也不用網路圖片做「參考圖生圖」。

---

## 九、自動化驗收標準（check_batch.py）

用法：`python3 check_batch.py <素材包根目錄> --convert <暫存資料夾>`

### FAIL（不合格，不可交付）

| 類別 | 條件 |
|---|---|
| 命名 | `id` 不符合命名規則、重複，或和 `category` 不一致 |
| 欄位 | 缺少第五節必要欄位；`tone`、`ink`、`safe.pos`、`review`、`files` 格式錯誤 |
| 主題 | `themes` 出現第三節以外的代號 |
| 檔案 | 交付圖或原生圖不存在；SHA-256 或位元組數與 manifest 不符 |
| 尺寸 | 不是正方形；交付圖 < 1536；原生圖 < 1024；有透明區 |
| 可讀性 | 文字對比 < 3.0；安全區雜亂度 > 28 |
| 裁切 | 9:16 或 2:3 的安全區保留 < 50% |
| 授權 | `status` 不在允許值；`ai_generated_authorized` 缺少確認欄位、`scope` 有未定義值，或 `exclusive` 不是 `false` |
| QC | 標 `approved` 但 QC 分數 < 85 |

### WARN（可交付，但要在 QC-REPORT 說明原因）

- 交付圖不是 2048
- 文字對比 3.0～4.5
- 雜亂度 20～28
- `tone` 與安全區亮度不一致
- 安全區太小
- 9:16 或 2:3 保留 50～65%
- 授權仍是 `pending`
- WebP 超過容量參考
- `themes` 超過 6 個

### 人工驗收（工具無法判斷）

- 畫面上沒有任何文字、數字、浮水印、Logo、真人臉、品牌、知名角色。請放大到 100% 檢查燈籠、包裝、招牌等容易藏字的位置。
- 主題一看就懂，且與 `themes` 相符。
- 與既有素材的構圖、視角、媒材、色彩有明顯差異。

### 開發端整合時另外測試

- 每張圖 × 4 種比例 × 6 種語言（繁中、台語、英文、日文、韓文、中英雙語），句子取自 App 正式語料。
- 合格條件：文字不溢出；一般句字級 ≥ 短邊的 4.5%。
- 台語特殊漢字（例如 𠢕）以內建字型顯示及匯出，不可替換成其他字。

---

## 十、交付前檢查清單

- [ ] `check_batch.py` 結果為「合格」，輸出存成 `docs/CHECK-RESULT.txt`
- [ ] 每個 WARN 都在 QC-REPORT 說明
- [ ] `themes` 使用 App 代號，第一個是最適合的主題
- [ ] 安全區已目視確認，並填好座標
- [ ] 授權狀態依作者實際確認填寫
- [ ] contact-sheet 已附上
- [ ] 原始素材已歸檔到 Google Drive 指定資料夾，Notion 已建立連結

---

## 變更紀錄

**V1.1（2026-11-30）**
- `themes` 改為只用 App 代號，廢除 7 個舊代號。
- `source` 新增 `batch`。
- `license` 新增 `ai_generated_authorized` 狀態，以及 `confirmed_by`、`confirmed`、`scope`、`exclusive`。
- `safe.pos` 限定為 `top`／`middle`／`bottom`。
- 明訂 16:9 自動左右分欄，不用另外留白。
- 新增原生解析度最低 1024、自動化驗收標準和 `check_batch.py`。

**V1.0（2026-11-30）** ASSETS.md 初版；Vol.01 依此生產。
