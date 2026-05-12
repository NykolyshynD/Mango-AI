from pydantic import BaseModel, Field

class CreateDocumentInput(BaseModel):
    user_message: str = Field("everything information about the creating of document")
    username: str
    user_id: str
    email: str

class CreateDocumentWithUserStylesInput(BaseModel):
    user_message: str
    user_styles_description: str = Field (description="everything about the user preferences in style")
    user_prompt_for_create_document: str = Field(description="everything before description of styles")
    username: str
    user_id: str
    email: str

class DeleteDocumentInput(BaseModel):
    file_name: str
    user_message: str
    username: str
    user_id: str
    email: str


class ExplainDocumentInput(BaseModel):
    user_message: str = Field(description="The user's question about the document")
    username: str = Field(description="Username of the authenticated user")
    user_id: str = Field(description="ID of the authenticated user")
    email: str = Field(description="Email of the authenticated user")
    document_name: str = Field(description="Exact name of the document to explain")

class ListDocumentsInput(BaseModel):
    user_message: str
    username: str
    user_id: str
    email: str
    agent_response: str