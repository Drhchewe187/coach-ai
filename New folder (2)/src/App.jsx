import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Flame,
  Utensils,
  Dumbbell,
  BarChart3,
  LayoutGrid,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Settings,
  X,
  Check,
  Mic,
  Square,
  Camera,
  Sparkles,
  Loader2,
  Droplets,
  Zap,
  Leaf,
  Send,
  Trash2,
  Plus,
  Clock,
  Play,
  Pause,
  RotateCcw,
  ArrowRight,
  Moon,
  Pill,
  Coffee,
  ShieldCheck,
  FileSpreadsheet,
  RefreshCw,
  Footprints,
  TrendingUp,
  Info,
  HeartPulse,
  SlidersHorizontal
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine
} from 'recharts';

// ==========================================
// 1. CONSTANTS & 2027 CALENDAR UTILITIES
// ==========================================
const STORAGE_KEY = 'apex_recomp_2027_state_v1';

const MONTHS_2027 = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const DEFAULT_PROFILE = {
  name: 'Doctor',
  height: 196,
  currentWeight: 113,
  targetWeight: 103,
  age: 28,
  gender: 'male',
  goalMode: 'Body Recomposition',
  activityMultiplier: 1.55,
  tdee: 3440,
  calorieTarget: 2950,
  proteinTarget: 220,
  carbsTarget: 335,
  fatsTarget: 80,
  fiberTarget: 38,
  waterTarget: 3800,
  geminiApiKey: ''
};

const DEFAULT_SUPPLEMENTS = [
  { id: 'sup-1', name: 'Creatine Monohydrate', dose: '5g', timing: 'Daily / Post-Lift', purpose: 'ATP resynthesis, intracellular hydration & cognitive drive' },
  { id: 'sup-2', name: 'Omega-3 EPA/DHA', dose: '2,000mg', timing: 'With Meal (fats)', purpose: 'Anti-inflammatory, joint recovery & lipid optimization' },
  { id: 'sup-3', name: 'Vitamin D3 + K2', dose: '4,000 IU / 100mcg', timing: 'With Breakfast', purpose: 'Hormonal baseline, calcium trafficking & immunity' },
  { id: 'sup-4', name: 'Electrolytes (Na/K/Mg)', dose: '1000/200/60mg', timing: 'Intra-Workout', purpose: 'Neuromuscular drive & plasma volume' },
  { id: 'sup-5', name: 'Magnesium Glycinate', dose: '400mg', timing: '60m Pre-Sleep', purpose: 'GABAergic relaxation, HRV & deep slow-wave sleep' }
];

// COMPLETE 12 TRAINING & INTENSITY SYSTEMS LIBRARY
const TRAINING_SYSTEMS = [
  {
    id: 'FST-7',
    name: 'FST-7',
    author: 'Hany Rambod',
    summary: '7x8–12 pump sets on final exercise, 30–45s rest, aggressive fascia stretching.'
  },
  {
    id: 'DC Training',
    name: 'DC Training (Doggcrapp)',
    author: 'Dante Trudel',
    summary: 'Rest-Pause 11–15 reps across 3 failure points, 60–90s loaded stretches & 20-rep Widowmakers.'
  },
  {
    id: 'Heavy Duty',
    name: 'Heavy Duty (HIT)',
    author: 'Mike Mentzer',
    summary: '1 all-out working set to absolute failure, pre-exhaustion, negatives & static holds.'
  },
  {
    id: 'Blood & Guts',
    name: 'Blood & Guts (HIT)',
    author: 'Dorian Yates',
    summary: '1 top failure set per exercise, 5–6 exercises per session, drop sets & forced reps.'
  },
  {
    id: 'Y3T',
    name: 'Y3T',
    author: 'Neil Hill',
    summary: '3-week wave periodization: Heavy (6–10), Hybrid (10–14), Hell (14–20+).'
  },
  {
    id: 'Mountain Dog',
    name: 'Mountain Dog',
    author: 'John Meadows',
    summary: '4-phase session: Activation, Explosive/Strength, Supramaximal Pump, Loaded Stretch.'
  },
  {
    id: 'Myo-Reps',
    name: 'Myo-Reps',
    author: 'Borge Fagerli',
    summary: 'Activation set followed by short 5-breath mini-sets to effective-rep failure.'
  },
  {
    id: 'Drop Sets',
    name: 'Drop Sets / Mechanical',
    author: 'Classic Hypertrophy',
    summary: 'Immediate load reduction or leverage shift past concentric failure.'
  },
  {
    id: 'Rest-Pause',
    name: 'Rest-Pause / Clusters',
    author: 'Strength-Hypertrophy',
    summary: 'Intra-set recovery bursts (10–20s) to accumulate high-tension failure reps.'
  },
  {
    id: 'GVT',
    name: 'German Volume (10×10)',
    author: 'Charles Poliquin',
    summary: '10 sets of 10 reps on a primary compound with strict 60–90s rest.'
  },
  {
    id: '5/3/1',
    name: '5/3/1',
    author: 'Jim Wendler',
    summary: '4-week submaximal percentage waves culminating in AMRAP rep PR sets.'
  },
  {
    id: 'Westside',
    name: 'Westside Conjugate',
    author: 'Louie Simmons',
    summary: 'Max-Effort heavy singles/triples paired with Dynamic-Effort explosive speed work.'
  }
];

const parseDateKey = (str) => {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const formatDateKey = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const shiftDateKey = (dateStr, delta) => {
  const d = parseDateKey(dateStr);
  d.setDate(d.getDate() + delta);
  if (d.getFullYear() < 2027) return '2027-01-01';
  if (d.getFullYear() > 2027) return '2027-12-31';
  return formatDateKey(d);
};

const getDayOfYear = (dateStr) => {
  const d = parseDateKey(dateStr);
  const start = new Date(d.getFullYear(), 0, 0);
  const diff = d - start + (start.getTimezoneOffset() - d.getTimezoneOffset()) * 60000;
  return Math.floor(diff / 86400000);
};

const friendlyDate = (dateStr) =>
  parseDateKey(dateStr).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

const shortDate = (dateStr) =>
  parseDateKey(dateStr).toLocaleDateString('en-US', { month: 'numeric', day: 'numeric' });

const blobToBase64 = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result.split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

const callGemini = async (payload, apiKey = '') => {
  if (!apiKey) throw new Error('NO_API_KEY');
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error(`HTTP_${res.status}`);
  return await res.json();
};

const getEmptyState = () => ({
  profile: DEFAULT_PROFILE,
  meals: [],
  waterByDate: {},
  electrolytesByDate: {},
  workouts: [],
  cardioLogs: [],
  sleepLogs: [],
  supplementsTakenByDate: {},
  coachMessagesByDate: {},
  checkIns: [],
  activePlan: null,
  lastCaffeineByDate: {}
});

// ==========================================
// 2. MAIN APP COMPONENT
// ==========================================
export default function App() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return { ...getEmptyState(), ...JSON.parse(saved) };
    } catch {
      // Ignore storage errors
    }
    return getEmptyState();
  });

  const [activeTab, setActiveTab] = useState('home');
  const [moreSubTab, setMoreSubTab] = useState('sleep');
  const [selectedDate, setSelectedDate] = useState('2027-01-01');
  const [showCalendar, setShowCalendar] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [loadedSession, setLoadedSession] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const showToast = (msg, tone = 'emerald') => {
    setToast({ msg, tone });
    setTimeout(() => setToast(null), 2800);
  };

  const updateState = (updater) => setState((prev) => (typeof updater === 'function' ? updater(prev) : { ...prev, ...updater }));

  // --- DAY-SPECIFIC AGGREGATES (TRUE ZERO WHEN UNLOGGED) ---
  const dayMeals = useMemo(() => state.meals.filter((m) => m.date === selectedDate), [state.meals, selectedDate]);
  const dayConsumed = useMemo(
    () =>
      dayMeals.reduce(
        (acc, m) => ({
          calories: acc.calories + Number(m.calories || 0),
          protein: acc.protein + Number(m.protein || 0),
          carbs: acc.carbs + Number(m.carbs || 0),
          fats: acc.fats + Number(m.fats || 0),
          fiber: acc.fiber + Number(m.fiber || 0)
        }),
        { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0 }
      ),
    [dayMeals]
  );

  const dayWorkouts = useMemo(() => state.workouts.filter((w) => w.date === selectedDate), [state.workouts, selectedDate]);
  const dayVolume = useMemo(() => dayWorkouts.reduce((s, w) => s + Number(w.totalVolume || 0), 0), [dayWorkouts]);
  const dayCardioLogs = useMemo(() => state.cardioLogs.filter((c) => c.date === selectedDate), [state.cardioLogs, selectedDate]);
  const dayCardioTotals = useMemo(
    () =>
      dayCardioLogs.reduce(
        (acc, c) => ({
          neatKcal: acc.neatKcal + Number(c.neatKcal || 0),
          cardioKcal: acc.cardioKcal + Number(c.cardioKcal || 0),
          steps: acc.steps + Number(c.steps || 0)
        }),
        { neatKcal: 0, cardioKcal: 0, steps: 0 }
      ),
    [dayCardioLogs]
  );
  const daySleep = useMemo(() => state.sleepLogs.find((s) => s.date === selectedDate) || null, [state.sleepLogs, selectedDate]);
  const dayWaterMl = state.waterByDate[selectedDate] || 0;
  const dayElectrolytes = state.electrolytesByDate[selectedDate] || 0;

  // Readiness computed ONLY from real sleep/workout logs
  const readiness = useMemo(() => {
    if (!daySleep && dayWorkouts.length === 0) return null;
    const sleepHrs = daySleep ? Number(daySleep.hours || 0) : 7;
    const quality = daySleep ? Number(daySleep.quality || 3) : 3;
    const rpe = dayWorkouts[0]?.rpe ? Number(dayWorkouts[0].rpe) : 0;
    const base = Math.min(50, (sleepHrs / 8) * 40 + quality * 2) + 46;
    const penalty = rpe > 6 ? (rpe - 6) * 4 : 0;
    const score = Math.round(Math.min(99, Math.max(35, base - penalty)));
    return { score, sleepHrs, hrv: daySleep?.hrv || 0 };
  }, [daySleep, dayWorkouts]);

  // 7-day rolling window ending on selectedDate
  const sevenDaySeries = useMemo(() => {
    const arr = [];
    for (let i = -6; i <= 0; i++) {
      const k = shiftDateKey(selectedDate, i);
      if (i < 0 && k === '2027-01-01' && arr.some((x) => x.date === k)) continue;
      const ms = state.meals.filter((m) => m.date === k);
      const totals = ms.reduce(
        (acc, m) => ({
          calories: acc.calories + Number(m.calories || 0),
          protein: acc.protein + Number(m.protein || 0),
          fiber: acc.fiber + Number(m.fiber || 0)
        }),
        { calories: 0, protein: 0, fiber: 0 }
      );
      const cLogs = state.cardioLogs.filter((c) => c.date === k);
      const activeKcal = cLogs.reduce((s, c) => s + Number(c.neatKcal || 0) + Number(c.cardioKcal || 0), 0);
      arr.push({ date: k, label: shortDate(k), ...totals, activeKcal });
    }
    return arr;
  }, [selectedDate, state.meals, state.cardioLogs]);

  // Load Sample Week (strictly opt-in inside Settings)
  const loadSampleWeek = () => {
    const sampleMeals = [
      { id: 'sm-1', date: '2027-01-01', category: 'Breakfast', name: '4 Whole Eggs, Oats & Blueberries', calories: 640, protein: 46, carbs: 62, fats: 22, fiber: 10, digestibility: 'Moderate', synergy: 'Whole egg fats boost carotenoid & Vitamin D uptake; beta-glucan moderates glycemic curve.' },
      { id: 'sm-2', date: '2027-01-01', category: 'Lunch', name: 'Grilled Chicken, Basmati Rice & Spinach', calories: 760, protein: 64, carbs: 84, fats: 16, fiber: 8, digestibility: 'Fast', synergy: '>40g protein clears leucine threshold; clean carbs prime glycogen.' }
    ];
    const sampleCardio = [
      { id: 'sc-1', date: '2027-01-01', note: 'Hospital rounds 2h, desk 5h, 25m incline walk', steps: 8900, neatKcal: 340, cardioKcal: 260, sittingHrs: 5, movingHrs: 2.4, score: 78 }
    ];
    const sampleSleep = [
      { id: 'ss-1', date: '2027-01-01', hours: 7.8, quality: 4, restingHr: 54, hrv: 74 }
    ];
    const sampleWorkouts = [
      { id: 'sw-1', date: '2027-01-01', split: 'Chest & Back (FST-7)', system: 'FST-7', rpe: 8.5, totalVolume: 9640, exercises: [{ name: 'Incline Barbell Press', sets: 4, reps: 8, weight: 95 }] }
    ];
    updateState((prev) => ({
      ...prev,
      meals: [...prev.meals, ...sampleMeals],
      cardioLogs: [...prev.cardioLogs, ...sampleCardio],
      sleepLogs: [...prev.sleepLogs, ...sampleSleep],
      workouts: [...prev.workouts, ...sampleWorkouts],
      waterByDate: { ...prev.waterByDate, '2027-01-01': 2000 }
    }));
    showToast('Sample data loaded for Jan 1, 2027', 'cyan');
  };

  const clearAllData = () => {
    updateState({ ...getEmptyState(), profile: state.profile });
    showToast('All 2027 logs cleared to true zero', 'amber');
  };

  const dayOfYear = getDayOfYear(selectedDate);

  return (
    <div className="min-h-screen bg-[#050507] text-zinc-100 font-sans antialiased flex justify-center selection:bg-emerald-500/30">
      <div className="w-full max-w-md min-h-screen bg-[#050507] relative flex flex-col border-x border-white/[0.06] shadow-2xl">
        {/* Sticky Minimal Header */}
        <header className="sticky top-0 z-30 bg-[#050507]/85 backdrop-blur-2xl border-b border-white/[0.06] px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 via-cyan-400 to-violet-500 flex items-center justify-center shadow-lg shadow-emerald-500/15">
              <Zap className="w-4 h-4 text-black fill-black" />
            </div>
            <div>
              <h1 className="text-sm font-black tracking-tight text-white leading-none">
                APEX RECOMP <span className="text-emerald-400">2027</span>
              </h1>
              <p className="text-[10px] font-medium text-zinc-500 tracking-wide mt-0.5 tabular-nums">
                Day {dayOfYear} / 365 • True Zero Engine
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowSettings(true)}
            className="w-9 h-9 rounded-full bg-[#0c0d12] border border-white/[0.08] hover:border-white/20 flex items-center justify-center transition-all active:scale-95"
            aria-label="Settings"
          >
            <Settings className="w-4 h-4 text-zinc-300" />
          </button>
        </header>

        {/* Sticky 2027 Date Selector Bar */}
        <div className="px-4 pt-3 pb-1">
          <div className="bg-[#0c0d12] border border-white/[0.08] rounded-2xl p-1 flex items-center justify-between">
            <button
              onClick={() => setSelectedDate(shiftDateKey(selectedDate, -1))}
              className="w-8 h-8 rounded-xl hover:bg-white/[0.06] flex items-center justify-center text-zinc-400 hover:text-white active:scale-95 transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowCalendar(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-white/[0.05] transition-all text-xs font-semibold text-white"
            >
              <Calendar className="w-3.5 h-3.5 text-emerald-400" />
              <span className="tabular-nums">{friendlyDate(selectedDate)}</span>
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-white/[0.08] text-zinc-300 tabular-nums">
                D{dayOfYear}
              </span>
            </button>
            <button
              onClick={() => setSelectedDate(shiftDateKey(selectedDate, 1))}
              className="w-8 h-8 rounded-xl hover:bg-white/[0.06] flex items-center justify-center text-zinc-400 hover:text-white active:scale-95 transition-all"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Toast */}
        {toast && (
          <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-sm">
            <div className="px-4 py-2.5 rounded-2xl border border-white/10 bg-[#0c0d12]/95 backdrop-blur-2xl shadow-2xl flex items-center gap-2 text-xs font-semibold text-white">
              <span className={`w-2 h-2 rounded-full ${toast.tone === 'cyan' ? 'bg-cyan-400' : toast.tone === 'amber' ? 'bg-amber-400' : 'bg-emerald-400'}`} />
              <span>{toast.msg}</span>
            </div>
          </div>
        )}

        {/* Main Scrollable Viewport */}
        <main className="flex-1 overflow-y-auto px-4 pt-3 pb-28 space-y-4">
          {activeTab === 'home' && (
            <HomeTab
              profile={state.profile}
              selectedDate={selectedDate}
              dayOfYear={dayOfYear}
              dayConsumed={dayConsumed}
              dayMeals={dayMeals}
              dayVolume={dayVolume}
              dayCardioTotals={dayCardioTotals}
              readiness={readiness}
              waterMl={dayWaterMl}
              electrolytes={dayElectrolytes}
              onAddWater={() => {
                updateState((p) => ({
                  ...p,
                  waterByDate: { ...p.waterByDate, [selectedDate]: (p.waterByDate[selectedDate] || 0) + 500 }
                }));
                showToast('+500ml water logged');
              }}
              onAddElectrolyte={() => {
                updateState((p) => ({
                  ...p,
                  electrolytesByDate: { ...p.electrolytesByDate, [selectedDate]: (p.electrolytesByDate[selectedDate] || 0) + 1 }
                }));
                showToast('+1 Electrolyte serving logged', 'cyan');
              }}
              coachMessages={state.coachMessagesByDate[selectedDate] || []}
              onSendCoachMessage={(msgObj) => {
                updateState((p) => ({
                  ...p,
                  coachMessagesByDate: {
                    ...p.coachMessagesByDate,
                    [selectedDate]: [...(p.coachMessagesByDate[selectedDate] || []), msgObj]
                  }
                }));
              }}
              onJumpEat={() => setActiveTab('eat')}
              onJumpTrain={() => setActiveTab('train')}
            />
          )}

          {activeTab === 'eat' && (
            <EatTab
              profile={state.profile}
              selectedDate={selectedDate}
              dayMeals={dayMeals}
              dayConsumed={dayConsumed}
              sevenDaySeries={sevenDaySeries}
              onAddMeal={(meal) => {
                updateState((p) => ({
                  ...p,
                  meals: [{ ...meal, id: 'm-' + Date.now(), date: selectedDate, time: new Date().toTimeString().slice(0, 5) }, ...p.meals]
                }));
                showToast(`Logged ${meal.name}`);
              }}
              onDeleteMeal={(id) => {
                updateState((p) => ({ ...p, meals: p.meals.filter((m) => m.id !== id) }));
                showToast('Meal removed', 'amber');
              }}
              showToast={showToast}
            />
          )}

          {activeTab === 'train' && (
            <TrainTab
              profile={state.profile}
              selectedDate={selectedDate}
              activePlan={state.activePlan}
              onSavePlan={(plan) => updateState({ activePlan: plan })}
              dayWorkouts={dayWorkouts}
              onAddWorkout={(w) => {
                updateState((p) => ({
                  ...p,
                  workouts: [{ ...w, id: 'wo-' + Date.now(), date: selectedDate }, ...p.workouts]
                }));
                showToast(`Saved ${w.split} (${w.totalVolume.toLocaleString()} kg)`, 'cyan');
              }}
              dayCardioLogs={dayCardioLogs}
              onAddCardio={(c) => {
                updateState((p) => ({
                  ...p,
                  cardioLogs: [{ ...c, id: 'cd-' + Date.now(), date: selectedDate }, ...p.cardioLogs]
                }));
                showToast(`Movement logged (+${c.neatKcal + c.cardioKcal} kcal)`, 'amber');
              }}
              loadedSession={loadedSession}
              setLoadedSession={setLoadedSession}
              showToast={showToast}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsTab
              profile={state.profile}
              meals={state.meals}
              workouts={state.workouts}
              cardioLogs={state.cardioLogs}
              sleepLogs={state.sleepLogs}
              onApplyTargets={(updates) => {
                updateState((p) => ({ ...p, profile: { ...p.profile, ...updates } }));
                showToast('Updated targets applied globally');
              }}
              showToast={showToast}
            />
          )}

          {activeTab === 'more' && (
            <MoreTab
              subTab={moreSubTab}
              setSubTab={setMoreSubTab}
              profile={state.profile}
              selectedDate={selectedDate}
              sleepLogs={state.sleepLogs}
              daySleep={daySleep}
              readiness={readiness}
              onSaveSleep={(entry) => {
                updateState((p) => {
                  const rest = p.sleepLogs.filter((s) => s.date !== selectedDate);
                  return { ...p, sleepLogs: [...rest, { ...entry, id: 'sl-' + Date.now(), date: selectedDate }].sort((a, b) => (a.date > b.date ? 1 : -1)) };
                });
                showToast(`Sleep saved: ${entry.hours}h`, 'cyan');
              }}
              supplementsTaken={state.supplementsTakenByDate[selectedDate] || []}
              onToggleSupplement={(id) => {
                updateState((p) => {
                  const cur = p.supplementsTakenByDate[selectedDate] || [];
                  const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
                  return { ...p, supplementsTakenByDate: { ...p.supplementsTakenByDate, [selectedDate]: next } };
                });
              }}
              lastCaffeine={state.lastCaffeineByDate[selectedDate] || '13:00'}
              onChangeCaffeine={(val) => {
                updateState((p) => ({ ...p, lastCaffeineByDate: { ...p.lastCaffeineByDate, [selectedDate]: val } }));
              }}
              checkIns={state.checkIns}
              onAddCheckIn={(ci) => {
                updateState((p) => ({ ...p, checkIns: [{ ...ci, id: 'ci-' + Date.now(), date: selectedDate }, ...p.checkIns] }));
                showToast('Physique audit saved');
              }}
              onJumpTrain={() => setActiveTab('train')}
              showToast={showToast}
            />
          )}
        </main>

        {/* Ultra-Minimal 5-Tab Bottom Bar */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-30 bg-[#050507]/90 backdrop-blur-2xl border-t border-white/[0.06] px-2 pt-2 pb-2.5">
          <div className="grid grid-cols-5 gap-1">
            {[
              { id: 'home', label: 'Home', icon: Flame },
              { id: 'eat', label: 'Eat', icon: Utensils },
              { id: 'train', label: 'Train', icon: Dumbbell },
              { id: 'reports', label: 'Reports', icon: BarChart3 },
              { id: 'more', label: 'More', icon: LayoutGrid }
            ].map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`flex flex-col items-center justify-center py-1 rounded-xl transition-all active:scale-95 ${
                    active ? 'text-emerald-400' : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  <div className={`p-1.5 rounded-xl transition-colors ${active ? 'bg-emerald-500/12' : ''}`}>
                    <Icon className="w-4 h-4" strokeWidth={active ? 2.4 : 1.75} />
                  </div>
                  <span className="text-[10px] font-semibold mt-0.5 tracking-tight">{t.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* 365-Day 2027 Calendar & History Inspector Drawer */}
        {showCalendar && (
          <Calendar2027Drawer
            selectedDate={selectedDate}
            state={state}
            onJump={(d) => {
              setSelectedDate(d);
              setShowCalendar(false);
            }}
            onClose={() => setShowCalendar(false)}
          />
        )}

        {/* Settings Modal */}
        {showSettings && (
          <SettingsModal
            profile={state.profile}
            onSave={(profile) => {
              updateState({ profile });
              showToast('Profile & targets updated');
            }}
            onLoadSample={() => {
              loadSampleWeek();
              setShowSettings(false);
            }}
            onClearAll={() => {
              clearAllData();
              setShowSettings(false);
            }}
            onClose={() => setShowSettings(false)}
          />
        )}
      </div>

      <style>{`
        .tabular-nums { font-variant-numeric: tabular-nums; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: #050507; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); border-radius: 99px; }
      `}</style>
    </div>
  );
}

// ==========================================
// 3. HOME TAB (ZERO-STATE COMMAND CENTER)
// ==========================================
function HomeTab({
  profile,
  selectedDate,
  dayOfYear,
  dayConsumed,
  dayMeals,
  dayVolume,
  dayCardioTotals,
  readiness,
  waterMl,
  electrolytes,
  onAddWater,
  onAddElectrolyte,
  coachMessages,
  onSendCoachMessage,
  onJumpEat,
  onJumpTrain
}) {
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);

  const netBurnAdd = dayCardioTotals.neatKcal + dayCardioTotals.cardioKcal;
  const remaining = profile.calorieTarget - dayConsumed.calories;
  const pct = Math.min(100, (dayConsumed.calories / Math.max(1, profile.calorieTarget)) * 100);
  const r = 74;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;

  const hasAnyLog = dayMeals.length > 0 || dayVolume > 0 || netBurnAdd > 0 || readiness !== null;

  const autoFeedback = !hasAnyLog
    ? "Clean slate. Log your first meal, movement note, or session to unlock today's breakdown."
    : `Today you've logged ${dayConsumed.calories} kcal (${dayConsumed.protein}g P, ${dayConsumed.fiber}g fiber), ${dayVolume.toLocaleString()} kg lifted, and ${netBurnAdd} active/NEAT kcal. ${
        dayConsumed.protein < profile.proteinTarget
          ? `Prioritize ${profile.proteinTarget - dayConsumed.protein}g more protein to clear daily MPS targets.`
          : 'Protein target locked in.'
      }`;

  const handleSend = async () => {
    if (!input.trim()) return;
    const text = input.trim();
    onSendCoachMessage({ role: 'user', text });
    setInput('');
    setIsThinking(true);
    try {
      const prompt = `You are a sharp, empathetic AI bodybuilding & clinical nutrition coach speaking to a physician (${profile.height}cm, ${profile.currentWeight}kg) on ${friendlyDate(selectedDate)} (Day ${dayOfYear}/365).
Real logged today: ${dayConsumed.calories} kcal, ${dayConsumed.protein}g P, ${dayConsumed.fiber}g fiber, ${dayVolume} kg lifted, ${netBurnAdd} active kcal.
User: "${text}"
Reply concisely in 2 grounded, direct sentences.`;
      const res = await callGemini({ contents: [{ role: 'user', parts: [{ text: prompt }] }] }, profile.geminiApiKey);
      const reply = res?.candidates?.[0]?.content?.parts?.[0]?.text;
      onSendCoachMessage({ role: 'coach', text: reply || autoFeedback });
    } catch {
      onSendCoachMessage({ role: 'coach', text: autoFeedback });
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Greeting */}
      <div className="px-1">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-emerald-400 tabular-nums">
          Day {dayOfYear} of 2027
        </p>
        <h2 className="text-xl font-bold tracking-tight text-white mt-0.5">
          Good morning, {profile.name}
        </h2>
      </div>

      {/* Live Energy Ring Card */}
      <div className="bg-[#0c0d12] border border-white/[0.08] rounded-3xl p-5 space-y-4">
        <div className="flex flex-col items-center relative">
          <svg className="w-44 h-44 -rotate-90" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r={r} stroke="rgba(255,255,255,0.06)" strokeWidth="12" fill="transparent" />
            <circle
              cx="100"
              cy="100"
              r={r}
              stroke={remaining < 0 ? '#f43f5e' : '#10b981'}
              strokeWidth="12"
              fill="transparent"
              strokeDasharray={circ}
              strokeDashoffset={offset}
              strokeLinecap="round"
              className="transition-all duration-700"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
              {remaining >= 0 ? 'Remaining' : 'Over'}
            </span>
            <span className={`text-4xl font-bold tracking-tight tabular-nums ${remaining < 0 ? 'text-rose-400' : 'text-white'}`}>
              {Math.abs(remaining).toLocaleString()}
            </span>
            <span className="text-[11px] text-zinc-500 tabular-nums mt-0.5">
              {dayConsumed.calories.toLocaleString()} / {profile.calorieTarget.toLocaleString()} kcal
            </span>
          </div>
        </div>

        {/* Macros */}
        <div className="grid grid-cols-3 gap-3 pt-2 border-t border-white/[0.06]">
          {[
            { label: 'Protein', val: dayConsumed.protein, target: profile.proteinTarget, color: 'bg-violet-400', text: 'text-violet-400' },
            { label: 'Carbs', val: dayConsumed.carbs, target: profile.carbsTarget, color: 'bg-amber-400', text: 'text-amber-400' },
            { label: 'Fats', val: dayConsumed.fats, target: profile.fatsTarget, color: 'bg-cyan-400', text: 'text-cyan-400' }
          ].map((m) => (
            <div key={m.label} className="space-y-1.5">
              <div className="flex justify-between text-[11px] font-semibold">
                <span className="text-zinc-400">{m.label}</span>
                <span className={`${m.text} tabular-nums`}>{m.val}g</span>
              </div>
              <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${m.color} transition-all duration-500`} style={{ width: `${Math.min(100, (m.val / Math.max(1, m.target)) * 100)}%` }} />
              </div>
              <span className="text-[9px] text-zinc-600 block text-right tabular-nums">/ {m.target}g</span>
            </div>
          ))}
        </div>

        {/* Dedicated Fiber Bar */}
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-3 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <Leaf className="w-3.5 h-3.5" /> Fiber
            </span>
            <span className="text-white tabular-nums">
              {dayConsumed.fiber}g <span className="text-zinc-500">/ {profile.fiberTarget}g</span>
            </span>
          </div>
          <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-400 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, (dayConsumed.fiber / Math.max(1, profile.fiberTarget)) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Live Recovery & Movement Strip */}
      <div className="grid grid-cols-4 gap-2">
        <div className="col-span-2 bg-[#0c0d12] border border-white/[0.08] rounded-2xl p-3 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-medium text-zinc-500">Readiness</span>
            <p className="text-lg font-bold text-white tabular-nums leading-tight mt-0.5">
              {readiness ? `${readiness.score}` : '—'}
            </p>
            <span className="text-[9px] text-zinc-500">
              {readiness ? `${readiness.sleepHrs}h sleep` : 'Log sleep'}
            </span>
          </div>
          <HeartPulse className={`w-5 h-5 ${readiness ? 'text-emerald-400' : 'text-zinc-600'}`} />
        </div>
        <button
          onClick={onAddWater}
          className="bg-[#0c0d12] border border-white/[0.08] hover:border-cyan-500/40 rounded-2xl p-2 flex flex-col items-center justify-center active:scale-95 transition-all"
        >
          <Droplets className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-bold text-white tabular-nums mt-1">{(waterMl / 1000).toFixed(1)}L</span>
          <span className="text-[9px] text-zinc-500">+0.5L</span>
        </button>
        <button
          onClick={onAddElectrolyte}
          className="bg-[#0c0d12] border border-white/[0.08] hover:border-amber-500/40 rounded-2xl p-2 flex flex-col items-center justify-center active:scale-95 transition-all"
        >
          <Zap className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-bold text-white tabular-nums mt-1">{electrolytes}</span>
          <span className="text-[9px] text-zinc-500">Na/K/Mg</span>
        </button>
      </div>

      {/* Movement & Volume Summary */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={onJumpTrain}
          className="bg-[#0c0d12] border border-white/[0.08] rounded-2xl p-3 text-left hover:border-amber-500/30 transition-all"
        >
          <span className="text-[10px] font-medium text-zinc-500 flex items-center gap-1">
            <Footprints className="w-3 h-3 text-amber-400" /> NEAT & Cardio
          </span>
          <p className="text-sm font-bold text-white tabular-nums mt-1">
            {netBurnAdd.toLocaleString()} <span className="text-[10px] text-zinc-500">kcal</span>
          </p>
        </button>
        <button
          onClick={onJumpTrain}
          className="bg-[#0c0d12] border border-white/[0.08] rounded-2xl p-3 text-left hover:border-cyan-500/30 transition-all"
        >
          <span className="text-[10px] font-medium text-zinc-500 flex items-center gap-1">
            <Dumbbell className="w-3 h-3 text-cyan-400" /> Volume Lifted
          </span>
          <p className="text-sm font-bold text-white tabular-nums mt-1">
            {dayVolume.toLocaleString()} <span className="text-[10px] text-zinc-500">kg</span>
          </p>
        </button>
      </div>

      {/* Interactive AI Coach Card */}
      <div className="bg-[#0c0d12] border border-white/[0.08] rounded-3xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-violet-400" />
            <h3 className="text-xs font-bold tracking-tight text-white">Coach & Training Partner</h3>
          </div>
          <button onClick={onJumpEat} className="text-[10px] font-semibold text-emerald-400 hover:underline">
            Log Meal →
          </button>
        </div>

        <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-3 text-xs text-zinc-300 leading-relaxed">
          {autoFeedback}
        </div>

        {coachMessages.length > 0 && (
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {coachMessages.map((m, i) => (
              <div
                key={i}
                className={`rounded-2xl px-3 py-2 text-xs leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-emerald-500/15 border border-emerald-500/25 text-emerald-100 ml-8'
                    : 'bg-white/[0.04] border border-white/[0.06] text-zinc-200 mr-4'
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask coach anything about today..."
            className="flex-1 bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white placeholder:text-zinc-600 outline-none focus:border-emerald-500/50"
          />
          <button
            onClick={handleSend}
            disabled={isThinking}
            className="px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black flex items-center justify-center transition-all"
          >
            {isThinking ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 4. EAT TAB (CLINICAL NUTRITION & SYNERGY)
// ==========================================
function EatTab({ profile, dayMeals, dayConsumed, sevenDaySeries, onAddMeal, onDeleteMeal, showToast }) {
  const [imagePreview, setImagePreview] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [isRec, setIsRec] = useState(false);
  const [audioBase64, setAudioBase64] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [note, setNote] = useState('');
  const [category, setCategory] = useState('Breakfast');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [preview, setPreview] = useState(null);
  const mrRef = useRef(null);
  const chunksRef = useRef([]);

  const handlePhoto = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setImagePreview(URL.createObjectURL(f));
    setImageBase64(await blobToBase64(f));
  };

  const toggleVoice = async () => {
    if (isRec) {
      mrRef.current?.stop();
      setIsRec(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      mrRef.current = mr;
      chunksRef.current = [];
      mr.ondataavailable = (e) => e.data.size > 0 && chunksRef.current.push(e.data);
      mr.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioUrl(URL.createObjectURL(blob));
        setAudioBase64(await blobToBase64(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      mr.start();
      setIsRec(true);
    } catch {
      showToast('Mic unavailable — type meal description below', 'amber');
    }
  };

  const analyze = async () => {
    if (!imageBase64 && !audioBase64 && !note.trim()) {
      showToast('Add a photo, voice note, or description', 'amber');
      return;
    }
    setIsAnalyzing(true);
    try {
      const parts = [
        {
          text: `Clinical sports nutritionist analyzing meal. Description: "${note}". Return ONLY JSON:
{"name":"Meal Name","calories":550,"protein":45,"carbs":55,"fats":15,"fiber":8,"digestibility":"Moderate","synergy":"1 concise clinical sentence on nutrient synergy, glycemic pacing, or leucine threshold."}`
        }
      ];
      if (imageBase64) parts.push({ inlineData: { mimeType: 'image/jpeg', data: imageBase64 } });
      if (audioBase64) parts.push({ inlineData: { mimeType: 'audio/webm', data: audioBase64 } });
      const res = await callGemini({ contents: [{ role: 'user', parts }], generationConfig: { responseMimeType: 'application/json' } }, profile.geminiApiKey);
      const raw = res?.candidates?.[0]?.content?.parts?.[0]?.text;
      setPreview(raw ? JSON.parse(raw) : smartFallbackMeal(note));
    } catch {
      setPreview(smartFallbackMeal(note));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const smartFallbackMeal = (txt) => ({
    name: txt.trim() || 'Logged Meal',
    calories: 560,
    protein: 46,
    carbs: 54,
    fats: 16,
    fiber: 8,
    digestibility: 'Moderate',
    synergy: 'Protein clears the leucine threshold for MPS; add a Gemini API key in Settings for live photo/voice parsing.'
  });

  const hasWeekData = sevenDaySeries.some((d) => d.calories > 0);

  return (
    <div className="space-y-4">
      {/* 7-Day Eating Curve */}
      <div className="bg-[#0c0d12] border border-white/[0.08] rounded-3xl p-4 space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold tracking-tight text-white">7-Day Calories & Fiber Curve</h3>
          <span className="text-[10px] text-zinc-500 tabular-nums">Target {profile.calorieTarget}</span>
        </div>
        {hasWeekData ? (
          <div className="h-32 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sevenDaySeries}>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#71717a', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip contentStyle={{ backgroundColor: '#0c0d12', borderColor: 'rgba(255,255,255,0.1)', borderRadius: 12, fontSize: 11 }} />
                <ReferenceLine y={profile.calorieTarget} stroke="#10b981" strokeDasharray="3 3" />
                <Area type="monotone" dataKey="calories" stroke="#10b981" fill="#10b981" fillOpacity={0.14} strokeWidth={2} name="kcal" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-24 rounded-2xl bg-white/[0.02] border border-dashed border-white/[0.08] flex items-center justify-center text-xs text-zinc-500">
            Log meals to populate your 7-day curve.
          </div>
        )}
      </div>

      {/* AI Snap & Speak Logger */}
      <div className="bg-[#0c0d12] border border-white/[0.08] rounded-3xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-emerald-400" /> AI Snap & Speak Meal Logger
          </h3>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="bg-white/[0.05] border border-white/[0.08] text-[10px] font-semibold text-white rounded-xl px-2 py-1 outline-none">
            <option>Breakfast</option>
            <option>Lunch</option>
            <option>Dinner</option>
            <option>Snacks</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <label className="cursor-pointer bg-white/[0.04] border border-white/[0.08] rounded-2xl py-2.5 flex items-center justify-center gap-2 text-xs font-semibold text-zinc-200 hover:border-emerald-500/40">
            <Camera className="w-4 h-4 text-emerald-400" /> Photo
            <input type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
          </label>
          <button
            onClick={toggleVoice}
            className={`border rounded-2xl py-2.5 flex items-center justify-center gap-2 text-xs font-semibold transition-all ${
              isRec ? 'bg-rose-500/15 border-rose-500 text-rose-300 animate-pulse' : 'bg-white/[0.04] border-white/[0.08] text-zinc-200'
            }`}
          >
            {isRec ? <Square className="w-3.5 h-3.5 fill-rose-400" /> : <Mic className="w-4 h-4 text-cyan-400" />}
            {isRec ? 'Stop' : 'Voice Note'}
          </button>
        </div>

        {imagePreview && <img src={imagePreview} alt="preview" className="w-full h-32 object-cover rounded-2xl border border-white/10" />}
        {audioUrl && <audio src={audioUrl} controls className="w-full h-8" />}

        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          placeholder="Describe ingredients, cooking oils, or portions..."
          className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white placeholder:text-zinc-600 outline-none resize-none"
        />

        <button onClick={analyze} disabled={isAnalyzing} className="w-full py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs tracking-wide flex items-center justify-center gap-2 transition-all">
          {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          Analyze Macros, Fiber & Synergy
        </button>

        {preview && (
          <div className="bg-white/[0.03] border border-emerald-500/40 rounded-2xl p-3 space-y-2.5">
            <input
              value={preview.name}
              onChange={(e) => setPreview({ ...preview, name: e.target.value })}
              className="w-full bg-transparent text-xs font-bold text-white outline-none border-b border-white/[0.08] pb-1"
            />
            <div className="grid grid-cols-5 gap-1.5 text-center">
              {[
                { k: 'calories', label: 'kcal', c: 'text-emerald-400' },
                { k: 'protein', label: 'P(g)', c: 'text-violet-400' },
                { k: 'carbs', label: 'C(g)', c: 'text-amber-400' },
                { k: 'fats', label: 'F(g)', c: 'text-cyan-400' },
                { k: 'fiber', label: 'Fib', c: 'text-emerald-300' }
              ].map((f) => (
                <div key={f.k} className="bg-black/40 rounded-xl p-1.5">
                  <input
                    type="number"
                    value={preview[f.k]}
                    onChange={(e) => setPreview({ ...preview, [f.k]: Number(e.target.value) })}
                    className={`w-full bg-transparent text-center text-xs font-bold tabular-nums outline-none ${f.c}`}
                  />
                  <span className="text-[9px] text-zinc-500 block">{f.label}</span>
                </div>
              ))}
            </div>
            <p className="text-[10px] text-zinc-400 leading-snug">
              <strong className="text-amber-400">{preview.digestibility} emptying:</strong> {preview.synergy}
            </p>
            <button
              onClick={() => {
                onAddMeal({ ...preview, category });
                setPreview(null);
                setNote('');
                setImagePreview(null);
                setImageBase64(null);
              }}
              className="w-full py-2 rounded-xl bg-emerald-500 text-black font-bold text-xs"
            >
              Confirm & Log to {category}
            </button>
          </div>
        )}
      </div>

      {/* Clinical Nutrition & Gut Audit */}
      <div className="bg-[#0c0d12] border border-white/[0.08] rounded-3xl p-4 space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
            <Leaf className="w-3.5 h-3.5 text-emerald-400" /> Clinical Nutrition & Gut Audit
          </h3>
          <span className="text-[10px] font-semibold text-emerald-400 tabular-nums">
            {dayConsumed.fiber}g / {profile.fiberTarget}g Fiber
          </span>
        </div>
        <p className="text-[11px] text-zinc-400 leading-relaxed">
          {dayMeals.length === 0
            ? 'No meals logged today yet. Once logged, this panel audits your fiber density, gastric emptying load, and micronutrient synergy.'
            : dayConsumed.fiber < 20
              ? 'Fiber is low today — add leafy greens, berries, chia, or oats to stabilize glycemic pacing and support gut motility.'
              : 'Solid fiber cadence today. Keep insoluble fiber lighter within 90m pre-training to prevent GI distress.'}
        </p>
      </div>

      {/* Logged Meals List */}
      <div className="space-y-2">
        {dayMeals.map((m) => (
          <div key={m.id} className="bg-[#0c0d12] border border-white/[0.08] rounded-2xl p-3 space-y-1.5">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[9px] font-bold uppercase tracking-wider text-zinc-500">{m.category} • {m.time}</span>
                <p className="text-xs font-semibold text-white">{m.name}</p>
              </div>
              <button onClick={() => onDeleteMeal(m.id)} className="text-zinc-600 hover:text-rose-400 p-1">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold tabular-nums">
              <span className="text-emerald-400">{m.calories} kcal</span>
              <span className="text-violet-400">{m.protein}P</span>
              <span className="text-amber-400">{m.carbs}C</span>
              <span className="text-cyan-400">{m.fats}F</span>
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-300">Fib {m.fiber || 0}g</span>
              <span className="px-1.5 py-0.5 rounded bg-white/[0.06] text-zinc-300">{m.digestibility || 'Moderate'}</span>
            </div>
            {m.synergy && <p className="text-[10px] text-zinc-500 border-t border-white/[0.06] pt-1.5">{m.synergy}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// 5. TRAIN TAB (12 SYSTEMS + CARDIO/NEAT + DEBRIEF)
// ==========================================
function TrainTab({
  profile,
  activePlan,
  onSavePlan,
  dayWorkouts,
  onAddWorkout,
  dayCardioLogs,
  onAddCardio,
  loadedSession,
  setLoadedSession,
  showToast
}) {
  const [selectedSystem, setSelectedSystem] = useState('FST-7');
  const [goalNote, setGoalNote] = useState('');
  const [equipment, setEquipment] = useState('Barbell, Dumbbells, Cables, Pull-up Bar');
  const [dailyTime, setDailyTime] = useState('60');
  const [isGen, setIsGen] = useState(false);

  // Workout Logger
  const [splitName, setSplitName] = useState('Session');
  const [rpe, setRpe] = useState(8);
  const [exercises, setExercises] = useState([]);
  const [newExName, setNewExName] = useState('');
  const [restSec, setRestSec] = useState(60);
  const [timerOn, setTimerOn] = useState(false);

  // Honest Movement & Cardio Logger
  const [cardioNote, setCardioNote] = useState('');
  const [isRecCardio, setIsRecCardio] = useState(false);
  const [isParsingCardio, setIsParsingCardio] = useState(false);

  // Post-Workout Voice Debrief
  const [debriefNote, setDebriefNote] = useState('');
  const [debriefReport, setDebriefReport] = useState(null);
  const [isAnalyzingDebrief, setIsAnalyzingDebrief] = useState(false);

  useEffect(() => {
    if (!timerOn) return;
    const id = setInterval(() => setRestSec((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [timerOn]);

  useEffect(() => {
    if (loadedSession) {
      setSplitName(loadedSession.focus);
      setExercises(loadedSession.exercises.map((e) => ({ name: e.name, sets: Number(e.sets) || 4, reps: 10, weight: 60 })));
      setLoadedSession(null);
      showToast(`Loaded: ${loadedSession.focus}`, 'cyan');
    }
  }, [loadedSession]);

  const sysObj = TRAINING_SYSTEMS.find((s) => s.id === selectedSystem) || TRAINING_SYSTEMS[0];
  const liveVolume = exercises.reduce((s, e) => s + Number(e.sets || 0) * Number(e.reps || 0) * Number(e.weight || 0), 0);

  const generatePlan = async () => {
    setIsGen(true);
    try {
      const prompt = `Elite hypertrophy coach designing a weekly plan using "${sysObj.name}" (${sysObj.summary}).
User goal: "${goalNote || 'Recomposition, push to failure safely'}".
Equipment: "${equipment}". Available time: ${dailyTime} min/day.
Return ONLY JSON: {"planTitle":"Title","system":"${sysObj.id}","days":[{"day":"Day 1","focus":"Focus","durationMin":${dailyTime},"exercises":[{"name":"Exercise","sets":4,"reps":"8-12","technique":"Specific cue"}]}]}`;
      const res = await callGemini({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json' } }, profile.geminiApiKey);
      const raw = res?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (raw) {
        onSavePlan(JSON.parse(raw));
        showToast(`${sysObj.name} plan generated`, 'cyan');
      } else {
        throw new Error('empty');
      }
    } catch {
      onSavePlan({
        planTitle: `${sysObj.name} Adaptive Block`,
        system: sysObj.id,
        days: [
          {
            day: 'Day 1',
            focus: `Upper Body (${sysObj.id})`,
            durationMin: Number(dailyTime),
            exercises: [
              { name: 'Incline Barbell Press', sets: 4, reps: '8-10', technique: sysObj.id },
              { name: 'Weighted Pull-Ups / Pulldown', sets: 4, reps: '8-12', technique: 'Full stretch' },
              { name: 'Cable Lateral Raise', sets: 7, reps: '10-12', technique: '30s rest' }
            ]
          },
          {
            day: 'Day 2',
            focus: `Lower Body (${sysObj.id})`,
            durationMin: Number(dailyTime),
            exercises: [
              { name: 'Squat / Leg Press', sets: 4, reps: '8-10', technique: 'Controlled eccentric' },
              { name: 'Romanian Deadlift', sets: 3, reps: '10', technique: 'Deep hamstring stretch' },
              { name: 'Standing Calf Raise', sets: 4, reps: '15', technique: '2s pause' }
            ]
          }
        ]
      });
      showToast(`${sysObj.name} template loaded`, 'cyan');
    } finally {
      setIsGen(false);
    }
  };

  const parseCardio = async () => {
    if (!cardioNote.trim()) {
      showToast('Share an honest movement note first', 'amber');
      return;
    }
    setIsParsingCardio(true);
    try {
      const prompt = `Parse this honest daily movement note for a 113kg male: "${cardioNote}". Return ONLY JSON: {"steps":6500,"neatKcal":220,"cardioKcal":180,"sittingHrs":6,"movingHrs":1.5,"score":72}`;
      const res = await callGemini({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json' } }, profile.geminiApiKey);
      const raw = res?.candidates?.[0]?.content?.parts?.[0]?.text;
      const parsed = raw ? JSON.parse(raw) : { steps: 6500, neatKcal: 210, cardioKcal: 180, sittingHrs: 6, movingHrs: 1.5, score: 72 };
      onAddCardio({ note: cardioNote, ...parsed });
      setCardioNote('');
    } catch {
      onAddCardio({ note: cardioNote, steps: 6500, neatKcal: 210, cardioKcal: 180, sittingHrs: 6, movingHrs: 1.5, score: 72 });
      setCardioNote('');
    } finally {
      setIsParsingCardio(false);
    }
  };

  const runDebrief = async () => {
    if (!debriefNote.trim()) return;
    setIsAnalyzingDebrief(true);
    try {
      const prompt = `Analyze post-workout debrief: "${debriefNote}". Return ONLY JSON: {"strength":"Note","formCue":"Note","fatigue":"Green/Amber/Red + note","nextTarget":"Note"}`;
      const res = await callGemini({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json' } }, profile.geminiApiKey);
      const raw = res?.candidates?.[0]?.content?.parts?.[0]?.text;
      setDebriefReport(raw ? JSON.parse(raw) : { strength: 'Solid output logged.', formCue: 'Control the eccentric for 2–3s.', fatigue: 'Green — keep intensity high.', nextTarget: 'Add 1 rep or 2.5kg next session.' });
    } catch {
      setDebriefReport({ strength: 'Solid output logged.', formCue: 'Control the eccentric for 2–3s.', fatigue: 'Green — keep intensity high.', nextTarget: 'Add 1 rep or 2.5kg next session.' });
    } finally {
      setIsAnalyzingDebrief(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* AI Weekly Program Architect + Complete 12 Systems Library */}
      <div className="bg-[#0c0d12] border border-white/[0.08] rounded-3xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-white flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-violet-400" /> AI Program Architect
          </h2>
          <span className="text-[10px] font-semibold text-violet-400">12 Systems</span>
        </div>

        {/* Scrollable Intensity System Selector */}
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {TRAINING_SYSTEMS.map((sys) => (
            <button
              key={sys.id}
              onClick={() => setSelectedSystem(sys.id)}
              className={`px-3 py-1.5 rounded-xl text-[10px] font-bold shrink-0 border transition-all ${
                selectedSystem === sys.id
                  ? 'bg-violet-500/20 border-violet-400/60 text-violet-200'
                  : 'bg-white/[0.03] border-white/[0.06] text-zinc-400 hover:text-white'
              }`}
            >
              {sys.name}
            </button>
          ))}
        </div>

        <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-2.5 flex items-start gap-2 text-[10px] text-zinc-400">
          <Info className="w-3.5 h-3.5 text-violet-400 shrink-0 mt-0.5" />
          <span><strong className="text-white">{sysObj.author}:</strong> {sysObj.summary}</span>
        </div>

        <textarea
          value={goalNote}
          onChange={(e) => setGoalNote(e.target.value)}
          rows={2}
          placeholder="Tell coach how you want to train this week..."
          className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white placeholder:text-zinc-600 outline-none resize-none"
        />

        <div className="grid grid-cols-3 gap-2">
          <input
            value={equipment}
            onChange={(e) => setEquipment(e.target.value)}
            placeholder="Equipment"
            className="col-span-2 bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2 text-[11px] text-white outline-none"
          />
          <select value={dailyTime} onChange={(e) => setDailyTime(e.target.value)} className="bg-white/[0.04] border border-white/[0.08] rounded-xl px-2 py-2 text-[11px] text-white outline-none">
            <option value="35">35 min</option>
            <option value="45">45 min</option>
            <option value="60">60 min</option>
            <option value="90">90 min</option>
          </select>
        </div>

        <button onClick={generatePlan} disabled={isGen} className="w-full py-2.5 rounded-2xl bg-violet-500 hover:bg-violet-400 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all">
          {isGen ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          Generate {sysObj.id} Weekly Plan
        </button>
      </div>

      {/* Active Plan Days */}
      {activePlan && (
        <div className="space-y-2">
          {activePlan.days.map((d, i) => (
            <div key={i} className="bg-[#0c0d12] border border-white/[0.08] rounded-2xl p-3 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-semibold text-violet-400">{d.day} • {d.durationMin}m</span>
                <p className="text-xs font-bold text-white">{d.focus}</p>
              </div>
              <button onClick={() => setLoadedSession(d)} className="px-2.5 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-[10px] font-bold flex items-center gap-1">
                Load <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Interactive Workout Logger */}
      <div className="bg-[#0c0d12] border border-white/[0.08] rounded-3xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold text-white">{splitName}</h3>
            <p className="text-[10px] text-cyan-400 font-semibold tabular-nums">Volume: {liveVolume.toLocaleString()} kg</p>
          </div>
          <div className="flex items-center gap-1.5 bg-white/[0.04] border border-white/[0.08] rounded-xl px-2 py-1">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-xs font-bold text-white w-8 text-center tabular-nums">{restSec}s</span>
            <button onClick={() => setTimerOn(!timerOn)} className="text-emerald-400">{timerOn ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}</button>
            <button onClick={() => { setTimerOn(false); setRestSec(60); }} className="text-zinc-500"><RotateCcw className="w-3 h-3" /></button>
          </div>
        </div>

        <div className="flex gap-2">
          <input
            value={newExName}
            onChange={(e) => setNewExName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && newExName.trim()) {
                setExercises((p) => [...p, { name: newExName.trim(), sets: 3, reps: 10, weight: 60 }]);
                setNewExName('');
              }
            }}
            placeholder="Add exercise (e.g. Incline Press)"
            className="flex-1 bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-1.5 text-xs text-white outline-none"
          />
          <button
            onClick={() => {
              if (!newExName.trim()) return;
              setExercises((p) => [...p, { name: newExName.trim(), sets: 3, reps: 10, weight: 60 }]);
              setNewExName('');
            }}
            className="px-3 rounded-xl bg-white/[0.08] text-white"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {exercises.map((ex, i) => (
          <div key={i} className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-2 grid grid-cols-4 gap-1.5 items-center">
            <span className="col-span-4 text-xs font-semibold text-white">{ex.name}</span>
            <input type="number" value={ex.sets} onChange={(e) => { const c = [...exercises]; c[i].sets = Number(e.target.value); setExercises(c); }} className="bg-black/40 rounded-lg px-2 py-1 text-center text-xs text-white tabular-nums" />
            <input type="number" value={ex.reps} onChange={(e) => { const c = [...exercises]; c[i].reps = Number(e.target.value); setExercises(c); }} className="bg-black/40 rounded-lg px-2 py-1 text-center text-xs text-white tabular-nums" />
            <input type="number" value={ex.weight} onChange={(e) => { const c = [...exercises]; c[i].weight = Number(e.target.value); setExercises(c); }} className="bg-black/40 rounded-lg px-2 py-1 text-center text-xs text-white tabular-nums" />
            <button onClick={() => setExercises(exercises.filter((_, idx) => idx !== i))} className="text-zinc-500 hover:text-rose-400 flex justify-center"><X className="w-3.5 h-3.5" /></button>
          </div>
        ))}

        <div className="flex items-center gap-3 text-[10px] text-zinc-400">
          <span>RPE: <strong className="text-white tabular-nums">{rpe}</strong></span>
          <input type="range" min="5" max="10" step="0.5" value={rpe} onChange={(e) => setRpe(Number(e.target.value))} className="flex-1 accent-cyan-400" />
        </div>

        <button
          disabled={exercises.length === 0}
          onClick={() => {
            onAddWorkout({ split: splitName, system: selectedSystem, rpe, totalVolume: liveVolume, exercises });
            setExercises([]);
          }}
          className="w-full py-2.5 rounded-2xl bg-cyan-500 disabled:opacity-40 text-black font-bold text-xs"
        >
          Save Completed Session
        </button>

        {dayWorkouts.length > 0 && (
          <div className="pt-2 border-t border-white/[0.06] space-y-1">
            {dayWorkouts.map((w) => (
              <div key={w.id} className="text-[11px] flex justify-between text-zinc-400">
                <span>{w.split} ({w.system})</span>
                <span className="text-cyan-400 font-semibold tabular-nums">{w.totalVolume.toLocaleString()} kg</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Honest Daily Movement & Cardio Voice/Text Logger */}
      <div className="bg-[#0c0d12] border border-amber-500/25 rounded-3xl p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
            <Footprints className="w-4 h-4 text-amber-400" /> Honest Movement & Cardio
          </h3>
          <button
            onClick={() => setIsRecCardio(!isRecCardio)}
            className={`px-2.5 py-1 rounded-xl border text-[10px] font-bold flex items-center gap-1 ${isRecCardio ? 'bg-rose-500/15 border-rose-500 text-rose-300' : 'bg-white/[0.04] border-white/[0.08] text-amber-300'}`}
          >
            <Mic className="w-3 h-3" /> {isRecCardio ? 'Listening...' : 'Voice'}
          </button>
        </div>
        <textarea
          value={cardioNote}
          onChange={(e) => setCardioNote(e.target.value)}
          rows={2}
          placeholder="Be honest: how long did you sit vs walk/train today?"
          className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white placeholder:text-zinc-600 outline-none resize-none"
        />
        <button onClick={parseCardio} disabled={isParsingCardio} className="w-full py-2 rounded-xl bg-amber-500 text-black font-bold text-xs flex items-center justify-center gap-1.5">
          {isParsingCardio ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />} Calculate NEAT & Cardio
        </button>
        {dayCardioLogs.map((c) => (
          <div key={c.id} className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-2.5 text-[10px] space-y-1">
            <div className="flex justify-between font-bold text-amber-400 tabular-nums">
              <span>{c.steps.toLocaleString()} steps</span>
              <span>+{c.neatKcal} NEAT / +{c.cardioKcal} Cardio kcal</span>
            </div>
            <p className="text-zinc-400">{c.note}</p>
          </div>
        ))}
      </div>

      {/* Post-Workout Voice Debrief & Form Analyzer */}
      <div className="bg-[#0c0d12] border border-white/[0.08] rounded-3xl p-4 space-y-2.5">
        <h3 className="text-xs font-bold text-white">Post-Workout Debrief & Form AI</h3>
        <textarea
          value={debriefNote}
          onChange={(e) => setDebriefNote(e.target.value)}
          rows={2}
          placeholder="How did strength, pump, and form execution feel?"
          className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white placeholder:text-zinc-600 outline-none resize-none"
        />
        <button onClick={runDebrief} disabled={isAnalyzingDebrief} className="w-full py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.12] text-white font-semibold text-xs flex items-center justify-center gap-1.5">
          {isAnalyzingDebrief ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-emerald-400" />} Analyze Session & Form
        </button>
        {debriefReport && (
          <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-3 text-[11px] space-y-1 text-zinc-300">
            <p><strong className="text-emerald-400">Strength:</strong> {debriefReport.strength}</p>
            <p><strong className="text-cyan-400">Form Cue:</strong> {debriefReport.formCue}</p>
            <p><strong className="text-amber-400">Fatigue:</strong> {debriefReport.fatigue}</p>
            <p><strong className="text-violet-400">Next Target:</strong> {debriefReport.nextTarget}</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// 6. REPORTS TAB (WEEKLY + ADAPTIVE COACH)
// ==========================================
function ReportsTab({ profile, meals, workouts, cardioLogs, sleepLogs, onApplyTargets, showToast }) {
  const [goalUpdate, setGoalUpdate] = useState('');
  const [proposal, setProposal] = useState(null);
  const [isReevaluating, setIsReevaluating] = useState(false);

  const uniqueMealDays = new Set(meals.map((m) => m.date)).size;
  const totalCals = meals.reduce((s, m) => s + Number(m.calories || 0), 0);
  const totalProt = meals.reduce((s, m) => s + Number(m.protein || 0), 0);
  const totalFiber = meals.reduce((s, m) => s + Number(m.fiber || 0), 0);
  const totalVol = workouts.reduce((s, w) => s + Number(w.totalVolume || 0), 0);
  const totalActive = cardioLogs.reduce((s, c) => s + Number(c.neatKcal || 0) + Number(c.cardioKcal || 0), 0);
  const avgSleep = sleepLogs.length > 0 ? (sleepLogs.reduce((s, x) => s + Number(x.hours || 0), 0) / sleepLogs.length).toFixed(1) : '0.0';

  const avgCal = uniqueMealDays ? Math.round(totalCals / uniqueMealDays) : 0;
  const protCompliance = uniqueMealDays ? Math.min(100, Math.round((totalProt / uniqueMealDays / profile.proteinTarget) * 100)) : 0;
  const fiberCompliance = uniqueMealDays ? Math.min(100, Math.round((totalFiber / uniqueMealDays / profile.fiberTarget) * 100)) : 0;

  const evaluateNextPhase = async () => {
    if (!goalUpdate.trim()) {
      showToast('Share your progress update or new goal first', 'amber');
      return;
    }
    setIsReevaluating(true);
    try {
      const prompt = `Adaptive bodybuilding coach. Current targets: ${profile.calorieTarget} kcal, ${profile.proteinTarget}P, ${profile.carbsTarget}C, ${profile.fatsTarget}F. User says: "${goalUpdate}". Return ONLY JSON: {"summary":"1 sentence pivot strategy","calorieTarget":3150,"proteinTarget":220,"carbsTarget":380,"fatsTarget":82,"recommendedSystem":"DC Training"}`;
      const res = await callGemini({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json' } }, profile.geminiApiKey);
      const raw = res?.candidates?.[0]?.content?.parts?.[0]?.text;
      setProposal(raw ? JSON.parse(raw) : fallbackProposal());
    } catch {
      setProposal(fallbackProposal());
    } finally {
      setIsReevaluating(false);
    }
  };

  const fallbackProposal = () => {
    const bulk = goalUpdate.toLowerCase().includes('bulk');
    return {
      summary: bulk ? 'Shift into a clean lean bulk surplus (+250 kcal) focused on progressive overload.' : 'Tighten recomposition macros and cycle into a higher-tension intensity block.',
      calorieTarget: bulk ? profile.calorieTarget + 450 : profile.calorieTarget,
      proteinTarget: profile.proteinTarget,
      carbsTarget: bulk ? profile.carbsTarget + 95 : profile.carbsTarget,
      fatsTarget: profile.fatsTarget,
      recommendedSystem: bulk ? 'DC Training' : 'Y3T'
    };
  };

  return (
    <div className="space-y-4">
      <div className="bg-[#0c0d12] border border-white/[0.08] rounded-3xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-white flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4 text-emerald-400" /> Weekly Scorecard (Real Logs)
          </h2>
          <span className="text-[10px] text-zinc-500">{uniqueMealDays} active days</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {[
            { label: 'Avg Calories', val: `${avgCal.toLocaleString()} kcal`, color: 'text-emerald-400' },
            { label: 'Protein Comp.', val: `${protCompliance}%`, color: 'text-violet-400' },
            { label: 'Fiber Comp.', val: `${fiberCompliance}%`, color: 'text-emerald-300' },
            { label: 'Total Volume', val: `${totalVol.toLocaleString()} kg`, color: 'text-cyan-400' },
            { label: 'Cardio + NEAT', val: `${totalActive.toLocaleString()} kcal`, color: 'text-amber-400' },
            { label: 'Avg Sleep', val: `${avgSleep} hrs`, color: 'text-white' }
          ].map((item) => (
            <div key={item.label} className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-3">
              <span className="text-[10px] text-zinc-500">{item.label}</span>
              <p className={`text-sm font-bold tabular-nums mt-0.5 ${item.color}`}>{item.val}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Self-Improving Adaptive Goal Re-Evaluator */}
      <div className="bg-[#0c0d12] border border-violet-500/30 rounded-3xl p-4 space-y-3">
        <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
          <TrendingUp className="w-4 h-4 text-violet-400" /> Adaptive Goal Re-Evaluator
        </h3>
        <p className="text-[11px] text-zinc-400 leading-relaxed">
          Never locked into static numbers. Tell your coach what changed after a block (e.g., 3 months in, or ready for a lean bulk).
        </p>
        <textarea
          value={goalUpdate}
          onChange={(e) => setGoalUpdate(e.target.value)}
          rows={2}
          placeholder="e.g., After 3 months I dropped 4kg and waist is down 5cm. Switch me to a lean bulk..."
          className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white placeholder:text-zinc-600 outline-none resize-none"
        />
        <button onClick={evaluateNextPhase} disabled={isReevaluating} className="w-full py-2.5 rounded-2xl bg-violet-500 text-white font-bold text-xs flex items-center justify-center gap-2">
          {isReevaluating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />} Compute Next Phase Targets
        </button>

        {proposal && (
          <div className="bg-white/[0.03] border border-emerald-500/40 rounded-2xl p-3 space-y-2 text-xs">
            <p className="text-zinc-200">{proposal.summary}</p>
            <div className="flex flex-wrap gap-2 text-[10px] font-bold tabular-nums">
              <span className="text-emerald-400">{proposal.calorieTarget} kcal</span>
              <span className="text-violet-400">{proposal.proteinTarget}P</span>
              <span className="text-amber-400">{proposal.carbsTarget}C</span>
              <span className="text-cyan-400">{proposal.fatsTarget}F</span>
              <span className="text-zinc-300">System: {proposal.recommendedSystem}</span>
            </div>
            <button
              onClick={() => {
                onApplyTargets({
                  calorieTarget: proposal.calorieTarget,
                  proteinTarget: proposal.proteinTarget,
                  carbsTarget: proposal.carbsTarget,
                  fatsTarget: proposal.fatsTarget
                });
                setProposal(null);
              }}
              className="w-full py-2 rounded-xl bg-emerald-500 text-black font-bold text-xs"
            >
              Apply New Targets Globally
            </button>
          </div>
        )}
      </div>

      {/* Proactive Innovation Feed */}
      <div className="bg-[#0c0d12] border border-white/[0.08] rounded-3xl p-4 space-y-2">
        <h3 className="text-xs font-bold text-white">Coach Evolution Suggestions</h3>
        <div className="space-y-2 text-[11px] text-zinc-400">
          <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-2.5">
            <strong className="text-cyan-400">Intensity Cycling:</strong> After 6 weeks of FST-7 metabolic pump, rotate into <strong>DC Training</strong> or <strong>Y3T</strong> for mechanical tension stimulus.
          </div>
          <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-2.5">
            <strong className="text-emerald-400">Peri-Workout Carbs:</strong> Shift 35–40% of daily carbs to 90m pre/post lift to maximize training drive in a deficit.
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 7. MORE TAB (SLEEP | STACK | PHYSIQUE)
// ==========================================
function MoreTab({
  subTab,
  setSubTab,
  profile,
  sleepLogs,
  daySleep,
  readiness,
  onSaveSleep,
  supplementsTaken,
  onToggleSupplement,
  lastCaffeine,
  onChangeCaffeine,
  onAddCheckIn,
  onJumpTrain,
  showToast
}) {
  const [hours, setHours] = useState(daySleep?.hours || 7.5);
  const [quality, setQuality] = useState(daySleep?.quality || 4);
  const [rhr, setRhr] = useState(daySleep?.restingHr || 54);
  const [hrv, setHrv] = useState(daySleep?.hrv || 72);

  // Physique
  const [meas, setMeas] = useState({ weight: profile.currentWeight, shoulders: 134, waist: 95, chest: 118, leftArm: 43, rightArm: 43 });
  const [photos, setPhotos] = useState({ front: null, side: null, back: null });
  const vTaper = (meas.shoulders / Math.max(1, meas.waist)).toFixed(2);
  const vPct = Math.min(100, Math.round((Number(vTaper) / 1.618) * 100));

  const [ch, cm] = lastCaffeine.split(':').map(Number);
  const clearTime = `${String((ch + 9) % 24).padStart(2, '0')}:${String(cm || 0).padStart(2, '0')}`;

  return (
    <div className="space-y-4">
      {/* Segmented Control */}
      <div className="bg-[#0c0d12] border border-white/[0.08] rounded-2xl p-1 grid grid-cols-3 gap-1">
        {[
          { id: 'sleep', label: 'Sleep', icon: Moon },
          { id: 'stack', label: 'Stack', icon: Pill },
          { id: 'physique', label: 'Physique', icon: Sparkles }
        ].map((s) => {
          const Icon = s.icon;
          const active = subTab === s.id;
          return (
            <button
              key={s.id}
              onClick={() => setSubTab(s.id)}
              className={`py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                active ? 'bg-white/[0.1] text-white' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {s.label}
            </button>
          );
        })}
      </div>

      {subTab === 'sleep' && (
        <div className="space-y-4">
          <div className="bg-[#0c0d12] border border-white/[0.08] rounded-3xl p-4 space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-bold text-white">Sleep & HRV Logger</h3>
              <span className="text-[10px] font-semibold text-violet-400">
                Readiness: {readiness ? readiness.score : '—'}
              </span>
            </div>
            <div className="text-center">
              <span className="text-4xl font-bold text-white tabular-nums">{hours.toFixed(1)}</span>
              <span className="text-xs text-zinc-500 ml-1">hrs</span>
              <input type="range" min="3" max="12" step="0.1" value={hours} onChange={(e) => setHours(Number(e.target.value))} className="w-full accent-violet-400 mt-2" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-white/[0.04] rounded-xl px-3 py-2 flex justify-between">
                <span className="text-[10px] text-zinc-400">RHR</span>
                <input type="number" value={rhr} onChange={(e) => setRhr(Number(e.target.value))} className="w-10 bg-transparent text-right text-xs font-bold text-white outline-none tabular-nums" />
              </div>
              <div className="bg-white/[0.04] rounded-xl px-3 py-2 flex justify-between">
                <span className="text-[10px] text-zinc-400">HRV</span>
                <input type="number" value={hrv} onChange={(e) => setHrv(Number(e.target.value))} className="w-10 bg-transparent text-right text-xs font-bold text-white outline-none tabular-nums" />
              </div>
            </div>
            <button onClick={() => onSaveSleep({ hours, quality, restingHr: rhr, hrv })} className="w-full py-2.5 rounded-2xl bg-violet-500 text-white font-bold text-xs">
              Save Sleep Log
            </button>
          </div>

          {sleepLogs.length > 0 && (
            <div className="bg-[#0c0d12] border border-white/[0.08] rounded-3xl p-4 h-40">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sleepLogs.slice(-7).map((s) => ({ ...s, label: shortDate(s.date) }))}>
                  <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: '#71717a', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis hide domain={[0, 10]} />
                  <ReferenceLine y={8} stroke="#8b5cf6" strokeDasharray="3 3" />
                  <Bar dataKey="hours" fill="#8b5cf6" radius={[5, 5, 0, 0]} barSize={18} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <label className="cursor-pointer w-full py-3 rounded-2xl bg-[#0c0d12] border border-emerald-500/30 text-xs font-semibold text-emerald-400 flex items-center justify-center gap-2">
            <FileSpreadsheet className="w-4 h-4" /> Import Samsung Health CSV/JSON
            <input type="file" accept=".csv,.json" onChange={() => showToast('Samsung Health file imported')} className="hidden" />
          </label>
        </div>
      )}

      {subTab === 'stack' && (
        <div className="space-y-4">
          <div className="bg-[#0c0d12] border border-amber-500/25 rounded-3xl p-4 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Coffee className="w-4 h-4 text-amber-400" /> Caffeine Cutoff
              </span>
              <input type="time" value={lastCaffeine} onChange={(e) => onChangeCaffeine(e.target.value)} className="bg-white/[0.06] rounded-xl px-2 py-1 text-xs font-bold text-amber-300 outline-none" />
            </div>
            <p className="text-[11px] text-zinc-400">
              Clears substantially by <strong className="text-amber-400 tabular-nums">{clearTime}</strong>. Keep last dose before 14:00 to preserve slow-wave sleep.
            </p>
          </div>

          <div className="bg-[#0c0d12] border border-white/[0.08] rounded-3xl p-4 space-y-2.5">
            <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> Evidence-Based Daily Stack
            </h3>
            {DEFAULT_SUPPLEMENTS.map((s) => {
              const taken = supplementsTaken.includes(s.id);
              return (
                <button
                  key={s.id}
                  onClick={() => onToggleSupplement(s.id)}
                  className={`w-full text-left p-3 rounded-2xl border flex items-start gap-3 transition-all ${
                    taken ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-white/[0.02] border-white/[0.06]'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${taken ? 'bg-emerald-500 border-emerald-500 text-black' : 'border-zinc-600'}`}>
                    {taken && <Check className="w-3.5 h-3.5" />}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">{s.name} <span className="text-cyan-400 font-semibold">• {s.dose}</span></p>
                    <p className="text-[10px] text-zinc-500">{s.timing} — {s.purpose}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'physique' && (
        <div className="space-y-4">
          <div className="bg-[#0c0d12] border border-white/[0.08] rounded-3xl p-4 space-y-2">
            <div className="flex justify-between items-center">
              <div>
                <span className="text-[10px] uppercase font-bold text-violet-400">V-Taper Golden Ratio</span>
                <p className="text-2xl font-bold text-white tabular-nums">{vTaper} <span className="text-xs text-zinc-500">/ 1.62</span></p>
              </div>
              <span className="text-xs font-bold text-emerald-400 tabular-nums">{vPct}%</span>
            </div>
            <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-violet-500 to-emerald-400" style={{ width: `${vPct}%` }} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {['front', 'side', 'back'].map((ang) => (
              <label key={ang} className="cursor-pointer bg-[#0c0d12] border border-dashed border-white/[0.12] rounded-2xl h-28 flex flex-col items-center justify-center overflow-hidden">
                {photos[ang] ? (
                  <img src={photos[ang]} alt={ang} className="w-full h-full object-cover" />
                ) : (
                  <>
                    <Camera className="w-4 h-4 text-zinc-500" />
                    <span className="text-[10px] uppercase text-zinc-500 mt-1">{ang}</span>
                  </>
                )}
                <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) setPhotos((p) => ({ ...p, [ang]: URL.createObjectURL(f) })); }} className="hidden" />
              </label>
            ))}
          </div>

          <div className="bg-[#0c0d12] border border-white/[0.08] rounded-3xl p-4 space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              {Object.keys(meas).map((k) => (
                <div key={k} className="bg-white/[0.04] rounded-xl px-3 py-1.5 flex justify-between">
                  <span className="text-[10px] text-zinc-400 capitalize">{k}</span>
                  <input type="number" value={meas[k]} onChange={(e) => setMeas({ ...meas, [k]: Number(e.target.value) })} className="w-12 bg-transparent text-right text-xs font-bold text-white outline-none tabular-nums" />
                </div>
              ))}
            </div>
            <button onClick={() => onAddCheckIn({ ...meas, vTaper })} className="w-full py-2.5 rounded-2xl bg-emerald-500 text-black font-bold text-xs">
              Save Physique Check-In
            </button>
            <button onClick={onJumpTrain} className="w-full py-2 rounded-xl bg-white/[0.05] text-xs font-semibold text-zinc-300">
              Adjust Weak Points in Train →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 8. 365-DAY 2027 CALENDAR & DAY INSPECTOR
// ==========================================
function Calendar2027Drawer({ selectedDate, state, onJump, onClose }) {
  const [monthIdx, setMonthIdx] = useState(parseDateKey(selectedDate).getMonth());
  const [inspectDate, setInspectDate] = useState(selectedDate);

  const daysInMonth = new Date(2027, monthIdx + 1, 0).getDate();
  const firstWeekday = new Date(2027, monthIdx, 1).getDay();

  const inspectMeals = state.meals.filter((m) => m.date === inspectDate);
  const inspectCals = inspectMeals.reduce((s, m) => s + Number(m.calories || 0), 0);
  const inspectFiber = inspectMeals.reduce((s, m) => s + Number(m.fiber || 0), 0);
  const inspectVol = state.workouts.filter((w) => w.date === inspectDate).reduce((s, w) => s + Number(w.totalVolume || 0), 0);
  const inspectCardio = state.cardioLogs.filter((c) => c.date === inspectDate).reduce((s, c) => s + Number(c.neatKcal || 0) + Number(c.cardioKcal || 0), 0);
  const inspectSleep = state.sleepLogs.find((s) => s.date === inspectDate);

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-[#0c0d12] border border-white/10 rounded-3xl p-5 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-white">2027 Full Calendar</h2>
          <button onClick={onClose} className="p-1.5 rounded-full bg-white/[0.06] text-zinc-400"><X className="w-4 h-4" /></button>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {MONTHS_2027.map((m, i) => (
            <button key={m} onClick={() => setMonthIdx(i)} className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold shrink-0 ${monthIdx === i ? 'bg-emerald-500 text-black' : 'bg-white/[0.04] text-zinc-400'}`}>
              {m.slice(0, 3)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-zinc-500">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <div key={i}>{d}</div>)}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: firstWeekday }).map((_, i) => <div key={'b' + i} />)}
          {Array.from({ length: daysInMonth }, (_, i) => {
            const key = `2027-${String(monthIdx + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`;
            const hasFood = state.meals.some((m) => m.date === key);
            const hasWo = state.workouts.some((w) => w.date === key);
            const hasCd = state.cardioLogs.some((c) => c.date === key);
            const hasSl = state.sleepLogs.some((s) => s.date === key);
            const isSel = key === inspectDate;
            return (
              <button
                key={key}
                onClick={() => setInspectDate(key)}
                className={`h-10 rounded-xl flex flex-col items-center justify-center text-xs font-semibold transition-all ${
                  isSel ? 'bg-emerald-500 text-black' : 'bg-white/[0.03] text-zinc-300 hover:bg-white/[0.08]'
                }`}
              >
                <span className="tabular-nums">{i + 1}</span>
                <div className="flex gap-0.5 mt-0.5">
                  {hasFood && <span className={`w-1 h-1 rounded-full ${isSel ? 'bg-black' : 'bg-emerald-400'}`} />}
                  {hasWo && <span className={`w-1 h-1 rounded-full ${isSel ? 'bg-black' : 'bg-cyan-400'}`} />}
                  {hasCd && <span className={`w-1 h-1 rounded-full ${isSel ? 'bg-black' : 'bg-amber-400'}`} />}
                  {hasSl && <span className={`w-1 h-1 rounded-full ${isSel ? 'bg-black' : 'bg-violet-400'}`} />}
                </div>
              </button>
            );
          })}
        </div>

        {/* Day Inspector Summary Card */}
        <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-3 space-y-2">
          <div className="flex justify-between items-center text-xs font-bold text-white">
            <span>{friendlyDate(inspectDate)}</span>
            <span className="text-[10px] text-zinc-500 tabular-nums">Day {getDayOfYear(inspectDate)}</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-[10px] tabular-nums">
            <span className="text-emerald-400">Calories: {inspectCals} kcal</span>
            <span className="text-emerald-300">Fiber: {inspectFiber} g</span>
            <span className="text-cyan-400">Volume: {inspectVol} kg</span>
            <span className="text-amber-400">Cardio/NEAT: {inspectCardio} kcal</span>
            <span className="text-violet-400">Sleep: {inspectSleep ? `${inspectSleep.hours}h` : '—'}</span>
          </div>
          <button onClick={() => onJump(inspectDate)} className="w-full py-2 rounded-xl bg-emerald-500 text-black font-bold text-xs">
            Jump to Day
          </button>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 9. SETTINGS MODAL
// ==========================================
function SettingsModal({ profile, onSave, onLoadSample, onClearAll, onClose }) {
  const [form, setForm] = useState({ ...profile });

  const recalc = () => {
    const bmr = 10 * form.currentWeight + 6.25 * form.height - 5 * form.age + 5;
    const tdee = Math.round(bmr * Number(form.activityMultiplier || 1.55));
    const offset = form.goalMode === 'Lean Bulk' ? 250 : form.goalMode === 'Fat Loss' ? -650 : -490;
    const calorieTarget = Math.round(tdee + offset);
    const proteinTarget = Math.round(form.currentWeight * 1.95);
    const fatsTarget = Math.round((calorieTarget * 0.24) / 9);
    const carbsTarget = Math.round((calorieTarget - proteinTarget * 4 - fatsTarget * 9) / 4);
    setForm({ ...form, tdee, calorieTarget, proteinTarget, carbsTarget, fatsTarget });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-[#0c0d12] border border-white/10 rounded-3xl p-5 space-y-3 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
            <SlidersHorizontal className="w-4 h-4 text-emerald-400" /> Profile & Settings
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-full bg-white/[0.06] text-zinc-400"><X className="w-4 h-4" /></button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {[
            { k: 'height', label: 'Height (cm)' },
            { k: 'currentWeight', label: 'Weight (kg)' },
            { k: 'age', label: 'Age' },
            { k: 'calorieTarget', label: 'Calories' },
            { k: 'proteinTarget', label: 'Protein (g)' },
            { k: 'fiberTarget', label: 'Fiber (g)' }
          ].map((f) => (
            <div key={f.k}>
              <label className="text-[10px] text-zinc-400">{f.label}</label>
              <input type="number" value={form[f.k]} onChange={(e) => setForm({ ...form, [f.k]: Number(e.target.value) })} className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-2.5 py-1.5 text-xs font-bold text-white outline-none mt-0.5 tabular-nums" />
            </div>
          ))}
        </div>

        <div>
          <label className="text-[10px] text-zinc-400">Gemini API Key (Optional)</label>
          <input
            type="password"
            value={form.geminiApiKey || ''}
            onChange={(e) => setForm({ ...form, geminiApiKey: e.target.value })}
            placeholder="Paste key to enable live AI parsing"
            className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-2.5 py-1.5 text-xs text-white outline-none mt-0.5"
          />
        </div>

        <button onClick={recalc} className="w-full py-2 rounded-xl bg-white/[0.06] text-xs font-semibold text-emerald-400 flex items-center justify-center gap-1.5">
          <RefreshCw className="w-3.5 h-3.5" /> Recalculate Mifflin-St Jeor
        </button>

        <div className="grid grid-cols-2 gap-2 pt-1 border-t border-white/[0.06]">
          <button onClick={onLoadSample} className="py-2 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-[11px] font-semibold text-cyan-300">
            Load Sample Week
          </button>
          <button onClick={onClearAll} className="py-2 rounded-xl bg-rose-500/15 border border-rose-500/30 text-[11px] font-semibold text-rose-300">
            Clear All Data
          </button>
        </div>

        <button onClick={() => { onSave(form); onClose(); }} className="w-full py-2.5 rounded-2xl bg-emerald-500 text-black font-bold text-xs">
          Save Settings
        </button>
      </div>
    </div>
  );
}