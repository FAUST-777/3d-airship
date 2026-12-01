// 浮空國度自己的介面文字（騎士遊戲的翻譯在 lang/*.js，由 tools/sync_knight.py 同步）
window.G = window.G || {};
(function () {
const L = {
  '匯出存檔': ['导出存档', 'Export save', 'セーブを書き出す', '세이브 내보내기'],
  '匯入存檔': ['导入存档', 'Import save', 'セーブを読み込む', '세이브 가져오기'],
  '浮空國度：玩法、船件、技能、NPC、美術都來自《貓狗裝盔甲》的新鸚鵡螺號，只是改在天空與浮空島之間航行。': ['浮空国度：玩法、船件、技能、NPC、美术都来自《猫狗装盔甲》的新鹦鹉螺号，只是改在天空与浮空岛之间航行。', 'Floating Kingdom: the gameplay, ship parts, skills, NPCs and art all come from the New Nautilus in Meowoof Knights—now sailing among the clouds and floating islands.', '浮空国度：遊び方・船パーツ・スキル・NPC・アートはすべて『猫犬よろい騎士』の新ノーチラス号から。舞台が空と浮島になっただけ。', '부유 왕국: 게임 방식, 선박 부품, 스킬, NPC, 그림은 모두 「고양이 개 갑옷 기사」의 새 노틸러스호에서 왔고, 무대만 하늘과 떠 있는 섬으로 바뀌었다.'],
  '存檔格式不對': ['存档格式不对', 'Invalid save file', 'セーブの形式が違います', '세이브 형식이 올바르지 않아요'],
  '確定要刪除存檔、重新開始嗎？': ['确定要删除存档、重新开始吗？', 'Delete your save and start over?', 'セーブを消して最初からやり直しますか？', '세이브를 지우고 처음부터 시작할까요?'],
  '出航': ['出航', 'Set sail', '出航', '출항'],
  '打開艙門，飛空艇隨時可以出發。': ['打开舱门，飞空艇随时可以出发。', 'Open the hatch—the airship is ready to launch anytime.', 'ハッチを開ければ、飛空艇はいつでも出発できる。', '해치를 열면 비공정은 언제든 출발할 수 있다.'],
  '建立主角': ['建立主角', 'Create your hero', '主人公を作る', '주인공 만들기'],
  '主角外觀': ['主角外观', 'Hero look', '主人公の見た目', '주인공 외형'],
  '你是飛空艇的新船長。外觀隨時可以在右上角的「主角」改。': ['你是飞空艇的新船长。外观随时可以在右上角的「主角」改。', "You're the airship's new captain. Change your look anytime from the hero button at the top right.", 'あなたは飛空艇の新しい船長。見た目は右上の「主人公」でいつでも変えられる。', '당신은 비공정의 새 선장. 외형은 오른쪽 위 「주인공」에서 언제든 바꿀 수 있다.'],
  '船長': ['船长', 'Captain', '船長', '선장'],
  '點地板走路・點船員說話（有圖示的會賣東西或強化）・走到艙門出航': ['点地板走路・点船员说话（有图标的会卖东西或强化）・走到舱门出航', 'Tap the floor to walk · tap crew to talk (icons = shops/upgrades) · walk to the hatch to launch', '床をタップで移動・船員をタップで会話（アイコン付きは売買・強化）・ハッチまで歩いて出航', '바닥을 눌러 이동 · 선원을 눌러 대화 (아이콘 = 상점/강화) · 해치로 가서 출항'],
  '神秘模式': ['神秘模式', 'Mystery mode', 'ミステリーモード', '미스터리 모드'],
  '輸入神秘代碼': ['输入神秘代码', 'Enter secret code', '秘密のコードを入力', '비밀 코드 입력'],
  '代碼不對': ['代码不对', 'Wrong code', 'コードが違います', '코드가 틀렸어요'],
  '🔮 神秘模式啟動：💰999,999、全部船件買好、技能全點滿': ['🔮 神秘模式启动：💰999,999、全部船件买好、技能全点满', '🔮 Mystery mode on: 💰999,999, every part owned, all skills maxed', '🔮 ミステリーモード発動：💰999,999、全パーツ購入済み、スキル全開', '🔮 미스터리 모드 발동: 💰999,999, 모든 부품 보유, 스킬 전부 만렙'],
  '神秘模式啟動失敗': ['神秘模式启动失败', 'Mystery mode failed', 'ミステリーモードに失敗しました', '미스터리 모드 실패'],
};
const I = G.I18N = G.I18N || {};
for (const [k, [cn, en, ja, ko]] of Object.entries(L)) { (I['zh-CN'] ||= {})[k] = cn; (I.en ||= {})[k] = en; (I.ja ||= {})[k] = ja; (I.ko ||= {})[k] = ko; }
})();
