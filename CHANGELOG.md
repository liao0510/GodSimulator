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

## v1.0 Visual Update 2
- 34 種生物 408 格精靈圖、70 格工具圖示、21 格物件及建築／載具精靈圖；本機素材與原始生成腳本。
- 25–40 ms 間隔運動快照（依 Worker 排程）、可視座標插值、錯開移動、8px 地形微紋理、局部有預算 A*。不變更邏輯格點尺寸及遊戲時間規則。
- 資源可見、可放置、可採集與耗盡；共享資源模型、農田再生、建築實體、固定裝備配方及進階礦物、基本研究成本與角色。
- 依種族命名王國、領土半透明覆蓋／名稱、舊國家序號遷移。領土目前為城市距離及地形推導的視覺範圍，非完整領土戰略引擎。
- 新增區域氣候工具、災害差異效果、初步動物馴化、巨龍降落保留體力、軍團任務及付費製造的地面／海上載具、英雄稱號、部分魔法效果。
- Worker/UI/cache 版本統一為 20261204-visual2，新增資產部署、核心測試與瀏覽器回歸腳本。
- 尚未完成全部 MUST 的完整驗收；不得標記正式 v1.0 完成。

## v1.0 Visual3 — map startup regression fix
- Reproduced Visual2 failure when the first animation frame precedes the first Worker world message: amountAt reads undefined terrain.length, aborting the frame loop. Guard world readiness and queue subsequent animation frames before rendering; isolate overlay failures.
- Keep latest requested tile coordinates for asynchronous inspection; stale replies no longer overwrite the active tile.
- Make map canvas explicitly fill its viewport; show persistent engine/loading errors; missing sprites have a temporary fallback. Refresh module and atlas cache keys and handshake. No save schema or gameplay change.
- Added UI/Worker/Canvas adapter smoke test and browser pixel assertion. Real browser validation remains blocked in this environment.

## v1.0 war preview — 2026-12-05

- 戰爭有出征、追擊、民兵防禦、少年撤離、逐次攻擊及可追溯的擊敗事件。刀劍近戰；長弓、步槍與脈衝槍以不同射程、冷卻及投射物模擬。
- 攻城必須清除目標城市全部原屬守方居民（包含撤離者），並排除附近援軍，再駐守中心一個遊戲日。其餘城市逐城結算。
- 市民輪流採集、移動與探索。議事廳、住宅、鐵匠鋪等有不同外觀，高倍率顯示建築名稱。
