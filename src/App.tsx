import { useState } from 'react';
import { Activity, BookOpen, ClipboardCheck, Flame, History, Layers } from 'lucide-react';
import { DebriefPanel } from './components/DebriefPanel';
import { DrillPanel } from './components/DrillPanel';
import { HistorySettingsPanel } from './components/HistorySettingsPanel';
import { KnowledgePanel } from './components/KnowledgePanel';
import { createDefaultCaseInput } from './engine/textParser';
import type { CaseInput, DebriefRecord, TpViewMode, WeaknessStat } from './types/ems';
import {
  loadDebriefRecords,
  loadTpViewMode,
  loadWeaknessStats,
  recordDrillAttempt,
  recordWeaknessTriggers,
  saveDebriefRecord,
  saveTpViewMode,
} from './utils/storage';

type MainTab = 'debrief' | 'drill' | 'knowledge' | 'history';

export function App() {
  const [activeTab, setActiveTab] = useState<MainTab>('debrief');
  const [tpMode, setTpMode] = useState<TpViewMode>(() => loadTpViewMode());
  const [caseInput, setCaseInput] = useState<CaseInput>(() => createDefaultCaseInput());
  const [records, setRecords] = useState<DebriefRecord[]>(() => loadDebriefRecords());
  const [weaknessStats, setWeaknessStats] = useState<Record<string, WeaknessStat>>(() =>
    loadWeaknessStats()
  );
  const [focusTags, setFocusTags] = useState<string[]>([]);

  const handleTpModeChange = (mode: TpViewMode) => {
    setTpMode(mode);
    saveTpViewMode(mode);
  };

  const handleSaveDebrief = (record: DebriefRecord) => {
    const nextRecords = saveDebriefRecord(record);
    setRecords(nextRecords);
    if (record.result.weaknessTags.length > 0) {
      const nextStats = recordWeaknessTriggers(record.result.weaknessTags);
      setWeaknessStats(nextStats);
    }
  };

  const handleStartTargetedDrill = (tags: string[]) => {
    setFocusTags(tags);
    setActiveTab('drill');
  };

  const handleRecordAttempt = (tag: string, isCorrect: boolean) => {
    const nextStats = recordDrillAttempt(tag, isCorrect);
    setWeaknessStats(nextStats);
  };

  const handleLoadRecordIntoDebrief = (record: DebriefRecord) => {
    setCaseInput(record.input);
    setActiveTab('debrief');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* 頂部導覽列 */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 py-3 space-y-3">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/20 text-rose-400 ring-1 ring-rose-500/40">
                <Activity className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-base font-bold text-slate-100">
                  臺北市 EMT 救護規範覆盤與訓練系統
                </h1>
                <p className="text-[11px] text-slate-400">
                  2024.3.15 作業程序手冊 × 112.3.25 單項技術 × 107.01.16 勤務程序彙編
                </p>
              </div>
            </div>

            {/* TP 層級切換器 */}
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 p-1">
              <Layers className="ml-2 h-3.5 w-3.5 text-violet-400" />
              <span className="text-[11px] font-medium text-slate-400 mr-1">層級：</span>
              {(
                [
                  { id: 'highlight_tp', label: '凸顯 TP [P/O*]' },
                  { id: 'all', label: '全部顯示' },
                  { id: 'basic_only', label: '僅基礎 EMT-1/2' },
                ] as Array<{ id: TpViewMode; label: string }>
              ).map((m) => (
                <button
                  key={m.id}
                  onClick={() => handleTpModeChange(m.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    tpMode === m.id
                      ? m.id === 'highlight_tp'
                        ? 'bg-violet-500 text-white'
                        : 'bg-sky-500 text-slate-950'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* 主分頁選單 */}
          <nav className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setActiveTab('debrief')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                activeTab === 'debrief'
                  ? 'bg-sky-500 text-slate-950'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <ClipboardCheck className="h-4 w-4" />
              案後覆盤中心
            </button>
            <button
              onClick={() => setActiveTab('drill')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                activeTab === 'drill'
                  ? 'bg-sky-500 text-slate-950'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Flame className="h-4 w-4" />
              弱點追蹤與學習訓練
            </button>
            <button
              onClick={() => setActiveTab('knowledge')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                activeTab === 'knowledge'
                  ? 'bg-sky-500 text-slate-950'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              三合一規範知識庫
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                activeTab === 'history'
                  ? 'bg-sky-500 text-slate-950'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <History className="h-4 w-4" />
              覆盤紀錄與設定 ({records.length})
            </button>
          </nav>
        </div>
      </header>

      {/* 主內容區 */}
      <main className="mx-auto max-w-7xl px-4 py-6">
        {activeTab === 'debrief' && (
          <DebriefPanel
            tpMode={tpMode}
            input={caseInput}
            onInputChange={setCaseInput}
            onSaveDebrief={handleSaveDebrief}
            onStartTargetedDrill={handleStartTargetedDrill}
          />
        )}
        {activeTab === 'drill' && (
          <DrillPanel
            tpMode={tpMode}
            weaknessStats={weaknessStats}
            focusTags={focusTags}
            onClearFocusTags={() => setFocusTags([])}
            onRecordAttempt={handleRecordAttempt}
          />
        )}
        {activeTab === 'knowledge' && <KnowledgePanel tpMode={tpMode} />}
        {activeTab === 'history' && (
          <HistorySettingsPanel
            records={records}
            onRecordsChange={setRecords}
            onWeaknessesChange={setWeaknessStats}
            onLoadRecordIntoDebrief={handleLoadRecordIntoDebrief}
          />
        )}
      </main>
    </div>
  );
}

export default App;
