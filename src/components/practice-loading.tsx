export function PracticeLoading({ label }: { label: string }) {
  return <div className="practice-loading" role="status">
    <div className="practice-art" aria-hidden="true">
      <svg className="practice-organism" viewBox="0 0 200 200">
        {Array.from({ length: 12 }, (_, i) => <g key={i} transform={`rotate(${i * 30} 100 100)`}><path className={`practice-organic-petal practice-organic-petal-${i % 3}`} d="M100 100 C68 83 67 43 85 28 C105 9 124 43 116 68 C111 83 104 92 100 100Z" /></g>)}
        <circle className="practice-art-ring" cx="100" cy="100" r="38" />
        <ellipse className="practice-orbit" cx="100" cy="100" rx="82" ry="31" transform="rotate(30 100 100)" />
        <ellipse className="practice-orbit practice-orbit-outer" cx="100" cy="100" rx="90" ry="42" transform="rotate(-40 100 100)" />
        <circle className="practice-art-seed" cx="100" cy="100" r="7" />
      </svg>
      <span className="practice-art-thread" />
    </div>
    <span className="sr-only">{label}</span>
  </div>;
}