import type { HealthMilestone } from '../types';

export const HEALTH_MILESTONES: HealthMilestone[] = [
    {
        id: 'hm-1',
        title: 'Blood Pressure & Pulse Normalized',
        titleJP: '血圧・脈拍の正常化',
        description: 'Your blood pressure and pulse rate begin returning to normal levels.',
        descriptionJP: '血圧と脈拍が正常値に戻り始めます。末梢循環が改善し、手足の温度が上昇します。',
        minutesRequired: 20,
        bodySystem: 'CARDIOVASCULAR',
        icon: '❤️',
    },
    {
        id: 'hm-2',
        title: 'Carbon Monoxide Eliminated',
        titleJP: '血中一酸化炭素の正常化',
        description: 'Blood CO levels drop to normal. Oxygen-carrying capacity of blood improves.',
        descriptionJP: '血中の一酸化炭素濃度が正常化。酸素運搬能力が大幅に改善します。',
        minutesRequired: 720, // 12 hours
        bodySystem: 'RESPIRATORY',
        icon: '🫁',
    },
    {
        id: 'hm-3',
        title: 'Nicotine Fully Purged',
        titleJP: 'ニコチン完全排出',
        description: 'All nicotine metabolites eliminated from body. Taste and smell begin recovery.',
        descriptionJP: '体内のニコチン代謝物が完全に排出。味覚と嗅覚の回復が始まります。',
        minutesRequired: 2880, // 48 hours
        bodySystem: 'SENSORY',
        icon: '👅',
    },
    {
        id: 'hm-4',
        title: 'Nerve Ending Regeneration',
        titleJP: '神経末端の再生開始',
        description: 'Damaged nerve endings begin to regenerate. Sensory perception sharpens.',
        descriptionJP: '損傷した神経末端が再生を開始。感覚知覚が鋭くなります。',
        minutesRequired: 4320, // 72 hours
        bodySystem: 'NERVOUS',
        icon: '⚡',
    },
    {
        id: 'hm-5',
        title: 'Circulation Improving',
        titleJP: '循環機能の改善',
        description: 'Blood circulation significantly improves. Walking becomes easier.',
        descriptionJP: '血液循環が大幅に改善。歩行が楽になり、肺活量が増加します。',
        minutesRequired: 20160, // 2 weeks
        bodySystem: 'CARDIOVASCULAR',
        icon: '🏃',
    },
    {
        id: 'hm-6',
        title: 'Lung Capacity +30%',
        titleJP: '肺機能30%改善',
        description: 'Lung function increases up to 30%. Breathing becomes significantly easier.',
        descriptionJP: '肺機能が最大30%向上。呼吸が著しく楽になります。咳・息切れが減少。',
        minutesRequired: 43200, // 30 days
        bodySystem: 'RESPIRATORY',
        icon: '💨',
    },
];
