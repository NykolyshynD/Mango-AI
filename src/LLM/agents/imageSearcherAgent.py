import os
import dotenv
import json
from langchain_groq import ChatGroq
from langgraph.prebuilt import create_react_agent
from prompts.imageSearcherAgentPrompt import IMAGE_SEARCH_AGENT_PROMPT
from services.imageAPIservice import process_ai_queries
dotenv.load_dotenv()
PEXELS_KEY = os.getenv("PEXELS_KEY")


class ImageSearcherAgent:
    def __init__(self):
        self.llm = ChatGroq(
            api_key=os.getenv("GROQ_API_KEY"),
            model="openai/gpt-oss-safeguard-20b",
            temperature=0.3
        )

        self.agent = create_react_agent(
            model=self.llm,
            tools=[],
            prompt=IMAGE_SEARCH_AGENT_PROMPT
        )

    def call(self, user_text):

        if isinstance(user_text, (list, dict)):
            user_text = json.dumps(user_text, ensure_ascii=False)

        result = self.agent.invoke({
            "messages": [
                ("user", user_text)
            ]
        })

        ai_response = result["messages"][-1].content

        final_images = process_ai_queries(ai_response)
        return final_images
