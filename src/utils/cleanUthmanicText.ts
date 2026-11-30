/**
 * Sanitizes Uthmanic Arabic Quran text (quran-uthmani) for reliable cross-platform rendering:
 * 1. Strips BOM (\uFEFF), all occurrences of built-in end-of-ayah ornament (\u06DD),
 *    and misplaced rub el hizb markers (\u06DE).
 * 2. Strips trailing Arabic-Indic or ASCII digits and trailing whitespace so custom
 *    verse rosette markers never duplicate or show empty circles.
 * 3. Replaces Uthmanic small high rounded zero (\u06DF) and upright rectangular zero (\u06E0)
 *    with standard sukun (\u0652) so systems without KFGQPC installed never render
 *    solid black circles (●) on silent-alif words like يَفْقَهُوا۟ or أُولَٰئِكَ.
 */
export function cleanUthmanicText(rawText: string): string {
  if (!rawText) return '';
  return rawText
    .replace(/^\uFEFF/, '')
    .replace(/[\u06DD\u06DE]/g, '')
    .replace(/[\u06DF\u06E0]/g, '\u0652')
    .replace(/[\u0660-\u06690-9\s]+$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}
