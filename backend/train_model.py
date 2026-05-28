import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
import pickle

# -----------------------------
# Load Dataset
# -----------------------------
data = pd.read_csv("data.csv")

X = data["description"]
y = data["category"]

# -----------------------------
# Convert text → numbers
# -----------------------------
vectorizer = TfidfVectorizer()
X_vectorized = vectorizer.fit_transform(X)

# -----------------------------
# Train Model
# -----------------------------
model = MultinomialNB()
model.fit(X_vectorized, y)

# -----------------------------
# Save Model + Vectorizer
# -----------------------------
with open("model.pkl", "wb") as f:
    pickle.dump(model, f)

with open("vectorizer.pkl", "wb") as f:
    pickle.dump(vectorizer, f)

print("Model trained and saved successfully!")