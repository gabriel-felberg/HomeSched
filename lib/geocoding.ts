function splitAddress(address: string): string[] {
  const parts = address.split(",").map((part) => part.trim()).filter(Boolean);
  if (parts.at(-1)?.toLocaleLowerCase("pt-BR") === "brasil") parts.pop();
  if (parts.at(-1) && /^\d{5}\s?-?\s?\d{3}$/.test(parts.at(-1)!)) parts.pop();
  return parts;
}

export function citySearchQuery(input: string): string | null {
  const locality = input.trim().match(/^(.+?)\s*(?:,|-)\s*([A-Za-z]{2})$/);
  if (!locality || !/^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ .'-]+$/.test(locality[1])) return null;
  return `${locality[1].trim()}, ${locality[2].toUpperCase()}, Brasil`;
}

export function neighborhoodFallbackQuery(address: string): string | null {
  const parts = splitAddress(address);
  const locality = parts.pop();
  if (!locality) return null;
  const withState = locality.match(/^(.+?)\s*[-–—/]\s*([A-Za-z]{2})$/);
  const neighborhood = parts.pop();
  if (!withState || !neighborhood || /^\d+$/.test(neighborhood)) return null;
  if (!/^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ .'’-]+$/.test(withState[1])) return null;
  if (!/^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ .'’-]+$/.test(neighborhood)) return null;
  return `${neighborhood}, ${withState[1].trim()}, ${withState[2].toUpperCase()}, Brasil`;
}

export function cityFallbackQuery(address: string): string | null {
  const parts = splitAddress(address);

  const locality = parts.at(-1);
  if (!locality) return null;

  const withState = locality.match(/^(.+?)\s*[-–—/]\s*([A-Za-z]{2})$/);
  if (withState && /^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ .'’-]+$/.test(withState[1])) {
    return `${withState[1].trim()}, ${withState[2].toUpperCase()}, Brasil`;
  }

  const afterHouseNumber = locality.match(/^\d+\s*[-–—]\s*([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ .'’-]+)$/);
  if (afterHouseNumber) return `${afterHouseNumber[1].trim()}, Brasil`;

  return null;
}
