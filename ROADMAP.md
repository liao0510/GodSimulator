# 開發路線 — v1.0-preview
保留原始 GAME_DESIGN.md 與 AGENTS.md，以下為實際進度，並非正式 v1.0 驗收。
| 階段 | 狀態 | 剩餘事項 |
|---|---|---|
| v0.1 | IN_PROGRESS | 瀏覽器驗收 |
| v0.2 | IN_PROGRESS | 島嶼數驗證、區域水收支、完整生態 |
| v0.3 | IN_PROGRESS | 尋路、需求 AI、巨龍降落安全、完整天賦效果 |
| v0.4 | IN_PROGRESS | 馴化、食物鏈完整化、承載力 |
| v0.5 | IN_PROGRESS | 建築、擴張、職業、資源與附庸分裂驗收 |
| v0.6 | IN_PROGRESS | 研究成本、魔法施放、裝備與科技產物 |
| v0.7 | IN_PROGRESS | 軍團、船隻與載具、完整貿易與攻城 |
| v0.8 | IN_PROGRESS | 災害專屬規則、擴散、內戰 |
| v0.9 | IN_PROGRESS | 完整雙語、面板、歷史與統計、存檔驗證 |
| v1.0 | BLOCKED | 完整美術動畫、壓測、全部驗收及部署 |

- preview-fix1: Worker protocol/cache compatibility patch; core/static tests pass, browser and live deployment verification pending. No change to phase completion status.

## Visual Update 2 進度
仍以原始各階段驗收為準，以下功能部分完成，未將階段標記 DONE：
| 需求 | 現況 | 待驗收或完善 |
|---|---|---|
| UI01 / 美術 | 原創 34 種×12 格角色、70 圖示、21 物件；高頻插值、定位 | 瀏覽器實測、各動作精細化、完整雙語 |
| U02/U03 | 有預算 A*、飛行耗能及降落保留體力 | 長距離 HPA*、跨海／緊急落地測試 |
| E01/E02/R01 | 實際資源點、再生、區域水量、採集與成本 | 完整生態平衡、所有礦產的深度產業鏈 |
| N01/N03/N04 | 分種族序號、領土視覺覆蓋、城市建築、占領進度 | 真正權威領土、完整分裂資產轉移與多城策略 |
| T01/T03 | 研究員、有限研究配置、固定配方、部分法術 | 完整科技/魔法樹、施法及配方平衡 |
| D02 | 基礎軍團、付費船隻與地面載具 | 完整軍團集結、登船／下船及海戰 |
| X01 | 手動氣候、差異災害效果 | 全災害自然觸發條件、擴散、長期污染 |
| P01/P02 | 核心確定性及插值測試 | 所有地圖尺寸和 10× 長時壓測、實際 FPS |
| G01/S01 | 靜態素材/路徑檢查、JSON 核心回歸 | 真實瀏覽器及正式 GitHub Pages/IndexedDB 驗收 |

### Visual3 hotfix
Startup rendering regression and stale tile inspection fixed and adapter regression tested. Browser pixel/E2E acceptance and deployment remain pending; all prior unfinished features remain pending.

### War preview
- IN_PROGRESS（N03、D02、U02、UI01）：陸戰加入行軍、逐人交戰、可見遠程武器和駐守占領；完成城市建築辨識與居民探索。大型軍團管理、跨海運輸、載具及完整平衡測試待完成。
