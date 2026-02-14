import React, { useState, useEffect } from 'react';
import type { User, DashboardStats, ProgramPhase } from '../../models/types';
import { getUser, getUrges, computeDashboardStats } from '../../services/storageService';
import { HEALTH_MILESTONES } from '../../models/healthMilestones';
import { SOSOverlay } from '../SOS/SOSOverlay';
import { LungRecovery } from '../shared/LungRecovery';

const PHASE_LABELS: Record<ProgramPhase, { name: string; nameJP: string; class: string }> = {
    BRIEFING: { name: 'BRIEFING', nameJP: '準備期', class: 'phase-badge--briefing' },
    SURVIVAL: { name: 'SURVIVAL', nameJP: '激戦区', class: 'phase-badge--survival' },
    REWRITE: { name: 'REWRITE', nameJP: '習慣書換期', class: 'phase-badge--rewrite' },
    IDENTITY: { name: 'IDENTITY', nameJP: '定着期', class: 'phase-badge--identity' },
};

export const Dashboard: React.FC = () => {
    const [user, setUser] = useState<User | null>(null);
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [showSOS, setShowSOS] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        const u = getUser();
        setUser(u);
        // Delay for entrance animation
        setTimeout(() => setIsLoaded(true), 100);
    }, []);

    useEffect(() => {
        if (!user) return;
        const interval = setInterval(() => {
            const urges = getUrges();
            const computed = computeDashboardStats(user, urges);
            setStats(computed);
            setCurrentTime(new Date());
        }, 1000);
        return () => clearInterval(interval);
    }, [user]);

    const handleSOSClose = () => {
        setShowSOS(false);
        if (user) {
            const urges = getUrges();
            setStats(computeDashboardStats(user, urges));
        }
    };

    if (!user || !stats) {
        return (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '16px' }}>
                <div className="loading-spinner" />
                <div className="font-mono text-neon glow-text" style={{ fontSize: '0.85rem', letterSpacing: '0.2em' }}>
                    INITIALIZING…
                </div>
            </div>
        );
    }

    const phaseInfo = PHASE_LABELS[stats.currentPhase];
    const elapsedMinutesTotal = stats.elapsedDays * 24 * 60 + (stats.elapsedHours % 24) * 60 + (stats.elapsedMinutes % 60);
    const reachedMilestones = HEALTH_MILESTONES.filter(m => elapsedMinutesTotal >= m.minutesRequired);
    const nextMilestone = HEALTH_MILESTONES.find(m => elapsedMinutesTotal < m.minutesRequired);
    const nextMilestoneProgress = nextMilestone
        ? Math.min(100, (elapsedMinutesTotal / nextMilestone.minutesRequired) * 100)
        : 100;

    return (
        <>
            {showSOS && <SOSOverlay onClose={handleSOSClose} userId={user.id} />}

            <div className={isLoaded ? 'page-enter' : ''} style={{ maxWidth: '480px', margin: '0 auto', padding: '20px 16px', minHeight: '100vh', opacity: isLoaded ? undefined : 0 }}>
                {/* Header */}
                <header className="card-enter stagger-1" style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <div className="font-mono" style={{
                        fontSize: '0.6rem', color: 'var(--text-muted)',
                        letterSpacing: '0.2em', marginBottom: '10px'
                    }}>
                        {currentTime.toLocaleTimeString('ja-JP')} • QUIT-X THE LAST 30
                    </div>
                    <h1 className="font-mono" style={{
                        fontSize: '1.8rem', fontWeight: 700, color: 'var(--text-primary)',
                        letterSpacing: '0.18em', marginBottom: '10px'
                    }}>
                        QUIT-<span className="text-neon">X</span>
                    </h1>
                    <div className={`phase-badge ${phaseInfo.class}`}>
                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'currentColor', display: 'inline-block' }} />
                        {phaseInfo.name} / {phaseInfo.nameJP}
                    </div>
                </header>

                {/* Main Timer */}
                <div className="hud-card card-enter stagger-2" style={{ textAlign: 'center', marginBottom: '20px' }}>
                    <div className="font-mono" style={{
                        fontSize: '0.65rem', color: 'var(--text-muted)',
                        letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: '14px'
                    }}>
                        MISSION ELAPSED TIME
                    </div>
                    <div className="font-mono" style={{
                        fontSize: '3.2rem', fontWeight: 700, color: 'var(--neon-green)',
                        textShadow: '0 0 20px var(--neon-green-glow-strong), 0 0 60px var(--neon-green-glow)',
                        lineHeight: 1, marginBottom: '10px'
                    }}>
                        <span className="digit-roll" key={`d-${stats.elapsedDays}`}>{stats.elapsedDays}</span>
                        <span style={{ fontSize: '1rem', color: 'var(--text-muted)', margin: '0 4px', fontWeight: 400 }}>D</span>
                        <span className="digit-roll" key={`h-${stats.elapsedHours % 24}`}>{stats.elapsedHours % 24}</span>
                        <span style={{ fontSize: '1rem', color: 'var(--text-muted)', margin: '0 4px', fontWeight: 400 }}>H</span>
                        <span className="digit-roll" key={`m-${stats.elapsedMinutes % 60}`}>{stats.elapsedMinutes % 60}</span>
                        <span style={{ fontSize: '1rem', color: 'var(--text-muted)', margin: '0 4px', fontWeight: 400 }}>M</span>
                    </div>
                    <div className="font-mono" style={{ fontSize: '0.65rem', color: 'var(--text-muted)', letterSpacing: '0.1em' }}>
                        禁煙開始: {new Date(user.quitDate).toLocaleDateString('ja-JP')}
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="card-enter stagger-3" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
                    <div className="hud-card" style={{ textAlign: 'center' }}>
                        <div className="hud-gauge">
                            <span className="hud-gauge__label">SAVED</span>
                            <span className="hud-gauge__value">¥{stats.savedMoney.toLocaleString()}</span>
                            <span className="hud-gauge__unit">節約額</span>
                        </div>
                    </div>
                    <div className="hud-card" style={{ textAlign: 'center' }}>
                        <div className="hud-gauge">
                            <span className="hud-gauge__label">AVOIDED</span>
                            <span className="hud-gauge__value hud-gauge__value--amber">{stats.cigarettesAvoided}</span>
                            <span className="hud-gauge__unit">回避本数</span>
                        </div>
                    </div>
                    <div className="hud-card" style={{ textAlign: 'center' }}>
                        <div className="hud-gauge">
                            <span className="hud-gauge__label">LIFE REGAINED</span>
                            <span className="hud-gauge__value" style={{ fontSize: '1.1rem' }}>{stats.lifeRegained}</span>
                            <span className="hud-gauge__unit">取り戻した寿命</span>
                        </div>
                    </div>
                    <div className="hud-card" style={{ textAlign: 'center' }}>
                        <div className="hud-gauge">
                            <span className="hud-gauge__label">KILL COUNT</span>
                            <span className="hud-gauge__value">{stats.killCount}</span>
                            <span className="hud-gauge__unit">撃退数</span>
                        </div>
                    </div>
                </div>

                {/* SOS Button */}
                <div className="card-enter stagger-4" style={{ display: 'flex', justifyContent: 'center', margin: '36px 0' }}>
                    <button className="sos-button" onClick={() => setShowSOS(true)}>
                        SOS
                    </button>
                </div>

                {/* Phase-specific alert */}
                {stats.currentPhase === 'SURVIVAL' && (
                    <div className="hud-card hud-card--alert card-enter stagger-5" style={{ marginBottom: '20px' }}>
                        <div className="font-mono text-alert" style={{
                            fontSize: '0.7rem', letterSpacing: '0.18em', marginBottom: '10px'
                        }}>
                            ⚠ RED ZONE: 48-72H
                        </div>
                        <p className="font-jp" style={{
                            fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.8'
                        }}>
                            現在、ニコチン離脱のピーク期間にある。渇望は波のように来るが、1回3〜5分で消える。SOSボタンを活用せよ。
                        </p>
                    </div>
                )}

                {/* Lung Recovery Visualization */}
                <div className="card-enter stagger-5">
                    <LungRecovery elapsedMinutes={elapsedMinutesTotal} />
                </div>
                <div style={{ height: '20px' }} />

                {/* Health Recovery Timeline */}
                <div className="hud-card card-enter stagger-6" style={{ marginBottom: '20px' }}>
                    <div className="font-mono" style={{
                        fontSize: '0.65rem', color: 'var(--text-muted)',
                        letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: '16px'
                    }}>
                        HEALTH RECOVERY TIMELINE
                    </div>

                    {nextMilestone && (
                        <div style={{ marginBottom: '20px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                <span className="font-jp" style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                                    {nextMilestone.icon} {nextMilestone.titleJP}
                                </span>
                                <span className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--neon-green)' }}>
                                    {Math.round(nextMilestoneProgress)}%
                                </span>
                            </div>
                            <div className="hud-progress">
                                <div className={`hud-progress__fill hud-progress__fill--animated${stats.currentPhase === 'SURVIVAL' ? ' hud-progress__fill--alert' : ''}`}
                                    style={{ width: `${nextMilestoneProgress}%` }} />
                            </div>
                        </div>
                    )}

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {reachedMilestones.map(m => (
                            <div key={m.id} className="milestone-achieved" style={{
                                display: 'flex', alignItems: 'center', gap: '10px',
                                padding: '10px 14px', background: 'var(--neon-green-glow)',
                                borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-accent)',
                                backdropFilter: 'blur(8px)',
                            }}>
                                <span style={{ fontSize: '1.2rem' }}>{m.icon}</span>
                                <div>
                                    <div className="font-jp" style={{ fontSize: '0.8rem', color: 'var(--neon-green)' }}>
                                        {m.titleJP}
                                    </div>
                                    <div className="font-mono" style={{ fontSize: '0.55rem', color: 'var(--text-muted)', letterSpacing: '0.1em' }}>
                                        ✓ ACHIEVED
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Loss projection (Phase 3) */}
                {stats.currentPhase === 'IDENTITY' && (
                    <div className="hud-card card-enter" style={{ marginBottom: '20px' }}>
                        <div className="font-mono" style={{
                            fontSize: '0.65rem', color: 'var(--amber)',
                            letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: '12px'
                        }}>
                            LOSS PROJECTION
                        </div>
                        <p className="font-jp" style={{
                            fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.8'
                        }}>
                            もし喫煙を続けていたら、<br />
                            <span className="text-alert">¥{(stats.savedMoney * 12).toLocaleString()}</span> / 年を失い、<br />
                            年間 <span className="text-alert">{(user.dailyCigarettes * 365).toLocaleString()}本</span> のタバコで<br />
                            肺・心臓・血管を破壊し続けていた。
                        </p>
                    </div>
                )}

                {/* Footer */}
                <footer style={{
                    textAlign: 'center', padding: '28px 0',
                    borderTop: '1px solid var(--border-primary)', marginTop: '20px'
                }}>
                    <div className="font-mono" style={{ fontSize: '0.55rem', color: 'var(--text-muted)', letterSpacing: '0.12em' }}>
                        QUIT-X • THE LAST 30 • DOPAMINE REWRITE SYSTEM
                    </div>
                </footer>
            </div>
        </>
    );
};
