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

## Life preview — 2026-12-04

- `npm test`：27/27 通過。新增可達採集路徑、禁止斜穿、再生/礦物耗盡、建築與武器、存檔續跑和遷移、王國編號及 10× 插值測試。
- `python3 tests/static.py`：19 個靜態 URL 的 MIME 與專案子路徑均通過。
- `CHROMIUM_PATH=/usr/bin/chromium python3 tests/browser.py`：四種尺寸、筆刷及復原、相機、速度、IndexedDB、JSON 匯入匯出全部通過。生命預覽涵蓋 34 種像素圖、圖示選單、礦點放置、10× 地面生物繪圖更新、建國、施工、領土顯示、首都定位及雙語操作。
- 雲機短測：Debian 13、AMD EPYC 9V74、headless Chromium 156.0.8078.79、1440×900、256² 完整世界（Seed `world`），每段 5 秒。1×（95 生物）與 10×（108 生物）各記錄 301 個畫面間隔，平均都是 16.67 ms，p95 分別為 16.7 ms、16.8 ms，實際倍率分別為 1.0×、10.0×。
- 完整壓測矩陣、軍事/災害驗收與真實 Pages 部署待驗證。

## War preview — 2026-12-05

- `npm test`：32/32 通過。包含居民撤離後仍阻擋占領、近戰追擊、存檔中的投射物、停戰取消傷害、地形掩蔽、武器製造及居民探索。
- `python3 tests/static.py`：22 個靜態 URL 通過。
- Chromium 端對端測試通過。驗證地圖畫出長弓與脈衝槍特效、事件列記錄具名擊敗與城市易主，並確認住宅、議事廳、鐵匠鋪圖形各異。
