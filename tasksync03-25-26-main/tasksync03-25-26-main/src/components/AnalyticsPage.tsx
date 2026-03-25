import React from 'react';
import { Task } from '@/types';
import { Target, TrendingUp, Clock3, CalendarCheck2 } from 'lucide-react';

interface AnalyticsPageProps {
  tasks: Task[];
}

const AnalyticsPage: React.FC<AnalyticsPageProps> = ({ tasks }) => {
  const predefinedCategories = ['Work', 'Personal', 'Health', 'Learning', 'Other'];
  
  const completedTasks = tasks.filter((task) => task.status === 'completed').length;
  const completedTaskItems = tasks.filter((task) => task.status === 'completed');
  const pendingTasks = tasks.filter((task) => task.status !== 'completed').length;
  const completionRate = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

  const completedByCategory = completedTaskItems.reduce<Record<string, number>>((acc, task) => {
    const category = task.category?.trim() || 'Uncategorized';
    acc[category] = (acc[category] || 0) + 1;
    return acc;
  }, {});

  const firstAvailableCategory = tasks.find((task) => task.category?.trim())?.category?.trim();

  const productiveCategory =
    Object.entries(completedByCategory).sort((a, b) => b[1] - a[1])[0]?.[0] ||
    (firstAvailableCategory ?? 'No data yet');

  const avgCompletionTimeMinutes =
    completedTaskItems.length > 0
      ? Math.round(
          completedTaskItems.reduce((sum, task) => sum + (task.actualTime || task.estimatedTime), 0) /
            completedTaskItems.length
        )
      : null;

  const aiProTip =
    completionRate < 40
      ? 'Try breaking large tasks into smaller, manageable chunks to boost completion rate.'
      : completionRate < 70
      ? 'Prioritize medium-effort tasks early in your day to keep momentum and consistency.'
      : 'Great momentum. Keep scheduling high-priority tasks during your most productive hours.';

  const priorityCounts = {
    critical: tasks.filter((task) => task.priority === 'urgent').length,
    high: tasks.filter((task) => task.priority === 'high').length,
    medium: tasks.filter((task) => task.priority === 'medium').length,
    low: tasks.filter((task) => task.priority === 'low').length,
  };

  const priorityRows = [
    {
      key: 'critical',
      label: 'Critical (75-100)',
      count: priorityCounts.critical,
      barColor: 'bg-red-500',
    },
    {
      key: 'high',
      label: 'High (50-74)',
      count: priorityCounts.high,
      barColor: 'bg-amber-500',
    },
    {
      key: 'medium',
      label: 'Medium (25-49)',
      count: priorityCounts.medium,
      barColor: 'bg-indigo-500',
    },
    {
      key: 'low',
      label: 'Low (0-24)',
      count: priorityCounts.low,
      barColor: 'bg-sky-500',
    },
  ];

  const maxPriorityCount = Math.max(...priorityRows.map((row) => row.count), 1);

  const categoryCounts = predefinedCategories.reduce<Record<string, number>>((acc, category) => {
    acc[category] = tasks.filter((task) => task.category?.trim() === category).length;
    return acc;
  }, {});

  const categoryRows = Object.entries(categoryCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  const categoryColors = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];
  const categoryRowsWithColor = categoryRows.map((row, index) => ({
    ...row,
    color: categoryColors[index % categoryColors.length],
  }));

  const totalCategoryCount = categoryRowsWithColor.reduce((sum, row) => sum + row.count, 0);
  const donutStops: string[] = [];
  let runningPercent = 0;

  categoryRowsWithColor.forEach((row) => {
    const slice = totalCategoryCount > 0 ? (row.count / totalCategoryCount) * 100 : 0;
    const start = runningPercent;
    const end = runningPercent + slice;
    donutStops.push(`${row.color} ${start}% ${end}%`);
    runningPercent = end;
  });

  const donutBackground =
    donutStops.length > 0 ? `conic-gradient(${donutStops.join(', ')})` : 'conic-gradient(#E2E8F0 0% 100%)';

  const statCards = [
    {
      label: 'Total Tasks',
      value: tasks.length,
      icon: TrendingUp,
      iconWrap: 'bg-violet-500',
    },
    {
      label: 'Pending',
      value: pendingTasks,
      icon: Clock3,
      iconWrap: 'bg-amber-500',
    },
    {
      label: 'Completed',
      value: completedTasks,
      icon: CalendarCheck2,
      iconWrap: 'bg-sky-500',
    },
    {
      label: 'Completion Rate',
      value: `${completionRate}%`,
      icon: Target,
      iconWrap: 'bg-emerald-500',
    },
  ];

  return (
    <div className="tasks-page-enter space-y-6">
      {/* Header */}
      <div className="tasks-page-section">
        <h1 className="text-5xl font-bold tracking-tight text-slate-900">Analytics</h1>
        <p className="mt-1 text-lg text-slate-500">Insights into your productivity patterns</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="task-card-enter rounded-2xl border border-slate-200 bg-white p-5"
              style={{ animationDelay: `${120 + index * 70}ms` }}
            >
              <div className="flex items-center gap-3">
                <div className={`${card.iconWrap} rounded-xl p-3`}>
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold leading-none text-slate-900">{card.value}</p>
                  <p className="mt-1 text-lg text-slate-600">{card.label}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 md:p-7">
        <h2 className="text-3xl font-bold text-slate-900">Priority Distribution</h2>

        <div className="mt-5 space-y-3">
          {priorityRows.map((row) => {
            const width = row.count > 0 ? Math.max((row.count / maxPriorityCount) * 100, 5) : 0;

            return (
              <div key={row.key} className="grid grid-cols-[110px_1fr_24px] items-center gap-3 md:grid-cols-[120px_1fr_28px]">
                <p className="text-sm text-slate-600">{row.label}</p>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div className={`h-full rounded-full ${row.barColor}`} style={{ width: `${width}%` }} />
                </div>
                <p className="text-right text-sm font-semibold text-slate-700">{row.count}</p>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section className="self-start rounded-3xl border border-slate-200 bg-white p-5 md:p-6">
          <h2 className="text-2xl font-bold text-slate-900">Tasks by Category</h2>

          <div className="mt-4 grid grid-cols-1 items-center gap-5 md:grid-cols-2">
            <div className="flex justify-center md:justify-start">
              <div
                className="relative h-24 w-24 rounded-full"
                style={{ background: donutBackground }}
                aria-label="Category distribution donut chart"
              >
                <div className="absolute inset-4 rounded-full bg-white" />
              </div>
            </div>

            <div className="space-y-1.5">
              {categoryRowsWithColor.length > 0 ? (
                categoryRowsWithColor.map((row) => (
                  <div key={row.name} className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-full" style={{ backgroundColor: row.color }} />
                      <p className="text-base text-slate-700">{row.name}</p>
                    </div>
                    <p className="text-base font-semibold text-slate-700">{row.count}</p>
                  </div>
                ))
              ) : (
                <p className="text-slate-500">No categories available yet.</p>
              )}
            </div>
          </div>
        </section>

        <section className="self-start rounded-3xl bg-gradient-to-br from-slate-900 to-slate-800 p-5 text-white md:p-6">
          <h2 className="text-2xl font-bold">AI Productivity Insights</h2>

          <div className="mt-3 space-y-2">
            <div className="rounded-2xl bg-slate-700/55 p-2.5 ring-1 ring-white/10">
              <p className="text-sm text-slate-200">Your most productive category</p>
              <p className="mt-0.5 text-xl font-bold">{productiveCategory}</p>
            </div>

            <div className="rounded-2xl bg-slate-700/55 p-2.5 ring-1 ring-white/10">
              <p className="text-sm text-slate-200">Average task completion time</p>
              <p className="mt-0.5 text-xl font-bold">
                {avgCompletionTimeMinutes !== null ? `${avgCompletionTimeMinutes}m` : 'No data yet'}
              </p>
            </div>

            <div className="rounded-2xl bg-indigo-900/70 p-2.5 ring-1 ring-indigo-400/40">
              <p className="text-sm text-indigo-100">Pro Tip</p>
              <p className="mt-1 text-sm font-medium leading-relaxed text-white">{aiProTip}</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AnalyticsPage;
