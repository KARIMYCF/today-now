import React from 'react';
import ThinkingAnimation from './ThinkingAnimation';

interface ChartData {
  day: string;
  profit: number;
}

interface DailyProfitChartProps {
  data: ChartData[];
}

const Stat: React.FC<{ label: string; value: React.ReactNode; subtext?: string; }> = ({ label, value, subtext }) => (
    <div className="py-4 border-b border-gray-800 last:border-b-0">
        <p className="text-sm text-gray-400">{label}</p>
        <div className="flex items-baseline gap-2 mt-1">
            <p className="text-2xl font-bold text-white">{value}</p>
            {subtext && <p className="text-sm text-gray-500">{subtext}</p>}
        </div>
    </div>
);

const DailyProfitChart: React.FC<DailyProfitChartProps> = ({ data }) => {
    if (data.length < 7) {
        return (
            <div className="flex-grow flex items-center justify-center">
                <p className="text-gray-400">Données insuffisantes pour une analyse complète.</p>
            </div>
        );
    }
    
    const yesterdayData = data[data.length - 2] || { profit: 0, day: 'Hier' };

    const last7Days = data.slice(-7);
    const weeklyAverage = last7Days.reduce((sum, d) => sum + d.profit, 0) / 7;
    
    const daysInProfit = data.filter(d => d.profit > 0).length;
    const daysInLoss = data.filter(d => d.profit < 0).length;
    
    let currentProfitStreak = 0;
    let currentLossStreak = 0;
    
    // Calculate current streak from the end of the data array
    for (let i = data.length - 1; i >= 0; i--) {
        if (data[i].profit > 0) {
            if (currentLossStreak > 0) break; // Streak broken
            currentProfitStreak++;
        } else if (data[i].profit < 0) {
            if (currentProfitStreak > 0) break; // Streak broken
            currentLossStreak++;
        } else {
            break; // Neutral day breaks streak
        }
    }


    return (
        <>
            <ThinkingAnimation />
            <div className="relative z-10">
                <h3 className="text-2xl font-bold font-oswald mb-4">📊 Aperçu Journalier Intelligent</h3>
                <div className="flex-grow flex flex-col justify-center">
                     <Stat 
                        label="Bénéfice d'Hier"
                        value={
                            <span className={yesterdayData.profit >= 0 ? 'text-green-400' : 'text-red-400'}>
                               {yesterdayData.profit.toLocaleString('fr-DZ')} DZD
                            </span>
                        }
                        subtext={yesterdayData.day}
                    />
                    <Stat
                        label="Moyenne sur 7 Jours"
                        value={`${weeklyAverage.toLocaleString('fr-DZ', { maximumFractionDigits: 0 })} DZD`}
                        subtext="par jour"
                    />
                    <Stat
                        label="Performance sur 30 Jours"
                        value={
                            <span>
                                <span className="text-green-400">{daysInProfit} j. profitables</span>
                                <span className="text-gray-500"> / </span>
                                <span className="text-red-400">{daysInLoss} j. en perte</span>
                            </span>
                        }
                    />
                     <Stat
                        label="🔥 Série Actuelle"
                        value={
                           currentProfitStreak > 0 
                           ? `${currentProfitStreak} jours de profit` 
                           : (currentLossStreak > 0 ? `${currentLossStreak} jours de perte` : 'Stable')
                        }
                        subtext={currentProfitStreak > 1 ? 'Excellente dynamique !' : (currentLossStreak > 1 ? 'Action requise' : 'Journée de transition')}
                    />
                </div>
            </div>
        </>
    );
};

export default DailyProfitChart;
