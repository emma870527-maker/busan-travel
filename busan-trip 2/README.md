# 釜山跨年 9 天

2026/12/24～2027/1/1 釜山自由行的行程、地圖、必吃必買、記帳與必帶物品清單。純 HTML／CSS／JavaScript，不用安裝或編譯。

## 放上 GitHub Pages

1. 在 GitHub 建立新的 repository。
2. 選 **Add file → Upload files**，把這個資料夾裡的所有檔案拖進去，按 **Commit changes**。`index.html` 要在最外層。
3. 到 **Settings → Pages**，Source 選 **Deploy from a branch**，Branch 選 `main`、資料夾選 `/ (root)`，按 **Save**。
4. 等幾分鐘，網址會是 `https://你的帳號.github.io/repository名稱/`。

## 檔案

| 檔案 | 用途 |
|---|---|
| `index.html` | 頁面結構與樣式 |
| `data.js` | 行程、店家、PASS、必帶物品預設清單，改內容改這裡 |
| `app.js` | 操作邏輯 |
| `store.js` | 資料儲存（瀏覽器 localStorage） |
| `map.js` | 釜山行政區輪廓 |
| `img/` | 插圖，整個資料夾都要上傳 |

## 資料存在哪裡

- 記帳、打勾、必帶物品和旅伴名稱只存在使用者自己的瀏覽器，不會上傳，也不會在裝置之間同步。
- 到「資訊」頁可以匯出、匯入備份檔。
- **不要把備份檔 `busan-backup*.json` 上傳到 repository**，裡面有個人帳目。

## 資料來源

行政區輪廓：[southkorea/southkorea-maps](https://github.com/southkorea/southkorea-maps)（KOSTAT 2018）。字型：Noto Sans TC、LXGW WenKai TC、Marcellus（Google Fonts）。插圖取自「BU想SAN班」旅遊小書，designed by Angel。
