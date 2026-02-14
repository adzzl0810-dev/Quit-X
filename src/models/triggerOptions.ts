import type { TriggerOption } from './types';

export const TRIGGER_OPTIONS: TriggerOption[] = [
    { type: 'WAKE_UP', label: '起床直後', icon: '🌅' },
    { type: 'AFTER_BREAKFAST', label: '朝食後', icon: '🍳' },
    { type: 'COMMUTE', label: '通勤中', icon: '🚃' },
    { type: 'COFFEE', label: 'コーヒーを飲むとき', icon: '☕' },
    { type: 'WORK_BREAK', label: '仕事の休憩時間', icon: '🏢' },
    { type: 'AFTER_LUNCH', label: '昼食後', icon: '🍱' },
    { type: 'MEETING', label: '会議の前後', icon: '📋' },
    { type: 'STRESS', label: 'ストレスを感じたとき', icon: '😤' },
    { type: 'DRINKING', label: '飲酒時', icon: '🍺' },
    { type: 'BEFORE_BED', label: '就寝前', icon: '🌙' },
];
