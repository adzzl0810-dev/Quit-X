import React, { useState, useEffect, useCallback } from 'react';
import type { SOSState } from '../../models/types';
import { SOS_ACTIONS } from '../../models/copingStrategies';
import { addUrge } from '../../services/storageService';

interface SOSOverlayProps {
    onClose: () => void;
    userId: string;
}

export const SOSOverlay: React.FC<SOSOverlayProps> = ({ onClose, userId }) => {
    const [state, setState] = useState<SOSState>('SOS_PRESSED');
    const [timeLeft, setTimeLeft] = useState(180);
    const [currentAction] = useState(
        SOS_ACTIONS[Math.floor(Math.random() * SOS_ACTIONS.length)]
    );
    const [secondAction, setSecondAction] = useState<typeof SOS_ACTIONS[0] | null>(null);

    useEffect(() => {
        if (state === 'SOS_PRESSED') {
            const timer = setTimeout(() => setState('BLACKOUT'), 200);
            return () => clearTimeout(timer);
        }
        if (state === 'BLACKOUT') {
            const timer = setTimeout(() => setState('COUNTDOWN'), 500);
            return () => clearTimeout(timer);
        }
    }, [state]);

    useEffect(() => {
        if (state !== 'COUNTDOWN') return;

        if (timeLeft <= 0) {
            setState('VICTORY');
            addUrge({
                id: `urge-${Date.now()}`,
                userId,
                timestamp: new Date().toISOString(),
                intensity: 8,
                trigger: 'SOS activated',
                outcome: 'DEFEATED',
                copingStrategyId: currentAction.id,
                durationSeconds: 180,
            });
            return;
        }

        if (timeLeft === 120 && !secondAction) {
            const available = SOS_ACTIONS.filter(a => a.id !== currentAction.id);
            setSecondAction(available[Math.floor(Math.random() * available.length)]);
        }

        const interval = setInterval(() => {
            setTimeLeft(prev => prev - 1);
        }, 1000);
        return () => clearInterval(interval);
    }, [state, timeLeft, userId, currentAction.id, secondAction]);

    const handleAbort = useCallback(() => {
        addUrge({
            id: `urge-${Date.now()}`,
            userId,
            timestamp: new Date().toISOString(),
            intensity: 10,
            trigger: 'SOS activated - slipped',
            outcome: 'SLIPPED',
            durationSeconds: 180 - timeLeft,
        });
        setState('ABORT');
    }, [userId, timeLeft]);

    const formatTime = (seconds: number): string => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    const progressPercent = ((180 - timeLeft) / 180) * 100;

    // BLACKOUT state — enhanced red pulse ring
    if (state === 'SOS_PRESSED' || state === 'BLACKOUT') {
        return (
            <div className="sos-overlay" style={{ background: '#000' }}>
                <div style={{
                    width: '100px', height: '100px', borderRadius: '50%',
                    border: '3px solid var(--alert-red)',
                    boxShadow: '0 0 40px var(--alert-red-glow-strong), 0 0 80px var(--alert-red-glow)',
                    animation: 'sos-pulse 0.5s ease-in-out infinite',
                }} />
                <div className="font-mono" style={{
                    fontSize: '0.7rem', color: 'var(--alert-red)',
                    letterSpacing: '0.3em', opacity: 0.6,
                }}>
                    TACTICAL OVERRIDE…
                </div>
            </div>
        );
    }

    // VICTORY — enhanced with radial burst
    if (state === 'VICTORY') {
        return (
            <div className="victory-screen">
                <div style={{
                    fontSize: '4.5rem', marginBottom: '8px',
                    filter: 'drop-shadow(0 0 20px rgba(0,255,136,0.3))',
                }}>🎯</div>
                <div className="victory-screen__title">MISSION<br />ACCOMPLISHED</div>
                <p className="font-jp" style={{
                    color: 'var(--text-secondary)', fontSize: '0.9rem',
                    marginTop: '8px', lineHeight: '1.7',
                }}>
                    衝動を撃退した。<span className="text-neon"> Kill Count +1</span>
                </p>
                <div className="font-mono" style={{
                    fontSize: '0.65rem', color: 'var(--text-muted)',
                    marginTop: '4px', letterSpacing: '0.1em',
                }}>
                    「吸いたい」は3〜5分で消える。あなたは証明した。
                </div>
                <button className="btn-tactical btn-tactical--primary" onClick={onClose}
                    style={{ marginTop: '32px', padding: '14px 32px' }}>
                    ダッシュボードに戻る →
                </button>
            </div>
        );
    }

    // ABORT
    if (state === 'ABORT') {
        return (
            <div className="sos-overlay" style={{ gap: '24px' }}>
                <div style={{
                    fontSize: '3.5rem',
                    filter: 'drop-shadow(0 0 15px rgba(255,170,0,0.3))',
                }}>⚠️</div>
                <h2 className="font-mono" style={{
                    color: 'var(--amber)', fontSize: '1.4rem',
                    letterSpacing: '0.12em', textAlign: 'center',
                    textShadow: '0 0 15px var(--amber-glow)',
                }}>
                    スリップ記録
                </h2>
                <p className="font-jp" style={{
                    color: 'var(--text-secondary)', fontSize: '0.9rem',
                    textAlign: 'center', maxWidth: '360px', lineHeight: '1.8'
                }}>
                    これは「失敗」ではない。<span className="text-amber">「データ」</span>だ。<br />
                    原因を記録し、次の戦闘に備えよ。<br />
                    タイマーをリセットし、任務を続行せよ。
                </p>
                <button className="btn-tactical btn-tactical--primary" onClick={onClose}
                    style={{ marginTop: '24px', padding: '14px 32px' }}>
                    任務を再開する →
                </button>
            </div>
        );
    }

    // COUNTDOWN (main) — enhanced with better structure
    return (
        <div className="sos-overlay">
            {/* Status line with pulsing dot */}
            <div className="font-mono" style={{
                color: 'var(--alert-red)', fontSize: '0.7rem',
                letterSpacing: '0.2em', textTransform: 'uppercase',
                display: 'flex', alignItems: 'center', gap: '8px',
            }}>
                <span style={{
                    width: '8px', height: '8px', borderRadius: '50%',
                    background: 'var(--alert-red)', display: 'inline-block',
                    boxShadow: '0 0 10px var(--alert-red)',
                    animation: 'countdown-pulse 1s ease-in-out infinite',
                }} />
                TACTICAL OVERRIDE ACTIVE
            </div>

            {/* Timer */}
            <div className="countdown-display">
                {formatTime(timeLeft)}
            </div>

            {/* Primary action */}
            <div className="sos-overlay__command">
                <div style={{
                    fontSize: '2.8rem', marginBottom: '16px',
                    filter: 'drop-shadow(0 0 10px rgba(255,170,0,0.2))',
                }}>
                    {currentAction.icon}
                </div>
                {currentAction.commandTextJP}
            </div>

            {/* Second action */}
            {secondAction && (
                <div style={{
                    marginTop: '16px', padding: '14px 22px',
                    background: 'var(--bg-card)',
                    backdropFilter: 'blur(8px)',
                    border: '1px solid var(--border-primary)',
                    borderRadius: 'var(--radius-md)', textAlign: 'center',
                    animation: 'fade-in 0.5s cubic-bezier(0.22, 1, 0.36, 1)',
                }}>
                    <div className="font-mono" style={{ fontSize: '0.55rem', color: 'var(--text-muted)', letterSpacing: '0.18em', marginBottom: '8px' }}>
                        NEXT ACTION
                    </div>
                    <div className="font-jp" style={{ fontSize: '0.9rem', color: 'var(--amber)' }}>
                        {secondAction.icon} {secondAction.commandTextJP}
                    </div>
                </div>
            )}

            {/* Progress */}
            <div style={{ width: '300px', maxWidth: '80%', marginTop: '28px' }}>
                <div className="hud-progress">
                    <div className={`hud-progress__fill hud-progress__fill--animated${progressPercent < 33 ? ' hud-progress__fill--alert' : ''}`}
                        style={{ width: `${progressPercent}%` }} />
                </div>
                <div className="font-mono" style={{
                    fontSize: '0.55rem', color: 'var(--text-muted)',
                    textAlign: 'center', marginTop: '8px', letterSpacing: '0.1em'
                }}>
                    喫煙衝動は3〜5分で消失する
                </div>
            </div>

            {/* Abort */}
            <button className="btn-tactical btn-tactical--danger" onClick={handleAbort}
                style={{ marginTop: '44px', fontSize: '0.75rem', opacity: 0.5 }}>
                吸ってしまった…
            </button>
        </div>
    );
};
