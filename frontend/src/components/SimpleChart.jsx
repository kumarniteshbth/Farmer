import React from 'react';

const SimpleChart = ({ data, type = 'bar', height = 200, color = '#2e7d32' }) => {
    if (!data || data.length === 0) {
        return (
            <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-light)' }}>
                No data available
            </div>
        );
    }

    const chartHeight = height - 40;
    // Calculate max but prevent -Infinity
    const maxValFound = Math.max(...data.map(d => d.value));
    const maxValue = maxValFound > 0 ? maxValFound : 100; // Default to 100 if all 0
    const barWidth = 100 / data.length;

    if (type === 'bar') {
        return (
            <svg width="100%" height={height} style={{ overflow: 'visible' }}>
                {data.map((item, index) => {
                    const barHeight = (item.value / maxValue) * chartHeight;
                    const x = (index * barWidth) + '%';
                    const width = (barWidth * 0.8) + '%';
                    const y = chartHeight - barHeight + 20;

                    return (
                        <g key={index}>
                            <rect
                                x={x}
                                y={y}
                                width={width}
                                height={barHeight}
                                fill={item.color || color}
                                rx="4"
                                style={{ transition: 'all 0.3s' }}
                            />
                            <text
                                x={`calc(${x} + ${width} / 2)`}
                                y={chartHeight + 35}
                                textAnchor="middle"
                                fontSize="12"
                                fill="var(--text-color)"
                            >
                                {item.label}
                            </text>
                            <text
                                x={`calc(${x} + ${width} / 2)`}
                                y={y - 5}
                                textAnchor="middle"
                                fontSize="11"
                                fill="var(--text-color)"
                                fontWeight="600"
                            >
                                {item.value}
                            </text>
                        </g>
                    );
                })}
            </svg>
        );
    }

    if (type === 'line') {
        const points = data.map((item, index) => {
            const x = (index * barWidth) + (barWidth / 2);
            const y = chartHeight - (item.value / maxValue) * chartHeight + 20;
            return `${x}%,${y}`;
        }).join(' ');

        return (
            <svg width="100%" height={height} style={{ overflow: 'visible' }}>
                <polyline
                    points={points}
                    fill="none"
                    stroke={color}
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                {data.map((item, index) => {
                    const x = (index * barWidth) + (barWidth / 2);
                    const y = chartHeight - (item.value / maxValue) * chartHeight + 20;

                    return (
                        <g key={index}>
                            <circle
                                cx={`${x}%`}
                                cy={y}
                                r="5"
                                fill={color}
                            />
                            <text
                                x={`${x}%`}
                                y={chartHeight + 35}
                                textAnchor="middle"
                                fontSize="12"
                                fill="var(--text-color)"
                            >
                                {item.label}
                            </text>
                            <text
                                x={`${x}%`}
                                y={y - 10}
                                textAnchor="middle"
                                fontSize="11"
                                fill="var(--text-color)"
                                fontWeight="600"
                            >
                                {item.value}
                            </text>
                        </g>
                    );
                })}
            </svg>
        );
    }

    if (type === 'pie') {
        const total = data.reduce((sum, item) => sum + item.value, 0);

        if (total === 0) {
            return (
                <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-light)' }}>
                    No data to display
                </div>
            );
        }

        let currentAngle = -90;
        const radius = Math.min(height - 60, 100) / 2;
        const centerX = '50%';
        const centerY = height / 2;

        return (
            <svg width="100%" height={height} style={{ overflow: 'visible' }}>
                {data.map((item, index) => {
                    const percentage = (item.value / total) * 100;
                    const angle = (percentage / 100) * 360;
                    const startAngle = currentAngle;
                    const endAngle = currentAngle + angle;

                    const startAngleRad = (startAngle * Math.PI) / 180;
                    const endAngleRad = (endAngle * Math.PI) / 180;

                    const x1 = 50 + radius * Math.cos(startAngleRad);
                    const y1 = 50 + radius * Math.sin(startAngleRad);
                    const x2 = 50 + radius * Math.cos(endAngleRad);
                    const y2 = 50 + radius * Math.sin(endAngleRad);

                    const largeArc = angle > 180 ? 1 : 0;

                    const pathData = [
                        `M ${centerX} ${centerY}`,
                        `L ${x1}% ${y1}%`,
                        `A ${radius}% ${radius}% 0 ${largeArc} 1 ${x2}% ${y2}%`,
                        'Z'
                    ].join(' ');

                    currentAngle = endAngle;

                    return (
                        <g key={index}>
                            <path
                                d={pathData}
                                fill={item.color || `hsl(${index * 60}, 70%, 50%)`}
                                stroke="white"
                                strokeWidth="2"
                            />
                            <text
                                x={`${(x1 + x2) / 2}%`}
                                y={`${(y1 + y2) / 2}%`}
                                textAnchor="middle"
                                fontSize="11"
                                fill="white"
                                fontWeight="600"
                            >
                                {percentage.toFixed(0)}%
                            </text>
                        </g>
                    );
                })}
                <g>
                    {data.map((item, index) => (
                        <text
                            key={index}
                            x="70%"
                            y={20 + index * 20}
                            fontSize="12"
                            fill="var(--text-color)"
                        >
                            <tspan fill={item.color || `hsl(${index * 60}, 70%, 50%)`}>●</tspan>
                            {' '}{item.label}: {item.value}
                        </text>
                    ))}
                </g>
            </svg>
        );
    }

    return null;
};

export default SimpleChart;






