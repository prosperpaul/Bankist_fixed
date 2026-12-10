'use client';

interface NewGoalCTAProps {
  onClick: () => void;
}

export default function NewGoalCTA({ onClick }: NewGoalCTAProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="md:col-span-12 lg:col-span-4 border-2 border-dashed border-outline-variant rounded-2xl p-6 flex flex-col items-center justify-center text-center group hover:bg-white hover:border-secondary-fixed transition-all"
    >
      <div className="w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center mb-4 group-hover:bg-secondary-container transition-colors">
        <span className="material-symbols-outlined text-on-surface-variant text-3xl group-hover:text-on-secondary-container">
          add
        </span>
      </div>
      <h3 className="font-h3 text-h3 text-primary">Add a New Goal</h3>
      <p className="font-body-sm text-body-sm text-on-surface-variant mt-2 px-6">
        What are you saving for next? Travel, education, or a new car?
      </p>
    </button>
  );
}
