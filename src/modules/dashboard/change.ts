export const changeOf = (now: number, past: number) =>
  past === 0 ? 0 : Math.round(((now - past) / past) * 1000) / 10;

export const changeTone = (change: number, isCost = false) => {
  if (change === 0) return 'neutral';
  return change > 0 === isCost ? 'danger' : 'success';
};
