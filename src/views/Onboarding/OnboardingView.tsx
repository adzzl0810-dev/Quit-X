import React, { useState, useCallback } from 'react';
import type { User, WeaponType, TriggerType } from '../../models/types';
import { TRIGGER_OPTIONS } from '../../models/triggerOptions';
import { saveUser, setInventory } from '../../services/storageService';

interface OnboardingProps {
    onComplete: () => void;
}

type OnboardingStep = 'WELCOME' | 'PROFILE' | 'TRIGGER' | 'ARSENAL' | 'COMMITMENT' | 'LAUNCH';

const WEAPON_OPTIONS: { type: WeaponType; name: string; icon: string; desc: string }[] = [
    { type: 'MEDICATION', name: 'チャンピックス / ニコチンパッチ', icon: '💊', desc: '医療的サポート' },
    { type: 'GUM', name: 'ニコチンガム', icon: '🫧', desc: '口寂しさ対策' },
    { type: 'KOMBU', name: '昆布 / するめ', icon: '🍘', desc: '咀嚼で渇望軽減' },
    { type: 'WATER_BOTTLE', name: '水ボトル（常に携帯）', icon: '💧', desc: '口腔刺激' },
    { type: 'TOOTHBRUSH', name: '歯ブラシ（携帯用）', icon: '🪥', desc: '清涼感リセット' },
    { type: 'ICE', name: '氷（冷凍庫に常備）', icon: '🧊', desc: '冷感で渇望カット' },
    { type: 'FRUIT', name: '果物（渇望を下げるエビデンス）', icon: '🍎', desc: '血糖値安定' },
    { type: 'DAIRY', name: '乳製品（同上）', icon: '🥛', desc: 'タバコの味を不快に' },
    { type: 'OTHER', name: 'その他', icon: '🛡️', desc: 'カスタム武装' },
];

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
    const [step, setStep] = useState<OnboardingStep>('WELCOME');
    const [stepKey, setStepKey] = useState(0); // For re-triggering animation
    const [callSign, setCallSign] = useState('');
    const [dailyCigarettes, setDailyCigarettes] = useState(20);
    const [pricePerPack, setPricePerPack] = useState(600);
    const [cigarettesPerPack, setCigarettesPerPack] = useState(20);
    const [yearsSmoking, setYearsSmoking] = useState(10);
    const [selectedTriggers, setSelectedTriggers] = useState<TriggerType[]>([]);
    const [customTrigger, setCustomTrigger] = useState('');
    const [selectedWeapons, setSelectedWeapons] = useState<WeaponType[]>([]);
    const [commitmentChecked, setCommitmentChecked] = useState(false);

    const goTo = useCallback((target: OnboardingStep) => {
        setStepKey(k => k + 1);
        setStep(target);
    }, []);

    const toggleTrigger = (type: TriggerType) => {
        setSelectedTriggers(prev =>
            prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
        );
    };

    const toggleWeapon = (type: WeaponType) => {
        setSelectedWeapons(prev =>
            prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
        );
    };

    const handleLaunch = () => {
        const now = new Date();
        const user: User = {
            id: `user-${Date.now()}`,
            callSign: callSign || 'OPERATOR',
            missionStartDate: now.toISOString(),
            quitDate: now.toISOString(),
            dailyCigarettes,
            pricePerPack,
            cigarettesPerPack,
            yearsSmoking,
            currentPhase: 'SURVIVAL',
            commitmentSigned: true,
            commitmentSignedAt: now.toISOString(),
            onboardingComplete: true,
            triggers: selectedTriggers,
            customTrigger: customTrigger || undefined,
        };
        saveUser(user);

        const items = selectedWeapons.map((type, i) => ({
            id: `inv-${Date.now()}-${i}`,
            userId: user.id,
            type,
            name: WEAPON_OPTIONS.find(w => w.type === type)?.name || type,
            active: true,
        }));
        setInventory(items);
        onComplete();
    };

    const inputStyle: React.CSSProperties = {
        width: '100%', padding: '14px 16px',
        background: 'var(--bg-tertiary)', border: '1px solid var(--border-primary)',
        borderRadius: 'var(--radius-md)', color: 'var(--text-primary)',
        fontFamily: 'var(--font-sans)', fontSize: '0.95rem', outline: 'none',
        boxSizing: 'border-box', transition: 'all 0.3s ease',
    };

    // Step progress indicator
    const stepNumber = { WELCOME: 0, PROFILE: 1, TRIGGER: 2, ARSENAL: 3, COMMITMENT: 4, LAUNCH: 5 }[step];
    const totalSteps = 5;

    return (
        <div style={{
            maxWidth: '480px', margin: '0 auto', padding: '40px 20px',
            minHeight: '100vh', display: 'flex', flexDirection: 'column',
            justifyContent: 'center',
        }}>
            {/* Step progress bar (shown after welcome) */}
            {stepNumber > 0 && stepNumber <= totalSteps && (
                <div style={{ marginBottom: '28px' }}>
                    <div style={{ display: 'flex', gap: '4px' }}>
                        {Array.from({ length: totalSteps }).map((_, i) => (
                            <div key={i} style={{
                                flex: 1, height: '3px',
                                borderRadius: '2px',
                                background: i < stepNumber ? 'var(--neon-green)' : 'var(--bg-tertiary)',
                                boxShadow: i < stepNumber ? '0 0 8px var(--neon-green-glow)' : 'none',
                                transition: 'all 0.5s cubic-bezier(0.22, 1, 0.36, 1)',
                            }} />
                        ))}
                    </div>
                </div>
            )}

            {/* ────── WELCOME ────── */}
            {step === 'WELCOME' && (
                <div key={stepKey} className="onboarding-step" style={{ textAlign: 'center' }}>
                    <div style={{
                        fontSize: '3.5rem', marginBottom: '28px',
                        filter: 'drop-shadow(0 0 20px rgba(255,100,50,0.3))',
                    }}>🎯</div>
                    <h1 className="font-mono" style={{
                        fontSize: '2.4rem', fontWeight: 700, marginBottom: '4px', letterSpacing: '0.15em'
                    }}>
                        QUIT-<span className="text-neon">X</span>
                    </h1>
                    <p className="font-mono" style={{
                        fontSize: '0.6rem', color: 'var(--text-muted)', letterSpacing: '0.3em', marginBottom: '44px'
                    }}>
                        THE LAST 30
                    </p>
                    <div className="hud-card" style={{ textAlign: 'left', marginBottom: '36px' }}>
                        <p className="font-jp" style={{
                            fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: '2',
                        }}>
                            これは「禁煙アプリ」ではない。<br /><br />
                            これは、あなたの脳の<span className="text-neon">報酬回路</span>を<br />
                            30日間で書き換えるプログラムだ。<br /><br />
                            意志力には頼らない。<br />
                            <span style={{ color: 'var(--amber)' }}>行動科学と神経科学で、ニコチンの支配を終わらせる。</span>
                        </p>
                        <div style={{
                            marginTop: '20px', padding: '14px', background: 'rgba(10,10,15,0.6)',
                            borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-primary)',
                        }}>
                            <div className="font-mono" style={{ fontSize: '0.55rem', color: 'var(--text-muted)', letterSpacing: '0.18em', marginBottom: '8px' }}>
                                ▸ BASED ON
                            </div>
                            <div className="font-jp" style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: '1.9' }}>
                                Atomic Habits (James Clear)<br />
                                Tiny Habits (BJ Fogg)<br />
                                If-Then Planning<br />
                                プロスペクト理論（損失回避）
                            </div>
                        </div>
                    </div>
                    <button
                        className="btn-tactical btn-tactical--primary"
                        onClick={() => goTo('PROFILE')}
                        style={{ width: '100%', padding: '16px', fontSize: '0.95rem' }}
                    >
                        ブリーフィングを開始する →
                    </button>
                </div>
            )}

            {/* ────── PROFILE ────── */}
            {step === 'PROFILE' && (
                <div key={stepKey} className="onboarding-step">
                    <div className="font-mono" style={{
                        fontSize: '0.65rem', color: 'var(--amber)',
                        letterSpacing: '0.2em', marginBottom: '24px'
                    }}>
                        STEP 1/5 — ENEMY RECONNAISSANCE
                    </div>
                    <h2 className="font-jp" style={{ fontSize: '1.3rem', marginBottom: '8px' }}>
                        まず、敵を知れ。
                    </h2>
                    <p className="font-jp" style={{
                        fontSize: '0.85rem', color: 'var(--text-secondary)',
                        lineHeight: '1.6', marginBottom: '28px'
                    }}>
                        あなたのニコチン依存の正確なプロファイルを構築する。
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div>
                            <label className="font-mono" style={{ fontSize: '0.65rem', color: 'var(--text-muted)', letterSpacing: '0.12em', display: 'block', marginBottom: '8px' }}>
                                CALL SIGN（コールサイン）
                            </label>
                            <input type="text" value={callSign} onChange={e => setCallSign(e.target.value)}
                                placeholder="あなたの名前 or ニックネーム" style={inputStyle} />
                        </div>
                        <div>
                            <label className="font-mono" style={{ fontSize: '0.65rem', color: 'var(--text-muted)', letterSpacing: '0.12em', display: 'block', marginBottom: '8px' }}>
                                1日の喫煙本数
                            </label>
                            <input type="number" value={dailyCigarettes} onChange={e => setDailyCigarettes(Number(e.target.value))}
                                style={{ ...inputStyle, color: 'var(--neon-green)', fontFamily: 'var(--font-mono)', fontSize: '1.3rem', fontWeight: 700 }} />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                            <div>
                                <label className="font-mono" style={{ fontSize: '0.6rem', color: 'var(--text-muted)', letterSpacing: '0.1em', display: 'block', marginBottom: '8px' }}>
                                    1箱の価格（¥）
                                </label>
                                <input type="number" value={pricePerPack} onChange={e => setPricePerPack(Number(e.target.value))}
                                    style={{ ...inputStyle, fontFamily: 'var(--font-mono)', fontSize: '1rem' }} />
                            </div>
                            <div>
                                <label className="font-mono" style={{ fontSize: '0.6rem', color: 'var(--text-muted)', letterSpacing: '0.1em', display: 'block', marginBottom: '8px' }}>
                                    1箱の本数
                                </label>
                                <input type="number" value={cigarettesPerPack} onChange={e => setCigarettesPerPack(Number(e.target.value))}
                                    style={{ ...inputStyle, fontFamily: 'var(--font-mono)', fontSize: '1rem' }} />
                            </div>
                        </div>
                        <div>
                            <label className="font-mono" style={{ fontSize: '0.65rem', color: 'var(--text-muted)', letterSpacing: '0.12em', display: 'block', marginBottom: '8px' }}>
                                喫煙歴（年）
                            </label>
                            <input type="number" value={yearsSmoking} onChange={e => setYearsSmoking(Number(e.target.value))}
                                style={{ ...inputStyle, fontFamily: 'var(--font-mono)', fontSize: '1rem' }} />
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '12px', marginTop: '36px' }}>
                        <button className="btn-tactical btn-tactical--ghost" onClick={() => goTo('WELCOME')}>← 戻る</button>
                        <button className="btn-tactical btn-tactical--primary" onClick={() => goTo('TRIGGER')}
                            style={{ flex: 1 }} disabled={!callSign.trim()}>
                            次へ: トリガー分析 →
                        </button>
                    </div>
                </div>
            )}

            {/* ────── TRIGGER MAPPING ────── */}
            {step === 'TRIGGER' && (
                <div key={stepKey} className="onboarding-step">
                    <div className="font-mono" style={{
                        fontSize: '0.65rem', color: 'var(--amber)',
                        letterSpacing: '0.2em', marginBottom: '24px'
                    }}>
                        STEP 2/5 — TRIGGER MAPPING
                    </div>
                    <h2 className="font-jp" style={{ fontSize: '1.3rem', marginBottom: '8px' }}>
                        「いつ吸いたくなるか」を正確にマッピングせよ。
                    </h2>
                    <p className="font-jp" style={{
                        fontSize: '0.85rem', color: 'var(--text-secondary)',
                        lineHeight: '1.6', marginBottom: '24px'
                    }}>
                        これが、フェーズ2の「If-Thenジャミング」の攻撃ポイントになる。
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {TRIGGER_OPTIONS.map((t, idx) => (
                            <button
                                key={t.type}
                                className={`toggle-btn${selectedTriggers.includes(t.type) ? ' toggle-btn--active' : ''}`}
                                onClick={() => toggleTrigger(t.type)}
                                style={{ animationDelay: `${idx * 0.04}s` }}
                            >
                                <span style={{ fontSize: '1.3rem', width: '28px', textAlign: 'center' }}>{t.icon}</span>
                                <span style={{ flex: 1 }}>{t.label}</span>
                                {selectedTriggers.includes(t.type) && (
                                    <span className="font-mono" style={{ fontSize: '0.6rem', color: 'var(--neon-green)', letterSpacing: '0.1em' }}>✓ MAPPED</span>
                                )}
                            </button>
                        ))}

                        {/* Custom trigger */}
                        <div className={`toggle-btn${customTrigger ? ' toggle-btn--active' : ''}`}>
                            <span style={{ fontSize: '1.3rem', width: '28px', textAlign: 'center' }}>✏️</span>
                            <input type="text" value={customTrigger} onChange={e => setCustomTrigger(e.target.value)}
                                placeholder="カスタム: その他のトリガー"
                                style={{
                                    flex: 1, padding: '4px 8px', background: 'transparent',
                                    border: 'none', color: 'var(--text-primary)',
                                    fontFamily: 'var(--font-jp)', fontSize: '0.9rem', outline: 'none',
                                }} />
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '12px', marginTop: '32px' }}>
                        <button className="btn-tactical btn-tactical--ghost" onClick={() => goTo('PROFILE')}>← 戻る</button>
                        <button className="btn-tactical btn-tactical--primary" onClick={() => goTo('ARSENAL')}
                            style={{ flex: 1 }} disabled={selectedTriggers.length === 0 && !customTrigger}>
                            次へ: 武装 →
                        </button>
                    </div>
                </div>
            )}

            {/* ────── ARSENAL ────── */}
            {step === 'ARSENAL' && (
                <div key={stepKey} className="onboarding-step">
                    <div className="font-mono" style={{
                        fontSize: '0.65rem', color: 'var(--amber)',
                        letterSpacing: '0.2em', marginBottom: '24px'
                    }}>
                        STEP 3/5 — ARSENAL
                    </div>
                    <h2 className="font-jp" style={{ fontSize: '1.3rem', marginBottom: '8px' }}>
                        渇望と戦うための「武器」を準備せよ。
                    </h2>
                    <p className="font-jp" style={{
                        fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '24px', lineHeight: '1.6'
                    }}>
                        使用するアイテムを全て選択してください。
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {WEAPON_OPTIONS.map((w, idx) => (
                            <button
                                key={w.type}
                                className={`toggle-btn${selectedWeapons.includes(w.type) ? ' toggle-btn--active' : ''}`}
                                onClick={() => toggleWeapon(w.type)}
                                style={{ animationDelay: `${idx * 0.04}s` }}
                            >
                                <span style={{ fontSize: '1.3rem', width: '28px', textAlign: 'center' }}>{w.icon}</span>
                                <div style={{ flex: 1 }}>
                                    <div>{w.name}</div>
                                    <div className="font-mono" style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: '2px', letterSpacing: '0.05em' }}>
                                        {w.desc}
                                    </div>
                                </div>
                                {selectedWeapons.includes(w.type) && (
                                    <span className="font-mono" style={{ fontSize: '0.6rem', color: 'var(--neon-green)', letterSpacing: '0.1em' }}>✓ EQUIPPED</span>
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Selected count */}
                    {selectedWeapons.length > 0 && (
                        <div className="font-mono" style={{
                            fontSize: '0.65rem', color: 'var(--neon-green)',
                            textAlign: 'center', marginTop: '16px', letterSpacing: '0.1em',
                        }}>
                            {selectedWeapons.length} WEAPONS EQUIPPED
                        </div>
                    )}

                    <div style={{ display: 'flex', gap: '12px', marginTop: '28px' }}>
                        <button className="btn-tactical btn-tactical--ghost" onClick={() => goTo('TRIGGER')}>← 戻る</button>
                        <button className="btn-tactical btn-tactical--primary" onClick={() => goTo('COMMITMENT')}
                            style={{ flex: 1 }}>
                            次へ: 宣誓 →
                        </button>
                    </div>
                </div>
            )}

            {/* ────── COMMITMENT ────── */}
            {step === 'COMMITMENT' && (
                <div key={stepKey} className="onboarding-step" style={{ textAlign: 'center' }}>
                    <div className="font-mono" style={{
                        fontSize: '0.65rem', color: 'var(--alert-red)',
                        letterSpacing: '0.2em', marginBottom: '28px'
                    }}>
                        STEP 4/5 — COMMITMENT CONTRACT
                    </div>

                    <div className="hud-card hud-card--alert contract-box" style={{ textAlign: 'left', marginBottom: '28px' }}>
                        <h3 className="font-mono text-alert" style={{ fontSize: '0.8rem', letterSpacing: '0.12em', marginBottom: '16px' }}>
                            不退転の誓約
                        </h3>
                        <div className="font-jp" style={{
                            fontSize: '0.95rem', color: 'var(--text-primary)',
                            lineHeight: '2.1', padding: '18px',
                            background: 'rgba(10,10,15,0.7)', borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--border-primary)',
                        }}>
                            私、<span className="text-neon">{callSign || 'OPERATOR'}</span> は、<br />
                            本日をもって完全な禁煙を開始する。<br /><br />
                            30日間、<span className="text-alert">例外を一切認めない</span>。<br /><br />
                            「1本だけ」は存在しない。<br /><br />
                            私は喫煙者ではない。<br />
                            <span className="text-neon" style={{ fontSize: '1.05rem' }}>私は、非喫煙者だ。</span><br /><br />
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                                この誓約を破った場合、<br />
                                このアプリに投資した ¥3,000 と、<br />
                                積み上げた全てのデータが意味を失うことを<br />
                                理解する。
                            </span>
                        </div>
                    </div>

                    <label style={{
                        display: 'flex', alignItems: 'center', gap: '12px',
                        padding: '16px',
                        background: commitmentChecked ? 'var(--neon-green-glow)' : 'var(--bg-card)',
                        border: `1px solid ${commitmentChecked ? 'var(--neon-green-dim)' : 'var(--border-primary)'}`,
                        borderRadius: 'var(--radius-md)', cursor: 'pointer', marginBottom: '12px',
                        transition: 'all 0.3s ease',
                        boxShadow: commitmentChecked ? '0 0 15px var(--neon-green-glow)' : 'none',
                    }}>
                        <input type="checkbox" checked={commitmentChecked}
                            onChange={e => setCommitmentChecked(e.target.checked)}
                            style={{ width: '22px', height: '22px', accentColor: 'var(--neon-green)' }} />
                        <span className="font-jp" style={{
                            fontSize: '0.9rem',
                            color: commitmentChecked ? 'var(--neon-green)' : 'var(--text-secondary)',
                            transition: 'color 0.3s ease',
                        }}>
                            上記に同意し、署名する
                        </span>
                    </label>

                    <div className="font-mono" style={{
                        fontSize: '0.55rem', color: 'var(--text-muted)',
                        letterSpacing: '0.12em', marginBottom: '24px'
                    }}>
                        ⚠ この決断は取り消せません
                    </div>

                    <div style={{ display: 'flex', gap: '12px' }}>
                        <button className="btn-tactical btn-tactical--ghost" onClick={() => goTo('ARSENAL')}>← 戻る</button>
                        <button className="btn-tactical btn-tactical--primary" onClick={() => goTo('LAUNCH')}
                            style={{ flex: 1, padding: '16px' }} disabled={!commitmentChecked}>
                            任務開始 →
                        </button>
                    </div>
                </div>
            )}

            {/* ────── LAUNCH ────── */}
            {step === 'LAUNCH' && (
                <div key={stepKey} className="onboarding-step" style={{ textAlign: 'center' }}>
                    <div style={{
                        width: '130px', height: '130px', borderRadius: '50%',
                        background: 'radial-gradient(circle, var(--neon-green-glow-strong) 0%, transparent 70%)',
                        border: '3px solid var(--neon-green)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        margin: '0 auto 36px', fontSize: '3.5rem',
                        boxShadow: '0 0 40px var(--neon-green-glow), 0 0 80px var(--neon-green-glow)',
                        animation: 'sos-pulse 2s ease-in-out infinite',
                    }}>
                        🚀
                    </div>
                    <h2 className="font-mono text-neon glow-text" style={{
                        fontSize: '1.8rem', letterSpacing: '0.15em', marginBottom: '20px'
                    }}>
                        MISSION LAUNCH
                    </h2>
                    <p className="font-jp" style={{
                        fontSize: '1rem', color: 'var(--text-secondary)',
                        lineHeight: '1.9', marginBottom: '44px'
                    }}>
                        {callSign}、準備は整った。<br />
                        30日間のドーパミン・リライト・プログラムが今、始まる。<br /><br />
                        <span className="text-amber">最初の72時間が最大の山場だ。</span><br />
                        SOSボタンを忘れるな。
                    </p>
                    <button className="btn-tactical btn-tactical--primary" onClick={handleLaunch}
                        style={{ width: '100%', padding: '18px', fontSize: '1rem' }}>
                        ENGAGE — 禁煙開始 →
                    </button>
                </div>
            )}
        </div>
    );
};
