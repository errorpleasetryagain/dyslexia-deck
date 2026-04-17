interface FontToggleProps {
  useOpenDyslexic: boolean;
  onToggle: () => void;
}

export default function FontToggle({ useOpenDyslexic, onToggle }: FontToggleProps) {
  return (
    <button
      className={`toolbar-btn ${useOpenDyslexic ? 'active' : ''}`}
      onClick={onToggle}
      title="Toggle OpenDyslexic font"
    >
      {useOpenDyslexic ? 'Aa (OD)' : 'Aa'}
    </button>
  );
}
