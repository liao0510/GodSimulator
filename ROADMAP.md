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

### Life preview
- IN_PROGRESS（U01、U02、N01、R01、UI01、S01）：完成所有生物的基本動畫、10× 位置插值、像素工具圖示、王國編號/位置/領土顯示、採集、施工與武器的首批整合。驗證見 TEST_REPORT.md。
- 後續仍需進階尋路及跨海移動、領土與外交/經濟規則結合、完整工業轉化與貿易、軍團/海戰、災害/魔法細節，以及多人數多尺寸壓測及真實 Pages 驗收。

### War preview
- IN_PROGRESS（N03、D02、U02、UI01）：陸戰加入行軍、逐人交戰、可見遠程武器和駐守占領；完成城市建築辨識與居民探索。大型軍團管理、跨海運輸、載具及完整平衡測試待完成。
