import { LayoutGrid } from 'lucide-react';
import { CategoryIcon } from '../utils/categoryIcons';

export function CategoryExplorer({ categories, faqs, selectedCategory, onSelectCategory }) {
  const countFor = (catId) => faqs.filter((f) => f.categoryId === catId).length;

  return (
    <section aria-labelledby="categories-heading" className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="categories-heading"
            className="font-display text-xl font-bold text-slate-900 sm:text-2xl dark:text-white"
          >
            Browse by Category
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Select a topic to filter frequently asked questions
          </p>
        </div>
        <button
          type="button"
          onClick={() => onSelectCategory('all')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition ${
            selectedCategory === 'all'
              ? 'bg-sky-600 text-white shadow-sm shadow-sky-500/25'
              : 'border border-sky-200 bg-white text-slate-700 hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <LayoutGrid className="h-4 w-4" />
          <span>All Topics ({faqs.length})</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          const count = countFor(cat.id);
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(isSelected ? 'all' : cat.id)}
              className={`group flex items-start gap-4 rounded-2xl border p-5 text-left transition-all ${
                isSelected
                  ? 'border-sky-500 bg-sky-50/90 shadow-md shadow-sky-500/10 ring-2 ring-sky-200 dark:border-sky-500 dark:bg-sky-950/40 dark:ring-sky-900'
                  : 'border-sky-100 bg-white shadow-xs hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md hover:shadow-sky-500/5 dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-sky-700'
              }`}
            >
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition ${
                  isSelected
                    ? 'bg-sky-600 text-white'
                    : 'bg-sky-100/80 text-sky-600 group-hover:bg-sky-500 group-hover:text-white dark:bg-sky-950 dark:text-sky-400'
                }`}
              >
                <CategoryIcon name={cat.icon} className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-slate-900 dark:text-white">{cat.name}</h3>
                  <span className="rounded-full bg-sky-100/80 px-2 py-0.5 text-xs font-semibold text-sky-700 dark:bg-slate-800 dark:text-sky-300">
                    {count}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {cat.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
