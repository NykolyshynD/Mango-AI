import os
import json
from langchain_groq import ChatGroq
from langchain_core.messages import SystemMessage, HumanMessage
from prompts.renderAgentPrompt import RENDER_AGENT_PROMPT


class RenderAgent:
    def __init__(self):
        self.llm = ChatGroq(
            api_key=os.getenv("GROQ_API_KEY"),
            model="meta-llama/llama-4-scout-17b-16e-instruct",
            temperature=0.0,
            max_tokens=8000,
        )

    def call(self, design_specification, html):
        payload = {
            "design_specification": design_specification,
            "html": html,
        }

        messages = [
            SystemMessage(content=RENDER_AGENT_PROMPT),
            HumanMessage(content=json.dumps(payload, ensure_ascii=False)),
        ]

        result = self.llm.invoke(messages)

        return self.clean_css(result.content)

    def clean_css(self, final_product: str) -> str:
        final_product = final_product.strip()

        if "```html" in final_product:
            final_product = final_product.split("```html", 1)[1].split("```", 1)[0].strip()
        elif "```" in final_product:
            final_product = final_product.split("```", 1)[1].split("```", 1)[0].strip()

        return final_product