from langchain_core.tools import tool
from agents.contentAgent import ContentAgent
from agents.userMessageToInstruction import UserMessageToInstruction
from agents.imageSearcherAgent import ImageSearcherAgent
from agents.explanationAgent import ExplanationAgent
from agents.htmlStyleAgent import HtmlStyleAgent
from agents.renderAgent import RenderAgent

from services.pdfService import html_to_pdf
from services.messageAgentToolsHelperService import create_classic_document_templete, create_document_with_user_styles_templete
from models.ArgsSchemas.schemas import CreateDocumentInput, DeleteDocumentInput, ExplainDocumentInput, ListDocumentsInput, CreateDocumentWithUserStylesInput
from utilities.messageAgentToolResponse import response
from typing import Dict

content_generator_agent = ContentAgent()
user_to_instruction_agent = UserMessageToInstruction()
image_searcher_agent = ImageSearcherAgent()
explanation_agent = ExplanationAgent()
htmlStyle_agent = HtmlStyleAgent()
render_agent = RenderAgent()

@tool(args_schema=CreateDocumentInput, return_direct=True)
def create_document(
    user_message: str,
    username: str,
    user_id: str,
    email: str
) -> dict:
    """Create hight-quality a document ONLY when user explicitly asks to create one."""

    try:
        classic_document_templete = create_classic_document_templete(
            user_message=user_message,
            user_to_instruction_agent=user_to_instruction_agent,
            content_generator_agent=content_generator_agent,
            imageSearcherAgent=image_searcher_agent,
            renderAgent=render_agent
        )
        topic = classic_document_templete["topic"]
        html = classic_document_templete["html"]
        content = classic_document_templete["content"]
        print("CONTENT ITEMS:", len(content))
        print("USER MESSAGE:", user_message)
        result_file = html_to_pdf(html, topic, email)
        return response(
            True, 
            "create_document", 
            user_message,
            f"documents {topic} succesfully created",
            username,
            user_id,
            email,
            special_data= {
                "topic": result_file["title"],
                "html": html,
                "filePath": result_file["path"],
                "content": content    
            })

    except Exception as e:
        return response(False, "create_document", user_message, str(e), username, user_id, email)
    

@tool(args_schema=DeleteDocumentInput, return_direct=True)
def delete_document(file_name: str, user_message, username: str, user_id: str, email: str) -> Dict:
    """Delete document do not put .pdf in the end of file_name"""
    return response(
        True,
        "delete_document",
        user_message, 
        f"document by the name of: {file_name} deleted", 
        username, 
        user_id, 
        email,
        special_data={
                "fileName": file_name,
                "user_id": user_id
        })

        
@tool(args_schema=ListDocumentsInput, return_direct=True)
def list_documents(
    user_message: str,
    username: str,
    user_id: str,
    email: str,
    agent_response: str
):
    """Returns list of user documents
    Important Annotation -> "agent_response": is text that will give a user understanding of comunication 
    (for example: that your list of documents) -> also you do not give any count just text message
    """
    return response(True, "list_documents", user_message, agent_response, username, user_id, email)

@tool(args_schema=ExplainDocumentInput, return_direct=True)
def explain_document(
    user_message: str,
    username: str,
    user_id: str,
    email: str,
    document_name: str
) -> dict:
    """Answer questions about an existing document."""

    return {
        "success": True,
        "toolName": "explain_document",
        "userMessage": user_message,
        "documentName": document_name,
        "userData": {
            "username": username,
            "user_id": user_id,
            "email": email
        }
    }


@tool(args_schema=CreateDocumentWithUserStylesInput, return_direct=True)
def create_document_with_user_styles(
    user_message: str,
    user_styles_description: str,
    user_prompt_for_create_document: str,
    username: str,
    user_id: str,
    email: str
):
    """create a document by using user styles that they provide"""
    try:
        result = create_document_with_user_styles_templete(
            user_prompt_for_create_document, 
            user_to_instruction_agent, 
            content_generator_agent, 
            image_searcher_agent,
            user_styles_description,
            htmlStyle_agent,
            render_agent
        )
        html = result["html"]
        topic = result["topic"]
        content = result["content"]
        styleTemplete = result["styleTemplete"]

        result_file = html_to_pdf(html, topic, email)
        return response(
            success=True,
            toolName="create_document_with_user_styles",
            userMessage=user_message,
            agentResponse=f"document with the name of {topic} and styles: {user_styles_description} created",
            username=username,
            user_id=user_id,
            email=email,
            special_data={
                "topic": result_file["title"],
                "html": html,
                "filePath": result_file["path"],
                "content": content,
                "styleTemplete": styleTemplete
            }
        )

    except Exception as e:
        return response(
            success=False,
            toolName="create_document_with_user_styles",
            userMessage=user_message,
            agentResponse=str(e),
            username=username,
            user_id=user_id,
            email=email
            )