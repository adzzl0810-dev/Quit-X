// ============================================================
// Quit-X Data Models
// 禁煙管理アプリ『Quit-X』のコアデータモデル
// ============================================================

// --- Enums ---

export type ProgramPhase = 'BRIEFING' | 'SURVIVAL' | 'REWRITE' | 'IDENTITY';

export type UrgeOutcome = 'DEFEATED' | 'SLIPPED' | 'ONGOING';

export type LogType = 'PRE_QUIT_RECORD' | 'SLIP' | 'URGE_LOG';

export type MedicationType = 'CHAMPIX' | 'NICOTINE_PATCH' | 'NICOTINE_GUM' | 'OTHER';

export type WeaponType = 'MEDICATION' | 'GUM' | 'KOMBU' | 'WATER_BOTTLE' | 'TOOTHBRUSH' | 'OTHER';

export type PurgeStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export type SOSState = 'IDLE' | 'SOS_PRESSED' | 'BLACKOUT' | 'COUNTDOWN' | 'ACTION_PROMPT' | 'VICTORY' | 'ABORT' | 'RECOVERY';

// --- Core Interfaces ---

export interface User {
    id: string;
    callSign: string;
    missionStartDate: string; // ISO date
    quitDate: string;         // ISO date (Day 0)
    dailyCigarettes: number;
    pricePerPack: number;
    cigarettesPerPack: number;
    yearsSmoking: number;
    currentPhase: ProgramPhase;
    commitmentSigned: boolean;
    commitmentSignedAt?: string;
    onboardingComplete: boolean;
}

export interface Urge {
    id: string;
    userId: string;
    timestamp: string;
    intensity: number; // 1-10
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
    severity: number; // 1-5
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

// --- Computed Helpers ---

export interface DashboardStats {
    elapsedDays: number;
    elapsedHours: number;
    elapsedMinutes: number;
    savedMoney: number;
    cigarettesAvoided: number;
    lifeRegained: string; // "X日 Y時間"
    currentPhase: ProgramPhase;
    killCount: number;    // urge defeated count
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
