interface EmptyStateProps {
  message: string;
  heightClass?: string;
}

/** Consistent "nothing to show yet" block, used across every analytics chart. */
export function EmptyState({ message, heightClass = 'h-40' }: EmptyStateProps) {
  return (
    <div className={`${heightClass} flex items-center justify-center text-sm text-slate-500 text-center px-6`}>
      {message}
    </div>
  );
}
