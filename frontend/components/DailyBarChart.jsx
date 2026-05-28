import { Bar } from "react-chartjs-2";
import { Chart, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from "chart.js";
import { useMemo } from "react";

Chart.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
});

function DailyBarChart({ expenses }) {
  // Memoize processed data to prevent unnecessary re-renders
  const processedData = useMemo(() => {
    // Group expenses by date (raw date for sorting)
    const dailyData = expenses.reduce((acc, exp) => {
      const existingDay = acc.find((d) => d.date === exp.date);
      if (existingDay) {
        existingDay.amount += exp.amount;
      } else {
        acc.push({ date: exp.date, amount: exp.amount });
      }
      return acc;
    }, []);

    // Sort by raw date chronologically
    return dailyData.sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [expenses]);

  const data = {
    labels: processedData.map((d) => {
      // Format only for display (not for sorting)
      const rawDate = new Date(d.date);
      return rawDate.toLocaleDateString("en-IN", {
        month: "short",
        day: "numeric",
      });
    }),
    datasets: [
      {
        label: "Daily Spending",
        data: processedData.map((d) => d.amount),
        backgroundColor: "#3b82f6",
        borderColor: "#1e40af",
        borderWidth: 2,
        borderRadius: 6,
        hoverBackgroundColor: "#1e40af",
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

  return <Bar data={data} options={options} />;
}

export default DailyBarChart;
