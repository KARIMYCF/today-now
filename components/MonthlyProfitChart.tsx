import React from 'react';
import ThinkingAnimation from './ThinkingAnimation';

interface ChartData {
  month: string;
  profit: number;
}

interface MonthlyProfitChartProps {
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

const MonthlyProfitChart: React.FC<MonthlyProfitChartProps> = ({ data }) => {
    if (data.length < 2) {
        return (
            <div className="flex-grow flex items-center justify-center">
                <p className="text-gray-400">Données insuffisantes pour une analyse complète.</p>
            </div>
        );
    }

    const currentMonthData = data[data.length - 1];
    const prevMonthData = data[data.length - 2];

    const percentageChange = prevMonthData.profit !== 0
        ? ((currentMonthData.profit - prevMonthData.profit) / Math.abs(prevMonthData.profit)) * 100
        : currentMonthData.profit > 0 ? 100 : 0;
    
    const changeText = percentageChange > 0 
        ? `+${percentageChange.toFixed(0)}%` 
        : `${percentageChange.toFixed(0)}%`;
    const changeColor = percentageChange >= 0 ? 'text-green-400' : 'text-red-400';

    const bestMonth = [...data].sort((a, b) => b.profit - a.profit)[0];
    const worstMonth = [...data].sort((a, b) => a.profit - b.profit)[0];
    
    const average = data.reduce((sum, d) => sum + d.profit, 0) / data.length;

    return (
        <>
            <ThinkingAnimation />
            <div className="relative z-10">
                <h3 className="text-2xl font-bold font-oswald mb-4">💡 Analyse Mensuelle Intelligente</h3>
                <div className="flex-grow flex flex-col justify-center">
                    <Stat 
                        label="Ce mois-ci vs. Mois Précédent"
                        value={
                            <span className={changeColor}>
                               {changeText} {percentageChange >= 0 ? '📈' : '📉'}
                            </span>
                        }
                        subtext={`${currentMonthData.profit.toLocaleString('fr-DZ')} vs ${prevMonthData.profit.toLocaleString('fr-DZ')} DZD`}
                    />
                    <Stat
                        label="🏆 Meilleur Mois (12 derniers)"
                        value={`${bestMonth.profit.toLocaleString('fr-DZ')} DZD`}
                        subtext={bestMonth.month}
                    />
                    <Stat
                        label="Mois le Plus Faible"
                        value={`${worstMonth.profit.toLocaleString('fr-DZ')} DZD`}
                        subtext={worstMonth.month}
                    />
                    <Stat
                        label="Moyenne sur 12 Mois"
                        value={`${average.toLocaleString('fr-DZ', { maximumFractionDigits: 0 })} DZD`}
                    />
                </div>
            </div>
        </>
    );
};

export default MonthlyProfitChart;
