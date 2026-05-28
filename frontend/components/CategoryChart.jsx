import { Doughnut } from "react-chartjs-2";
import { Chart, ArcElement, Tooltip, Legend } from "chart.js";
import { useMemo } from "react";

Chart.register(ArcElement, Tooltip, Legend);

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
});

function CategoryChart({ expenses }) {
  // Memoize processed data to prevent unnecessary re-renders
  const processedData = useMemo(() => {
    const categoryMap = {};

    expenses.forEach((exp) => {
      categoryMap[exp.category] =
        (categoryMap[exp.category] || 0) + exp.amount;
    });

    return categoryMap;
  }, [expenses]);

  // Colors for each category
  const colors = {
    Food: "#FF6384",
    Travel: "#36A2EB",
    Shopping: "#FFCE56",
    Bills: "#4BC0C0",
    Other: "#9966FF",
  };

  const backgroundColor = Object.keys(processedData).map(
    (category) => colors[category] || "#999999"
  );

  const borderColor = Object.keys(processedData).map(
    (category) => colors[category] || "#999999"
  );

  const data = {
    labels: Object.keys(processedData),
    datasets: [
      {
        data: Object.values(processedData),
        backgroundColor: backgroundColor,
        borderColor: borderColor,
        borderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: "bottom",
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            return currencyFormatter.format(context.parsed);
          },
        },
      },
    },
  };

  return <Doughnut data={data} options={options} />;
}

export default CategoryChart;