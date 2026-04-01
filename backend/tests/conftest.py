import pytest
import pandas as pd
import numpy as np


@pytest.fixture
def clean_df():
    np.random.seed(42)
    return pd.DataFrame({
        "age": np.random.randint(20, 80, 200).astype(float),
        "bmi": np.random.normal(25, 5, 200),
        "glucose": np.random.normal(100, 25, 200),
        "blood_pressure": np.random.normal(80, 10, 200),
        "outcome": np.random.choice([0, 1], 200, p=[0.8, 0.2]),
    })


@pytest.fixture
def dirty_df(clean_df):
    df = clean_df.copy()
    df.loc[df.sample(frac=0.15, random_state=1).index, "bmi"] = np.nan
    df.loc[df.sample(frac=0.10, random_state=2).index, "glucose"] = np.nan
    df.loc[df.sample(3, random_state=3).index, "glucose"] = [500, 450, 480]
    return df
