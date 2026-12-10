const numberFormatter = new Intl.NumberFormat("es");

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatPopulation(value: number): string {
  return numberFormatter.format(value);
}

export function formatArea(value: number | null): string {
  return value === null ? "—" : `${numberFormatter.format(value)} km²`;
}
