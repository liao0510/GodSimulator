# God Simulator v1.0-preview
以原始 v0.1 為基礎擴充的整合預覽版；不是已通過全部驗收的 v1.0。

## 啟動
解壓後在 index.html 所在目錄執行 `python -m http.server 8000`，開啟 http://localhost:8000 。不需要 npm install。

## 操作
新世界選空白、隨機地形或完整世界，設定 Seed 等參數並預覽。種族或動物工具選擇種類、數量，點擊適合地形；按 1× 或 10× 開始模擬。建議先用 128 或 256 地圖與少量生物。觀察工具可點擊個體、城市；外交工具可開戰、和平或結盟。存檔支援 IndexedDB 及 JSON，舊版 v0.1 地圖可以匯入。

## GitHub Pages
將解壓後全部檔案置於 repository 根目錄。Settings → Pages 可選 Deploy from a branch / main / root 以自行預覽（繞過 CI 驗收）；正式發布建議 GitHub Actions，內含測試門檻。未在真實 GitHub 帳號發布。

## 測試
`npm test`、`python tests/static.py`、安裝 Playwright/Chromium 後 `python tests/browser.py`。參閱 TEST_REPORT.md 與 ROADMAP.md。現有瀏覽器測試未涵蓋新增所有操作。無外部運行服務依賴。

### 更新 preview-fix1
先匯出 JSON 備份，再完整覆蓋 repository 的 index.html、src、data、styles 等檔案。確認 Pages 部署成功，左上角顯示 v1.0 preview-fix1。若仍出錯，提供公開網址及 Console 訊息。版本化 URL 必須在下次發布時同步更新。

### Life preview
使用「完整世界」可以直接生成地形和生物，按 1× 至 10× 開始觀察。滾輪放大可看清動作及建築。底部「資源」可放置樹木或礦點，滑鼠點擊所選格可看資源存量。王國成立後會出現在左側，點名稱可定位首都。右側「領土」可加強國界著色，點城市可查看施工狀態與國庫。
