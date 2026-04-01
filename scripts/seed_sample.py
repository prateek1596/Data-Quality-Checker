"""
Generate a sample dirty CSV for testing:
- 500 rows, 6 columns
- 15% missing values in bmi, glucose, insulin
- 5 extreme outliers in glucose
- 90/10 class imbalance on 'outcome'
"""
import pandas as pd
import numpy as np

np.random.seed(42)
n = 500
df = pd.DataFrame({
    "age":            np.random.randint(20, 80, n).astype(float),
    "bmi":            np.random.normal(25, 5, n),
    "glucose":        np.random.normal(100, 25, n),
    "blood_pressure": np.random.normal(80, 10, n),
    "insulin":        np.random.normal(80, 40, n),
    "outcome":        np.random.choice([0, 1], n, p=[0.9, 0.1])
})
for col in ["bmi", "glucose", "insulin"]:
    df.loc[df.sample(frac=0.15, random_state=1).index, col] = np.nan
df.loc[df.sample(5, random_state=3).index, "glucose"] = [400, 450, 500, 380, 420]
df.to_csv("sample_dirty.csv", index=False)
print("sample_dirty.csv created — 500 rows, 15% missing, outliers, 90/10 imbalance")
