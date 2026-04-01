import pandas as pd
import io
import chardet
from fastapi import UploadFile


async def parse_csv(file: UploadFile) -> pd.DataFrame:
    raw = await file.read()

    # Detect encoding
    detected = chardet.detect(raw)
    encoding = detected.get("encoding") or "utf-8"

    content = raw.decode(encoding, errors="replace")

    # Sniff delimiter
    first_line = content.split("\n")[0]
    delimiter = ","
    for sep in [",", "\t", ";", "|"]:
        if sep in first_line:
            delimiter = sep
            break

    df = pd.read_csv(io.StringIO(content), sep=delimiter, low_memory=False)

    # Strip whitespace from column names
    df.columns = [str(c).strip() for c in df.columns]

    # Drop fully empty rows/cols
    df = df.dropna(how="all").dropna(axis=1, how="all")

    return df
