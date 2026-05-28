from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import pickle

# Load trained model + vectorizer
import os
import pickle

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

def load_pickle(filename):
    path = os.path.join(BASE_DIR, filename)
    with open(path, "rb") as f:
        return pickle.load(f)

model = load_pickle("model.pkl")
vectorizer = load_pickle("vectorizer.pkl")
app = Flask(__name__)
CORS(app)

DATABASE = "database.db"

# ---------------------------
# Database Connection
# ---------------------------
def get_db_connection():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

# ---------------------------
# Initialize Database
# ---------------------------
def init_db():
    conn = get_db_connection()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS expenses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            description TEXT NOT NULL,
            amount REAL NOT NULL,
            category TEXT NOT NULL,
            date TEXT NOT NULL
        )
    """)
    conn.commit()
    conn.close()

# ---------------------------
# Add Expense
# ---------------------------
@app.route('/add_expense', methods=['POST'])
def add_expense():
    data = request.get_json()

    description = data.get('description')
    amount = data.get('amount')
    category = data.get('category')
    date = data.get('date')

    if not description or not amount or not category or not date:
        return jsonify({"error": "Missing fields"}), 400

    conn = get_db_connection()
    conn.execute(
        "INSERT INTO expenses (description, amount, category, date) VALUES (?, ?, ?, ?)",
        (description, amount, category, date)
    )
    conn.commit()
    conn.close()

    return jsonify({"message": "Expense added successfully"}), 201

# ---------------------------
# Predict Category
# ---------------------------
@app.route('/predict_category', methods=['POST'])
def predict_category():
    data = request.get_json()
    description = data.get("description")

    if not description:
        return jsonify({"error": "No description provided"}), 400

    # Convert input text
    input_vector = vectorizer.transform([description])

    # Predict
    prediction = model.predict(input_vector)[0]

    return jsonify({"category": prediction})
# ---------------------------
# Get All Expenses
# ---------------------------
@app.route('/get_expenses', methods=['GET'])
def get_expenses():
    conn = get_db_connection()
    expenses = conn.execute("SELECT * FROM expenses ORDER BY date DESC").fetchall()
    conn.close()

    result = []
    for exp in expenses:
        result.append({
            "id": exp["id"],
            "description": exp["description"],
            "amount": exp["amount"],
            "category": exp["category"],
            "date": exp["date"]
        })

    return jsonify(result)

# ---------------------------
# Delete Expense
# ---------------------------
@app.route('/delete_expense/<int:id>', methods=['DELETE'])
def delete_expense(id):
    conn = get_db_connection()
    conn.execute("DELETE FROM expenses WHERE id = ?", (id,))
    conn.commit()
    conn.close()

    return jsonify({"message": "Expense deleted successfully"})

# ---------------------------
# Run App
# ---------------------------
if __name__ == '__main__':
    init_db()
    app.run(debug=True)