# CHANGELOG

## 0.1.0 — 2026-12-04

- 首次實作：原生 ES Modules、Canvas 2D、單一 Worker、四種尺寸深海世界、固定時間步長。
- 12種地形、圓方筆刷、升降、河道、地圖裁切、鏡頭、復原與地形資訊。
- 基礎中英文介面、3個手動存檔及 AUTO、JSON 匯入匯出（schema 1）。
- 增加核心/Worker/HTTP/瀏覽器測試、GitHub Actions Pages 工作流程及專案文件。
- 實測：16項 Node 測試通過，11個靜態 runtime URL 可載入且 MIME 正確，JS 語法檢查通過。Chromium E2E BLOCKED：ERR_BLOCKED_BY_ADMINISTRATOR。尚未部署、未測實際 FPS。
- 保留兩份產品/代理規格原文；DRAFT 技術選擇與未驗證項目記載於 ARCHITECTURE、ROADMAP、TEST_REPORT。

## v1.0-preview
- 加入隨機地圖及預覽、11 智慧種族、動物、天賦、簡化自主移動、建國、君主繼承、人口及資源、科技、外交、占領、災害與神力工具、歷史面板、世界存檔擴充。
- 保留 v0.1 原始規格，未達完整驗收；參見 ROADMAP.md、TEST_REPORT.md。

## v1.0-preview-fix1
- Version all local JS/CSS URLs and check worker protocol before enabling map actions.
- Include unknown command/action names in errors.
- Worker transport regression covers spawn and climate settings; 21/21 tests and 13 static URLs pass.
- Live deployment and browser E2E remain unverified.
