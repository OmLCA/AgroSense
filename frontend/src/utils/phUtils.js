/**
 * Utilities for validating and classifying soil pH values (0 to 14).
 */

export const MIN_PH = 0;
export const MAX_PH = 14;

/**
 * Validates raw soil pH input string or number.
 * Returns { valid: boolean, value: number | null, error: string }.
 */
export function validatePhInput(rawValue) {
  if (
    rawValue === '' ||
    rawValue === null ||
    rawValue === undefined ||
    (typeof rawValue === 'string' && rawValue.trim() === '')
  ) {
    return {
      valid: false,
      value: null,
      error: 'Please enter a soil pH value between 0 and 14.',
    };
  }

  const parsed = Number(rawValue);
  if (Number.isNaN(parsed) || !Number.isFinite(parsed)) {
    return {
      valid: false,
      value: null,
      error: 'Soil pH must be a valid number.',
    };
  }

  if (parsed < MIN_PH || parsed > MAX_PH) {
    return {
      valid: false,
      value: null,
      error: 'Soil pH must be between 0.0 and 14.0.',
    };
  }

  return {
    valid: true,
    value: Math.round(parsed * 100) / 100,
    error: '',
  };
}

/**
 * Classifies soil pH into Acidic, Neutral, or Alkaline.
 * Agricultural neutral window is 6.5 - 7.5.
 */
export function classifySoilPh(ph) {
  if (ph < 6.5) {
    return {
      label: 'Acidic',
      rangeHint: 'pH < 6.5',
      description:
        'Acidic soils have higher hydrogen ion concentration. Many berries, tubers, and tropical crops thrive in mildly acidic soil.',
      badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
      accentColor: '#C26D2D',
    };
  }

  if (ph <= 7.5) {
    return {
      label: 'Neutral',
      rangeHint: 'pH 6.5 – 7.5',
      description:
        'Neutral soil offers balanced nutrient availability and microbial activity, making it suitable for the widest variety of crops.',
      badgeClass: 'bg-[#5B8C51]/15 text-[#234D35] border-[#5B8C51]/40',
      accentColor: '#5B8C51',
    };
  }

  return {
    label: 'Alkaline',
    rangeHint: 'pH > 7.5',
    description:
      'Alkaline soils have higher pH levels where micronutrients like iron and phosphorus can become less available to sensitive plants.',
    badgeClass: 'bg-teal-100 text-teal-900 border-teal-300',
    accentColor: '#2B6E70',
  };
}
