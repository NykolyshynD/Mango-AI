import os
import dotenv
from langchain_groq import ChatGroq
from langgraph.prebuilt import create_react_agent
dotenv.load_dotenv()
from prompts.userMessageToInstruction import USER_MESSAGE_TO_INSTRUCTION_AGENT_PROMPT

class UserMessageToInstruction:
    def __init__(self):
        self.llm = ChatGroq(
            api_key=os.getenv("GROQ_API_KEY"),
            model="llama-3.1-8b-instant"
        )

        self.agent = create_react_agent(
            model=self.llm,
            tools=[],
            prompt=USER_MESSAGE_TO_INSTRUCTION_AGENT_PROMPT
        )

    def call(self, user_request):
        result = self.agent.invoke({
            "messages": [
                ("system", f"""Convert this user request into a clear, structured, unambiguous instruction for another AI system.
            User Request: {user_request}""")
            ]
        })
        return result["messages"][-1].content