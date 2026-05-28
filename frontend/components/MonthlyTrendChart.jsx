import { Line } from "react-chartjs-2";
import {
  Chart,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { useMemo } from "react";

Chart.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler
);

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
});

function MonthlyTrendChart({ expenses }) {
  // Memoize processed data to prevent unnecessary re-renders
  const processedData = useMemo(() => {
    // Group expenses by month
    const monthlyDataMap = expenses.reduce((acc, exp) => {
      const date = new Date(exp.date);
      const year = date.getFullYear();
      const month = date.getMonth();
      const monthKey = `${year}-${month}`;

      if (!acc[monthKey]) {
        acc[monthKey] = { year, month, amount: 0 };
      }
      acc[monthKey].amount += exp.amount;
      return acc;
    }, {});

    // Convert to array and sort by date (safe approach using Date constructor)
    const monthlyData = Object.values(monthlyDataMap).sort((a, b) => {
      const dateA = new Date(a.year, a.month);
      const dateB = new Date(b.year, b.month);
      return dateA - dateB;
    });

    return monthlyData;
  }, [expenses]);

  const data = {
    labels: processedData.map((m) => {
      // Format only for display (not for sorting)
      const rawDate = new Date(m.year, m.month);
      return rawDate.toLocaleDateString("en-IN", {
        month: "short",
        year: "2-digit",
      });
    }),
    datasets: [
      {
        label: "Monthly Spending Trend",
        data: processedData.map((m) => m.amount),
        borderColor: "#10b981",
        backgroundColor: "rgba(16, 185, 129, 0.1)",
        borderWidth: 3,
        fill: true,
        pointRadius: 6,
        pointBackgroundColor: "#10b981",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        tension: 0.4,
        hoverPointRadius: 8,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        display: true,
        position: "top",
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            return currencyFormatter.format(context.parsed.y);
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function (value) {
            return currencyFormatter.format(value);
          },
        },
      },
    },
  };

  return <Line data={data} options={options} />;
}

export default MonthlyTrendChart;
