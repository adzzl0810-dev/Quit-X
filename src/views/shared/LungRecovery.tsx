import React, { useMemo, useEffect, useRef } from 'react';

interface LungRecoveryProps {
    elapsedMinutes: number;
}

/**
 * 肺の回復ビジュアライゼーション — 呼吸アニメーション付き
 *
 * 医学的根拠:
 * - 20分:   血圧・脈拍正常化
 * - 8時間:  血中CO濃度が正常化、酸素レベル回復
 * - 24時間: CO完全排出
 * - 48時間: ニコチン完全排出、味覚・嗅覚回復開始
 * - 72時間: 気管支弛緩、肺活量増加開始
 * - 2週間:  肺機能30%改善
 * - 1ヶ月:  繊毛再生、粘液排出機能回復
 */
export const LungRecovery: React.FC<LungRecoveryProps> = ({ elapsedMinutes }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const animationRef = useRef<number>(0);
    const particlesRef = useRef<Particle[]>([]);

    const recoveryPercent = useMemo(() => {
        const maxMinutes = 30 * 24 * 60;
        return Math.min(100, (elapsedMinutes / maxMinutes) * 100);
    }, [elapsedMinutes]);

    const phaseText = useMemo(() => {
        if (elapsedMinutes < 20) return '血圧・脈拍の正常化中…';
        if (elapsedMinutes < 480) return '血中CO濃度が低下中…';
        if (elapsedMinutes < 1440) return '酸素レベルが回復中…';
        if (elapsedMinutes < 2880) return 'CO完全排出・ニコチン排出中…';
        if (elapsedMinutes < 4320) return '気管支が弛緩、肺活量 ↑';
        if (elapsedMinutes < 20160) return '肺機能が改善中（+30%）';
        if (elapsedMinutes < 43200) return '繊毛が再生中、粘液機能 ↑';
        return '肺機能の大幅な回復を達成';
    }, [elapsedMinutes]);

    interface Particle {
        x: number; y: number;
        vx: number; vy: number;
        life: number; maxLife: number;
        size: number;
        type: 'oxygen' | 'smoke' | 'sparkle';
    }

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const W = 340;
        const H = 320;
        canvas.width = W * 2; // retina
        canvas.height = H * 2;
        ctx.scale(2, 2);

        const recovery = recoveryPercent / 100;
        let time = 0;

        // Lung shape paths
        const drawLung = (cx: number, cy: number, side: 'left' | 'right', breathPhase: number) => {
            const scaleX = 1 + breathPhase * 0.04;
            const scaleY = 1 + breathPhase * 0.06;

            ctx.save();
            ctx.translate(cx, cy);
            ctx.scale(side === 'left' ? -scaleX : scaleX, scaleY);

            // Main lung shape
            ctx.beginPath();
            ctx.moveTo(0, -65);
            ctx.bezierCurveTo(50, -60, 75, -20, 78, 20);
            ctx.bezierCurveTo(80, 50, 72, 80, 50, 95);
            ctx.bezierCurveTo(30, 105, 10, 100, -5, 88);
            ctx.bezierCurveTo(-18, 75, -22, 40, -20, 0);
            ctx.bezierCurveTo(-18, -30, -10, -55, 0, -65);
            ctx.closePath();

            // Lung fill: smoker dark -> healthy pink
            const r = Math.round(55 + 175 * recovery);
            const g = Math.round(30 + 115 * recovery);
            const b = Math.round(40 + 125 * recovery);
            const gradient = ctx.createRadialGradient(20, 10, 5, 20, 10, 90);
            gradient.addColorStop(0, `rgba(${r + 30},${g + 20},${b + 20},0.95)`);
            gradient.addColorStop(1, `rgba(${r - 15},${g - 10},${b - 10},0.85)`);
            ctx.fillStyle = gradient;
            ctx.fill();

            // Tar overlay (fades as recovery increases)
            const tarOpacity = Math.max(0, 0.6 - recovery * 0.9);
            if (tarOpacity > 0.01) {
                ctx.globalAlpha = tarOpacity;
                for (let i = 0; i < 25; i++) {
                    const px = -15 + Math.sin(i * 2.7) * 45;
                    const py = -50 + (i / 25) * 140;
                    ctx.beginPath();
                    ctx.arc(px, py, 3 + Math.sin(i * 1.3) * 2, 0, Math.PI * 2);
                    ctx.fillStyle = '#1a0808';
                    ctx.fill();
                }
                ctx.globalAlpha = 1;
            }

            // Bronchiole tree (becomes more visible with recovery)
            const branchAlpha = 0.15 + recovery * 0.45;
            ctx.globalAlpha = branchAlpha;
            ctx.strokeStyle = `rgb(${r + 40},${g + 30},${b + 30})`;
            ctx.lineWidth = 1.5;
            ctx.lineCap = 'round';

            // Main branch
            ctx.beginPath();
            ctx.moveTo(0, -55);
            ctx.quadraticCurveTo(20, -20, 30, 20);
            ctx.stroke();

            // Sub branches
            const branches = [
                [10, -30, 45, -15], [25, 0, 55, 20],
                [28, 15, 60, 45], [20, 35, 45, 60],
                [5, 50, 25, 75],
            ];
            ctx.lineWidth = 1;
            branches.forEach(([x1, y1, x2, y2]) => {
                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.quadraticCurveTo((x1 + x2) / 2 + 5, (y1 + y2) / 2, x2, y2);
                ctx.stroke();
            });

            // Alveoli dots (pulsing)
            const alveoli = [
                [50, -10], [58, 25], [62, 50], [48, 70],
                [30, 80], [15, 85], [55, 38], [40, 55],
                [25, 65], [60, 15],
            ];
            alveoli.forEach(([ax, ay], i) => {
                const pulse = 0.5 + Math.sin(time * 2 + i * 0.8) * 0.3;
                ctx.globalAlpha = branchAlpha * pulse;
                ctx.beginPath();
                ctx.arc(ax, ay, 2.5 + recovery * 1.5, 0, Math.PI * 2);
                ctx.fillStyle = `rgb(${r + 60},${g + 40},${b + 40})`;
                ctx.fill();
            });

            ctx.globalAlpha = 1;

            // Lung outline
            ctx.beginPath();
            ctx.moveTo(0, -65);
            ctx.bezierCurveTo(50, -60, 75, -20, 78, 20);
            ctx.bezierCurveTo(80, 50, 72, 80, 50, 95);
            ctx.bezierCurveTo(30, 105, 10, 100, -5, 88);
            ctx.bezierCurveTo(-18, 75, -22, 40, -20, 0);
            ctx.bezierCurveTo(-18, -30, -10, -55, 0, -65);
            ctx.closePath();
            ctx.strokeStyle = `rgba(${r + 60},${g + 40},${b + 40}, ${0.3 + recovery * 0.4})`;
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // Health glow
            if (recovery > 0.1) {
                ctx.globalAlpha = recovery * 0.15;
                ctx.shadowColor = `rgb(${r + 80},${g + 60},${b + 60})`;
                ctx.shadowBlur = 20;
                ctx.fill();
                ctx.shadowBlur = 0;
                ctx.globalAlpha = 1;
            }

            ctx.restore();
        };

        // Trachea
        const drawTrachea = (breathPhase: number) => {
            const cx = W / 2;
            const scaleY = 1 + breathPhase * 0.02;

            ctx.save();
            ctx.translate(cx, 28);
            ctx.scale(1, scaleY);

            // Trachea tube
            ctx.beginPath();
            ctx.moveTo(-5, 0);
            ctx.lineTo(-5, 55);
            ctx.quadraticCurveTo(-5, 65, -35, 85);
            ctx.strokeStyle = 'rgba(180, 120, 140, 0.7)';
            ctx.lineWidth = 6;
            ctx.lineCap = 'round';
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(5, 0);
            ctx.lineTo(5, 55);
            ctx.quadraticCurveTo(5, 65, 35, 85);
            ctx.stroke();

            // Rings
            for (let i = 0; i < 5; i++) {
                const y = 8 + i * 11;
                ctx.beginPath();
                ctx.ellipse(0, y, 7, 2.5, 0, 0, Math.PI * 2);
                ctx.strokeStyle = 'rgba(160,100,120,0.4)';
                ctx.lineWidth = 1;
                ctx.stroke();
            }

            ctx.restore();
        };

        // Spawn particles
        const spawnParticles = () => {
            const particles = particlesRef.current;

            // O₂ particles (more with recovery)
            if (recovery > 0.05 && Math.random() < 0.08 + recovery * 0.12) {
                const side = Math.random() > 0.5 ? 1 : -1;
                particles.push({
                    x: W / 2 + side * (25 + Math.random() * 50),
                    y: 100 + Math.random() * 120,
                    vx: (Math.random() - 0.5) * 0.3,
                    vy: -0.2 - Math.random() * 0.5,
                    life: 0,
                    maxLife: 90 + Math.random() * 60,
                    size: 2.5 + Math.random() * 2,
                    type: 'oxygen',
                });
            }

            // Smoke particles (less with recovery)
            if (recovery < 0.7 && Math.random() < 0.04 * (1 - recovery)) {
                const side = Math.random() > 0.5 ? 1 : -1;
                particles.push({
                    x: W / 2 + side * (20 + Math.random() * 40),
                    y: 150 + Math.random() * 50,
                    vx: (Math.random() - 0.5) * 0.5,
                    vy: -0.5 - Math.random() * 0.8,
                    life: 0,
                    maxLife: 60 + Math.random() * 40,
                    size: 4 + Math.random() * 4,
                    type: 'smoke',
                });
            }

            // Sparkles (at high recovery)
            if (recovery > 0.5 && Math.random() < 0.03 * recovery) {
                const side = Math.random() > 0.5 ? 1 : -1;
                particles.push({
                    x: W / 2 + side * (15 + Math.random() * 55),
                    y: 90 + Math.random() * 130,
                    vx: 0, vy: 0,
                    life: 0,
                    maxLife: 40 + Math.random() * 30,
                    size: 1.5 + Math.random() * 1.5,
                    type: 'sparkle',
                });
            }
        };

        const updateParticles = () => {
            const particles = particlesRef.current;
            for (let i = particles.length - 1; i >= 0; i--) {
                const p = particles[i];
                p.life++;
                p.x += p.vx;
                p.y += p.vy;
                if (p.life > p.maxLife) {
                    particles.splice(i, 1);
                }
            }
        };

        const drawParticles = () => {
            const particles = particlesRef.current;
            particles.forEach(p => {
                const lifeRatio = p.life / p.maxLife;
                const fadeIn = Math.min(1, lifeRatio * 5);
                const fadeOut = Math.max(0, 1 - (lifeRatio - 0.6) / 0.4);
                const alpha = fadeIn * fadeOut;

                if (p.type === 'oxygen') {
                    ctx.globalAlpha = alpha * 0.8;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.size * (1 + lifeRatio * 0.3), 0, Math.PI * 2);
                    ctx.fillStyle = '#00ff88';
                    ctx.shadowColor = '#00ff88';
                    ctx.shadowBlur = 8;
                    ctx.fill();
                    ctx.shadowBlur = 0;

                    // O₂ label
                    if (p.size > 3) {
                        ctx.globalAlpha = alpha * 0.5;
                        ctx.font = '5px var(--font-mono, monospace)';
                        ctx.fillStyle = '#00ff88';
                        ctx.textAlign = 'center';
                        ctx.fillText('O₂', p.x, p.y + 2);
                    }
                } else if (p.type === 'smoke') {
                    ctx.globalAlpha = alpha * 0.35;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.size * (1 + lifeRatio * 0.8), 0, Math.PI * 2);
                    ctx.fillStyle = '#2a1818';
                    ctx.fill();
                } else if (p.type === 'sparkle') {
                    ctx.globalAlpha = alpha * 0.9;
                    const s = p.size * (0.5 + Math.sin(p.life * 0.3) * 0.5);
                    ctx.beginPath();
                    // Draw a 4-point star
                    for (let j = 0; j < 4; j++) {
                        const angle = (j * Math.PI) / 2 + p.life * 0.05;
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(p.x + Math.cos(angle) * s * 3, p.y + Math.sin(angle) * s * 3);
                    }
                    ctx.strokeStyle = `rgba(${180 + 75 * recovery},${220},${255}, 0.8)`;
                    ctx.lineWidth = 0.8;
                    ctx.stroke();
                }
            });
            ctx.globalAlpha = 1;
        };

        // Grid overlay (HUD style)
        const drawGrid = () => {
            ctx.globalAlpha = 0.04;
            ctx.strokeStyle = '#00ff88';
            ctx.lineWidth = 0.5;
            for (let x = 0; x < W; x += 20) {
                ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
            }
            for (let y = 0; y < H; y += 20) {
                ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
            }
            ctx.globalAlpha = 1;
        };

        // Heartbeat line at bottom
        const drawHeartbeat = (breathPhase: number) => {
            const y = H - 22;
            ctx.strokeStyle = `rgba(0,255,136, ${0.2 + recovery * 0.3})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (let x = 0; x < W; x++) {
                const t = (x / W) * Math.PI * 8 + time * 3;
                const amp = breathPhase * 4 + 2;
                let val = Math.sin(t) * amp * 0.3;
                // QRS spike
                const spike = Math.exp(-Math.pow((x - ((time * 40) % W)) / 6, 2));
                val += spike * amp * 2.5;
                if (x === 0) ctx.moveTo(x, y + val);
                else ctx.lineTo(x, y + val);
            }
            ctx.stroke();
        };

        const animate = () => {
            time += 0.016;
            const breathPhase = Math.sin(time * 1.2); // ~4-second breathing cycle

            ctx.clearRect(0, 0, W, H);
            drawGrid();
            drawTrachea(breathPhase);

            // Lungs
            drawLung(W / 2 - 50, 160, 'left', breathPhase);
            drawLung(W / 2 + 50, 160, 'right', breathPhase);

            // Particles
            spawnParticles();
            updateParticles();
            drawParticles();

            // Heartbeat
            drawHeartbeat(breathPhase);

            // Recovery label
            ctx.font = '10px var(--font-mono, monospace)';
            ctx.fillStyle = '#00ff88';
            ctx.textAlign = 'center';
            ctx.globalAlpha = 0.8;
            ctx.fillText(`RECOVERY: ${Math.round(recoveryPercent)}%`, W / 2, H - 5);
            ctx.globalAlpha = 1;

            animationRef.current = requestAnimationFrame(animate);
        };

        animate();

        return () => {
            cancelAnimationFrame(animationRef.current);
        };
    }, [recoveryPercent]);

    return (
        <div className="hud-card lung-card" style={{ textAlign: 'center', overflow: 'hidden' }}>
            <div className="font-mono" style={{
                fontSize: '0.7rem', color: 'var(--text-secondary)',
                letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: '8px',
            }}>
                VITAL MONITOR — PULMONARY RECOVERY
            </div>

            <div style={{ position: 'relative', width: '100%', maxWidth: '340px', margin: '0 auto' }}>
                <canvas
                    ref={canvasRef}
                    style={{ width: '100%', height: 'auto', aspectRatio: '340 / 320' }}
                />
            </div>

            {/* Recovery bar */}
            <div style={{ marginTop: '8px', maxWidth: '300px', margin: '8px auto 0' }}>
                <div className="hud-progress" style={{ height: '6px' }}>
                    <div className="hud-progress__fill hud-progress__fill--animated" style={{
                        width: `${recoveryPercent}%`,
                        background: recoveryPercent < 20
                            ? 'var(--alert-red)'
                            : recoveryPercent < 50
                                ? 'var(--amber)'
                                : 'var(--neon-green)',
                    }} />
                </div>
            </div>

            {/* Phase text */}
            <div className="font-jp" style={{
                fontSize: '0.85rem', color: 'var(--text-secondary)',
                marginTop: '12px', lineHeight: '1.6',
            }}>
                {phaseText}
            </div>
            <div className="font-mono" style={{
                fontSize: '0.6rem', color: 'var(--text-muted)',
                letterSpacing: '0.1em', marginTop: '6px',
            }}>
                {recoveryPercent < 5
                    ? '回復プロセス開始…'
                    : `PULMONARY STATUS: ${recoveryPercent < 50 ? 'RECOVERING' : recoveryPercent < 80 ? 'IMPROVING' : 'OPTIMAL'}`}
            </div>
        </div>
    );
};
