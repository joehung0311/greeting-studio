# 白話實驗室共用語料格式（baihua-lang-corpus/1.0）

貼圖工作室（sticker-studio）與長輩圖工作室（greeting-studio）共用的台語、金門話語料。**一份資料、兩個 App 各取所需**：

- 長輩圖工作室：讀取每筆的 `greeting`（主題、風格）
- 貼圖工作室：讀取每筆的 `sticker`（情境分類、諧音、台華混搭、方言差資料）；可用 `tools/shared_to_sticker.py` 還原成貼圖工作室原本的 `data/taigi.json`、`data/kinmen.json`（已測試：還原結果與 sticker-studio v1.4.1 原檔逐欄位一致）

## 檔案

| 檔案 | 內容 |
|---|---|
| `taigi.json` | 台語 262 筆（貼圖工作室 151＋辭典詞目補充 6＋長輩圖 V1.0.1 撰寫 105） |
| `kinmen.json` | 金門話 94 筆（貼圖工作室 81＋教育部方言差補充 13），全部是單詞 |
| `build-report.json` | 建置報告：重新查核結果、移除與去重清單、各來源筆數 |

## 一筆資料的欄位

```json
{
  "id": "t075",
  "lang": "taigi",
  "text": "多謝",
  "zh": "謝謝",
  "tl": "to-siā",
  "check": "headword",
  "origin": "sticker-studio v1.4.1（commit deeea0e）",
  "source": { "name": "教育部臺灣台語常用詞辭典", "url": "https://sutian.moe.edu.tw/", "dataset": "g0v/moedict-data-twblg dict-twblg.json（CC BY-ND 3.0 TW）" },
  "sticker": { "cat": "c09" },
  "greeting": { "themes": ["thanks", "mother", "father"], "style": "w" }
}
```

| 欄位 | 必填 | 說明 |
|---|---|---|
| `id` | ✅ | 唯一代號。貼圖工作室原有的保留原號（t001、km001）；長輩圖新增 tg、tx、kmx 開頭。**不要重複使用舊號**（收藏靠它辨認） |
| `lang` | ✅ | `taigi`／`kinmen` |
| `text` | ✅ | 正字（台語依教育部推薦用字；金門話為方言差調查的金門說法） |
| `zh` | ✅ | 華語意思（只顯示在畫面上，不放進圖片） |
| `tl` | 選填 | 臺羅。只在有辭典來源時填；金門話為金門腔讀音 |
| `check` | ✅ | 查核層級，見下表。**不可自行升級** |
| `autoCheck` | 選填 | 待覆核句以原方法自動比對的結果，只供覆核者參考，不代表已確認 |
| `unit` | 選填 | `word` 表示單詞（金門話全部是單詞） |
| `origin` | ✅ | 這筆資料是哪個 App、哪個版本建立的 |
| `source` | ✅ | 參考來源；方言差資料含 `code`（方言差編碼） |
| `sticker` | 選填 | 貼圖工作室專用欄位（原樣保留） |
| `greeting` | 選填 | 長輩圖工作室用途；`null` 表示不適合長輩圖 |
| `note` | 選填 | 補充說明 |

### 查核層級 `check`

| 值 | 意思 | 長輩圖會自動推薦？ |
|---|---|---|
| `headword` | 整句（詞）就是辭典詞目或俗諺條目 | ✅ |
| `example` | 整句見於辭典例句 | ✅（只收本身就是問候或祝福的短句） |
| `words` | 每個詞都是辭典詞目，整句是常用口語組合（貼圖工作室原方法：自動斷詞比對） | ✅ |
| `dialect` | 教育部詞彙方言差調查（金門點）的說法 | ✅ |
| `manual` | 含辭典未收字詞，人工確認 | 未用於長輩圖 |
| `pending` | 開發者撰寫，尚未經母語者覆核 | ❌ 只能使用者自己點選 |

## 規則

1. `check` 只能依原方法重新查核後填寫，不能因為「看起來沒問題」就升級。`pending` 要經母語者或教師確認後才改。
2. 辭典裡的一般例句（例如「代誌做了真順序。」）不當作祝福語；只收俗諺詞目，或本身就是問候、祝福的例句。
3. 金門話不得放入一般台語句子；新增時必須在教育部方言差資料或其他可查核的正式來源找得到，並在 `source.code` 註明。
4. 避免 Unicode 擴充 B 區罕用字（如「𠢕」）；收錄時在 `note` 說明。長輩圖工作室會偵測手機缺字並建議改用異用字。

## 重新產生

```bash
python3 tools/build_shared_corpus.py <sticker-studio 資料夾> <moedict-data-twblg 資料夾> <V1.0.1 台語匯出 JSON>
python3 tools/shared_to_sticker.py /tmp/out <sticker-studio>/data   # 還原並比對貼圖工作室格式
```
