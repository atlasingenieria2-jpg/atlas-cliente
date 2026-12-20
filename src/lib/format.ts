// Number and unit formatting of the site (CLAUDE.md): thousands with a dot (es-CO) and a narrow
// no-break space (U+202F) between value and unit, so "80 m" never breaks between the two.

const numberFormat = new Intl.NumberFormat("es-CO");

/** 850000 → "850.000" */
export const formatNumber = (value: number) => numberFormat.format(value);

/** ("80", "m") → "80 m" with U+202F */
export const withUnit = (value: string, unit: string) => `${value}\u202F${unit}`;

/** A content metric ({ label: "Longitud", value: 80, unit: "m" }) → "Longitud 80 m" */
export const formatMetric = ({ label, value, unit }: { label: string; value: number; unit: string }) =>
  `${label} ${withUnit(formatNumber(value), unit)}`;
