export function PracticeLoading({ label }: { label: string }) {
  return <div className="practice-loading" role="status">
    <div className="practice-bloom" aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => <span key={i} className={`practice-petal practice-petal-${i}`} />)}
      <span className="practice-bloom-center">✦</span>
    </div>
    <span className="sr-only">{label}</span>
  </div>;
}