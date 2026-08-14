import { Line } from 'react-chartjs-2';
import './chartSetup';
import { useChartColors } from '../../hooks/useChartColors';

const EmployeeGrowthChart = ({ series }) => {
  const c = useChartColors();

  const data = {
    labels: series.map((s) => s.label),
    datasets: [
      {
        label: 'Total employees',
        data: series.map((s) => s.total),
        borderColor: c.brand,
        backgroundColor: (ctx) => {
          const { chartArea, ctx: canvasCtx } = ctx.chart;
          if (!chartArea) return c.brand;
          const gradient = canvasCtx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
          gradient.addColorStop(0, `${c.brand}33`);
          gradient.addColorStop(1, `${c.brand}00`);
          return gradient;
        },
        fill: true,
        tension: 0.35,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: c.surface,
        pointBorderColor: c.brand,
        pointBorderWidth: 2,
      },
    ],
  };

  const options = {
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
        callbacks: {
          label: (ctx) => `${ctx.parsed.y} employees`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: c.text, font: { size: 11 } },
      },
      y: {
        beginAtZero: true,
        grid: { color: c.grid },
        ticks: { color: c.text, font: { size: 11 }, precision: 0 },
      },
    },
  };

  return (
    <div style={{ height: 240 }}>
      <Line data={data} options={options} />
    </div>
  );
};

export default EmployeeGrowthChart;
