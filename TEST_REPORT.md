# v1.0-preview 測試報告
- `npm test`: 21/21 通過（原 v0.1 16 項與新增 5 項核心測試）。
- `python tests/static.py`: 13 個靜態 URL 與 MIME、子路徑通過。
- JavaScript 主程式、Worker、生命模組語法檢查通過。
- Browser E2E: BLOCKED，環境沒有 Playwright 對應 Chromium executable；未確認實際 UI、IndexedDB、FPS 或部署。
- 新增核心測試涵蓋 Seed、11 種族、人口限制、建國、繼承、科技前置、雙向外交、存檔、100 日模擬與神力。
- 未驗收：完整戰鬥、災害差異、經濟平衡、1024 地圖壓測、跨海尋路及完整美術。

## preview-fix1
- npm test: 21/21, including real worker spawn, climate settings, protocol and invalid action checks.
- Static runtime URLs: 13/13.
- Browser E2E attempted but compatible Chromium unavailable. Live user deployment not inspected; stale mixed modules are a hypothesis, not a confirmed cause.

## v1.0 Visual Update 2（2026-12-04）
- `npm test`: 30/30，原 21 個測試保留、新增 9 個（插值、A*、資源耗盡、王國序號、建築支付、160 日自然採集及建設、氣候及存檔、低體力龍族、固定 tick 確定性）。Worker 測試新增真實 resource/weather 指令。
- `python tests/static.py`: 22/22，含 3 張 PNG atlas 實際 HTTP、PNG 尺寸、MIME、GitHub Pages 子路徑。
- `node --check`：src/data 內 JavaScript 全數通過。
- Browser：Playwright 預設 Chromium 缺失；指定 /usr/bin/chromium 啟動成功但本機頁面被 ERR_BLOCKED_BY_ADMINISTRATOR 封鎖。未完成 UI、動畫實際畫面、IndexedDB 和 FPS 驗收。增補 browser.py 的圖示、生成、資源、降雨、建國操作流程，CI 尚未執行。
- 原規格保留。尚未實測使用者網站；尚未通過完整 v1.0 驗收。

## Visual3 regression (2026-12-05)
- Original Visual2 with the new UI smoke test: FAIL reproduced `Cannot read properties of undefined (reading 'length')` at amountAt -> drawLife -> frame, with frame invoked before first Worker message.
- Visual3: `npm test` 31/31 PASS, including actual main module, worker_threads adapter for browser Worker, minimal DOM/Canvas adapter, pre-world animation frame, brush, terrain draw commands, random world creation and latest inspection. This is not a real browser pixel test.
- `python tests/static.py`: PASS 22 static runtime URLs and three sprite atlases.
- Browser test includes actual Canvas pixel assertion, but local Playwright Chromium executable is missing; real-browser acceptance NOT RUN. GitHub Pages not deployed from this environment.

## War preview — 2026-12-05

- `npm test`：32/32 通過。包含居民撤離後仍阻擋占領、近戰追擊、存檔中的投射物、停戰取消傷害、地形掩蔽、武器製造及居民探索。
- `python3 tests/static.py`：22 個靜態 URL 通過。
- Chromium 端對端測試通過。驗證地圖畫出長弓與脈衝槍特效、事件列記錄具名擊敗與城市易主，並確認住宅、議事廳、鐵匠鋪圖形各異。

## Visual + War 合併驗證
- `npm test`：42/42 通過。
- `python3 tests/static.py`：33 個靜態 URL 與 3 張圖集通過。
- `CHROMIUM_PATH=/usr/bin/chromium python3 tests/browser.py`：通過。涵蓋 Visual3 素材、氣候、生成、存檔，及戰爭版長弓／能量彈道、擊敗事件與駐守占領。
