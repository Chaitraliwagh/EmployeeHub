import { Bar } from 'react-chartjs-2';
import './chartSetup';
import { useChartColors } from '../../hooks/useChartColors';

const TONE_COLOR_KEY = { success: 'success', danger: 'danger', warning: 'accent' };

const StatusBreakdownChart = ({ breakdown }) => {
  const c = useChartColors();

  const data = {
    labels: breakdown.map((b) => b.label),
    datasets: [
      {
        data: breakdown.map((b) => b.value),
        backgroundColor: breakdown.map((b) => c[TONE_COLOR_KEY[b.tone]] || c.brand),
        borderRadius: 6,
        barThickness: 22,
      },
    ],
  };

  const options = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: c.surface,
        titleColor: c.text,
        bodyColor: c.text,
        borderColor: c.grid,
        borderWidth: 1,
        padding: 10,
      },
    },
    scales: {
      x: {
        beginAtZero: true,
        grid: { color: c.grid },
        ticks: { color: c.text, font: { size: 11 }, precision: 0 },
      },
      y: {
        grid: { display: false },
        ticks: { color: c.text, font: { size: 12, weight: '600' } },
      },
    },
  };

  return (
    <div style={{ height: 160 }}>
      <Bar data={data} options={options} />
    </div>
  );
};

export default StatusBreakdownChart;
