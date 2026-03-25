import React, { useState } from 'react';
import { Clock3, Heart, Save, Sparkles } from 'lucide-react';

const SettingsPage: React.FC = () => {
  const [workStart, setWorkStart] = useState(8);
  const [workEnd, setWorkEnd] = useState(18);
  const [peakStart, setPeakStart] = useState(9);
  const [peakEnd, setPeakEnd] = useState(12);
  const [taskBlock, setTaskBlock] = useState(45);
  const [breakMinutes, setBreakMinutes] = useState(15);
  const [stressLevel, setStressLevel] = useState('Moderate');
  const [schedulingStyle, setSchedulingStyle] = useState('Balanced');

  const handleSave = () => {
    alert('Preferences saved successfully.');
  };

  return (
    <div className="tasks-page-enter space-y-6">
      <div className="tasks-page-section">
        <h1 className="text-5xl font-bold tracking-tight text-slate-900">Settings</h1>
        <p className="mt-1 text-lg text-slate-500">Configure your preferences for AI scheduling</p>
      </div>

      <section className="task-card-enter rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" style={{ animationDelay: '180ms' }}>
        <div className="mb-5 flex items-center gap-2">
          <Clock3 className="h-5 w-5 text-blue-500" />
          <h2 className="text-3xl font-bold text-slate-900">Work Schedule</h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Work Start: {workStart}:00</span>
            <input
              type="range"
              min={0}
              max={23}
              value={workStart}
              onChange={(event) => setWorkStart(Number(event.target.value))}
              className="mt-2 w-full"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Work End: {workEnd}:00</span>
            <input
              type="range"
              min={0}
              max={23}
              value={workEnd}
              onChange={(event) => setWorkEnd(Number(event.target.value))}
              className="mt-2 w-full"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Peak Start: {peakStart}:00</span>
            <input
              type="range"
              min={0}
              max={23}
              value={peakStart}
              onChange={(event) => setPeakStart(Number(event.target.value))}
              className="mt-2 w-full"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Peak End: {peakEnd}:00</span>
            <input
              type="range"
              min={0}
              max={23}
              value={peakEnd}
              onChange={(event) => setPeakEnd(Number(event.target.value))}
              className="mt-2 w-full"
            />
          </label>
        </div>
      </section>

      <section className="task-card-enter rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" style={{ animationDelay: '250ms' }}>
        <div className="mb-5 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-violet-500" />
          <h2 className="text-3xl font-bold text-slate-900">Task Preferences</h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Task Block: {taskBlock} MIN</span>
            <input
              type="range"
              min={15}
              max={120}
              step={5}
              value={taskBlock}
              onChange={(event) => setTaskBlock(Number(event.target.value))}
              className="mt-2 w-full"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Break: {breakMinutes} MIN</span>
            <input
              type="range"
              min={5}
              max={60}
              step={5}
              value={breakMinutes}
              onChange={(event) => setBreakMinutes(Number(event.target.value))}
              className="mt-2 w-full"
            />
          </label>
        </div>
      </section>

      <section className="task-card-enter rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" style={{ animationDelay: '320ms' }}>
        <div className="mb-5 flex items-center gap-2">
          <Heart className="h-5 w-5 text-pink-500" />
          <h2 className="text-3xl font-bold text-slate-900">Wellbeing & AI Behavior</h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Stress Level</span>
            <select
              value={stressLevel}
              onChange={(event) => setStressLevel(event.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-700"
            >
              <option>Low</option>
              <option>Moderate</option>
              <option>High</option>
            </select>
            <p className="mt-2 text-sm text-slate-400">High stress = AI schedules lighter workloads</p>
          </label>

          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Scheduling Style</span>
            <select
              value={schedulingStyle}
              onChange={(event) => setSchedulingStyle(event.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-700"
            >
              <option>Balanced</option>
              <option>Focused</option>
              <option>Flexible</option>
            </select>
            <p className="mt-2 text-sm text-slate-400">Controls task density and buffer time</p>
          </label>
        </div>
      </section>

      <button
        type="button"
        onClick={handleSave}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-3 text-lg font-semibold text-white shadow-sm hover:opacity-95"
      >
        <Save className="h-5 w-5" />
        Save Preferences
      </button>
    </div>
  );
};

export default SettingsPage;
