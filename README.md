> ## 🎮 [立即遊玩《浮空國度》](https://floating-kingdom.vercel.app)
>
> **遊戲名稱：** 浮空國度<br>
> **正式網址：** https://floating-kingdom.vercel.app<br>
> **開發日期：** 2026-11-22 開始開發（最近更新 2026-12-02）

# 浮空國度 · 3d-airship

Three.js r159 瀏覽器遊戲，免 build，直接開 `index.html` 或用任何靜態伺服器。

玩法整套照搬《貓狗裝盔甲》（meowoof-knights）的**新鸚鵡螺號**，差別只在場景：不在水下，而是在天空與浮空島之間航行。

- **船內整備**（開場畫面）：走進飛空艇的船艙（跟新鸚鵡螺號同一個 3D 場景、機器與 NPC）。點地板走路、點船員說話：
  - 黃昏卿 🌊：開始遠航（選起始高度）、航行紀錄、木頭訓練場（真的木頭人、DPS／距離／傷害分布）
  - 卡蒂雅 🛠：船體與配件；約翰斯 🔫：武器；歌迪斯 ⚓：飛空艇技能（6 體系 60 招、徽章圖示）；機殼99課 🔧：性能優化
  - 吸貓嚕狗店長 🚢：花費 50,000 金幣購買二號護航船；只能配置已擁有且未裝在主船上的零件。船體、裝甲、閃避、攻擊、射程、命中與攻速按主船基準的 70% 執行，速度跟隨主船；與主船共用技能。島嶼建設模式已刪除，浮島只作為航行地景。
  - 走到艙門「🚀 出航」也能出發；遠航中右上角「🛠 船內整備」回到船艙
- **主角**＝騎士遊戲的「夥伴」紙娃娃：男／女、膚色、髮色、盔甲、身體、披風、頭飾。右上角 🧑‍✈️ 隨時改。
- 全部美術（Boss、小怪、NPC、機殼99課、船件 3D、技能徽章）、數值、五種語言、配樂都跟騎士遊戲同一份。

## 檔案

| 路徑 | 內容 |
| --- | --- |
| `knight/` | 從騎士遊戲原封不動複製的腳本（美術、數值、語言工具、配樂、`abyss-dive.js`）＋自動產生的 `sea-mobs.js` |
| `abyss/` | 新鸚鵡螺號引擎（`dive.js` 戰鬥、`ship.js` 3D 船、`skilldata.js` 技能；島嶼建設入口已移除）；`world.js` 套了天空版 |
| `lang/` | 騎士遊戲的翻譯（en／zh-CN／ja／ko） |
| `sky/` | 浮空國度自己的：`shim.js`（存檔、視窗、設定、天空用語）、`hangar.js`（船內整備）、`hero.js`（主角紙娃娃）、`main.js`（主迴圈）、`lang-sky.js`、自動產生的 `gen-ship.js` |
| `tools/sync_knight.py` | 從騎士遊戲同步：`python3 tools/sync_knight.py ~/meowoof-knights`（會順便跑 `tools/sky_world.py` 套天空場景） |

騎士遊戲那邊改了新鸚鵡螺號，這裡跑一次同步就跟上；**不要直接改 `knight/`、`abyss/`、`lang/`、`sky/gen-ship.js`**（下次同步會被蓋掉），浮空國度專屬的東西放 `sky/`。

存檔 key：`floating-kingdom-save-v1`（舊版 `neon-freight-3d.save.v1` 的金幣與飛船零件第一次開會自動搬過來）。

## 本機執行

```sh
python3 -m http.server 8767 --bind 127.0.0.1
```

地球影像由 NASA Goddard Space Flight Center 提供（[Blue Marble 2002](https://svs.gsfc.nasa.gov/30614/)）。
