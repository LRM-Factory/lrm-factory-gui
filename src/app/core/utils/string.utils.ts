export const getCleanStringValue = (value: string | undefined | null): string | undefined => {
  const trimmed: string = (value ?? '').trim();
  return trimmed && trimmed !== 'null' && trimmed !== 'undefined' ? trimmed : undefined;
};
