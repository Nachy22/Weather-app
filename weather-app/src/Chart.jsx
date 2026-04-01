import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement, Tooltip, Legend);

function Chart({ data }) {
  if (!data || data.length === 0) return null;

  const chartData = {
    labels: data.map((item) => item.date),
    datasets: [
      {
        label: "Temperature (°C)",
        data: data.map((item) => item.temp),
        borderColor: "#3b82f6",
        backgroundColor: "rgba(59,130,246,0.1)",
        borderWidth: 2.5,
        pointRadius: 5,
        pointBackgroundColor: "#3b82f6",
        tension: 0.3,
        fill: true,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      x: {
        grid: { color: "#f0f0f0" },
        ticks: { font: { size: 12 }, color: "#6b7280" },
      },
      y: {
        grid: { color: "#f0f0f0" },
        ticks: {
          font: { size: 12 },
          color: "#6b7280",
          callback: (val) => `${val}°C`,
        },
      },
    },
  };

  return <Line data={chartData} options={options} />;
}

export default Chart;