import type { ReactNode } from 'react';

interface ChapterHeadProps {
  no: string;
  title: string;
  children?: ReactNode;
}

export default function ChapterHead({ no, title, children }: ChapterHeadProps) {
  return (
    <div className="chapter-head">
      <span className="no">{no}</span>
      <div>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}
