# God Simulator · 創世紀 v0.1.0

原創 2D 像素上帝沙盒。這是第一階段的可操作地圖編輯與時間引擎，不是完整文明模擬。規格以 `GAME_DESIGN.md`、`AGENTS.md` 為準，進度請見 `ROADMAP.md`。

## 本機啟動

解壓後在本資料夾開啟終端機：

```sh
python3 -m http.server 8000
```

Windows 可用 `py -m http.server 8000`。瀏覽器開啟 `http://localhost:8000/`。不需要 npm install、建置、API 或後端。不要雙擊 index.html（ES Modules 和 Worker 需要 HTTP）。

## GitHub Pages

1. 建立 GitHub repository，將本資料夾內所有檔案（包含 `.github/`）上傳至 `main` 分支根目錄，不要把整個 GodSimulator 資料夾再包在根目錄下。
2. Settings → Pages → Build and deployment → Source → GitHub Actions。
3. Actions 中執行 `Verify and deploy v0.1`（main push 亦會觸發）。工作流程先跑核心測試、靜態路徑檢查、Chromium E2E；通過才上傳純靜態 artifact 並部署。
4. 成功後由 Pages 設定顯示正式網址，通常為 `https://<username>.github.io/<repository>/`。尚未在此交付環境實際發布。

若改採分支發布，選 main / root 也能提供靜態檔案，但會繞過自動驗收門檻；建議使用上方 Actions。

## 操作

- 新世界：128、256（預設）、512、1024 正方格；全部深海、暫停。新建會替換目前世界，請先保存。
- 12 種地形，1–64 格圓形/方形筆刷，左鍵點擊或拖曳；升高/降低每次 25 m；河道為靜態淡水地形，不進行水流物理計算。
- 中鍵拖曳、WASD 移動；滾輪游標中心縮放；全圖按鈕重置視角。右鍵/Esc 切回觀察工具。
- 空白鍵暫停/恢復，+/- 變更速度，[/] 調筆刷。暫停時 Ctrl+Z 或復原按鈕可撤銷最近一筆地形編輯（最多20筆）；恢復時間清除復原記錄。
- 存檔：三個手動欄位及 AUTO，每5分鐘嘗試保存；Ctrl+S 保存目前選擇欄位。支援 JSON 匯出匯入；讀檔從暫停開始，不補算離線時間。不同網域或清除站點資料可能失去本機存檔，請保留 JSON 備份。
- EN / 中文切換；左右面板可收合。未完成的工具列分類明確禁用。

## 測試

```sh
npm test
python3 tests/static.py
```

瀏覽器測試另需 Python Playwright 與 Chromium：`pip install playwright==1.51.0`、`python -m playwright install chromium`，設定環境變數 `CI=1` 使用 Playwright 安裝的瀏覽器，或設定 `CHROMIUM_PATH` 指向自己的 Chromium，執行 `python tests/browser.py`。測試使用本機 HTTP 子路徑。

實際結果及限制見 `TEST_REPORT.md`。本版沒有生物，人口與國家數固定為真實空世界的0；隨機地形、區域氣候、生物、文明、戰爭及其他完整遊戲功能依路線逐步實作。
