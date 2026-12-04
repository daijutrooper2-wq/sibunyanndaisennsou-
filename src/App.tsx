/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Volume2,
  VolumeX,
  Shield,
  Sword,
  Zap,
  Sparkles,
  Coins,
  Globe,
  MapPin,
  Play,
  RotateCcw,
  Settings,
  ShoppingBag,
  Trophy,
  ChevronRight,
  Home as HomeIcon,
  Plus,
  Award,
  Flame,
  Star,
  Users,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  ArrowLeft,
  Smartphone,
  Gift,
  BookOpen,
  Bell
} from 'lucide-react';

// --- Sound & Audio Utility (Web Audio API) ---
class SoundManager {
  private ctx: AudioContext | null = null;
  public enabled: boolean = true;

  private init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playClick() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, this.ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.08);
  }

  playDeploy() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(300, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(600, this.ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.12);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.12);
  }

  playHit() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(50, this.ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.1);
  }

  playCannon() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(800, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(100, this.ctx.currentTime + 0.5);
    gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.5);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.5);
  }

  playVictory() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, this.ctx!.currentTime + idx * 0.12);
      gain.gain.setValueAtTime(0.2, this.ctx!.currentTime + idx * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx!.currentTime + idx * 0.12 + 0.3);
      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      osc.start(this.ctx!.currentTime + idx * 0.12);
      osc.stop(this.ctx!.currentTime + idx * 0.12 + 0.3);
    });
  }
}

const soundManager = new SoundManager();

// --- Types ---
type GameScreen = 'TITLE' | 'HOME' | 'MODE_SELECT' | 'STAGE_SELECT' | 'BATTLE_PREP' | 'BATTLE' | 'GACHA' | 'DECK' | 'UPGRADE';

interface CatUnit {
  id: string;
  name: string;
  cost: number;
  hp: number;
  attack: number;
  speed: number;
  range: number;
  cooldown: number; // seconds
  icon: string;
  description: string;
  rarity: 'Normal' | 'Rare' | 'Super Rare' | 'Uber Rare';
}

const ALL_CATS: CatUnit[] = [
  {
    id: 'neko_basic',
    name: 'ネコ',
    cost: 50,
    hp: 120,
    attack: 25,
    speed: 2.2,
    range: 40,
    cooldown: 0.8,
    icon: '🐱',
    description: '最も基本となるキモカワにゃんこ。低コストで量産可能。',
    rarity: 'Normal'
  },
  {
    id: 'tank_neko',
    name: 'タンクネコ',
    cost: 120,
    hp: 350,
    attack: 12,
    speed: 1.4,
    range: 35,
    cooldown: 1.5,
    icon: '🛡️',
    description: '頑丈な体で敵の攻撃を食い止める壁役のにゃんこ。',
    rarity: 'Normal'
  },
  {
    id: 'battle_neko',
    name: 'バトルネコ',
    cost: 200,
    hp: 180,
    attack: 55,
    speed: 2.0,
    range: 45,
    cooldown: 2.0,
    icon: '⚔️',
    description: '赤い敵にめっぽう強いアタッカー。攻撃力も高め。',
    rarity: 'Normal'
  },
  {
    id: 'cow_neko',
    name: 'ウシネコ',
    cost: 400,
    hp: 250,
    attack: 70,
    speed: 4.5,
    range: 40,
    cooldown: 3.5,
    icon: '🐮',
    description: 'ものすごいスピードで駆け抜ける突撃型にゃんこ。',
    rarity: 'Rare'
  },
  {
    id: 'lizard_neko',
    name: 'トカゲネコ',
    cost: 600,
    hp: 200,
    attack: 140,
    speed: 1.2,
    range: 180,
    cooldown: 5.0,
    icon: '🐉',
    description: '遠方から強力な遠隔攻撃を放つ頼れる長距離砲。',
    rarity: 'Super Rare'
  },
  {
    id: 'titan_neko',
    name: '巨神ネコ',
    cost: 1200,
    hp: 900,
    attack: 320,
    speed: 1.0,
    range: 50,
    cooldown: 8.0,
    icon: '👹',
    description: '一撃の破壊力が圧倒的な最強クラスの巨神にゃんこ。',
    rarity: 'Uber Rare'
  }
];

export default function App() {
  const [screen, setScreen] = useState<GameScreen>('TITLE');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [catFood, setCatFood] = useState(350);
  const [coins, setCoins] = useState(99999);
  const [xp, setXp] = useState(50000);
  const [unlockedCats, setUnlockedCats] = useState<string[]>(['neko_basic', 'tank_neko', 'battle_neko']);
  const [deck, setDeck] = useState<string[]>(['neko_basic', 'tank_neko', 'battle_neko', 'cow_neko', 'lizard_neko']);
  const [selectedMode, setSelectedMode] = useState<'OFFLINE' | 'ONLINE'>('OFFLINE');
  const [selectedStage, setSelectedStage] = useState<{ id: number; name: string; difficulty: string; enemyBoss: string }>({
    id: 1,
    name: '第1章 東京都の戦い',
    difficulty: '★☆☆☆☆',
    enemyBoss: 'わんこ将軍'
  });

  // Base Upgrades
  const [baseLevel, setBaseLevel] = useState(1);
  const [workerLevel, setWorkerLevel] = useState(1);
  const [cannonLevel, setCannonLevel] = useState(1);

  // Gacha Result Modal
  const [gachaResult, setGachaResult] = useState<CatUnit | null>(null);

  // Orientation Detection (Strict Landscape Only Enforcement)
  const [isPortrait, setIsPortrait] = useState(false);

  useEffect(() => {
    const checkOrientation = () => {
      setIsPortrait(window.innerHeight > window.innerWidth);
    };
    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);
    return () => {
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
    };
  }, []);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundManager.enabled = next;
    soundManager.playClick();
  };

  const navigateTo = (newScreen: GameScreen) => {
    soundManager.playClick();
    setScreen(newScreen);
  };

  return (
    <div className="w-screen h-screen bg-slate-950 text-white overflow-hidden flex flex-col select-none font-sans relative">
      {/* Strict Landscape-Only Enforcement Overlay */}
      {isPortrait && (
        <div className="fixed inset-0 z-[100] bg-slate-950/98 backdrop-blur-lg flex flex-col items-center justify-center p-6 text-center">
          <div className="p-6 bg-amber-500/20 rounded-full border-4 border-amber-400 mb-4 animate-pulse shadow-2xl">
            <Smartphone className="w-20 h-20 text-amber-400 mx-auto animate-bounce transform rotate-90" />
          </div>
          <h2 className="text-3xl font-black text-amber-400 mb-2 tracking-wider">横画面専用ゲームです</h2>
          <p className="text-sm text-slate-300 max-w-sm mb-2 leading-relaxed">
            友達大戦争は<strong>スマートフォン横画面（ランドスケープ）</strong>でのみプレイ可能です。
          </p>
          <p className="text-xs text-amber-200/80 font-bold">
            📱 お使いの端末を横向きに回転させてください
          </p>
        </div>
      )}

      {/* Screen Router */}
      {screen === 'TITLE' && (
        <TitleScreen
          onStart={() => navigateTo('HOME')}
          soundEnabled={soundEnabled}
          toggleSound={toggleSound}
        />
      )}

      {screen === 'HOME' && (
        <HomeScreen
          catFood={catFood}
          coins={coins}
          xp={xp}
          onSelectMode={() => navigateTo('MODE_SELECT')}
          onOpenGacha={() => navigateTo('GACHA')}
          onOpenDeck={() => navigateTo('DECK')}
          onOpenUpgrade={() => navigateTo('UPGRADE')}
          onBackTitle={() => navigateTo('TITLE')}
          soundEnabled={soundEnabled}
          toggleSound={toggleSound}
        />
      )}

      {screen === 'MODE_SELECT' && (
        <ModeSelectScreen
          onSelectOffline={() => {
            setSelectedMode('OFFLINE');
            navigateTo('STAGE_SELECT');
          }}
          onSelectOnline={() => {
            setSelectedMode('ONLINE');
            setSelectedStage({ id: 99, name: 'ワールドランクマッチ (PvP)', difficulty: '★★★★☆', enemyBoss: '伝説のライバル猫' });
            navigateTo('BATTLE_PREP');
          }}
          onBack={() => navigateTo('HOME')}
        />
      )}

      {screen === 'STAGE_SELECT' && (
        <StageSelectScreen
          onSelectStage={(stage) => {
            setSelectedStage(stage);
            navigateTo('BATTLE_PREP');
          }}
          onBack={() => navigateTo('MODE_SELECT')}
        />
      )}

      {screen === 'BATTLE_PREP' && (
        <BattlePrepScreen
          mode={selectedMode}
          stage={selectedStage}
          deck={deck}
          allCats={ALL_CATS}
          unlockedCats={unlockedCats}
          onStartBattle={() => navigateTo('BATTLE')}
          onBack={() => navigateTo(selectedMode === 'OFFLINE' ? 'STAGE_SELECT' : 'MODE_SELECT')}
          onOpenDeck={() => navigateTo('DECK')}
        />
      )}

      {screen === 'BATTLE' && (
        <BattleScreen
          mode={selectedMode}
          stage={selectedStage}
          deck={deck}
          allCats={ALL_CATS}
          baseLevel={baseLevel}
          workerLevel={workerLevel}
          cannonLevel={cannonLevel}
          onBattleEnd={(victory, earnedXp, earnedFood) => {
            if (victory) {
              setXp((prev) => prev + earnedXp);
              setCatFood((prev) => prev + earnedFood);
            }
          }}
          onReturnHome={() => navigateTo('HOME')}
        />
      )}

      {screen === 'GACHA' && (
        <GachaScreen
          catFood={catFood}
          setCatFood={setCatFood}
          unlockedCats={unlockedCats}
          setUnlockedCats={setUnlockedCats}
          allCats={ALL_CATS}
          onBack={() => navigateTo('HOME')}
          gachaResult={gachaResult}
          setGachaResult={setGachaResult}
        />
      )}

      {screen === 'DECK' && (
        <DeckScreen
          deck={deck}
          setDeck={setDeck}
          unlockedCats={unlockedCats}
          allCats={ALL_CATS}
          onBack={() => navigateTo('HOME')}
        />
      )}

      {screen === 'UPGRADE' && (
        <UpgradeScreen
          coins={coins}
          setCoins={setCoins}
          baseLevel={baseLevel}
          setBaseLevel={setBaseLevel}
          workerLevel={workerLevel}
          setWorkerLevel={setWorkerLevel}
          cannonLevel={cannonLevel}
          setCannonLevel={setCannonLevel}
          onBack={() => navigateTo('HOME')}
        />
      )}
    </div>
  );
}

// ==========================================
// 1. TITLE SCREEN (オープニングページ)
// ==========================================
function TitleScreen({
  onStart,
  soundEnabled,
  toggleSound
}: {
  onStart: () => void;
  soundEnabled: boolean;
  toggleSound: () => void;
}) {
  return (
    <div className="flex-1 flex flex-col items-center justify-between p-4 bg-gradient-to-b from-orange-600 via-amber-500 to-amber-700 relative overflow-hidden">
      <div className="w-full flex justify-between items-center z-10">
        <div className="text-[11px] font-bold bg-black/40 px-3 py-1 rounded-full border border-white/20">
          スマホ横画面専用 友達大戦争
        </div>
        <button
          onClick={toggleSound}
          className="p-2 bg-black/40 hover:bg-black/60 rounded-full border border-white/20 transition-all flex items-center gap-1.5 text-xs font-bold"
        >
          {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> : <VolumeX className="w-3.5 h-3.5 text-rose-400" />}
          サウンド: {soundEnabled ? 'ON' : 'OFF'}
        </button>
      </div>

      <div className="flex flex-col items-center text-center z-10 my-auto">
        <div className="inline-flex items-center gap-2 bg-red-600 text-white px-3 py-0.5 rounded-full text-[11px] font-black tracking-widest uppercase mb-2 shadow-lg">
          <Smartphone className="w-3.5 h-3.5" /> 友達大戦争 TOMODACHI DAISENSO
        </div>
        <h1 className="text-4xl md:text-6xl font-black tracking-wider text-white drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)] mb-1">
          友達大戦争
        </h1>
        <h2 className="text-lg md:text-xl font-extrabold text-amber-200 tracking-widest drop-shadow-[0_2px_2px_rgba(0,0,0,0.6)] mb-6">
          TOMODACHI DAISENSO
        </h2>

        <div className="flex items-center gap-4">
          <button
            onClick={() => {
              soundManager.playClick();
              onStart();
            }}
            className="px-8 py-3.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xl font-black rounded-2xl shadow-[0_6px_0_#991b1b] active:translate-y-1.5 active:shadow-[0_2px_0_#991b1b] transition-all flex items-center gap-2.5 border-2 border-amber-300"
          >
            <Play className="w-6 h-6 fill-current" /> ゲームをはじめる
          </button>
        </div>
      </div>

      <div className="text-center text-[10px] text-amber-100/80 z-10">
        © 2026 友達大戦争 Project. 横向き専用タワーディフェンス.
      </div>
    </div>
  );
}

// ==========================================
// 2. HOME SCREEN (ホーム画面 - 綺麗なゲームデザイン, スマホサイズ最適化)
// ==========================================
function HomeScreen({
  catFood,
  coins,
  xp,
  onSelectMode,
  onOpenGacha,
  onOpenDeck,
  onOpenUpgrade,
  onBackTitle,
  soundEnabled,
  toggleSound
}: {
  catFood: number;
  coins: number;
  xp: number;
  onSelectMode: () => void;
  onOpenGacha: () => void;
  onOpenDeck: () => void;
  onOpenUpgrade: () => void;
  onBackTitle: () => void;
  soundEnabled: boolean;
  toggleSound: () => void;
}) {
  return (
    <div className="flex-1 flex flex-col bg-[#F5E6D3] text-slate-900 overflow-hidden relative select-none">
      {/* Top Bar */}
      <div className="bg-[#E6D2B5] border-b-2 border-[#C8B090] px-3 py-1.5 flex items-center justify-between z-10 shadow-sm shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-amber-200 rounded-xl overflow-hidden flex items-center justify-center border border-amber-400 text-sm">
            👦
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-black text-slate-800">USER_01</span>
              <span className="text-[9px] bg-amber-500 text-white px-1 py-0.2 rounded-md font-black">Lv.15</span>
            </div>
            <div className="w-20 h-1.5 bg-slate-300 rounded-full overflow-hidden mt-0.5 border border-slate-400">
              <div className="h-full bg-amber-500 w-3/4"></div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-[#FFF5E6] px-2.5 py-1 rounded-xl border border-[#D4BC9B] shadow-inner text-[11px] font-black">
            <span className="text-amber-500">⚡</span>
            <span>100/100</span>
          </div>
          <div className="flex items-center gap-1 bg-[#FFF5E6] px-2.5 py-1 rounded-xl border border-[#D4BC9B] shadow-inner text-[11px] font-black">
            <span className="text-amber-500">🪙</span>
            <span>{coins.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1 bg-[#FFF5E6] px-2.5 py-1 rounded-xl border border-[#D4BC9B] shadow-inner text-[11px] font-black">
            <span className="text-cyan-500">💎</span>
            <span>{catFood}</span>
          </div>
          <button
            onClick={toggleSound}
            className="p-1.5 bg-[#FFF5E6] hover:bg-amber-100 rounded-xl border border-[#D4BC9B] shadow-sm transition-colors text-slate-700"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Center Area (Optimized for Mobile Landscape Preview) */}
      <div className="flex-1 flex flex-col items-center justify-center p-3 z-10 max-w-3xl mx-auto w-full">
        {/* Title Banner */}
        <div className="text-center mb-3 relative">
          <div className="inline-block bg-gradient-to-b from-amber-200 via-amber-300 to-orange-400 px-6 py-1.5 rounded-2xl border-3 border-amber-600 shadow-[0_4px_0_#9a6324]">
            <h1 className="text-2xl md:text-3xl font-black text-amber-950 tracking-wider drop-shadow-[0_1px_0_#fff]">
              友達大戦争
            </h1>
          </div>
          <div className="text-[10px] md:text-xs font-black text-amber-900 tracking-[0.2em] mt-0.5 uppercase">
            TOMODACHI DAISENSO
          </div>
        </div>

        {/* Two Main Big Battle Action Buttons */}
        <div className="grid grid-cols-2 gap-4 w-full max-w-2xl mb-3">
          <button
            onClick={() => {
              soundManager.playClick();
              onSelectMode();
            }}
            className="bg-gradient-to-b from-amber-400 via-amber-500 to-orange-500 hover:brightness-105 p-3.5 rounded-xl border-3 border-amber-700 shadow-[0_4px_0_#7c4a16] active:translate-y-1 active:shadow-[0_1px_0_#7c4a16] transition-all flex items-center gap-3 group text-left"
          >
            <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center text-xl shadow-inner border border-amber-600 shrink-0">
              🤖
            </div>
            <div>
              <div className="text-sm md:text-base font-black text-amber-950 tracking-tight">OFFLINE (CPU)</div>
              <div className="text-[10px] font-bold text-amber-900">ひとりで遊ぶ（オフライン）</div>
            </div>
          </button>

          <button
            onClick={() => {
              soundManager.playClick();
              onSelectMode();
            }}
            className="bg-gradient-to-b from-red-500 via-rose-600 to-blue-600 hover:brightness-105 p-3.5 rounded-xl border-3 border-blue-900 shadow-[0_4px_0_#1e3a8a] active:translate-y-1 active:shadow-[0_1px_0_#1e3a8a] transition-all flex items-center gap-3 group text-left"
          >
            <div className="w-10 h-10 bg-sky-100 rounded-lg flex items-center justify-center text-xl shadow-inner border border-blue-800 shrink-0">
              ⚔️
            </div>
            <div>
              <div className="text-sm md:text-base font-black text-white tracking-tight drop-shadow">ONLINE (VS)</div>
              <div className="text-[10px] font-bold text-sky-100">対戦する（オンライン）</div>
            </div>
          </button>
        </div>

        {/* Two Secondary Buttons */}
        <div className="grid grid-cols-2 gap-4 w-full max-w-2xl">
          <button
            onClick={() => {
              soundManager.playClick();
              onOpenDeck();
            }}
            className="bg-gradient-to-b from-amber-100 to-amber-200 hover:bg-amber-100 p-2.5 rounded-lg border-2 border-amber-600 shadow-[0_3px_0_#9a6324] active:translate-y-0.5 transition-all flex items-center justify-center gap-2.5 font-black text-amber-950"
          >
            <span className="text-xl">🃏</span>
            <div className="text-left">
              <div className="text-xs font-black">DECK / FRIENDS</div>
              <div className="text-[9px] text-amber-800 font-bold">デッキ・友達</div>
            </div>
          </button>

          <button
            onClick={() => {
              soundManager.playClick();
              onOpenGacha();
            }}
            className="bg-gradient-to-b from-amber-100 to-amber-200 hover:bg-amber-100 p-2.5 rounded-lg border-2 border-amber-600 shadow-[0_3px_0_#9a6324] active:translate-y-0.5 transition-all flex items-center justify-center gap-2.5 font-black text-amber-950"
          >
            <span className="text-xl">🎰</span>
            <div className="text-left">
              <div className="text-xs font-black">GACHA / SHOP</div>
              <div className="text-[9px] text-amber-800 font-bold">ガチャ・ショップ</div>
            </div>
          </button>
        </div>
      </div>

      {/* Bottom Footer Bar */}
      <div className="bg-[#E6D2B5] border-t-2 border-[#C8B090] py-2 px-4 flex items-center justify-around z-10 text-[11px] font-black text-amber-950 shrink-0">
        <button onClick={() => alert('ミッション一覧: すべて完了しています！')} className="flex items-center gap-1 hover:text-amber-700 transition-colors">
          <span>📋</span>
          <span>ミッション</span>
        </button>
        <button onClick={() => alert('プレゼント: キャットフード +50 を受け取りました！')} className="flex items-center gap-1 hover:text-amber-700 transition-colors">
          <span>🎁</span>
          <span>プレゼント</span>
        </button>
        <button onClick={() => onOpenUpgrade()} className="flex items-center gap-1 hover:text-amber-700 transition-colors">
          <span>📖</span>
          <span>アルバム・基地</span>
        </button>
        <button onClick={() => alert('お知らせ: 友達大戦争 v2.0 リリース記念キャンペーン開催中！')} className="flex items-center gap-1 hover:text-amber-700 transition-colors">
          <span>📢</span>
          <span>お知らせ</span>
        </button>
      </div>
    </div>
  );
}

// ==========================================
// 3. MODE SELECT SCREEN (オンライン OR オフライン)
// ==========================================
function ModeSelectScreen({
  onSelectOffline,
  onSelectOnline,
  onBack
}: {
  onSelectOffline: () => void;
  onSelectOnline: () => void;
  onBack: () => void;
}) {
  return (
    <div className="flex-1 flex flex-col bg-slate-900 p-4 overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => {
            soundManager.playClick();
            onBack();
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-bold transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> ホームへ戻る
        </button>
        <h2 className="text-xl font-black text-amber-400">バトルモード選択</h2>
        <div className="w-20"></div>
      </div>

      <div className="flex-1 flex items-center justify-center gap-6 max-w-3xl mx-auto w-full">
        <button
          onClick={() => {
            soundManager.playClick();
            onSelectOffline();
          }}
          className="flex-1 bg-gradient-to-br from-indigo-900 via-slate-900 to-blue-950 hover:border-blue-400 p-6 rounded-2xl border-3 border-blue-500/50 shadow-xl transition-all flex flex-col items-center text-center group relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 bg-blue-600 text-white text-[10px] font-black px-3 py-0.5 rounded-bl-xl">
            シングルプレイ
          </div>
          <div className="p-4 bg-blue-600/20 rounded-xl mb-3 group-hover:scale-110 transition-transform">
            <MapPin className="w-10 h-10 text-blue-400" />
          </div>
          <h3 className="text-lg font-black text-white mb-1">オフラインステージ</h3>
          <p className="text-xs text-slate-300 mb-4">
            日本全国、そして未来へと続く世界征服の旅に出発しよう！ステージクリアでXP獲得。
          </p>
          <span className="mt-auto px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs shadow-md w-full">
            ステージを選ぶ
          </span>
        </button>

        <button
          onClick={() => {
            soundManager.playClick();
            onSelectOnline();
          }}
          className="flex-1 bg-gradient-to-br from-purple-900 via-slate-900 to-rose-950 hover:border-purple-400 p-6 rounded-2xl border-3 border-purple-500/50 shadow-xl transition-all flex flex-col items-center text-center group relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 bg-purple-600 text-white text-[10px] font-black px-3 py-0.5 rounded-bl-xl">
            マルチプレイヤー
          </div>
          <div className="p-4 bg-purple-600/20 rounded-xl mb-3 group-hover:scale-110 transition-transform">
            <Globe className="w-10 h-10 text-purple-400" />
          </div>
          <h3 className="text-lg font-black text-white mb-1">オンライン対戦</h3>
          <p className="text-xs text-slate-300 mb-4">
            世界中の猫司令官たちとリアルタイム対戦！ランキング上位を目指して激突せよ。
          </p>
          <span className="mt-auto px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl text-xs shadow-md w-full">
            クイックマッチ開始
          </span>
        </button>
      </div>
    </div>
  );
}

// ==========================================
// 4. STAGE SELECT SCREEN (オフラインステージ選択)
// ==========================================
function StageSelectScreen({
  onSelectStage,
  onBack
}: {
  onSelectStage: (stage: { id: number; name: string; difficulty: string; enemyBoss: string }) => void;
  onBack: () => void;
}) {
  const stages = [
    { id: 1, name: '第1章 東京都の戦い', difficulty: '★☆☆☆☆', enemyBoss: 'わんこ将軍' },
    { id: 2, name: '第2章 大阪府の陣', difficulty: '★★☆☆☆', enemyBoss: 'カバおとこ' },
    { id: 3, name: '第3章 京都府の寺院', difficulty: '★★★☆☆', enemyBoss: 'アリの王様' },
    { id: 4, name: '第4章 北海道の大雪原', difficulty: '★★★★☆', enemyBoss: '黒いゴリラ隊長' },
    { id: 5, name: '最終章 帝国基地の決戦', difficulty: '★★★★★', enemyBoss: 'メカ犬皇帝' }
  ];

  return (
    <div className="flex-1 flex flex-col bg-slate-900 p-4 overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => {
            soundManager.playClick();
            onBack();
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-bold transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> モード選択へ
        </button>
        <h2 className="text-xl font-black text-amber-400">日本編ステージ選択</h2>
        <div className="w-20"></div>
      </div>

      <div className="flex-1 max-w-3xl mx-auto w-full overflow-y-auto space-y-3 pr-1">
        {stages.map((st) => (
          <div
            key={st.id}
            onClick={() => {
              soundManager.playClick();
              onSelectStage(st);
            }}
            className="bg-slate-800/80 hover:bg-slate-800 border-2 border-slate-700 hover:border-amber-400 p-3.5 rounded-xl flex items-center justify-between cursor-pointer transition-all shadow-md group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-500/20 rounded-lg flex items-center justify-center text-amber-400 font-black text-base">
                {st.id}
              </div>
              <div>
                <h3 className="text-sm font-black text-white group-hover:text-amber-300 transition-colors">{st.name}</h3>
                <p className="text-[11px] text-slate-400">ボス: {st.enemyBoss}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <span className="text-[10px] text-slate-400 block">難易度</span>
                <span className="text-xs font-bold text-amber-400">{st.difficulty}</span>
              </div>
              <button className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg text-xs shadow-md flex items-center gap-1">
                出撃準備 <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// 5. BATTLE PREP SCREEN (バトル開始前準備)
// ==========================================
function BattlePrepScreen({
  mode,
  stage,
  deck,
  allCats,
  unlockedCats,
  onStartBattle,
  onBack,
  onOpenDeck
}: {
  mode: 'OFFLINE' | 'ONLINE';
  stage: { id: number; name: string; difficulty: string; enemyBoss: string };
  deck: string[];
  allCats: CatUnit[];
  unlockedCats: string[];
  onStartBattle: () => void;
  onBack: () => void;
  onOpenDeck: () => void;
}) {
  const deckCats = deck.map((id) => allCats.find((c) => c.id === id)!);

  return (
    <div className="flex-1 flex flex-col bg-slate-900 p-4 overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => {
            soundManager.playClick();
            onBack();
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-bold transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> 戻る
        </button>
        <h2 className="text-xl font-black text-amber-400">
          {mode === 'OFFLINE' ? stage.name : 'オンライン対戦準備'}
        </h2>
        <div className="w-20"></div>
      </div>

      <div className="flex-1 max-w-3xl mx-auto w-full grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-black text-white mb-2 flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-red-500" /> バトル情報
            </h3>
            <div className="space-y-2 text-xs text-slate-300">
              <div className="flex justify-between border-b border-slate-700 pb-1.5">
                <span className="text-slate-400">モード</span>
                <span className="font-bold text-amber-400">{mode === 'OFFLINE' ? 'オフライン' : 'PvP'}</span>
              </div>
              <div className="flex justify-between border-b border-slate-700 pb-1.5">
                <span className="text-slate-400">難易度</span>
                <span className="font-bold text-amber-400">{stage.difficulty}</span>
              </div>
              <div className="flex justify-between border-b border-slate-700 pb-1.5">
                <span className="text-slate-400">ボス</span>
                <span className="font-bold text-red-400">{stage.enemyBoss}</span>
              </div>
            </div>
          </div>

          <div className="p-3 bg-amber-500/10 rounded-lg border border-amber-500/30 text-[11px] text-amber-200 mt-2">
            ヒント: 壁役（タンクネコ）とうまく組み合わせよう！
          </div>
        </div>

        <div className="md:col-span-2 bg-slate-800/80 p-4 rounded-xl border border-slate-700 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                <Users className="w-4 h-4 text-cyan-400" /> 出撃編成 (5枠)
              </h3>
              <button
                onClick={() => {
                  soundManager.playClick();
                  onOpenDeck();
                }}
                className="text-[11px] font-bold text-cyan-400 hover:underline"
              >
                編成を変更 →
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2.5">
              {deckCats.map((cat, idx) => (
                <div
                  key={idx}
                  className="bg-slate-900 border border-slate-700 p-2.5 rounded-lg flex flex-col items-center text-center"
                >
                  <span className="text-2xl mb-1">{cat.icon}</span>
                  <span className="text-[10px] font-black truncate w-full">{cat.name}</span>
                  <span className="text-[9px] text-amber-400 font-bold">${cat.cost}</span>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => {
              soundManager.playClick();
              onStartBattle();
            }}
            className="w-full py-3 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-base font-black rounded-xl shadow-[0_4px_0_#991b1b] active:translate-y-1 transition-all flex items-center justify-center gap-2 border-2 border-amber-300 mt-4"
          >
            <Sword className="w-5 h-5" /> バトル開始！ (出撃)
          </button>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 6. BATTLE SCREEN (バトル画面 - タワーディフェンス)
// ==========================================
function BattleScreen({
  mode,
  stage,
  deck,
  allCats,
  baseLevel,
  workerLevel,
  cannonLevel,
  onBattleEnd,
  onReturnHome
}: {
  mode: 'OFFLINE' | 'ONLINE';
  stage: { id: number; name: string; difficulty: string; enemyBoss: string };
  deck: string[];
  allCats: CatUnit[];
  baseLevel: number;
  workerLevel: number;
  cannonLevel: number;
  onBattleEnd: (victory: boolean, xp: number, food: number) => void;
  onReturnHome: () => void;
}) {
  const deckCats = deck.map((id) => allCats.find((c) => c.id === id)!);

  const [money, setMoney] = useState(100);
  const [maxMoney, setMaxMoney] = useState(1000 + workerLevel * 200);
  const [moneyLevel, setMoneyLevel] = useState(1);
  const [playerBaseHp, setPlayerBaseHp] = useState(1000 + baseLevel * 300);
  const [maxPlayerBaseHp] = useState(1000 + baseLevel * 300);
  const [enemyBaseHp, setEnemyBaseHp] = useState(1200);
  const [maxEnemyBaseHp] = useState(1200);

  const [cannonCharge, setCannonCharge] = useState(0);
  const [gameSpeed, setGameSpeed] = useState<1 | 2>(1);

  interface ActiveUnit {
    id: string;
    type: 'cat' | 'enemy';
    name: string;
    icon: string;
    x: number;
    hp: number;
    maxHp: number;
    attack: number;
    speed: number;
    range: number;
  }

  const [units, setUnits] = useState<ActiveUnit[]>([]);
  const [battleResult, setBattleResult] = useState<'VICTORY' | 'DEFEAT' | null>(null);
  const [cooldowns, setCooldowns] = useState<{ [key: string]: number }>({});

  useEffect(() => {
    if (battleResult) return;
    const interval = setInterval(() => {
      setMoney((prev) => Math.min(maxMoney, prev + 15 + moneyLevel * 5));
      setCannonCharge((prev) => Math.min(100, prev + 1.5));
    }, 1000 / gameSpeed);
    return () => clearInterval(interval);
  }, [maxMoney, moneyLevel, gameSpeed, battleResult]);

  useEffect(() => {
    if (battleResult) return;

    const interval = setInterval(() => {
      setUnits((prevUnits) => {
        let updated = [...prevUnits];

        updated = updated.map((u) => {
          if (u.type === 'cat') {
            return { ...u, x: u.x + u.speed * 0.4 * gameSpeed };
          } else {
            return { ...u, x: u.x - u.speed * 0.4 * gameSpeed };
          }
        });

        for (let i = 0; i < updated.length; i++) {
          for (let j = 0; j < updated.length; j++) {
            if (i === j) continue;
            const u1 = updated[i];
            const u2 = updated[j];
            if (u1.type !== u2.type && u1.type === 'cat') {
              if (Math.abs(u1.x - u2.x) < 3.5) {
                soundManager.playHit();
                u2.hp -= u1.attack * 0.2;
                u1.hp -= u2.attack * 0.15;
                u1.x -= u1.speed * 0.2;
              }
            }
          }
        }

        updated.forEach((u) => {
          if (u.type === 'cat' && u.x >= 88) {
            soundManager.playHit();
            setEnemyBaseHp((hp) => {
              const next = hp - u.attack * 0.3;
              if (next <= 0) {
                setBattleResult('VICTORY');
                soundManager.playVictory();
                onBattleEnd(true, 2500, 100);
              }
              return Math.max(0, next);
            });
            u.hp = 0;
          }
          if (u.type === 'enemy' && u.x <= 8) {
            soundManager.playHit();
            setPlayerBaseHp((hp) => {
              const next = hp - u.attack * 0.3;
              if (next <= 0) {
                setBattleResult('DEFEAT');
                onBattleEnd(false, 0, 0);
              }
              return Math.max(0, next);
            });
            u.hp = 0;
          }
        });

        return updated.filter((u) => u.hp > 0 && u.x >= 0 && u.x <= 100);
      });
    }, 100);

    return () => clearInterval(interval);
  }, [battleResult, gameSpeed]);

  useEffect(() => {
    if (battleResult) return;
    const enemySpawner = setInterval(() => {
      const enemyTypes = [
        { name: 'わんこ', icon: '🐶', hp: 100, attack: 20, speed: 1.5, range: 30 },
        { name: 'カバお', icon: '🦛', hp: 300, attack: 45, speed: 0.8, range: 35 },
        { name: 'ゴリさん', icon: '🦍', hp: 500, attack: 80, speed: 1.2, range: 40 }
      ];
      const randomEnemy = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];
      setUnits((prev) => [
        ...prev,
        {
          id: 'enemy_' + Math.random(),
          type: 'enemy',
          name: randomEnemy.name,
          icon: randomEnemy.icon,
          x: 88,
          hp: randomEnemy.hp,
          maxHp: randomEnemy.hp,
          attack: randomEnemy.attack,
          speed: randomEnemy.speed,
          range: randomEnemy.range
        }
      ]);
    }, 4500 / gameSpeed);

    return () => clearInterval(enemySpawner);
  }, [battleResult, gameSpeed]);

  const deployCat = (cat: CatUnit) => {
    if (money < cat.cost) return;
    if (cooldowns[cat.id]) return;

    soundManager.playDeploy();
    setMoney((m) => m - cat.cost);
    setUnits((prev) => [
      ...prev,
      {
        id: 'cat_' + Math.random(),
        type: 'cat',
        name: cat.name,
        icon: cat.icon,
        x: 10,
        hp: cat.hp,
        maxHp: cat.hp,
        attack: cat.attack,
        speed: cat.speed,
        range: cat.range
      }
    ]);

    setCooldowns((prev) => ({ ...prev, [cat.id]: cat.cooldown }));
    const timer = setInterval(() => {
      setCooldowns((prev) => {
        const current = prev[cat.id] || 0;
        if (current <= 0.2) {
          clearInterval(timer);
          const copy = { ...prev };
          delete copy[cat.id];
          return copy;
        }
        return { ...prev, [cat.id]: current - 0.2 };
      });
    }, 200);
  };

  const upgradeWorker = () => {
    const cost = moneyLevel * 150;
    if (money < cost) return;
    soundManager.playClick();
    setMoney((m) => m - cost);
    setMoneyLevel((l) => l + 1);
    setMaxMoney((m) => m + 300);
  };

  const fireCannon = () => {
    if (cannonCharge < 100) return;
    soundManager.playCannon();
    setCannonCharge(0);
    setUnits((prev) =>
      prev.map((u) => (u.type === 'enemy' ? { ...u, hp: u.hp - 350 } : u)).filter((u) => u.hp > 0)
    );
  };

  return (
    <div className="flex-1 flex flex-col bg-sky-950 overflow-hidden relative select-none">
      <div className="bg-slate-950/95 border-b border-slate-800 px-4 py-2 flex items-center justify-between z-20 shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              soundManager.playClick();
              onReturnHome();
            }}
            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-bold transition-colors"
          >
            降参して帰還
          </button>
          <span className="text-xs font-black text-amber-400">{stage.name}</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold text-cyan-400">にゃんこ城</span>
            <div className="w-28 h-2.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
              <div
                className="h-full bg-cyan-500 transition-all duration-300"
                style={{ width: `${(playerBaseHp / maxPlayerBaseHp) * 100}%` }}
              ></div>
            </div>
            <span className="text-[10px] font-mono tabular-nums">{Math.ceil(playerBaseHp)}</span>
          </div>

          <div className="text-sm font-black text-rose-500">VS</div>

          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-mono tabular-nums">{Math.ceil(enemyBaseHp)}</span>
            <div className="w-28 h-2.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
              <div
                className="h-full bg-rose-500 transition-all duration-300"
                style={{ width: `${(enemyBaseHp / maxEnemyBaseHp) * 100}%` }}
              ></div>
            </div>
            <span className="text-[10px] font-bold text-rose-400">敵基地</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setGameSpeed((s) => (s === 1 ? 2 : 1))}
            className="px-2.5 py-1 bg-amber-600 hover:bg-amber-500 rounded-lg text-xs font-black shadow-md"
          >
            {gameSpeed}x 速度
          </button>
        </div>
      </div>

      <div className="flex-1 relative bg-gradient-to-b from-sky-400 via-sky-300 to-emerald-600 overflow-hidden flex items-end">
        <div className="absolute inset-0 opacity-30 pointer-events-none flex justify-around items-start pt-6 text-5xl">
          ☁️ ⛰️ ☁️ ☀️ ⛰️
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-24 bg-emerald-700 border-t-3 border-emerald-800 flex items-center">
          <div className="absolute left-4 bottom-3 text-6xl select-none drop-shadow-lg">
            🏰
          </div>
          <div className="absolute right-4 bottom-3 text-6xl select-none drop-shadow-lg scale-x-[-1]">
            🏰
          </div>

          {units.map((u) => (
            <div
              key={u.id}
              className="absolute bottom-4 flex flex-col items-center transition-all duration-75"
              style={{ left: `${u.x}%`, transform: 'translateX(-50%)' }}
            >
              <div className="w-8 h-1.5 bg-black/60 rounded-full overflow-hidden mb-0.5 border border-white/20">
                <div
                  className={`h-full ${u.type === 'cat' ? 'bg-cyan-400' : 'bg-rose-500'}`}
                  style={{ width: `${(u.hp / u.maxHp) * 100}%` }}
                ></div>
              </div>
              <span className="text-2xl filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)] animate-bounce">
                {u.icon}
              </span>
            </div>
          ))}
        </div>

        <div className="absolute top-3 right-4 z-10">
          <button
            onClick={fireCannon}
            disabled={cannonCharge < 100}
            className={`px-3 py-1.5 rounded-xl font-black text-xs shadow-md border flex items-center gap-1.5 transition-all ${
              cannonCharge >= 100
                ? 'bg-gradient-to-r from-red-600 to-amber-500 text-white border-amber-300 animate-pulse cursor-pointer scale-105'
                : 'bg-slate-800/80 text-slate-400 border-slate-700 cursor-not-allowed'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            ニャンコ砲 ({Math.floor(cannonCharge)}%)
          </button>
        </div>
      </div>

      <div className="bg-slate-950 p-3 border-t border-slate-800 flex items-center justify-between gap-4 z-20 shrink-0">
        <div className="flex items-center gap-3 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800">
          <div>
            <div className="flex items-center gap-1 text-[11px] text-amber-400 font-bold mb-0.5">
              <Coins className="w-3.5 h-3.5" /> 所持金: <span className="text-sm font-black tabular-nums">${Math.floor(money)}</span> / ${maxMoney}
            </div>
            <div className="w-28 h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-amber-400" style={{ width: `${(money / maxMoney) * 100}%` }}></div>
            </div>
          </div>

          <button
            onClick={upgradeWorker}
            className="px-3 py-1.5 bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-slate-950 font-black rounded-lg text-[11px] shadow-md border border-amber-300"
          >
            働きネコLv.{moneyLevel}
            <span className="block text-[9px] text-slate-950/80">${moneyLevel * 150}</span>
          </button>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
          {deckCats.map((cat) => {
            const cd = cooldowns[cat.id] || 0;
            const canAfford = money >= cat.cost && cd <= 0;

            return (
              <button
                key={cat.id}
                onClick={() => deployCat(cat)}
                disabled={!canAfford}
                className={`w-16 h-20 rounded-xl p-1.5 flex flex-col items-center justify-between border-2 transition-all relative overflow-hidden ${
                  canAfford
                    ? 'bg-slate-800 hover:bg-slate-700 border-amber-400 shadow-md cursor-pointer active:scale-95'
                    : 'bg-slate-900/60 border-slate-800 opacity-60 cursor-not-allowed'
                }`}
              >
                {cd > 0 && (
                  <div className="absolute inset-0 bg-black/70 flex items-center justify-center text-white font-black text-[10px]">
                    {cd.toFixed(1)}s
                  </div>
                )}
                <span className="text-2xl">{cat.icon}</span>
                <span className="text-[10px] font-black truncate w-full text-white">{cat.name}</span>
                <span className={`text-[10px] font-black ${canAfford ? 'text-amber-400' : 'text-slate-500'}`}>
                  ${cat.cost}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {battleResult && (
        <div className="absolute inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border-3 border-amber-400 p-6 rounded-2xl max-w-sm w-full text-center shadow-2xl">
            {battleResult === 'VICTORY' ? (
              <>
                <div className="text-5xl mb-3 animate-bounce">🏆</div>
                <h2 className="text-3xl font-black text-amber-400 mb-1">大勝利！！</h2>
                <p className="text-xs text-slate-300 mb-4">敵基地を完全制圧しました！</p>
                <div className="bg-slate-950 p-3 rounded-xl mb-4 flex justify-around border border-slate-800 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block">獲得 XP</span>
                    <span className="font-black text-emerald-400">+2,500</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">キャットフード</span>
                    <span className="font-black text-amber-400">+100</span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="text-5xl mb-3">💀</div>
                <h2 className="text-3xl font-black text-rose-500 mb-1">敗北…</h2>
                <p className="text-xs text-slate-300 mb-4">にゃんこ城が陥落してしまいました。</p>
              </>
            )}

            <button
              onClick={() => {
                soundManager.playClick();
                onReturnHome();
              }}
              className="w-full py-3 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black rounded-xl text-sm shadow-md border border-amber-200"
            >
              ホーム画面へ戻る
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 7. GACHA SCREEN (にゃんこガチャ)
// ==========================================
function GachaScreen({
  catFood,
  setCatFood,
  unlockedCats,
  setUnlockedCats,
  allCats,
  onBack,
  gachaResult,
  setGachaResult
}: {
  catFood: number;
  setCatFood: React.Dispatch<React.SetStateAction<number>>;
  unlockedCats: string[];
  setUnlockedCats: React.Dispatch<React.SetStateAction<string[]>>;
  allCats: CatUnit[];
  onBack: () => void;
  gachaResult: CatUnit | null;
  setGachaResult: React.Dispatch<React.SetStateAction<CatUnit | null>>;
}) {
  const [spinning, setSpinning] = useState(false);

  const pullGacha = () => {
    if (catFood < 150) {
      alert('キャットフードが足りません！');
      return;
    }
    soundManager.playClick();
    setCatFood((f) => f - 150);
    setSpinning(true);

    setTimeout(() => {
      setSpinning(false);
      const randomCat = allCats[Math.floor(Math.random() * allCats.length)];
      setGachaResult(randomCat);
      if (!unlockedCats.includes(randomCat.id)) {
        setUnlockedCats((prev) => [...prev, randomCat.id]);
      }
      soundManager.playVictory();
    }, 1200);
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-900 p-4 overflow-hidden relative">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => {
            soundManager.playClick();
            onBack();
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-bold transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> ホームへ戻る
        </button>
        <h2 className="text-xl font-black text-amber-400">レアにゃんこガチャ</h2>
        <div className="flex items-center gap-1.5 bg-slate-800 px-3 py-1 rounded-full border border-slate-700 text-xs">
          <span className="text-amber-400">💎</span>
          <span className="font-black">{catFood}</span>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto w-full text-center">
        <div className="relative mb-4">
          <div className="text-7xl animate-pulse">🎰</div>
          {spinning && <div className="absolute inset-0 flex items-center justify-center text-3xl animate-spin">✨</div>}
        </div>

        <h3 className="text-xl font-black text-white mb-1">超レアにゃんこをゲットしよう！</h3>
        <p className="text-xs text-slate-300 mb-6">1回 150 キャットフードで強力な仲間を引き当てろ！</p>

        <button
          onClick={pullGacha}
          disabled={spinning}
          className="px-8 py-3.5 bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-yellow-400 text-slate-950 text-lg font-black rounded-xl shadow-[0_4px_0_#b45309] active:translate-y-1 transition-all border-2 border-amber-200"
        >
          {spinning ? 'ガチャ回転中…' : '1回ガチャを引く (💎150)'}
        </button>
      </div>

      {gachaResult && (
        <div className="absolute inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border-3 border-amber-400 p-6 rounded-2xl max-w-sm w-full text-center shadow-2xl">
            <div className="text-[10px] uppercase tracking-widest text-amber-400 font-black mb-1">
              ✨ 獲得にゃんこ ✨
            </div>
            <div className="text-6xl mb-3 animate-bounce">{gachaResult.icon}</div>
            <h3 className="text-2xl font-black text-white mb-1">{gachaResult.name}</h3>
            <span className="inline-block px-2.5 py-0.5 bg-amber-500/20 text-amber-300 rounded-full text-[10px] font-bold mb-3">
              {gachaResult.rarity}
            </span>
            <p className="text-xs text-slate-300 mb-4">{gachaResult.description}</p>

            <button
              onClick={() => {
                soundManager.playClick();
                setGachaResult(null);
              }}
              className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-sm shadow-md"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 8. DECK SCREEN (にゃんこ編成)
// ==========================================
function DeckScreen({
  deck,
  setDeck,
  unlockedCats,
  allCats,
  onBack
}: {
  deck: string[];
  setDeck: React.Dispatch<React.SetStateAction<string[]>>;
  unlockedCats: string[];
  allCats: CatUnit[];
  onBack: () => void;
}) {
  const [selectedDeckSlot, setSelectedDeckSlot] = useState<number>(0);

  const deckCats = deck.map((id) => allCats.find((c) => c.id === id)!);
  const availableCats = allCats.filter((c) => unlockedCats.includes(c.id));

  const replaceCatInDeck = (catId: string) => {
    soundManager.playClick();
    const newDeck = [...deck];
    newDeck[selectedDeckSlot] = catId;
    setDeck(newDeck);
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-900 p-4 overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => {
            soundManager.playClick();
            onBack();
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-bold transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> ホームへ戻る
        </button>
        <h2 className="text-xl font-black text-amber-400">にゃんこ編成</h2>
        <div className="w-20"></div>
      </div>

      <div className="flex-1 max-w-3xl mx-auto w-full grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700 flex flex-col">
          <h3 className="text-xs font-black text-slate-400 mb-3">出撃スロット (タップして変更)</h3>
          <div className="space-y-2">
            {deckCats.map((cat, idx) => (
              <div
                key={idx}
                onClick={() => setSelectedDeckSlot(idx)}
                className={`p-2.5 rounded-lg border-2 flex items-center justify-between cursor-pointer transition-all ${
                  selectedDeckSlot === idx
                    ? 'bg-amber-500/20 border-amber-400'
                    : 'bg-slate-900 border-slate-700 hover:border-slate-500'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl">{cat.icon}</span>
                  <div>
                    <h4 className="text-xs font-black text-white">{cat.name}</h4>
                    <span className="text-[10px] text-amber-400">コスト: ${cat.cost}</span>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-slate-400"># {idx + 1}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="md:col-span-2 bg-slate-800/80 p-4 rounded-xl border border-slate-700 flex flex-col">
          <h3 className="text-xs font-black text-slate-400 mb-3">所持しているにゃんこ一覧</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 overflow-y-auto max-h-[260px] pr-1">
            {availableCats.map((cat) => {
              const isInDeck = deck.includes(cat.id);
              return (
                <div
                  key={cat.id}
                  onClick={() => replaceCatInDeck(cat.id)}
                  className={`p-3 rounded-lg border-2 flex flex-col items-center text-center cursor-pointer transition-all ${
                    isInDeck
                      ? 'bg-amber-500/10 border-amber-400/60'
                      : 'bg-slate-900 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  <span className="text-3xl mb-1">{cat.icon}</span>
                  <h4 className="text-xs font-black text-white mb-0.5">{cat.name}</h4>
                  <p className="text-[10px] text-slate-400 line-clamp-1 mb-1">{cat.description}</p>
                  <span className="mt-auto text-[10px] font-bold text-amber-400">${cat.cost}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 9. UPGRADE SCREEN (パワーアップ)
// ==========================================
function UpgradeScreen({
  coins,
  setCoins,
  baseLevel,
  setBaseLevel,
  workerLevel,
  setWorkerLevel,
  cannonLevel,
  setCannonLevel,
  onBack
}: {
  coins: number;
  setCoins: React.Dispatch<React.SetStateAction<number>>;
  baseLevel: number;
  setBaseLevel: React.Dispatch<React.SetStateAction<number>>;
  workerLevel: number;
  setWorkerLevel: React.Dispatch<React.SetStateAction<number>>;
  cannonLevel: number;
  setCannonLevel: React.Dispatch<React.SetStateAction<number>>;
  onBack: () => void;
}) {
  const upgradeCost = (lvl: number) => lvl * 1000;

  const handleUpgrade = (type: 'base' | 'worker' | 'cannon') => {
    const currentLvl = type === 'base' ? baseLevel : type === 'worker' ? workerLevel : cannonLevel;
    const cost = upgradeCost(currentLvl);

    if (coins < cost) {
      alert('コインが足りません！');
      return;
    }

    soundManager.playClick();
    setCoins((c) => c - cost);
    if (type === 'base') setBaseLevel((l) => l + 1);
    if (type === 'worker') setWorkerLevel((l) => l + 1);
    if (type === 'cannon') setCannonLevel((l) => l + 1);
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-900 p-4 overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => {
            soundManager.playClick();
            onBack();
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-bold transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> ホームへ戻る
        </button>
        <h2 className="text-xl font-black text-amber-400">パワーアップ基地</h2>
        <div className="flex items-center gap-1.5 bg-slate-800 px-3 py-1 rounded-full border border-slate-700 text-xs">
          <span className="text-amber-400">🪙</span>
          <span className="font-black">{coins.toLocaleString()} コイン</span>
        </div>
      </div>

      <div className="flex-1 max-w-2xl mx-auto w-full space-y-3 overflow-y-auto pr-1">
        <UpgradeRow
          title="城の耐久力"
          level={baseLevel}
          description="城のHPが増加し、敵の攻撃に耐えやすくなります。"
          cost={upgradeCost(baseLevel)}
          onUpgrade={() => handleUpgrade('base')}
          icon="🏰"
        />
        <UpgradeRow
          title="働きネコのお財布"
          level={workerLevel}
          description="バトル中の資金上限と生産スピードがアップします。"
          cost={upgradeCost(workerLevel)}
          onUpgrade={() => handleUpgrade('worker')}
          icon="💰"
        />
        <UpgradeRow
          title="大砲の威力"
          level={cannonLevel}
          description="砲撃のダメージが上昇し、敵を一掃しやすくなります。"
          cost={upgradeCost(cannonLevel)}
          onUpgrade={() => handleUpgrade('cannon')}
          icon="⚡"
        />
      </div>
    </div>
  );
}

function UpgradeRow({
  title,
  level,
  description,
  cost,
  onUpgrade,
  icon
}: {
  title: string;
  level: number;
  description: string;
  cost: number;
  onUpgrade: () => void;
  icon: string;
}) {
  return (
    <div className="bg-slate-800/80 border border-slate-700 p-4 rounded-xl flex items-center justify-between shadow-md">
      <div className="flex items-center gap-3">
        <div className="text-3xl p-2.5 bg-slate-900 rounded-lg">{icon}</div>
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <h3 className="text-sm font-black text-white">{title}</h3>
            <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.2 rounded-full font-bold">
              Lv.{level}
            </span>
          </div>
          <p className="text-[11px] text-slate-300">{description}</p>
        </div>
      </div>

      <button
        onClick={onUpgrade}
        className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-black rounded-lg shadow-sm flex flex-col items-center shrink-0 text-xs"
      >
        <span>レベルアップ</span>
        <span className="text-[10px] text-emerald-200 tabular-nums">🪙 {cost.toLocaleString()}</span>
      </button>
    </div>
  );
}
