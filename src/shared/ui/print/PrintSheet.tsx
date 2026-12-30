import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

export function PrintSheet({
  title,
  receipt = false,
  landscape = false,
  onDone,
  children,
}: {
  title: string;
  receipt?: boolean;
  landscape?: boolean;
  onDone: () => void;
  children: ReactNode;
}) {
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const pageTitle = document.title;
    const finish = () => done.current();
    document.title = title;
    window.addEventListener('afterprint', finish);
    const timer = setTimeout(() => window.print());
    return () => {
      clearTimeout(timer);
      window.removeEventListener('afterprint', finish);
      document.title = pageTitle;
    };
  }, [title]);

  const className = ['erp-print', receipt && 'is-receipt', landscape && 'is-landscape']
    .filter(Boolean)
    .join(' ');
  return createPortal(<article className={className}>{children}</article>, document.body);
}
