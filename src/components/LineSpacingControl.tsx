import type { AppSettings } from '../types';

interface LineSpacingControlProps {
  spacing: AppSettings['lineSpacing'];
  onChange: (spacing: AppSettings['lineSpacing']) => void;
}

const OPTIONS: Array<{ value: AppSettings['lineSpacing']; label: string }> = [
  { value: '1.5', label: '1.5x' },
  { value: '2.0', label: '2.0x' },
  { value: '2.5', label: '2.5x' },
];

export default function LineSpacingControl({ spacing, onChange }: LineSpacingControlProps) {
  return (
    <div className="line-spacing-control">
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          className={`toolbar-btn small ${spacing === opt.value ? 'active' : ''}`}
          onClick={() => onChange(opt.value)}
          title={`Line spacing ${opt.label}`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
