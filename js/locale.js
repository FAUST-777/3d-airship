import { names } from './part-names.js';
import { parts } from './catalog.js';
import { sample } from './ship.js';
export const languages=['zh-Hant','zh-CN','en','ja','ko'];
const dictionary={
  title:['漂浮國度','漂浮国度','Floating Kingdom','浮遊王国','부유 왕국'],
  sector:['浮島試航區','浮岛试航区','Sky Islands','浮島試験空域','부유섬 시험 공역'],
  hangar:['機庫','机库','Hangar','格納庫','격납고'],
  settings:['設定','设置','Settings','設定','설정'],
  radar:['航域雷達','空域雷达','Flight radar','航路レーダー','항로 레이더'],
  hullHp:['船體','船体','Hull','船体','선체'],
  controls:['點擊飛航 · WASD 移動 · 拖曳旋轉','点击飞行 · WASD 移动 · 拖动旋转','Click to fly · WASD to move · Drag to orbit','クリックで飛行 · WASDで移動 · ドラッグで回転','클릭으로 비행 · WASD 이동 · 드래그 회전'],
  stop:['停船','停船','Stop','停止','정지'],
  hangarHint:['換裝後可直接在畫面檢視。試航價以本機版為準。','换装后可直接在画面查看。试航价以本机版为准。','Inspect your ship as you equip parts. Prices are for this test build.','装備を替えて船を確認できます。価格は試験版用です。','장비를 바꿔 함선을 확인하세요. 가격은 시험판 기준입니다.'],
  close:['關閉','关闭','Close','閉じる','닫기'],
  paint:['外觀配色','外观配色','Paint','塗装','도색'],
  paintBody:['船身塗裝','船身涂装','Hull paint','船体塗装','선체 도색'],
  paintWeapons:['武器','武器','Weapons','武器','무기'],
  original:['原色','原色','Original','既定色','기본색'],
  finish:['材質','材质','Finish','材質','재질'],
  metal:['金屬','金属','Metal','金属','금속'],
  matte:['消光','消光','Matte','つや消し','무광'],
  trim:['霓虹邊線','霓虹边线','Neon trim','ネオンライン','네온 테두리'],
  glow:['引擎光','引擎光','Engine glow','エンジン発光','엔진 조명'],
  flame:['引擎噴火','引擎喷火','Exhaust flame','排気炎','배기 불꽃'],
  lights:['各類燈光','各类灯光','Status lights','各種ライト','상태 조명'],
  glass:['玻璃面','玻璃面','Canopy glass','窓ガラス','창문 유리'],
  stripe:['條紋','条纹','Stripes','ストライプ','줄무늬'],
  single:['單線','单线','Single','一本','한 줄'],
  double:['雙線','双线','Double','二本','두 줄'],
  decal:['陣營徽章','阵营徽章','Faction badge','陣営バッジ','진영 배지'],
  none:['無','无','None','なし','없음'],
  badgeBio:['雨傘生醫','雨伞生医','Bio','バイオ','바이오'],
  badgeBoss:['荒闆','荒板','Boss','ボス','보스'],
  badgeCat:['貓貓','猫猫','Cat','ネコ','고양이'],
  badgeEco:['藍星','蓝星','Blue Planet','青い星','푸른 별'],
  badgeHeavy:['重工','重工','Heavy industry','重工','중공업'],
  badgeRift:['天空裂洞','天空裂洞','Sky Rift','天空裂洞','하늘 균열'],
  badgeTsmc:['晶片','芯片','Chip','チップ','반도체'],
  mount:['炮位 {n}','炮位 {n}','Mount {n}','砲座 {n}','포좌 {n}'],
  inspect:['預覽','预览','Preview','試着','미리 보기'],
  rotate:['旋轉預覽','旋转预览','Orbit preview','回転プレビュー','회전 미리 보기'],
  language:['語言','语言','Language','言語','언어'],
  music:['背景音樂','背景音乐','Background music','BGM','배경 음악'],
  volume:['音量','音量','Volume','音量','볼륨'],
  saveTitle:['存檔與讀檔','存档与读档','Save and load','セーブとロード','저장 및 불러오기'],
  save:['本機存檔','本机存档','Save locally','ローカル保存','로컬 저장'],
  load:['讀取本機','读取本机','Load locally','ローカル読込','로컬 불러오기'],
  export:['匯出 JSON','导出 JSON','Export JSON','JSON出力','JSON 내보내기'],
  import:['匯入 JSON','导入 JSON','Import JSON','JSON読込','JSON 가져오기'],
  rescue:['卡點救援','卡点救援','Rescue ship','船を救出','함선 구조'],
  reset:['清除進度','清除进度','Reset progress','進行をリセット','진행 초기화'],
  support:['支持作者','支持作者','Support the creator','作者を支援','제작자 후원'],
  games:['作者全部遊戲','作者全部游戏','All games by the creator','作者の全ゲーム','제작자의 모든 게임'],
  sky:['天空裂洞物語','天空裂洞物语','Sky Rift Idle','天空裂洞物語','하늘 균열 이야기'],
  water:['水世界','水世界','Water World','水の世界','물의 세계'],
  pets:['喵汪星人吸貓擼狗店','喵汪星人吸猫撸狗店','MeowWoof Shop','にゃんわんショップ','멍냥 펫숍'],
  zombie:['殭屍之王','僵尸之王','Zombie King','ゾンビキング','좀비 왕'],
  freight:['星際快遞','星际快递','Neon Freight','星間エクスプレス','성간 특송'],
  knights:['貓狗騎士','猫狗骑士','MeowWoof Knights','にゃんわん騎士団','멍냥 기사단'],
  hull:['船體','船体','Hull','船体','선체'], bow:['船頭','船头','Bow','船首','선수'],
  bridge:['駕駛台','驾驶台','Bridge','艦橋','함교'], cargo:['貨倉','货仓','Cargo','貨物室','화물칸'],
  engine:['引擎','引擎','Engine','エンジン','엔진'], main:['主炮','主炮','Main gun','主砲','주포'],
  gun:['副炮','副炮','Secondary','副砲','부포'], missile:['飛彈盒','导弹盒','Missile pod','ミサイルポッド','미사일 포드'],
  equipped:['已裝備','已装备','Equipped','装備中','장착 중'], equip:['裝備','装备','Equip','装備','장착'],
  buy:['購買','购买','Buy','購入','구매'], paid:['已換裝','已换装','Part equipped','装備を変更しました','장비를 교체했습니다'],
  saved:['已存檔','已存档','Game saved','セーブしました','저장했습니다'],
  loaded:['已讀檔','已读档','Game loaded','ロードしました','불러왔습니다'],
  invalid:['找不到可用存檔','找不到可用存档','No valid save found','有効なセーブがありません','유효한 저장 파일이 없습니다'],
  saveError:['無法儲存到本機','无法保存到本机','Could not save locally','ローカルに保存できません','로컬에 저장할 수 없습니다'],
  rescued:['已返回試航起點','已返回试航起点','Returned to the starting point','出発地点に戻りました','출발 지점으로 돌아왔습니다'],
  disabled:['船體重創，已拖回起點','船体重创，已拖回起点','Ship disabled and towed back','船体損傷のため帰還しました','선체가 파손되어 견인됐습니다'],
  confirm:['要清除本機遊戲進度嗎？','要清除本机游戏进度吗？','Reset local game progress?','ゲーム進行を消去しますか？','게임 진행을 초기화할까요?'],
  shark:['變種鯊魚','变种鲨鱼','Mutant Shark','変異サメ','돌연변이 상어'],
  squid:['巨型烏賊','巨型乌贼','Giant Squid','巨大イカ','거대 오징어'],
  serpent:['深海巨蛇','深海巨蛇','Deep Sea Serpent','深海の大蛇','심해 거대뱀'],
  defeat:['擊退 {name} · ◆ {n}','击退 {name} · ◆ {n}','Defeated {name} · ◆ {n}','{name}を撃退 · ◆ {n}','{name} 격퇴 · ◆ {n}'],
  webgl:['無法啟動 3D。請啟用瀏覽器的硬體加速。','无法启动 3D。请开启浏览器硬件加速。','3D could not start. Enable browser hardware acceleration.','3Dを起動できません。ハードウェアアクセラレーションを有効にしてください。','3D를 시작할 수 없습니다. 하드웨어 가속을 켜 주세요.'],
};
const ja={
 hull:['A型 重輸送船殻','B型 高速配送船殻','C型 旧式船殻'],bow:['鈍頭艦首','波切り艦首','隕石破砕ドリル'],
 bridge:['基本操縦席','戦術艦橋','キャットラウンジ艦橋'],cargo:['小型貨物室','標準コンテナ','冷凍バイオ貨物室'],
 engine:['中古イオン推進器','双核プラズマエンジン','ソーラーセイル推進器'],main:['120mmレールガン','黄金カノン','2B9S粒子砲'],
 gun:['7.7mmパルス砲','連装レーザー','ネオンガトリング','猫じゃらしレーザー','3nm速射砲','高圧水砲'],missile:['スウォームミサイル','バイオミサイル','地中貫通ミサイル','フライドチキン追尾弾','ブルースパイラル弾'],
};
const ko={
 hull:['A형 중화물 선체','B형 고속 특송 선체','C형 구형 선체'],bow:['둔두 선수','쇄파형 선수','운석 파쇄 드릴'],
 bridge:['기본 조종석','전술 지휘 함교','고양이 전망 함교'],cargo:['소형 화물칸','표준 컨테이너','바이오 냉동 화물칸'],
 engine:['중고 이온 추진기','쌍핵 플라즈마 엔진','태양돛 추진기'],main:['120mm 레일건','황금 캐논','2B9S 입자포'],
 gun:['7.7mm 펄스포','쌍열 레이저','네온 개틀링','고양이 레이저','3nm 속사포','고압 물대포'],missile:['군집 미사일','바이오 미사일','지중 관통 미사일','치킨 추적 미사일','블루 스파이럴 미사일'],
};
export function partName(id,lang) {
  if(lang==='ja'||lang==='ko'){
    const part=parts[id], slot=part.type||part.slot;
    return (lang==='ja'?ja:ko)[slot]?.[sample[slot]?.indexOf(id)] || parts[id].n;
  }
  return names[lang]?.[id] || parts[id].n;
}
export function translate(key,lang,params={}) {
  const values=dictionary[key];
  return (values?.[languages.indexOf(lang)] || values?.[0] || key).replace(/\{(\w+)\}/g,(_,name)=>params[name]??'');
}
