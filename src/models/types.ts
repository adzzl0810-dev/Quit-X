// ============================================================
// Quit-X (The Last 30) Data Models
// 禁煙管理アプリ『Quit-X』のコアデータモデル
// ============================================================

// --- Enums ---

export type ProgramPhase = 'BRIEFING' | 'SURVIVAL' | 'REWRITE' | 'IDENTITY';

export type UrgeOutcome = 'DEFEATED' | 'SLIPPED' | 'ONGOING';

export type LogType = 'PRE_QUIT_RECORD' | 'SLIP' | 'URGE_LOG';

export type MedicationType = 'CHAMPIX' | 'NICOTINE_PATCH' | 'NICOTINE_GUM' | 'OTHER';

export type WeaponType =
    | 'MEDICATION' | 'GUM' | 'KOMBU' | 'WATER_BOTTLE'
    | 'TOOTHBRUSH' | 'ICE' | 'FRUIT' | 'DAIRY' | 'OTHER';

export type PurgeStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export type SOSState =
    | 'IDLE' | 'SOS_PRESSED' | 'BLACKOUT' | 'COUNTDOWN'
    | 'ACTION_PROMPT' | 'VICTORY' | 'ABORT' | 'RECOVERY';

export type TriggerType =
    | 'WAKE_UP' | 'AFTER_BREAKFAST' | 'COMMUTE' | 'COFFEE'
    | 'WORK_BREAK' | 'AFTER_LUNCH' | 'MEETING' | 'STRESS'
    | 'DRINKING' | 'BEFORE_BED' | 'CUSTOM';

// --- Core Interfaces ---

export interface User {
    id: string;
    callSign: string;
    missionStartDate: string;
    quitDate: string;
    dailyCigarettes: number;
    pricePerPack: number;
    cigarettesPerPack: number;
    yearsSmoking: number;
    currentPhase: ProgramPhase;
    commitmentSigned: boolean;
    commitmentSignedAt?: string;
    onboardingComplete: boolean;
    triggers: TriggerType[];          // NEW: 喫煙トリガー
    customTrigger?: string;           // NEW: カスタムトリガー
}

export interface Urge {
    id: string;
    userId: string;
    timestamp: string;
    intensity: number;
    trigger: string;
    outcome: UrgeOutcome;
    copingStrategyId?: string;
    durationSeconds: number;
}

export interface CopingStrategy {
    id: string;
    name: string;
    nameJP: string;
    commandText: string;
    category: 'PHYSICAL' | 'MENTAL' | 'ENVIRONMENTAL' | 'SUBSTITUTION';
    durationSeconds: number;
}

export interface HealthMilestone {
    id: string;
    title: string;
    titleJP: string;
    description: string;
    descriptionJP: string;
    minutesRequired: number;
    bodySystem: 'CARDIOVASCULAR' | 'RESPIRATORY' | 'SENSORY' | 'NERVOUS' | 'IMMUNE' | 'GENERAL';
    icon: string;
}

export interface MedicationSchedule {
    id: string;
    userId: string;
    type: MedicationType;
    startDate: string;
    dosage: string;
    frequency: string;
    takenLog: boolean[];
    sideEffects: SideEffect[];
}

export interface SideEffect {
    id: string;
    timestamp: string;
    symptom: string;
    severity: number;
    consultDoctorFlag: boolean;
}

export interface CommitmentContract {
    id: string;
    userId: string;
    signedAt: string;
    digitalSignature: string;
    investedAmount: number;
    pledgeText: string;
}

export interface InventoryItem {
    id: string;
    userId: string;
    type: WeaponType;
    name: string;
    active: boolean;
}

export interface SmokingLog {
    id: string;
    userId: string;
    timestamp: string;
    type: LogType;
    triggerContext?: string;
    location?: string;
    emotion?: string;
    note?: string;
}

export interface DailyMission {
    id: string;
    dayNumber: number;
    phase: ProgramPhase;
    briefing: string;
    objectives: string[];
    completed: boolean;
}

// NEW: 食事ログ
export interface FoodLogEntry {
    id: string;
    userId: string;
    timestamp: string;
    category: 'FRUIT' | 'DAIRY' | 'OTHER';
    name: string;
    note?: string;
}

// --- Computed Helpers ---

export interface DashboardStats {
    elapsedDays: number;
    elapsedHours: number;
    elapsedMinutes: number;
    savedMoney: number;
    cigarettesAvoided: number;
    lifeRegained: string;
    currentPhase: ProgramPhase;
    killCount: number;
    slipCount: number;
}

// --- SOS Action ---

export interface SOSAction {
    id: string;
    commandText: string;
    commandTextJP: string;
    icon: string;
}

// --- Devil's Whisper Rejection ---

export interface RejectionMessage {
    id: string;
    title: string;
    body: string;
    ctaText: string;
    pattern: 'SUNK_COST' | 'MEDICAL_FACT' | 'TIME_COST' | 'IDENTITY' | 'LOSS_AVERSION';
}

// --- Trigger Option (for UI) ---

export interface TriggerOption {
    type: TriggerType;
    label: string;
    icon: string;
}
