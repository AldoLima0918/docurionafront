export function mover<T>(lista: T[], i: number, paso: number) {
  const copia = [...lista];
  [copia[i], copia[i + paso]] = [copia[i + paso], copia[i]];
  return copia;
}
