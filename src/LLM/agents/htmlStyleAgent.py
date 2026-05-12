import os
import json
import re
from langchain_groq import ChatGroq
from langgraph.prebuilt import create_react_agent
from prompts.htmlStyleAgentPrompt import HTML_STYLE_AGENT_PROMPT


class HtmlStyleAgent:
    def __init__(self):
        self.llm = ChatGroq(
            api_key=os.getenv("GROQ_API_KEY"),
            model="meta-llama/llama-4-scout-17b-16e-instruct",
            temperature=0.1,
            max_tokens=4000
        )

        self.agent = create_react_agent(
            model=self.llm,
            tools=[],
            prompt=HTML_STYLE_AGENT_PROMPT
        )

    def clean_json_response(self, raw_response: str) -> str:
        """
        Removes markdown code fences like:
        ```json
        {...}
        ```
        or
        ```
        {...}
        ```
        """

        if not raw_response:
            raise ValueError("AI response is empty")

        cleaned = raw_response.strip()

        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.IGNORECASE)
        cleaned = re.sub(r"\s*```$", "", cleaned)

        start = cleaned.find("{")
        end = cleaned.rfind("}")

        if start == -1 or end == -1:
            raise ValueError(f"No JSON object found in AI response: {raw_response}")

        return cleaned[start:end + 1].strip()

    def call(self, html, user_message):
        payload = {
            "user_message": user_message,
            "html": html
        }

        result = self.agent.invoke({
            "messages": [
                ("user", json.dumps(payload, ensure_ascii=False))
            ]
        })

        ai_response = result["messages"][-1].content

        cleaned_response = self.clean_json_response(ai_response)

        try:
            design_specification = json.loads(cleaned_response)
        except json.JSONDecodeError as e:
            raise ValueError(f"Invalid JSON from HtmlStyleAgent: {cleaned_response}") from e

        return design_specification