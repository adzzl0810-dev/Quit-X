import React, { useState, useEffect, useCallback } from 'react';
import type { SOSState } from '../types';
import { SOS_ACTIONS } from '../data/copingStrategies';
import { addUrge } from '../store/appStore';

interface SOSOverlayProps {
    onClose: () => void;
    userId: string;
}

export const SOSOverlay: React.FC<SOSOverlayProps> = ({ onClose, userId }) => {
    const [state, setState] = useState<SOSState>('SOS_PRESSED');
    const [timeLeft, setTimeLeft] = useState(180); // 3 minutes in seconds
    const [currentAction] = useState(
        SOS_ACTIONS[Math.floor(Math.random() * SOS_ACTIONS.length)]
    );

    // State machine transitions
    useEffect(() => {
        if (state === 'SOS_PRESSED') {
            // Auto-transition to BLACKOUT
            const timer = setTimeout(() => setState('BLACKOUT'), 200);
            return () => clearTimeout(timer);
        }
        if (state === 'BLACKOUT') {
            // Auto-transition to COUNTDOWN after 0.5s
            const timer = setTimeout(() => setState('COUNTDOWN'), 500);
            return () => clearTimeout(timer);
        }
    }, [state]);

    // Countdown timer
    useEffect(() => {
        if (state !== 'COUNTDOWN') return;

        if (timeLeft <= 0) {
            setState('VICTORY');
            // Log defeated urge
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

        const interval = setInterval(() => {
            setTimeLeft(prev => prev - 1);
        }, 1000);

        return () => clearInterval(interval);
    }, [state, timeLeft, userId, currentAction.id]);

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

    // BLACKOUT state
    if (state === 'SOS_PRESSED' || state === 'BLACKOUT') {
        return (
            <div className="sos-overlay" style={{ background: '#000' }}>
                <div style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '50%',
                    border: '3px solid var(--alert-red)',
                    animation: 'sos-pulse 0.5s ease-in-out infinite'
                }} />
            </div>
        );
    }

    // VICTORY state
    if (state === 'VICTORY') {
        return (
            <div className="victory-screen">
                <div style={{ fontSize: '4rem', marginBottom: '8px' }}>🎯</div>
                <div className="victory-screen__title">MISSION<br />ACCOMPLISHED</div>
                <p className="font-mono" style={{
                    color: 'var(--text-secondary)',
                    fontSize: '0.85rem',
                    marginTop: '12px'
                }}>
                    衝動を撃退した。Kill Count +1
                </p>
                <button
                    className="btn-tactical btn-tactical--primary"
                    onClick={onClose}
                    style={{ marginTop: '32px' }}
                >
                    ダッシュボードに戻る →
                </button>
            </div>
        );
    }

    // ABORT state
    if (state === 'ABORT') {
        return (
            <div className="sos-overlay" style={{ gap: '24px' }}>
                <div style={{ fontSize: '3rem' }}>⚠️</div>
                <h2 className="font-mono" style={{
                    color: 'var(--amber)',
                    fontSize: '1.5rem',
                    letterSpacing: '0.1em',
                    textAlign: 'center'
                }}>
                    スリップ記録
                </h2>
                <p className="font-jp" style={{
                    color: 'var(--text-secondary)',
                    fontSize: '0.9rem',
                    textAlign: 'center',
                    maxWidth: '360px',
                    lineHeight: '1.7'
                }}>
                    これは「失敗」ではない。「つまずき」だ。<br />
                    重要なのは、ここから再開すること。<br />
                    タイマーをリセットし、任務を続行せよ。
                </p>
                <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                    <button
                        className="btn-tactical btn-tactical--primary"
                        onClick={onClose}
                    >
                        任務を再開する →
                    </button>
                </div>
            </div>
        );
    }

    // COUNTDOWN state (main)
    return (
        <div className="sos-overlay">
            {/* Status line */}
            <div className="font-mono" style={{
                color: 'var(--alert-red)',
                fontSize: '0.75rem',
                letterSpacing: '0.2em',
                textTransform: 'uppercase'
            }}>
                ● TACTICAL OVERRIDE ACTIVE
            </div>

            {/* Timer */}
            <div className="countdown-display">
                {formatTime(timeLeft)}
            </div>

            {/* Action prompt */}
            <div className="sos-overlay__command">
                <div style={{ fontSize: '2.5rem', marginBottom: '16px' }}>
                    {currentAction.icon}
                </div>
                {currentAction.commandTextJP}
            </div>

            {/* Progress bar */}
            <div style={{ width: '300px', maxWidth: '80%' }}>
                <div className="hud-progress">
                    <div
                        className="hud-progress__fill"
                        style={{ width: `${((180 - timeLeft) / 180) * 100}%` }}
                    />
                </div>
            </div>

            {/* Abort button (small, at bottom) */}
            <button
                className="btn-tactical btn-tactical--danger"
                onClick={handleAbort}
                style={{
                    marginTop: '40px',
                    fontSize: '0.75rem',
                    opacity: 0.6
                }}
            >
                吸ってしまった…
            </button>
        </div>
    );
};
