# 天馬行空

各種天馬行空的測試與作品。

網站：https://hiimfish.github.io/tianma-xingkong/

## 結構

```
tianma-xingkong/
├── index.html        ← 作品目錄頁（自動讀取 projects.json）
├── projects.json     ← 作品清單
├── template/         ← 新作品的起始範本
│   └── index.html
└── 你的作品/
    ├── index.html
    └── assets/       ← 圖片、音效等（可選）
```

每個資料夾就是一個作品，網址是 `https://hiimfish.github.io/tianma-xingkong/資料夾名稱/`。

## 新增一個作品

1. 複製 `template/` 資料夾，改成英文小寫加連字號的名稱，例如 `mars-papercraft/`。
2. 把作品放進那個資料夾的 `index.html`。
3. 在 `projects.json` 加一筆：

```json
[
  {
    "slug": "mars-papercraft",
    "title": "紙模型火星基地",
    "description": "紙質模型做的火星穹頂，以及會彈出來的火星探測車",
    "date": "2026-12-07",
    "tags": ["papercraft", "three.js"],
    "emoji": "🪐",
    "cover": "cover.png"
  }
]
```

- `slug`：資料夾名稱（必填）
- `cover`：放在該作品資料夾裡的封面圖檔名（可選；沒有的話顯示 `emoji`）
- 目錄頁會依 `date` 由新到舊排序，並可用 `tags` 篩選

## 注意

- 檔案路徑一律用相對路徑（`./assets/x.png`），不要用 `/assets/x.png`。
- 資料夾名稱用英文小寫、數字、連字號，避免中文與空白，網址比較乾淨。
- 只能放靜態檔案（HTML / CSS / JS / 圖片 / 音效），沒有後端。
- 整個網站上限約 1 GB；大型影片建議放到別處再嵌入。
