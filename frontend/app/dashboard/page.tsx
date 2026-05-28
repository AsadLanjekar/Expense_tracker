'use client';

import { useEffect, useState, useMemo } from "react";
import CategoryChart from "@/components/CategoryChart";
import DailyBarChart from "@/components/DailyBarChart";
import MonthlyTrendChart from "@/components/MonthlyTrendChart";

const API_BASE_URL = "http://127.0.0.1:5000";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
});

export default function DashboardPage() {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [category, setCategory] = useState("");
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState("");
  const [filterStartDate, setFilterStartDate] = useState("");
  const [filterEndDate, setFilterEndDate] = useState("");
  const [sortBy, setSortBy] = useState("date");
  const [sortOrder, setSortOrder] = useState("desc");
  const [deleteConfirm, setDeleteConfirm] = useState({ show: false, id: null });

  // Load expenses
  const loadExpenses = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/get_expenses`);
      const data = await res.json();
      setExpenses(data || []);
    } catch (err) {
      console.error("Error loading expenses:", err);
      setExpenses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExpenses();
  }, []);

  // ML Category Prediction
  const handleDescriptionChange = async (e: any) => {
    const value = e.target.value;

    if (value.length < 3) return;

    try {
      const res = await fetch(`${API_BASE_URL}/predict_category`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ description: value }),
      });

      const data = await res.json();
      setCategory(data.category || "");
    } catch (err) {
      console.error("Prediction error:", err);
    }
  };

  // Add Expense
  const handleSubmit = async (e: any) => {
    e.preventDefault();
    const form = e.target;

    const data = {
      description: form.description.value,
      amount: parseFloat(form.amount.value),
      category: category || form.category.value,
      date: form.date.value,
    };

    try {
      await fetch(`${API_BASE_URL}/add_expense`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      form.reset();
      setCategory("");
      loadExpenses();
    } catch (err) {
      console.error("Error adding expense:", err);
    }
  };

  // Delete Expense
  const deleteExpense = async (id: number) => {
    try {
      await fetch(`${API_BASE_URL}/delete_expense/${id}`, {
        method: "DELETE",
      });
      loadExpenses();
      setDeleteConfirm({ show: false, id: null });
    } catch (err) {
      console.error("Error deleting expense:", err);
    }
  };

  // Calculate stats with useMemo
  const stats = useMemo(() => {
    const totalAmount = expenses.reduce((sum: number, exp: any) => sum + (exp.amount || 0), 0);

    const currentMonthExpenses = expenses.filter((exp) => {
      const expDate = new Date(exp.date);
      const today = new Date();
      return (
        expDate.getMonth() === today.getMonth() &&
        expDate.getFullYear() === today.getFullYear()
      );
    });

    const thisMonthSpending = currentMonthExpenses.reduce(
      (sum: number, exp: any) => sum + (exp.amount || 0),
      0
    );

    const categoryTotals = expenses.reduce((acc: any, exp: any) => {
      acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
      return acc;
    }, {});

    const highestSpendingCategory =
      Object.entries(categoryTotals).length > 0
        ? Object.entries(categoryTotals).reduce((max: any, current: any) =>
            (current[1] as number) > (max[1] as number) ? current : max
          )[0]
        : "N/A";

    const highestSpendingAmount =
      Object.entries(categoryTotals).length > 0
        ? Math.max(...Object.values(categoryTotals) as number[])
        : 0;

    return {
      totalAmount,
      thisMonthSpending,
      highestSpendingCategory,
      highestSpendingAmount,
    };
  }, [expenses]);

  // Filter expenses
  const filteredExpenses = useMemo(() => {
    return expenses.filter((exp: any) => {
      const matchCategory = !filterCategory || exp.category === filterCategory;
      const expDate = new Date(exp.date);
      const matchStart = !filterStartDate || expDate >= new Date(filterStartDate);
      const matchEnd = !filterEndDate || expDate <= new Date(filterEndDate);
      return matchCategory && matchStart && matchEnd;
    });
  }, [expenses, filterCategory, filterStartDate, filterEndDate]);

  // Sort expenses
  const sortedExpenses = useMemo(() => {
    const sorted = [...filteredExpenses].sort((a: any, b: any) => {
      let comparison = 0;

      if (sortBy === "amount") {
        comparison = a.amount - b.amount;
      } else if (sortBy === "date") {
        comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
      } else if (sortBy === "description") {
        comparison = a.description.localeCompare(b.description);
      }

      return sortOrder === "asc" ? comparison : -comparison;
    });

    return sorted;
  }, [filteredExpenses, sortBy, sortOrder]);

  const resetFilters = () => {
    setFilterCategory("");
    setFilterStartDate("");
    setFilterEndDate("");
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDarkMode ? "bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900" : "bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50"}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-10 flex justify-between items-start">
          <div>
            <h1 className={`text-5xl font-bold mb-2 bg-clip-text text-transparent bg-gradient-to-r ${isDarkMode ? "from-blue-400 via-purple-400 to-pink-400" : "from-blue-600 via-purple-600 to-pink-600"}`}>
              💰 Expense Tracker
            </h1>
            <p className={isDarkMode ? "text-gray-400" : "text-gray-600"}>Manage and track your expenses with intelligence</p>
          </div>
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`px-5 py-2 rounded-full font-semibold transition-all duration-300 transform hover:scale-105 ${isDarkMode
              ? "bg-gradient-to-r from-yellow-400 to-orange-400 text-gray-900"
              : "bg-gradient-to-r from-gray-800 to-gray-900 text-white"
            }`}
          >
            {isDarkMode ? "☀️ Light" : "🌙 Dark"}
          </button>
        </div>

        {/* Add Expense Form */}
        <div className={`${isDarkMode ? "bg-gray-800 bg-opacity-60" : "bg-white bg-opacity-80"} backdrop-blur-md p-8 rounded-2xl shadow-xl mb-8 border ${isDarkMode ? "border-gray-700" : "border-white"}`}>
          <h2 className={`text-2xl font-bold mb-6 ${isDarkMode ? "text-white" : "text-gray-900"}`}>📝 Add New Expense</h2>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label htmlFor="description" className={`block text-sm font-semibold mb-2 ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>Description</label>
                <input
                  id="description"
                  name="description"
                  title="Expense description"
                  placeholder="e.g., Coffee at cafe"
                  onChange={handleDescriptionChange}
                  className={`w-full px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all ${isDarkMode ? "bg-gray-700 border border-gray-600 text-white placeholder-gray-400" : "bg-gray-50 border-2 border-gray-200 text-gray-900 placeholder-gray-500"}`}
                  required
                />
              </div>

              <div>
                <label htmlFor="amount" className={`block text-sm font-semibold mb-2 ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>Amount (₹)</label>
                <input
                  id="amount"
                  name="amount"
                  title="Expense amount"
                  type="number"
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  className={`w-full px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all ${isDarkMode ? "bg-gray-700 border border-gray-600 text-white placeholder-gray-400" : "bg-gray-50 border-2 border-gray-200 text-gray-900 placeholder-gray-500"}`}
                  required
                />
              </div>

              <div>
                <label htmlFor="add-category" className={`block text-sm font-semibold mb-2 ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>Category</label>
                <select
                  id="add-category"
                  name="category"
                  title="Select expense category"
                  aria-label="Select expense category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={`w-full px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all ${isDarkMode ? "bg-gray-700 border border-gray-600 text-white" : "bg-gray-50 border-2 border-gray-200 text-gray-900"}`}
                >
                  <option value="">Select or predict category</option>
                  <option value="Food">🍔 Food</option>
                  <option value="Travel">✈️ Travel</option>
                  <option value="Shopping">🛍️ Shopping</option>
                  <option value="Bills">📄 Bills</option>
                  <option value="Other">📌 Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="date" className={`block text-sm font-semibold mb-2 ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>Date</label>
                <input
                  id="date"
                  name="date"
                  title="Expense date"
                  type="date"
                  className={`w-full px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all ${isDarkMode ? "bg-gray-700 border border-gray-600 text-white" : "bg-gray-50 border-2 border-gray-200 text-gray-900"}`}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              ➕ Add Expense
            </button>
          </form>
        </div>

        {/* Stats Cards */}
        <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8`}>
          <div className={`${isDarkMode ? "bg-gradient-to-br from-blue-900 to-blue-700" : "bg-gradient-to-br from-blue-500 to-blue-600"} text-white p-6 rounded-2xl shadow-lg transform hover:scale-105 transition-all`}>
            <div className="text-sm font-semibold opacity-90 mb-3">💵 Total Expenses</div>
            <div className="text-4xl font-bold">{currencyFormatter.format(stats.totalAmount)}</div>
          </div>

          <div className={`${isDarkMode ? "bg-gradient-to-br from-green-900 to-green-700" : "bg-gradient-to-br from-green-500 to-green-600"} text-white p-6 rounded-2xl shadow-lg transform hover:scale-105 transition-all`}>
            <div className="text-sm font-semibold opacity-90 mb-3">📅 This Month</div>
            <div className="text-4xl font-bold">{currencyFormatter.format(stats.thisMonthSpending)}</div>
          </div>

          <div className={`${isDarkMode ? "bg-gradient-to-br from-purple-900 to-purple-700" : "bg-gradient-to-br from-purple-500 to-purple-600"} text-white p-6 rounded-2xl shadow-lg transform hover:scale-105 transition-all`}>
            <div className="text-sm font-semibold opacity-90 mb-3">🏆 Top Category</div>
            <div className="text-3xl font-bold">{stats.highestSpendingCategory}</div>
            <div className="text-sm opacity-75 mt-2">{currencyFormatter.format(stats.highestSpendingAmount)}</div>
          </div>

          <div className={`${isDarkMode ? "bg-gradient-to-br from-orange-900 to-orange-700" : "bg-gradient-to-br from-orange-500 to-orange-600"} text-white p-6 rounded-2xl shadow-lg transform hover:scale-105 transition-all`}>
            <div className="text-sm font-semibold opacity-90 mb-3">📊 Entries</div>
            <div className="text-4xl font-bold">{expenses.length}</div>
          </div>
        </div>

        {/* Filters */}
        <div className={`${isDarkMode ? "bg-gray-800 bg-opacity-60" : "bg-white bg-opacity-80"} backdrop-blur-md p-6 rounded-2xl shadow-xl mb-8 border ${isDarkMode ? "border-gray-700" : "border-white"}`}>
          <h3 className={`text-lg font-bold mb-4 ${isDarkMode ? "text-white" : "text-gray-900"}`}>🔍 Filters</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label htmlFor="filter-category" className={`block text-sm font-semibold mb-2 ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>Category</label>
              <select
                id="filter-category"
                title="Filter by category"
                aria-label="Filter expenses by category"
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className={`w-full px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${isDarkMode ? "bg-gray-700 border border-gray-600 text-white" : "bg-gray-50 border-2 border-gray-200"}`}
              >
                <option value="">All Categories</option>
                <option value="Food">Food</option>
                <option value="Travel">Travel</option>
                <option value="Shopping">Shopping</option>
                <option value="Bills">Bills</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label htmlFor="filter-start-date" className={`block text-sm font-semibold mb-2 ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>From Date</label>
              <input
                id="filter-start-date"
                title="Start date for filtering"
                type="date"
                value={filterStartDate}
                onChange={(e) => setFilterStartDate(e.target.value)}
                className={`w-full px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${isDarkMode ? "bg-gray-700 border border-gray-600 text-white" : "bg-gray-50 border-2 border-gray-200"}`}
              />
            </div>

            <div>
              <label htmlFor="filter-end-date" className={`block text-sm font-semibold mb-2 ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>To Date</label>
              <input
                id="filter-end-date"
                title="End date for filtering"
                type="date"
                value={filterEndDate}
                onChange={(e) => setFilterEndDate(e.target.value)}
                className={`w-full px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${isDarkMode ? "bg-gray-700 border border-gray-600 text-white" : "bg-gray-50 border-2 border-gray-200"}`}
              />
            </div>

            <div className="flex items-end">
              <button
                onClick={resetFilters}
                className={`w-full px-4 py-2 rounded-lg transition-all font-semibold ${isDarkMode ? "bg-gray-700 text-gray-300 hover:bg-gray-600" : "bg-gray-300 text-gray-700 hover:bg-gray-400"}`}
              >
                Reset
              </button>
            </div>
          </div>
          {(filterCategory || filterStartDate || filterEndDate) && (
            <p className={`text-sm mt-3 ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>
              ✓ Showing {sortedExpenses.length} of {expenses.length} expenses
            </p>
          )}
        </div>

        {/* Expenses Table */}
        <div className={`${isDarkMode ? "bg-gray-800 bg-opacity-60" : "bg-white bg-opacity-80"} backdrop-blur-md p-6 rounded-2xl shadow-xl mb-8 border ${isDarkMode ? "border-gray-700" : "border-white"} overflow-x-auto`}>
          <div className="flex justify-between items-center mb-6">
            <h2 className={`text-2xl font-bold ${isDarkMode ? "text-white" : "text-gray-900"}`}>📋 Recent Expenses</h2>
            <div className="flex gap-3">
              <select
                title="Choose sort field"
                aria-label="Sort expenses by field"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className={`px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm font-semibold ${isDarkMode ? "bg-gray-700 border border-gray-600 text-white" : "bg-gray-50 border-2 border-gray-200"}`}
              >
                <option value="date">Sort by Date</option>
                <option value="amount">Sort by Amount</option>
                <option value="description">Sort by Description</option>
              </select>
              <button
                onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
                className={`px-4 py-2 rounded-lg transition font-semibold ${isDarkMode ? "bg-gray-700 text-gray-300 hover:bg-gray-600" : "bg-gray-300 text-gray-800 hover:bg-gray-400"}`}
              >
                {sortOrder === "asc" ? "↑ Asc" : "↓ Desc"}
              </button>
            </div>
          </div>

          {loading ? (
            <div className={`text-center py-12 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>⏳ Loading expenses...</div>
          ) : sortedExpenses.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-6xl mb-4">📭</div>
              <p className={`text-lg font-semibold ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>No expenses found</p>
              <p className={`text-sm ${isDarkMode ? "text-gray-500" : "text-gray-500"}`}>
                {expenses.length === 0 ? "Add your first expense to get started!" : "Try adjusting your filters"}
              </p>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className={`border-b-2 ${isDarkMode ? "border-gray-700" : "border-gray-200"}`}>
                  <th className={`px-4 py-3 text-left font-bold text-sm uppercase ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>Description</th>
                  <th className={`px-4 py-3 text-left font-bold text-sm uppercase ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>Amount</th>
                  <th className={`px-4 py-3 text-left font-bold text-sm uppercase ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>Category</th>
                  <th className={`px-4 py-3 text-left font-bold text-sm uppercase ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>Date</th>
                  <th className={`px-4 py-3 text-left font-bold text-sm uppercase ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>Action</th>
                </tr>
              </thead>
              <tbody>
                {sortedExpenses.map((exp: any) => (
                  <tr key={exp.id} className={`border-b transition-colors hover:${isDarkMode ? "bg-gray-700" : "bg-gray-100"}`}>
                    <td className={`px-4 py-4 ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>{exp.description}</td>
                    <td className={`px-4 py-4 font-bold ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>{currencyFormatter.format(exp.amount)}</td>
                    <td className="px-4 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${exp.category === "Food" ? "bg-orange-200 text-orange-800" : exp.category === "Travel" ? "bg-blue-200 text-blue-800" : exp.category === "Shopping" ? "bg-pink-200 text-pink-800" : exp.category === "Bills" ? "bg-green-200 text-green-800" : "bg-gray-200 text-gray-800"}`}>
                        {exp.category}
                      </span>
                    </td>
                    <td className={`px-4 py-4 ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>
                      {new Date(exp.date).toLocaleDateString("en-IN", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-4">
                      <button
                        onClick={() => setDeleteConfirm({ show: true, id: exp.id })}
                        className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition font-semibold text-sm"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Delete Confirmation Modal */}
        {deleteConfirm.show && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className={`${isDarkMode ? "bg-gray-800" : "bg-white"} p-8 rounded-2xl shadow-2xl max-w-sm w-full mx-4`}>
              <h3 className={`text-2xl font-bold mb-2 ${isDarkMode ? "text-white" : "text-gray-900"}`}>⚠️ Confirm Delete</h3>
              <p className={`mb-6 ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Are you sure you want to delete this expense? This action cannot be undone.</p>
              <div className="flex gap-4">
                <button
                  onClick={() => setDeleteConfirm({ show: false, id: null })}
                  className={`flex-1 px-4 py-3 rounded-lg transition font-semibold ${isDarkMode ? "bg-gray-700 text-gray-300 hover:bg-gray-600" : "bg-gray-300 text-gray-700 hover:bg-gray-400"}`}
                >
                  Cancel
                </button>
                <button
                  onClick={() => deleteConfirm.id && deleteExpense(deleteConfirm.id)}
                  className="flex-1 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-semibold"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className={`${isDarkMode ? "bg-gray-800 bg-opacity-60" : "bg-white bg-opacity-80"} backdrop-blur-md p-6 rounded-2xl shadow-xl border ${isDarkMode ? "border-gray-700" : "border-white"}`}>
            <h2 className={`text-2xl font-bold mb-4 ${isDarkMode ? "text-white" : "text-gray-900"}`}>🥧 Category Breakdown</h2>
            {filteredExpenses.length > 0 ? (
              <div className="relative h-80">
                <CategoryChart expenses={filteredExpenses} />
              </div>
            ) : (
              <div className={`text-center py-12 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                {expenses.length === 0 ? "Add expenses to see charts" : "No expenses match your filters"}
              </div>
            )}
          </div>

          <div className={`${isDarkMode ? "bg-gray-800 bg-opacity-60" : "bg-white bg-opacity-80"} backdrop-blur-md p-6 rounded-2xl shadow-xl border ${isDarkMode ? "border-gray-700" : "border-white"}`}>
            <h2 className={`text-2xl font-bold mb-4 ${isDarkMode ? "text-white" : "text-gray-900"}`}>📊 Daily Spending</h2>
            {filteredExpenses.length > 0 ? (
              <div className="relative h-80">
                <DailyBarChart expenses={filteredExpenses} />
              </div>
            ) : (
              <div className={`text-center py-12 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                {expenses.length === 0 ? "Add expenses to see daily breakdown" : "No expenses match your filters"}
              </div>
            )}
          </div>
        </div>

        {/* Monthly Trend Chart */}
        <div className={`${isDarkMode ? "bg-gray-800 bg-opacity-60" : "bg-white bg-opacity-80"} backdrop-blur-md p-6 rounded-2xl shadow-xl border ${isDarkMode ? "border-gray-700" : "border-white"}`}>
          <h2 className={`text-2xl font-bold mb-4 ${isDarkMode ? "text-white" : "text-gray-900"}`}>📈 Monthly Spending Trend</h2>
          {filteredExpenses.length > 0 ? (
            <div className="relative h-80">
              <MonthlyTrendChart expenses={filteredExpenses} />
            </div>
          ) : (
            <div className={`text-center py-12 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
              {expenses.length === 0 ? "Add expenses to see monthly trends" : "No expenses match your filters"}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}