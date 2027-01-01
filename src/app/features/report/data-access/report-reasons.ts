import { IconName } from '../../../shared/components/icon/icon';

/** Codes are checked by the database (wirdlink_private.wird_reports). */
export type ReportReason = 'text_error' | 'disrespect' | 'shocking' | 'money' | 'privacy' | 'other';

export const REPORT_REASONS: readonly { value: ReportReason; label: string; icon: IconName }[] = [
  { value: 'text_error', label: 'Erreur dans le texte ou la voix', icon: 'book' },
  { value: 'disrespect', label: 'Insulte, menace ou manque de respect', icon: 'warning' },
  { value: 'shocking', label: 'Photo ou voix choquante', icon: 'image' },
  { value: 'money', label: 'Demande d’argent ou arnaque', icon: 'coins' },
  { value: 'privacy', label: 'Numéro ou photo de quelqu’un', icon: 'phone' },
  { value: 'other', label: 'Autre chose', icon: 'more' },
];
export const REPORT_MESSAGE_MAX = 500;
