from pydantic import BaseModel
from typing import Any

class UserRequest(BaseModel):
    user_id: str
    username: str
    email: str
    user_message: str

class ExplanetionAgentReques(BaseModel):
    user_message: str
    content: str

class CreateDocumentByUsingUserTemplete(BaseModel):
    user_id: str
    email: str
    user_message: str
    design_templete: str

class CreateDesignTemplate(BaseModel):
    user_prompt: str