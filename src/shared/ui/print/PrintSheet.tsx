import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

export function PrintSheet({
  title,
  onDone,
  children,
}: {
  title: string;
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

  return createPortal(<article className="erp-print">{children}</article>, document.body);
}
