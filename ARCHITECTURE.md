# ARCHITECTURE — v0.1

- `index.html` / `styles/game.css`：UI 與面板，無框架。`src/ui/locales.js` 提供英文對照；繁中基準文字在 HTML。完整語系資料統一留待後續 UI 階段。
- `src/main.js`：操作、命令、快照顯示、快捷鍵、存檔協調；不直接更改權威地圖。
- `src/workers/simulation.js`：單一 module Worker，唯一權威 World。命令 new/begin/paint/end/undo/speed/inspect/save/load；回應 world/patch/status/inspect/save/error。命令由單一訊息通道 FIFO 處理；paint 內批次格點。save 使用 request ID；完整通用命令序號與 ACK 待擴充。
- `src/world/world.js`：terrain Uint8、elevation Int16、walk Uint8（每格4 bytes）；固定邊界；32×32 dirty chunk；navRevision 表示地形通行快取失效。未啟用的氣候、資源、ECS 等欄位不造假、不預先建立空系統。
- `src/core/clock.js`：每遊戲日20 tick，每個1× tick 50ms；scheduler 依 monotonic wall time 累積，暫停不推進，限制單次補算40 tick，丟棄過長真實時間積壓而不跳過邏輯 tick。UI 顯示請求/實際倍率；隱藏分頁暫停。日期草案360日/年，30日/月。
- `src/rendering/`：camera 座標轉換、筆畫 Bresenham 插值、Canvas 2D 的32×32地形快取、4像素/格原創程序化紋理、可見區裁切、nearest-neighbor、DPR、低幀率降低畫布解析度。地圖完整快照和 dirty chunk transferable buffer 分離；不轉移權威陣列。
- `data/terrain.js`：穩定地形 ID 及雙語、色彩、預設高度、陸地通行設定；等價本機資料表。
- `src/storage/saves.js`：IndexedDB 命名含站點路徑，保存當前及前一份有效快照；JSON schema 1 明確儲存陣列、世界尺寸、名稱及 tick。尚未有隨機生成器，故無 RNG state；v0.2 導入生成器時須擴充 schema 及 migration。讀檔前完整驗證，不會以無效資料替換權威 World。
- `tests/`：Node 核心/Worker adapter、HTTP runtime 路徑檢查、Playwright 瀏覽器測試。
- `.github/workflows/pages.yml`：測試通過後發布 runtime 靜態檔案，沒有執行期依賴。

DRAFT 決策：圓/方筆刷直徑 1–64 格；升降25m/次，範圍 -2000 至4000m；深海<-30、淺海<0、沙灘<5、山地>=600m。其餘地形按直接選取或高度轉換；陸地通行初始表僅作 v0.1 metadata，後續種族移動型態另建。原始地形畫面不使用外部素材。暫停復原最多20筆。這些均為初始參數，未作玩法平衡測試。

限制：完整瀏覽器驗收受本地政策封鎖，未能目視檢查；目前地形快取在最大地圖預先生成，後續壓測可改為可見區按需快取；沒有 Worker fallback；自動存檔5分鐘實際等待與完整 quota/回復測試未執行。完整錯誤翻譯及所有資料統一語系檔後續補齊。未測 FPS，不宣稱效能目標已達成。

## v1.0-preview 擴充
`data/content.js` 定義種族、動物、天賦、資源、科技及災害；`src/world/life.js` 擴充 World，Worker 持有權威狀態，日更新處理資源、氣候、生命、文明與外交，UI 接收快照。個體目前採陣列物件及局部貪婪移動，並非完整 ECS 或 A*。現有地形 Chunk 快取與固定時間步長保留。新增存檔 life 欄位；舊版地形可讀取。尚須完整存檔驗證及效能優化。

### Release protocol (preview-fix1)
Local module and stylesheet URLs carry a release query token. Worker sends a protocol version before a world snapshot; main rejects mismatched/missing versions. Update all tokens and handshake constants together on release. No runtime server or external dependency introduced.

## Visual Update 2
- `src/rendering/art.js`：本機 atlas、Motion 插值器（不改 worker 權威格點座標）、圖示映射。`src/rendering/renderer.js`：8 像素/地格的 chunk 紋理與地形索引。`src/main.js`：圖像工具、領土/資源/建築/生物/天候圖層、追蹤。
- `src/world/resource-model.js`：共享自然資源規則，稀疏 nodes 記錄改變的存量；`src/world/pathfinding.js`：確定性、有限預算 A*。
- `data/items.js`、`data/buildings.js`：裝備、配方、建築成本及固定能力；`src/world/phenomena.js`：區域氣候、水量收支及災害效果。
- Worker 每約 40ms 傳運動資料（20ms 排程、25ms 最短間隔）、500ms 傳完整視圖；所有遊戲狀態仍於 Worker 修改。
- 目前領土為依城市半徑、地形及最近城市推導的顯示，未完成權威格點控制與戰略擴張。
- 存檔保留 schema 1，增加 raceCounts、weatherEvents、structures、個體路徑/裝備/載具等欄位；舊檔缺欄位時相容遷移。

### Visual3 startup ordering
Render only overlays when ready and terrain exists. Schedule the next animation frame before drawing, isolate overlay exceptions, and keep latest inspection target to reject stale asynchronous responses. Persistent engine state shows protocol and runtime failures. No simulation rules or save schema changed.

## War preview

`src/world/combat.js` 每次移動週期選擇可交戰目標，依遊戲 tick 解算冷卻和遠程命中。投射物在發射時記錄目標、落點和預定到達時間；目標可走出落點，和平會取消未命中的攻擊。山脈和火山阻擋遠程射線。Worker 將效果事件隨位置封包同步，Canvas 繪製兵器及彈道。近戰、投射物、路徑、圍城進度和既有世界資訊一起保存在 JSON。
`src/world/travel.js` 共用有限深度的區域路徑搜尋，供戰鬥追擊和城市探索使用。資料表中的射程、傷害、材料與駐守時間為遊戲平衡初值；長途繞行與跨海運輸仍屬後續範圍。

Visual + War 合併沿用 Visual3 的 A*、交通、裝備及像素圖集。戰鬥使用同一套移動、兵種和裝備資料；舊版戰爭存檔的建築座標及飛行中的投射物可繼續使用。UI 由 `combat-effects.js` 繪製 Worker 傳來的近戰及遠程效果。
