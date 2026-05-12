import os
import dotenv
import json

from langchain_groq import ChatGroq
from langgraph.prebuilt import create_react_agent
from langgraph.checkpoint.memory import InMemorySaver

from prompts.messageAgentPrompt import MESSAGE_AGENT_PROMPT
from tools.messageAgentTools import create_document, delete_document, explain_document, list_documents, create_document_with_user_styles
dotenv.load_dotenv()

class MessageAgent:
    def __init__(self):
        self.llm = ChatGroq(
            api_key=os.getenv("GROQ_API_KEY"),
            model="llama-3.3-70b-versatile",
            temperature=0.0,
            max_tokens=500
        )

        self.memory = InMemorySaver()

        self.agent = create_react_agent(
            model=self.llm,
            tools= [
                create_document,
                delete_document,
                list_documents,
                explain_document,
                create_document_with_user_styles
            ],
            prompt=MESSAGE_AGENT_PROMPT,
            checkpointer=self.memory,
        )

    def call(self, user_message, username, user_id, email):
        result = self.agent.invoke(
        {
            "messages": [
                ("system", f"""
User info:
username: {username}
user_id: {user_id}
email: {email}
"""),
                ("user", user_message),
            ],
        },
        config={
            "configurable": {
                "thread_id": user_id
            }
        }
    )
        content = result["messages"][-1].content
        
        if isinstance(content, str):
            try:
                return json.loads(content)
            except json.JSONDecodeError:
                return {
                    "success": True,
                    "agentResponse": content
                }

        return content