import React, { useState } from 'react';
import type { User, WeaponType, ProgramPhase } from '../types';
import { saveUser, setInventory } from '../store/appStore';

interface OnboardingProps {
    onComplete: () => void;
}

type OnboardingStep = 'WELCOME' | 'PROFILE' | 'INVENTORY' | 'COMMITMENT' | 'LAUNCH';

const WEAPON_OPTIONS: { type: WeaponType; name: string; icon: string }[] = [
    { type: 'MEDICATION', name: 'チャンピックス / ニコチンパッチ', icon: '💊' },
    { type: 'GUM', name: 'ニコチンガム', icon: '🫧' },
    { type: 'KOMBU', name: '昆布 / するめ', icon: '🍘' },
    { type: 'WATER_BOTTLE', name: '水ボトル', icon: '💧' },
    { type: 'TOOTHBRUSH', name: '歯ブラシ', icon: '🪥' },
    { type: 'OTHER', name: 'その他', icon: '🛡️' },
];

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
    const [step, setStep] = useState<OnboardingStep>('WELCOME');
    const [callSign, setCallSign] = useState('');
    const [dailyCigarettes, setDailyCigarettes] = useState(20);
    const [pricePerPack, setPricePerPack] = useState(600);
    const [cigarettesPerPack, setCigarettesPerPack] = useState(20);
    const [yearsSmoking, setYearsSmoking] = useState(10);
    const [selectedWeapons, setSelectedWeapons] = useState<WeaponType[]>([]);
    const [commitmentChecked, setCommitmentChecked] = useState(false);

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
            currentPhase: 'SURVIVAL' as ProgramPhase,
            commitmentSigned: true,
            commitmentSignedAt: now.toISOString(),
            onboardingComplete: true,
        };
        saveUser(user);

        // Save inventory
        const items = selectedWeapons.map((type, i) => ({
            id: `inv-${i}`,
            userId: user.id,
            type,
            name: WEAPON_OPTIONS.find(w => w.type === type)?.name || type,
            active: true,
        }));
        setInventory(items);

        onComplete();
    };

    return (
        <div style={{
            maxWidth: '480px',
            margin: '0 auto',
            padding: '40px 20px',
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
        }}>

            {/* WELCOME */}
            {step === 'WELCOME' && (
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '24px' }}>🎯</div>
                    <h1 className="font-mono" style={{
                        fontSize: '2.2rem',
                        fontWeight: 700,
                        marginBottom: '8px',
                        letterSpacing: '0.15em'
                    }}>
                        QUIT-<span className="text-neon">X</span>
                    </h1>
                    <p className="font-mono" style={{
                        fontSize: '0.7rem',
                        color: 'var(--text-muted)',
                        letterSpacing: '0.2em',
                        marginBottom: '40px'
                    }}>
                        TACTICAL SMOKING CESSATION SYSTEM
                    </p>
                    <div className="hud-card" style={{ textAlign: 'left', marginBottom: '32px' }}>
                        <p className="font-jp" style={{
                            fontSize: '0.95rem',
                            color: 'var(--text-secondary)',
                            lineHeight: '1.8',
                        }}>
                            禁煙は<span className="text-neon">我慢ではない</span>。<br />
                            脳のハッキング—ドーパミン回路の書き換え—である。<br /><br />
                            このアプリは、30日間であなたの脳を<br />
                            「非喫煙者」に再プログラムする。<br /><br />
                            <span style={{ color: 'var(--amber)' }}>意志力には頼らない。行動科学と医学で勝つ。</span>
                        </p>
                    </div>
                    <button
                        className="btn-tactical btn-tactical--primary"
                        onClick={() => setStep('PROFILE')}
                        style={{ width: '100%', padding: '16px' }}
                    >
                        MISSION BRIEFING 開始 →
                    </button>
                </div>
            )}

            {/* PROFILE */}
            {step === 'PROFILE' && (
                <div>
                    <div className="font-mono" style={{
                        fontSize: '0.7rem', color: 'var(--amber)',
                        letterSpacing: '0.2em', marginBottom: '24px'
                    }}>
                        STEP 1/3 — OPERATOR PROFILE
                    </div>
                    <h2 className="font-jp" style={{ fontSize: '1.3rem', marginBottom: '28px' }}>
                        敵を知り、己を知れ
                    </h2>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div>
                            <label className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', letterSpacing: '0.1em', display: 'block', marginBottom: '6px' }}>
                                CALL SIGN（コールサイン）
                            </label>
                            <input
                                type="text"
                                value={callSign}
                                onChange={e => setCallSign(e.target.value)}
                                placeholder="あなたの名前 or ニックネーム"
                                style={{
                                    width: '100%',
                                    padding: '12px 16px',
                                    background: 'var(--bg-tertiary)',
                                    border: '1px solid var(--border-primary)',
                                    borderRadius: 'var(--radius-md)',
                                    color: 'var(--text-primary)',
                                    fontFamily: 'var(--font-sans)',
                                    fontSize: '0.95rem',
                                    outline: 'none',
                                }}
                            />
                        </div>

                        <div>
                            <label className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', letterSpacing: '0.1em', display: 'block', marginBottom: '6px' }}>
                                1日の喫煙本数
                            </label>
                            <input
                                type="number"
                                value={dailyCigarettes}
                                onChange={e => setDailyCigarettes(Number(e.target.value))}
                                style={{
                                    width: '100%', padding: '12px 16px',
                                    background: 'var(--bg-tertiary)', border: '1px solid var(--border-primary)',
                                    borderRadius: 'var(--radius-md)', color: 'var(--neon-green)',
                                    fontFamily: 'var(--font-mono)', fontSize: '1.2rem', fontWeight: 700,
                                    outline: 'none',
                                }}
                            />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                            <div>
                                <label className="font-mono" style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', letterSpacing: '0.1em', display: 'block', marginBottom: '6px' }}>
                                    1箱の価格（¥）
                                </label>
                                <input
                                    type="number"
                                    value={pricePerPack}
                                    onChange={e => setPricePerPack(Number(e.target.value))}
                                    style={{
                                        width: '100%', padding: '12px 16px',
                                        background: 'var(--bg-tertiary)', border: '1px solid var(--border-primary)',
                                        borderRadius: 'var(--radius-md)', color: 'var(--text-primary)',
                                        fontFamily: 'var(--font-mono)', fontSize: '1rem',
                                        outline: 'none',
                                    }}
                                />
                            </div>
                            <div>
                                <label className="font-mono" style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', letterSpacing: '0.1em', display: 'block', marginBottom: '6px' }}>
                                    1箱の本数
                                </label>
                                <input
                                    type="number"
                                    value={cigarettesPerPack}
                                    onChange={e => setCigarettesPerPack(Number(e.target.value))}
                                    style={{
                                        width: '100%', padding: '12px 16px',
                                        background: 'var(--bg-tertiary)', border: '1px solid var(--border-primary)',
                                        borderRadius: 'var(--radius-md)', color: 'var(--text-primary)',
                                        fontFamily: 'var(--font-mono)', fontSize: '1rem',
                                        outline: 'none',
                                    }}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', letterSpacing: '0.1em', display: 'block', marginBottom: '6px' }}>
                                喫煙歴（年）
                            </label>
                            <input
                                type="number"
                                value={yearsSmoking}
                                onChange={e => setYearsSmoking(Number(e.target.value))}
                                style={{
                                    width: '100%', padding: '12px 16px',
                                    background: 'var(--bg-tertiary)', border: '1px solid var(--border-primary)',
                                    borderRadius: 'var(--radius-md)', color: 'var(--text-primary)',
                                    fontFamily: 'var(--font-mono)', fontSize: '1rem',
                                    outline: 'none',
                                }}
                            />
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '12px', marginTop: '32px' }}>
                        <button className="btn-tactical btn-tactical--ghost" onClick={() => setStep('WELCOME')}>← 戻る</button>
                        <button
                            className="btn-tactical btn-tactical--primary"
                            onClick={() => setStep('INVENTORY')}
                            style={{ flex: 1 }}
                            disabled={!callSign.trim()}
                        >
                            次へ: 武装と装備 →
                        </button>
                    </div>
                </div>
            )}

            {/* INVENTORY */}
            {step === 'INVENTORY' && (
                <div>
                    <div className="font-mono" style={{
                        fontSize: '0.7rem', color: 'var(--amber)',
                        letterSpacing: '0.2em', marginBottom: '24px'
                    }}>
                        STEP 2/3 — ARSENAL SELECTION
                    </div>
                    <h2 className="font-jp" style={{ fontSize: '1.3rem', marginBottom: '8px' }}>
                        武装と装備
                    </h2>
                    <p className="font-jp" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '24px', lineHeight: '1.6' }}>
                        渇望と戦うための「武器」を選択せよ。<br />
                        使用するアイテムを全て選んでください。
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {WEAPON_OPTIONS.map(w => (
                            <button
                                key={w.type}
                                onClick={() => toggleWeapon(w.type)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    padding: '14px 16px',
                                    background: selectedWeapons.includes(w.type) ? 'var(--neon-green-glow)' : 'var(--bg-card)',
                                    border: `1px solid ${selectedWeapons.includes(w.type) ? 'var(--neon-green-dim)' : 'var(--border-primary)'}`,
                                    borderRadius: 'var(--radius-md)',
                                    color: selectedWeapons.includes(w.type) ? 'var(--neon-green)' : 'var(--text-primary)',
                                    fontFamily: 'var(--font-jp)',
                                    fontSize: '0.9rem',
                                    cursor: 'pointer',
                                    textAlign: 'left',
                                    transition: 'all 0.2s ease',
                                }}
                            >
                                <span style={{ fontSize: '1.4rem' }}>{w.icon}</span>
                                <span>{w.name}</span>
                                {selectedWeapons.includes(w.type) && (
                                    <span className="font-mono" style={{ marginLeft: 'auto', fontSize: '0.7rem' }}>✓ EQUIPPED</span>
                                )}
                            </button>
                        ))}
                    </div>

                    <div style={{ display: 'flex', gap: '12px', marginTop: '32px' }}>
                        <button className="btn-tactical btn-tactical--ghost" onClick={() => setStep('PROFILE')}>← 戻る</button>
                        <button
                            className="btn-tactical btn-tactical--primary"
                            onClick={() => setStep('COMMITMENT')}
                            style={{ flex: 1 }}
                        >
                            次へ: 宣誓 →
                        </button>
                    </div>
                </div>
            )}

            {/* COMMITMENT */}
            {step === 'COMMITMENT' && (
                <div style={{ textAlign: 'center' }}>
                    <div className="font-mono" style={{
                        fontSize: '0.7rem', color: 'var(--alert-red)',
                        letterSpacing: '0.2em', marginBottom: '24px'
                    }}>
                        STEP 3/3 — COMMITMENT CONTRACT
                    </div>

                    <div className="hud-card hud-card--alert" style={{ textAlign: 'left', marginBottom: '28px' }}>
                        <h3 className="font-mono text-alert" style={{ fontSize: '0.85rem', letterSpacing: '0.1em', marginBottom: '16px' }}>
                            不退転の誓約
                        </h3>
                        <div className="font-jp" style={{
                            fontSize: '0.95rem',
                            color: 'var(--text-primary)',
                            lineHeight: '2',
                            padding: '16px',
                            background: 'var(--bg-primary)',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--border-primary)',
                        }}>
                            私、<span className="text-neon">{callSign || 'OPERATOR'}</span> は、<br />
                            本日をもって完全な禁煙を開始する。<br /><br />
                            30日間、<span className="text-alert">例外を一切認めない</span>。<br /><br />
                            「1本だけ」は存在しない。<br />
                            スリップは失敗ではなく、学習である。<br />
                            私は喫煙者ではない。<br />
                            <span className="text-neon">私は非喫煙者だ。</span>
                        </div>
                    </div>

                    <label style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '14px 16px',
                        background: 'var(--bg-card)',
                        border: `1px solid ${commitmentChecked ? 'var(--neon-green-dim)' : 'var(--border-primary)'}`,
                        borderRadius: 'var(--radius-md)',
                        cursor: 'pointer',
                        marginBottom: '28px',
                    }}>
                        <input
                            type="checkbox"
                            checked={commitmentChecked}
                            onChange={e => setCommitmentChecked(e.target.checked)}
                            style={{ width: '20px', height: '20px', accentColor: 'var(--neon-green)' }}
                        />
                        <span className="font-jp" style={{ fontSize: '0.9rem', color: commitmentChecked ? 'var(--neon-green)' : 'var(--text-secondary)' }}>
                            上記の誓約に同意し、署名する
                        </span>
                    </label>

                    <div style={{ display: 'flex', gap: '12px' }}>
                        <button className="btn-tactical btn-tactical--ghost" onClick={() => setStep('INVENTORY')}>← 戻る</button>
                        <button
                            className="btn-tactical btn-tactical--primary"
                            onClick={() => setStep('LAUNCH')}
                            style={{ flex: 1, padding: '16px' }}
                            disabled={!commitmentChecked}
                        >
                            任務開始 →
                        </button>
                    </div>
                </div>
            )}

            {/* LAUNCH */}
            {step === 'LAUNCH' && (
                <div style={{ textAlign: 'center' }}>
                    <div style={{
                        width: '120px', height: '120px', borderRadius: '50%',
                        background: 'var(--neon-green-glow-strong)',
                        border: '3px solid var(--neon-green)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        margin: '0 auto 32px', fontSize: '3rem',
                        boxShadow: 'var(--shadow-glow-green)',
                        animation: 'sos-pulse 2s ease-in-out infinite'
                    }}>
                        🚀
                    </div>
                    <h2 className="font-mono text-neon" style={{
                        fontSize: '1.8rem',
                        letterSpacing: '0.15em',
                        marginBottom: '16px'
                    }}>
                        MISSION LAUNCH
                    </h2>
                    <p className="font-jp" style={{
                        fontSize: '1rem',
                        color: 'var(--text-secondary)',
                        lineHeight: '1.8',
                        marginBottom: '40px'
                    }}>
                        {callSign}、準備は整った。<br />
                        30日間のプログラムが今、始まる。<br />
                        <span className="text-amber">最初の72時間が最大の山場だ。</span><br />
                        SOSボタンを忘れるな。
                    </p>
                    <button
                        className="btn-tactical btn-tactical--primary"
                        onClick={handleLaunch}
                        style={{ width: '100%', padding: '16px', fontSize: '1rem' }}
                    >
                        ENGAGE — 禁煙開始 →
                    </button>
                </div>
            )}
        </div>
    );
};
