from langchain_groq import ChatGroq
import os
import dotenv

from prompts.explanationAgentPrompt import EXPLANATION_AGENT_PROMPT

dotenv.load_dotenv()


class ExplanationAgent:
    def __init__(self):
        self.llm = ChatGroq(
            api_key=os.getenv("GROQ_API_KEY"),
            model="openai/gpt-oss-120b",
            temperature=0.0,
            max_tokens=2000
        )

    def call(self, user_message: str, docs: str) -> str:
        user_prompt = f"""
USER QUESTION:
{user_message}

DOCUMENT CONTEXT:
{docs}
"""

        response = self.llm.invoke([
            ("system", EXPLANATION_AGENT_PROMPT),
            ("user", user_prompt)
        ])

        return response.content