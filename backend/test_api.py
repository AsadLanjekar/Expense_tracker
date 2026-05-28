import requests

url = "http://127.0.0.1:5000/predict_category"

data = {
    "description": "Uber ride"
}

response = requests.post(url, json=data)

print("Response:", response.json())