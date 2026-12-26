const sizeClasses = {
  sm: 'w-4 h-4 border-2',
  md: 'w-7 h-7 border-2',
  lg: 'w-9 h-9 border-[2.5px]',
};

export default function LoadingSpinner({ size = 'md', text }) {
  return (
    <div className="flex flex-col items-center gap-3" role="status" aria-live="polite">
      <div
        className={`${sizeClasses[size] || sizeClasses.md} rounded-full border-border-strong border-t-accent animate-spin`}
      />
      {text && <p className="text-sm text-ink-secondary">{text}</p>}
    </div>
  );
}
