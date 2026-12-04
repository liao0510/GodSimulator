# ROADMAP — 開發進度

狀態：v0.1 已有實作與核心測試證據；瀏覽器驗收 BLOCKED，未發布。依 AGENTS.md 不提前開始 v0.2。

| 階段 | 狀態 | 範圍 |
|---|---|---|
| v0.1 | BLOCKED | 核心已實作，待瀏覽器驗收及發布 |
| v0.2 | TODO | Seed、世界生成預覽、區域氣候、資源 |
| v0.3 | TODO | 11族、個體 AI、尋路、巨龍 |
| v0.4 | TODO | 動物、生態、繁殖、馴化 |
| v0.5 | TODO | 國家、城市、職業、君主、庫存 |
| v0.6 | TODO | 科技、魔法、裝備、成長 |
| v0.7 | TODO | 外交、戰爭、海軍、附庸 |
| v0.8 | TODO | 災害、神力、叛亂、分裂 |
| v0.9 | TODO | 完整雙語 UI、統計、存檔 |
| v1.0 | TODO | 素材、平衡、壓測、正式發布 |

## v0.1 工作項目

| ID | 規格/驗收 | 狀態 | 證據與下一步 |
|---|---|---|---|
| TASK-WORLD-001 | §3 W01 | IN_PROGRESS | 四尺寸、深海、固定邊界、暫停核心測試 PASS；瀏覽器待驗 |
| TASK-WORLD-002 | §4 W03 | IN_PROGRESS | 圓方、裁切、海拔、河道、dirty chunk、復原核心測試 PASS；瀏覽器待驗 |
| TASK-CORE-001 | §3/14 fixed tick | IN_PROGRESS | 五種倍率與暫停測試 PASS；UI 操作待驗 |
| TASK-UI-001 | §13 UI01 部分 | IN_PROGRESS | Canvas、鏡頭、工具、雙語基礎已接線；E2E 待驗 |
| TASK-SAVE-001 | §16 S01/S02 部分 | IN_PROGRESS | 世界 JSON 往返與錯誤拒絕 PASS；IndexedDB、5分鐘自動存檔及完整 E2E 待驗 |
| TASK-DEPLOY-001 | §2 G01 基礎 | BLOCKED | 11個相對 runtime URL、MIME PASS；Worker adapter PASS；瀏覽器政策封鎖、無遠端 repository |

下一步：在允許本機 HTTP 的 Chromium 或 GitHub Actions 執行 `python tests/browser.py`，修復所有 E2E 問題，更新測試證據，再部署 v0.1 並驗證正式 URL。完成階段門檻後才進 v0.2。
