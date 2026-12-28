import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

export function PrintSheet({
  title,
  receipt = false,
  onDone,
  children,
}: {
  title: string;
  receipt?: boolean;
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

  return createPortal(
    <article className={receipt ? 'erp-print is-receipt' : 'erp-print'}>{children}</article>,
    document.body,
  );
}
