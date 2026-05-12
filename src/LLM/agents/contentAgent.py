import os
import dotenv
from langchain_groq import ChatGroq
dotenv.load_dotenv()
from prompts.contentAgentPrompt import CONTENT_AGENT_PROMPT

class ContentAgent:
    def __init__(self):
        self.llm = ChatGroq(
            api_key=os.getenv("GROQ_API_KEY"),
            model="openai/gpt-oss-safeguard-20b",
            temperature=0.0,
            max_tokens=5000
        )

    def call(self, user_request):
        response = self.llm.invoke([
            ("system", CONTENT_AGENT_PROMPT),
            ("user", user_request)
        ])

        return response.content
    