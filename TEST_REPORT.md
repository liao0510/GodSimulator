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
