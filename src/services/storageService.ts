import type { User, Urge, InventoryItem, MedicationSchedule, SmokingLog, DashboardStats, FoodLogEntry } from '../models/types';

const STORAGE_KEY = 'quit-x-data';

interface AppState {
    user: User | null;
    urges: Urge[];
    inventory: InventoryItem[];
    medications: MedicationSchedule[];
    logs: SmokingLog[];
    foodLog: FoodLogEntry[];
}

function loadState(): AppState {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) return JSON.parse(raw);
    } catch { /* noop */ }
    return { user: null, urges: [], inventory: [], medications: [], logs: [], foodLog: [] };
}

function persistState(state: AppState): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// --- User ---
export function getUser(): User | null {
    return loadState().user;
}

export function saveUser(user: User): void {
    const state = loadState();
    state.user = user;
    persistState(state);
}

// --- Urges ---
export function getUrges(): Urge[] {
    return loadState().urges;
}

export function addUrge(urge: Urge): void {
    const state = loadState();
    state.urges.push(urge);
    persistState(state);
}

// --- Inventory ---
export function getInventory(): InventoryItem[] {
    return loadState().inventory;
}

export function setInventory(items: InventoryItem[]): void {
    const state = loadState();
    state.inventory = items;
    persistState(state);
}

// --- Medications ---
export function getMedications(): MedicationSchedule[] {
    return loadState().medications;
}

export function saveMedication(med: MedicationSchedule): void {
    const state = loadState();
    const idx = state.medications.findIndex(m => m.id === med.id);
    if (idx >= 0) state.medications[idx] = med;
    else state.medications.push(med);
    persistState(state);
}

// --- Food Log ---
export function getFoodLog(): FoodLogEntry[] {
    return loadState().foodLog;
}

export function addFoodLogEntry(entry: FoodLogEntry): void {
    const state = loadState();
    state.foodLog.push(entry);
    persistState(state);
}

// --- Logs ---
export function getLogs(): SmokingLog[] {
    return loadState().logs;
}

export function addLog(log: SmokingLog): void {
    const state = loadState();
    state.logs.push(log);
    persistState(state);
}

// --- Dashboard Stats ---
export function computeDashboardStats(user: User, urges: Urge[]): DashboardStats {
    const now = new Date();
    const quit = new Date(user.quitDate);
    const diffMs = now.getTime() - quit.getTime();

    const elapsedMinutes = Math.max(0, Math.floor(diffMs / 60000));
    const elapsedHours = Math.max(0, Math.floor(diffMs / 3600000));
    const elapsedDays = Math.max(0, Math.floor(diffMs / 86400000));

    const pricePerCig = user.pricePerPack / user.cigarettesPerPack;
    const cigarettesAvoided = Math.floor((diffMs / 86400000) * user.dailyCigarettes);
    const savedMoney = Math.round(cigarettesAvoided * pricePerCig);

    // Life regained: ~11 min per cigarette (medical estimate)
    const lifeMinutesRegained = cigarettesAvoided * 11;
    const lifeDays = Math.floor(lifeMinutesRegained / 1440);
    const lifeHours = Math.floor((lifeMinutesRegained % 1440) / 60);
    const lifeRegained = lifeDays > 0 ? `${lifeDays}日 ${lifeHours}時間` : `${lifeHours}時間 ${lifeMinutesRegained % 60}分`;

    const killCount = urges.filter(u => u.outcome === 'DEFEATED').length;
    const slipCount = urges.filter(u => u.outcome === 'SLIPPED').length;

    let currentPhase: DashboardStats['currentPhase'] = 'SURVIVAL';
    if (elapsedDays < 0) currentPhase = 'BRIEFING';
    else if (elapsedDays <= 3) currentPhase = 'SURVIVAL';
    else if (elapsedDays <= 14) currentPhase = 'REWRITE';
    else currentPhase = 'IDENTITY';

    return {
        elapsedDays,
        elapsedHours,
        elapsedMinutes,
        savedMoney,
        cigarettesAvoided,
        lifeRegained,
        currentPhase,
        killCount,
        slipCount,
    };
}
