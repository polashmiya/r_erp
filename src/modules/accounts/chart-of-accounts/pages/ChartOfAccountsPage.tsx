import { useCallback, useState } from 'react';
import { ChartFormModal } from '../components/ChartFormModal';
import { ChartList } from '../components/ChartList';
import type { ChartTarget } from '../types';

export function ChartOfAccountsPage() {
  const [target, setTarget] = useState<ChartTarget>();
  const [open, setOpen] = useState(false);

  const openForm = useCallback((next: ChartTarget) => {
    setTarget(next);
    setOpen(true);
  }, []);

  return (
    <>
      <ChartList onOpenForm={openForm} />
      {target && <ChartFormModal open={open} target={target} onClose={() => setOpen(false)} />}
    </>
  );
}
