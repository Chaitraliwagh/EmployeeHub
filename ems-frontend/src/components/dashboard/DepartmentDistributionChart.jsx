import { Doughnut } from 'react-chartjs-2';
import './chartSetup';
import { useChartColors, CHART_PALETTE } from '../../hooks/useChartColors';

const DepartmentDistributionChart = ({ distribution }) => {
  const c = useChartColors();
  const colors = distribution.map((_, i) => c[CHART_PALETTE[i % CHART_PALETTE.length]]);

  const data = {
    labels: distribution.map((d) => d.label),
    datasets: [
      {
        data: distribution.map((d) => d.value),
        backgroundColor: colors,
        borderColor: c.surface,
        borderWidth: 2,
        hoverOffset: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '68%',
    plugins: {
      legend: {
        position: 'right',
        labels: {
          color: c.text,
          usePointStyle: true,
          pointStyle: 'circle',
          boxWidth: 8,
          font: { size: 11 },
          padding: 12,
        },
      },
      tooltip: {
        backgroundColor: c.surface,
        titleColor: c.text,
        bodyColor: c.text,
        borderColor: c.grid,
        borderWidth: 1,
        padding: 10,
      },
    },
  };

  return (
    <div style={{ height: 220 }}>
      <Doughnut data={data} options={options} />
    </div>
  );
};

export default DepartmentDistributionChart;
