import type { User, Urge, InventoryItem, MedicationSchedule, SmokingLog, DashboardStats } from '../types';

const STORAGE_KEY = 'quit-x-data';

interface AppState {
    user: User | null;
    urges: Urge[];
    inventory: InventoryItem[];
    medications: MedicationSchedule[];
    smokingLogs: SmokingLog[];
}

function getDefaultState(): AppState {
    return {
        user: null,
        urges: [],
        inventory: [],
        medications: [],
        smokingLogs: [],
    };
}

export function loadState(): AppState {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return getDefaultState();
        return JSON.parse(raw) as AppState;
    } catch {
        return getDefaultState();
    }
}

export function saveState(state: AppState): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function saveUser(user: User): void {
    const state = loadState();
    state.user = user;
    saveState(state);
}

export function getUser(): User | null {
    return loadState().user;
}

export function addUrge(urge: Urge): void {
    const state = loadState();
    state.urges.push(urge);
    saveState(state);
}

export function getUrges(): Urge[] {
    return loadState().urges;
}

export function addInventoryItem(item: InventoryItem): void {
    const state = loadState();
    state.inventory.push(item);
    saveState(state);
}

export function getInventory(): InventoryItem[] {
    return loadState().inventory;
}

export function setInventory(items: InventoryItem[]): void {
    const state = loadState();
    state.inventory = items;
    saveState(state);
}

export function addMedication(med: MedicationSchedule): void {
    const state = loadState();
    state.medications.push(med);
    saveState(state);
}

export function getMedications(): MedicationSchedule[] {
    return loadState().medications;
}

export function addSmokingLog(log: SmokingLog): void {
    const state = loadState();
    state.smokingLogs.push(log);
    saveState(state);
}

export function getSmokingLogs(): SmokingLog[] {
    return loadState().smokingLogs;
}

// --- Dashboard Computations ---

export function computeDashboardStats(user: User, urges: Urge[]): DashboardStats {
    const now = new Date();
    const quitDate = new Date(user.quitDate);
    const diffMs = now.getTime() - quitDate.getTime();

    const elapsedMinutes = Math.max(0, Math.floor(diffMs / (1000 * 60)));
    const elapsedHours = Math.floor(elapsedMinutes / 60);
    const elapsedDays = Math.floor(elapsedHours / 24);

    const costPerCig = user.pricePerPack / user.cigarettesPerPack;
    const cigarettesAvoided = Math.floor(elapsedDays * user.dailyCigarettes + (elapsedHours % 24) * (user.dailyCigarettes / 24));
    const savedMoney = Math.round(cigarettesAvoided * costPerCig);

    // Life regained: average 11 min per cigarette (medical data)
    const lifeMinutesRegained = cigarettesAvoided * 11;
    const lifeDays = Math.floor(lifeMinutesRegained / (60 * 24));
    const lifeHours = Math.floor((lifeMinutesRegained % (60 * 24)) / 60);
    const lifeRegained = `${lifeDays}日 ${lifeHours}時間`;

    const killCount = urges.filter(u => u.outcome === 'DEFEATED').length;
    const slipCount = urges.filter(u => u.outcome === 'SLIPPED').length;

    // Determine phase
    let currentPhase = user.currentPhase;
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

export function clearAllData(): void {
    localStorage.removeItem(STORAGE_KEY);
}
