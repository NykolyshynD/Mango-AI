import os
import dotenv
import json
import requests
import re
dotenv.load_dotenv()
PEXELS_KEY = os.getenv("PEXELS_KEY")

def fetch_image(query):
    r = requests.get(
        "https://api.pexels.com/v1/search",
        headers={"Authorization": PEXELS_KEY},
        params={"query": query, "per_page": 1}
    )

    data = r.json()

    if data.get("photos"):
        return data["photos"][0]["src"]["original"]

    return "https://picsum.photos/1200/600"


def extract_json(text):
    match = re.search(r"\{.*\}", text, re.DOTALL)
    if not match:
        raise ValueError("No JSON found in LLM output")
    return json.loads(match.group())



def process_ai_queries(ai_output):
    if isinstance(ai_output, str):
        ai_output = extract_json(ai_output)

    result = []

    for item in ai_output["queries"]:
        title = item["title"]
        query = item["query"]

        image_url = fetch_image(query)

        result.append({
            "title": title,
            "image": image_url
        })

    return {"images": result}