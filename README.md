# God Simulator — v1.0 Visual Update 2

原創像素文明沙盒。以原有 preview-fix1 為底，修復瞬間跳格、純文字工具列、不可見資源及國家名稱；此為可玩整合預覽，非完整 v1.0 全規格驗收。

## 快速遊玩
- `python -m http.server 8000`，瀏覽 `http://localhost:8000/`；不要直接開 file:// 的 index.html。
- 建立 128 或 256 隨機地形世界，放大到看清人物。或建立空白世界，畫平原、森林、山脈、河道。
- 在種族工具選擇生物圖示與生成數量，於合法地面放置。至少 5 個同族自由個體接近才建立國家；開始時間才能發展。
- 資源工具可放置木材、石頭、鐵礦等，筆刷範圍影響資源點。森林和平原自帶部分木材、山地和部分陸地含石材／礦物。用觀察工具看地格資源；點個體看工作、目標、裝備並可定位／追蹤。
- 1×、2×、5×、10×；生物使用固定八方向格點 A*，畫面在座標間插值。遠景省略細節，放大後可看精靈圖。領土圖層預設開啟，按右側領土切換。
- 氣候工具可放置降雨、降雪、升溫、降溫、雷雨，世界設定可開關自然災害。災害仍然可手動放置。
- 原始至未來科技、魔法、軍隊、船隻、載具等已有簡化機制，仍非完整平衡與功能驗收。

## GitHub Pages 部署
將本資料夾**內的全部檔案與資料夾**上傳原 repository 根目錄；`index.html` 與 `assets/`, `src/`, `data/`, `styles/` 必須同層。可使用 Settings → Pages → Deploy from a branch → main / root，或 GitHub Actions（工作流程包含資產目錄，驗收通過才發布）。無外部 CDN、無後端、無需 npm install 運行。左上角應顯示 `v1.0 visual2`。舊網站更新前先匯出 JSON，再強制重新整理。

## 素材與存檔
`assets/creatures.png` 34×12 格、`icons.png` 70 格、`objects.png` 21 格，均為原創程式繪製像素素材。`tools/make_art.py` 可透過 Pillow 離線重新生成，遊戲執行不需 Python 或 Pillow。素材不是 WorldBox 官方資產。精靈圖是初版像素美術、共用部分動作骨架，沒有全時代換裝。

相容既有 schemaVersion 1 及 v0.1 地圖，舊國家沒有分種族序號時會遷移為「種族王國N」，舊城市只有建築計數時補上中心建築視覺資料。原有資料未做清除；建議匯出備份，完整瀏覽器 IndexedDB 回歸尚未完成。

## 測試與已知限制
`npm test`、`python tests/static.py`、`CHROMIUM_PATH=/usr/bin/chromium python tests/browser.py`（需 Playwright）。此版核心 30 項、22 個靜態路徑已通過；實際瀏覽器本機 HTTP 被管理政策封鎖，未驗證完整 UI、FPS 或正式部署。詳細見 TEST_REPORT.md、ROADMAP.md；不以功能存在取代完整驗收。

### Visual3 hotfix
Upload all files including `assets/`, `src/`, `data/`, `styles/`, and `index.html`. Verify header `v1.0 visual3`, then hard-refresh. Map status should show engine ready. Empty world starts deep ocean by design; painting grass or creating a random terrain world should change the canvas. If not, capture the persistent engine state and browser console. Back up existing JSON saves before updating. No save schema changes.

### Visual + War
整合版左上角顯示 `v1.0 visual-war`。保留 Visual3 的素材、氣候與地面／船隻移動，加入逐人追擊、可見彈道及清除守軍後的駐守占領。選擇觀察工具可查看交戰目標與建築名稱。
