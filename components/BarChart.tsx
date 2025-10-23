import React from 'react';

interface ChartData {
    name: string;
    [key: string]: any;
}

interface BarChartProps {
    data: ChartData[];
}

const BarChart: React.FC<BarChartProps> = ({ data }) => {
    if (!Array.isArray(data) || data.length === 0) return null;
    const dataKey = Object.keys(data[0]).find(key => key !== 'name');
    if (!dataKey) return null;

    const maxValue = Math.max(...data.map(item => item[dataKey]));

    return (
        <div className="w-full h-full flex items-end justify-around gap-2 pt-4">
            {data.map((item, index) => (
                <div key={index} className="flex-1 flex flex-col items-center justify-end h-full group">
                    <div className="relative w-full h-full flex items-end">
                        <div
                            className="w-full bg-primary/20 dark:bg-primary/30 group-hover:bg-primary transition-colors rounded-t-md"
                            style={{ height: `${(item[dataKey] / maxValue) * 100}%` }}
                        >
                        </div>
                         <div className="absolute bottom-full mb-1 w-full opacity-0 group-hover:opacity-100 transition-opacity text-center text-xs text-text-primary dark:text-dark-text-primary p-1 bg-surface dark:bg-dark-surface rounded-md shadow-lg border border-border dark:border-dark-border">
                            {item[dataKey].toLocaleString()}
                        </div>
                    </div>
                    <span className="text-xs text-text-secondary dark:text-dark-text-secondary mt-2">{item.name}</span>
                </div>
            ))}
        </div>
    );
};

export default BarChart;