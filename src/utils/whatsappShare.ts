import { Language, Scheme } from '../types';

/**
 * Generates a formatted WhatsApp share URL (https://wa.me/?text=...)
 * containing key scheme details, benefits, eligibility, and the official portal link.
 */
export function buildWhatsAppSchemeShareUrl(scheme: Scheme, language: Language = 'en'): string {
  const localizedTitle =
    language === 'hi' && scheme.hindiName
      ? `${scheme.name} (${scheme.hindiName})`
      : language === 'kn' && scheme.kannadaName
        ? `${scheme.name} (${scheme.kannadaName})`
        : scheme.name;

  const levelLabel =
    scheme.level === 'State' && scheme.applicableState
      ? `${scheme.applicableState} State Govt`
      : 'Central Govt';

  const topBenefits = scheme.benefits
    .slice(0, 3)
    .map((benefit) => `• ${benefit}`)
    .join('\n');

  const incomeLimitText = scheme.eligibilityCriteria.incomeLimitAnnual
    ? `\n*Income Limit:* Up to ₹${(scheme.eligibilityCriteria.incomeLimitAnnual / 100000).toFixed(1)} Lakh / yr`
    : '';

  const ageBracketText =
    scheme.eligibilityCriteria.ageMin || scheme.eligibilityCriteria.ageMax
      ? `\n*Age Bracket:* ${scheme.eligibilityCriteria.ageMin ?? 0} - ${scheme.eligibilityCriteria.ageMax ?? 'Open'} yrs`
      : '';

  const message = [
    `*${localizedTitle}*`,
    `_${scheme.category} · ${levelLabel}_`,
    `*Ministry:* ${scheme.ministry}`,
    '',
    scheme.shortDescription,
    '',
    '*Key Benefits:*',
    topBenefits,
    '',
    `*Eligibility:* ${scheme.eligibilityCriteria.summary}${incomeLimitText}${ageBracketText}`,
    '',
    `*Official Portal:* ${scheme.officialSource.url}`,
  ].join('\n');

  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}
