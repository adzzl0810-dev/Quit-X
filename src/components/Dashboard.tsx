import React, { useState, useEffect } from 'react';
import type { User, DashboardStats, ProgramPhase } from '../types';
import { getUser, getUrges, computeDashboardStats } from '../store/appStore';
import { HEALTH_MILESTONES } from '../data/healthMilestones';
import { SOSOverlay } from './SOSOverlay';

const PHASE_LABELS: Record<ProgramPhase, { name: string; nameJP: string; class: string }> = {
    BRIEFING: { name: 'BRIEFING', nameJP: '準備期', class: 'phase-badge--briefing' },
    SURVIVAL: { name: 'SURVIVAL', nameJP: '解毒期', class: 'phase-badge--survival' },
    REWRITE: { name: 'REWRITE', nameJP: '習慣書換期', class: 'phase-badge--rewrite' },
    IDENTITY: { name: 'IDENTITY', nameJP: '定着期', class: 'phase-badge--identity' },
};

export const Dashboard: React.FC = () => {
    const [user, setUser] = useState<User | null>(null);
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [showSOS, setShowSOS] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const u = getUser();
        setUser(u);
    }, []);

    // Update stats every second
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
        // Refresh stats
        if (user) {
            const urges = getUrges();
            setStats(computeDashboardStats(user, urges));
        }
    };

    if (!user || !stats) {
        return <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Loading...</div>;
    }

    const phaseInfo = PHASE_LABELS[stats.currentPhase];
    const elapsedMinutesTotal = stats.elapsedDays * 24 * 60 + (stats.elapsedHours % 24) * 60 + (stats.elapsedMinutes % 60);

    // Find current and next milestone
    const reachedMilestones = HEALTH_MILESTONES.filter(m => elapsedMinutesTotal >= m.minutesRequired);
    const nextMilestone = HEALTH_MILESTONES.find(m => elapsedMinutesTotal < m.minutesRequired);
    const nextMilestoneProgress = nextMilestone
        ? Math.min(100, (elapsedMinutesTotal / nextMilestone.minutesRequired) * 100)
        : 100;

    return (
        <>
            {showSOS && <SOSOverlay onClose={handleSOSClose} userId={user.id} />}

            <div style={{ maxWidth: '480px', margin: '0 auto', padding: '20px 16px', minHeight: '100vh' }}>
                {/* Header */}
                <header style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <div className="font-mono" style={{
                        fontSize: '0.65rem',
                        color: 'var(--text-muted)',
                        letterSpacing: '0.2em',
                        marginBottom: '8px'
                    }}>
                        {currentTime.toLocaleTimeString('ja-JP')} • QUIT-X v1.0
                    </div>
                    <h1 className="font-mono" style={{
                        fontSize: '1.6rem',
                        fontWeight: 700,
                        color: 'var(--text-primary)',
                        letterSpacing: '0.15em',
                        marginBottom: '8px'
                    }}>
                        QUIT-<span className="text-neon">X</span>
                    </h1>
                    <div className={`phase-badge ${phaseInfo.class}`}>
                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'currentColor' }} />
                        {phaseInfo.name} /{phaseInfo.nameJP}
                    </div>
                </header>

                {/* Main Timer */}
                <div className="hud-card" style={{ textAlign: 'center', marginBottom: '20px' }}>
                    <div className="font-mono" style={{
                        fontSize: '0.7rem',
                        color: 'var(--text-secondary)',
                        letterSpacing: '0.15em',
                        textTransform: 'uppercase',
                        marginBottom: '12px'
                    }}>
                        MISSION ELAPSED TIME
                    </div>
                    <div className="font-mono" style={{
                        fontSize: '3.2rem',
                        fontWeight: 700,
                        color: 'var(--neon-green)',
                        textShadow: '0 0 20px var(--neon-green-glow-strong)',
                        lineHeight: 1,
                        marginBottom: '8px'
                    }}>
                        {stats.elapsedDays}<span style={{ fontSize: '1.2rem', color: 'var(--text-muted)', margin: '0 4px' }}>D</span>
                        {stats.elapsedHours % 24}<span style={{ fontSize: '1.2rem', color: 'var(--text-muted)', margin: '0 4px' }}>H</span>
                        {stats.elapsedMinutes % 60}<span style={{ fontSize: '1.2rem', color: 'var(--text-muted)', margin: '0 4px' }}>M</span>
                    </div>
                    <div className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                        禁煙開始: {new Date(user.quitDate).toLocaleDateString('ja-JP')}
                    </div>
                </div>

                {/* Stats Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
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
                            <span className="hud-gauge__value" style={{ fontSize: '1.2rem' }}>{stats.lifeRegained}</span>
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
                <div style={{ display: 'flex', justifyContent: 'center', margin: '32px 0' }}>
                    <button className="sos-button" onClick={() => setShowSOS(true)}>
                        SOS
                    </button>
                </div>

                {/* Health Recovery Timeline */}
                <div className="hud-card" style={{ marginBottom: '20px' }}>
                    <div className="font-mono" style={{
                        fontSize: '0.7rem',
                        color: 'var(--text-secondary)',
                        letterSpacing: '0.15em',
                        textTransform: 'uppercase',
                        marginBottom: '16px'
                    }}>
                        HEALTH RECOVERY TIMELINE
                    </div>

                    {/* Next milestone progress */}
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
                                <div
                                    className={`hud-progress__fill${stats.currentPhase === 'SURVIVAL' ? ' hud-progress__fill--alert' : ''}`}
                                    style={{ width: `${nextMilestoneProgress}%` }}
                                />
                            </div>
                        </div>
                    )}

                    {/* Reached milestones */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {reachedMilestones.map(m => (
                            <div key={m.id} style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                padding: '8px 12px',
                                background: 'var(--neon-green-glow)',
                                borderRadius: 'var(--radius-sm)',
                                border: '1px solid var(--border-accent)'
                            }}>
                                <span style={{ fontSize: '1.2rem' }}>{m.icon}</span>
                                <div>
                                    <div className="font-jp" style={{ fontSize: '0.8rem', color: 'var(--neon-green)' }}>
                                        {m.titleJP}
                                    </div>
                                    <div className="font-mono" style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>
                                        ✓ ACHIEVED
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Phase Guide */}
                {stats.currentPhase === 'SURVIVAL' && (
                    <div className="hud-card hud-card--alert" style={{ marginBottom: '20px' }}>
                        <div className="font-mono text-alert" style={{
                            fontSize: '0.75rem',
                            letterSpacing: '0.15em',
                            marginBottom: '8px'
                        }}>
                            ⚠ RED ZONE: 48-72H
                        </div>
                        <p className="font-jp" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.7' }}>
                            現在、ニコチン離脱のピーク期間にある。渇望は波のように来るが、1回3分で消える。SOSボタンを活用せよ。
                        </p>
                    </div>
                )}

                {/* Footer */}
                <footer style={{
                    textAlign: 'center',
                    padding: '24px 0',
                    borderTop: '1px solid var(--border-primary)',
                    marginTop: '20px'
                }}>
                    <div className="font-mono" style={{ fontSize: '0.6rem', color: 'var(--text-muted)', letterSpacing: '0.1em' }}>
                        QUIT-X • TACTICAL SMOKING CESSATION SYSTEM
                    </div>
                </footer>
            </div>
        </>
    );
};
