import type { RejectionMessage } from '../types';

export const getRejectionMessages = (
    callSign: string,
    elapsedDays: number,
    savedMoney: number,
    elapsedHours: number,
    dailyCigarettes: number,
    pricePerPack: number,
    cigarettesPerPack: number,
    yearsSmoking: number
): RejectionMessage[] => {
    const annualCost = Math.round((dailyCigarettes / cigarettesPerPack) * pricePerPack * 365);
    const thirtYearCost = annualCost * 30;
    const compoundCost = Math.round(annualCost * ((Math.pow(1.05, 30) - 1) / 0.05)); // 5% annual return
    const lifeLost = Math.round(yearsSmoking * dailyCigarettes * 11 / 60 / 24); // 11 min per cig

    return [
        {
            id: 'rej-1',
            title: '【ALERT: 非合理的思考を検出】',
            body: `その1本は、脳内の2,000個のニコチン受容体を再活性化するトリガーだ。\n\n投資額: ¥3,000\n経過日数: ${elapsedDays}日\n節約額: ¥${savedMoney.toLocaleString()}\n\n上記すべてが、たった1本で消滅する。\nこれは「息抜き」ではない。「全損」だ。`,
            ctaText: '衝動を撃退する →',
            pattern: 'SUNK_COST',
        },
        {
            id: 'rej-2',
            title: '【SYSTEM WARNING: 虚構の検出】',
            body: `「1本だけ」は神経科学的に不可能だ。\n\nニコチンは10秒で脳に到達し、ドーパミン回路を即座にリセットする。\n「1本」の後に来るのは「もう1本」。\nこれは意志の問題ではなく、薬理学の法則だ。\n\n再発率: 1本吸った場合 → 95%が1週間以内に常習に戻る。`,
            ctaText: '事実を受け入れ、撤退せよ →',
            pattern: 'MEDICAL_FACT',
        },
        {
            id: 'rej-3',
            title: '【TACTICAL ANALYSIS: 損失シミュレーション】',
            body: `「1本だけ」の真のコスト：\n├─ 直接コスト: ¥${Math.round(pricePerPack / cigarettesPerPack)}（1本分）\n├─ 再発コスト: ¥${annualCost.toLocaleString()}（年間）\n├─ 30年累計: ¥${thirtYearCost.toLocaleString()}\n└─ 時間損失: ${elapsedDays}日分の禁煙データ全消去\n\n現在のステータス: ${elapsedHours}時間の禁煙継続中\n破棄しますか？`,
            ctaText: '中止: 任務を継続する →',
            pattern: 'TIME_COST',
        },
        {
            id: 'rej-4',
            title: '【IDENTITY CHECK: あなたは誰だ？】',
            body: `${callSign}、思い出せ。\n\n${elapsedDays}日前、あなたは宣言した：\n「私は非喫煙者だ」\n\n非喫煙者は「1本だけ」とは考えない。\nその思考自体が、ニコチンの最後の抵抗だ。\n\nあなたの脳は今、書き換えの最中にある。\nここで渡すな。`,
            ctaText: '私は非喫煙者だ →',
            pattern: 'IDENTITY',
        },
        {
            id: 'rej-5',
            title: '【DAMAGE REPORT: 未来資産の喪失予測】',
            body: `もし今ここで再開した場合の30年予測：\n┌─────────────────────────────────┐\n│ 喫煙費用累計:     ¥${thirtYearCost.toLocaleString().padStart(10)}\n│ 複利運用時の逸失利益: ¥${compoundCost.toLocaleString().padStart(10)}\n│ 寿命短縮:         約${lifeLost}日\n└─────────────────────────────────┘\n\n現在地: あなたは最も辛い時期をすでに乗り越えている。\nここから先は、毎日楽になる一方だ。`,
            ctaText: 'データを信じろ。続行せよ →',
            pattern: 'LOSS_AVERSION',
        },
    ];
};
