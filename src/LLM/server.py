from fastapi import FastAPI, HTTPException
from models.RequestModels.userRequest import UserRequest, ExplanetionAgentReques, CreateDocumentByUsingUserTemplete, CreateDesignTemplate
from agents.messageAgent import MessageAgent
from agents.explanationAgent import ExplanationAgent
from services.serverOperationService import create_document_by_using_user_templete_func, create_design_specification_func

app = FastAPI()
message_agent = MessageAgent()
explanation_agent = ExplanationAgent()

@app.post("/mango-ai/agents/server/call")
def call(req: UserRequest):
    try:
        return message_agent.call(req.user_message, req.username, req.user_id, req.email)
    except Exception as e:
        raise HTTPException(400, detail=str(e))

@app.post("/mango-ai/agents/server/call/system-agent/explanation-agent")
def call_explanation_agent(req: ExplanetionAgentReques):
    try:
        return explanation_agent.call(
            user_message=req.user_message,
            docs=req.content
        )
    except Exception as e:
        raise HTTPException(400, detail=str(e))

@app.post("/mango-ai/agents/server/document/create-by-using-templete")
def create_document_by_using_user_templete(req: CreateDocumentByUsingUserTemplete):
    try:
        return create_document_by_using_user_templete_func(req=req)
    except Exception as e:
        raise HTTPException(400, detail=str(e))
    

@app.post("/mango-ai/agents/server/document/create/template")
def create_design_specification(req: CreateDesignTemplate):
    try:
        return create_design_specification_func(req=req)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
    