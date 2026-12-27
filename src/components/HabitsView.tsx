import { type FormEvent, useState } from 'react';
import { Archive, ArchiveRestore, Pencil, Plus, Trash2 } from 'lucide-react';
import { useI18n } from '@/src/hooks/useI18n';
import { computeHabitStreak, getTodayKey } from '@/src/lib/dates';
import { LIMITS } from '@/src/lib/validation';
import {
  type DailyEntry,
  type Habit,
  HABIT_CATEGORIES,
  type HabitCategory,
} from '@/src/types/wellness';

interface HabitsViewProps {
  habits: Habit[];
  entriesByDate: Record<string, DailyEntry>;
  onCreateHabit: (input: {
    title: string;
    category: HabitCategory;
    targetNote: string;
    sortOrder: number;
  }) => Promise<void>;
  onUpdateHabit: (
    habitId: string,
    input: {
      title: string;
      category: HabitCategory;
      targetNote: string;
      sortOrder: number;
    }
  ) => Promise<void>;
  onArchiveHabit: (habitId: string, archived: boolean) => Promise<void>;
  onDeleteHabit: (habitId: string) => Promise<void>;
  onSeedStarterHabits: () => Promise<void>;
}

export function HabitsView({
  habits,
  entriesByDate,
  onCreateHabit,
  onUpdateHabit,
  onArchiveHabit,
  onDeleteHabit,
  onSeedStarterHabits,
}: HabitsViewProps) {
  const { t } = useI18n();
  const [filter, setFilter] = useState<'all' | HabitCategory | 'archived'>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<HabitCategory>('hydration');
  const [targetNote, setTargetNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const todayKey = getTodayKey();

  const openCreateForm = () => {
    setEditingHabit(null);
    setTitle('');
    setCategory('hydration');
    setTargetNote('');
    setShowForm(true);
  };

  const openEditForm = (habit: Habit) => {
    setEditingHabit(habit);
    setTitle(habit.title);
    setCategory(habit.category);
    setTargetNote(habit.targetNote);
    setShowForm(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      if (editingHabit) {
        await onUpdateHabit(editingHabit.id, {
          title: title.trim(),
          category,
          targetNote: targetNote.trim(),
          sortOrder: editingHabit.sortOrder,
        });
      } else {
        await onCreateHabit({
          title: title.trim(),
          category,
          targetNote: targetNote.trim(),
          sortOrder: habits.length,
        });
      }
      setShowForm(false);
      setEditingHabit(null);
      setTitle('');
      setTargetNote('');
    } finally {
      setSubmitting(false);
    }
  };

  const visibleHabits = habits.filter((h) => {
    if (filter === 'archived') return h.archived;
    if (h.archived) return false;
    if (filter === 'all') return true;
    return h.category === filter;
  });

  const activeCount = habits.filter((h) => !h.archived).length;
  const archivedCount = habits.filter((h) => h.archived).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#65766F] tabular-nums">
            {activeCount} active · {archivedCount} archived
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#14211D]">
            {t.views.habitsTitle}
          </h1>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 bg-[#176B5B] hover:bg-[#115246] text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New habit</span>
        </button>
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <section className="bg-white border border-[#DFE6E2] rounded-2xl p-6">
          <h2 className="text-base font-semibold text-[#14211D]">
            {editingHabit ? 'Edit habit' : 'Create daily habit'}
          </h2>
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label htmlFor="habit-title" className="block text-xs font-medium text-[#485953] mb-1.5">
                  Title
                </label>
                <input
                  id="habit-title"
                  type="text"
                  required
                  maxLength={LIMITS.habitTitleMaxLength}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Stretch after waking"
                  className="w-full px-3.5 py-2 text-sm border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
                />
              </div>

              <div>
                <label htmlFor="habit-category" className="block text-xs font-medium text-[#485953] mb-1.5">
                  Category
                </label>
                <select
                  id="habit-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as HabitCategory)}
                  className="w-full px-3 py-2 text-sm border border-[#DFE6E2] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
                >
                  {HABIT_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="habit-target" className="block text-xs font-medium text-[#485953] mb-1.5">
                Target note (optional)
              </label>
              <input
                id="habit-target"
                type="text"
                maxLength={LIMITS.habitTargetNoteMaxLength}
                value={targetNote}
                onChange={(e) => setTargetNote(e.target.value)}
                placeholder="e.g., 10 minutes before breakfast"
                className="w-full px-3.5 py-2 text-sm border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
              />
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={submitting || !title.trim()}
                className="px-4 py-2 bg-[#176B5B] hover:bg-[#115246] disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
              >
                {submitting ? 'Saving...' : editingHabit ? 'Save changes' : 'Add habit'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingHabit(null);
                }}
                className="px-4 py-2 text-sm font-medium text-[#485953] hover:bg-[#EFF3F1] rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Segmented Category Filter Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <div className="inline-flex items-center gap-1 p-1 bg-[#EFF3F1] rounded-xl">
          {[
            { value: 'all', label: 'All active' },
            ...HABIT_CATEGORIES,
            { value: 'archived', label: `Archived (${archivedCount})` },
          ].map((tab) => {
            const active = filter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setFilter(tab.value as typeof filter)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#14211D]'
                    : 'text-[#485953] hover:text-[#14211D]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Habit List */}
      <section className="bg-white border border-[#DFE6E2] rounded-2xl overflow-hidden">
        {habits.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-base font-medium text-[#14211D]">No habits created yet</p>
            <p className="mt-1.5 text-sm text-[#65766F] max-w-md mx-auto">
              Create your own daily checklist items or start with five practical wellness habits and customize them anytime.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onSeedStarterHabits}
                className="px-4 py-2 bg-[#176B5B] hover:bg-[#115246] text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
              >
                Add starter habits
              </button>
              <button
                type="button"
                onClick={openCreateForm}
                className="px-4 py-2 bg-white hover:bg-[#EFF3F1] text-[#14211D] border border-[#DFE6E2] text-sm font-medium rounded-lg transition-colors cursor-pointer"
              >
                Create custom habit
              </button>
            </div>
          </div>
        ) : visibleHabits.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#65766F]">
            No habits in this view.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#DFE6E2] text-xs font-medium text-[#65766F]">
                  <th className="py-3 px-6">Habit</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4 text-right">Streak</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF3F1]">
                {visibleHabits.map((habit) => {
                  const streak = computeHabitStreak(habit.id, entriesByDate, todayKey);
                  return (
                    <tr key={habit.id} className="hover:bg-[#F6F8F7] transition-colors">
                      <td className="py-3.5 px-6">
                        <p className="text-sm font-medium text-[#14211D]">{habit.title}</p>
                        {habit.targetNote && (
                          <p className="text-xs text-[#65766F] mt-0.5">{habit.targetNote}</p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#485953] capitalize whitespace-nowrap">
                        {habit.category}
                      </td>
                      <td className="py-3.5 px-4 text-right text-sm font-mono text-[#14211D] tabular-nums whitespace-nowrap">
                        {streak > 0 ? `${streak}d` : '—'}
                      </td>
                      <td className="py-3.5 px-6">
                        <div className="flex items-center justify-end gap-1">
                          {!habit.archived && (
                            <button
                              type="button"
                              onClick={() => openEditForm(habit)}
                              aria-label={`Edit ${habit.title}`}
                              className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg text-[#485953] hover:text-[#14211D] hover:bg-[#EFF3F1] transition-colors cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onArchiveHabit(habit.id, !habit.archived)}
                            aria-label={habit.archived ? `Restore ${habit.title}` : `Archive ${habit.title}`}
                            className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg text-[#485953] hover:text-[#14211D] hover:bg-[#EFF3F1] transition-colors cursor-pointer"
                          >
                            {habit.archived ? (
                              <ArchiveRestore className="w-4 h-4" />
                            ) : (
                              <Archive className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteHabit(habit.id)}
                            aria-label={`Delete ${habit.title}`}
                            className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg text-[#65766F] hover:text-[#991B1B] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
