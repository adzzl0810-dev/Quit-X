import type { CopingStrategy, SOSAction } from '../types';

export const SOS_ACTIONS: SOSAction[] = [
    {
        id: 'sos-1',
        commandText: 'Drink cold water immediately',
        commandTextJP: '冷たい水を一気に飲め',
        icon: '💧',
    },
    {
        id: 'sos-2',
        commandText: 'Move away from this location',
        commandTextJP: 'その場から移動しろ',
        icon: '🚶',
    },
    {
        id: 'sos-3',
        commandText: 'Execute 3 deep breaths',
        commandTextJP: '深呼吸を3回せよ',
        icon: '🫁',
    },
    {
        id: 'sos-4',
        commandText: 'Brush your teeth now',
        commandTextJP: '歯を磨け',
        icon: '🪥',
    },
    {
        id: 'sos-5',
        commandText: 'Grip ice in your hand',
        commandTextJP: '氷を握れ',
        icon: '🧊',
    },
    {
        id: 'sos-6',
        commandText: 'Do 10 push-ups immediately',
        commandTextJP: '腕立て伏せを10回やれ',
        icon: '💪',
    },
];

export const COPING_STRATEGIES: CopingStrategy[] = [
    {
        id: 'cs-1',
        name: 'Cold Water',
        nameJP: '冷水',
        commandText: '冷たい水を一気に飲め。口腔と喉の神経を刺激し、渇望を遮断する。',
        category: 'SUBSTITUTION',
        durationSeconds: 30,
    },
    {
        id: 'cs-2',
        name: 'Location Change',
        nameJP: '場所移動',
        commandText: '今いる場所から5m以上離れろ。環境のトリガーを断ち切れ。',
        category: 'ENVIRONMENTAL',
        durationSeconds: 60,
    },
    {
        id: 'cs-3',
        name: 'Deep Breathing',
        nameJP: '深呼吸',
        commandText: '4秒吸え。7秒止めろ。8秒で吐け。これを3回繰り返せ。',
        category: 'PHYSICAL',
        durationSeconds: 60,
    },
    {
        id: 'cs-4',
        name: 'Tooth Brushing',
        nameJP: '歯磨き',
        commandText: '歯を磨け。ミントの刺激がニコチンの渇望を上書きする。',
        category: 'SUBSTITUTION',
        durationSeconds: 120,
    },
    {
        id: 'cs-5',
        name: 'Ice Grip',
        nameJP: '氷握り',
        commandText: '氷を握れ。冷刺激が脳のフォーカスを物理的に切り替える。',
        category: 'PHYSICAL',
        durationSeconds: 60,
    },
];
