import type { ReactNode } from 'react';

interface TitleBarProps {
  title: string;
  children?: ReactNode;
}

export default function TitleBar({ title, children }: TitleBarProps) {
  return (
    <header className="title-bar">
      <div className="title-bar-text">{title}</div>
      {children}
    </header>
  );
}
