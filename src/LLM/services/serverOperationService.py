from services.messageAgentToolsHelperService import create_html_content_template
from agents.messageAgent import MessageAgent
from agents.explanationAgent import ExplanationAgent
from agents.userMessageToInstruction import UserMessageToInstruction
from agents.contentAgent import ContentAgent
from agents.imageSearcherAgent import ImageSearcherAgent
from agents.renderAgent import RenderAgent
from agents.htmlStyleAgent import HtmlStyleAgent
from services.pdfService import html_to_pdf

import os
import json

from models.RequestModels.userRequest import CreateDocumentByUsingUserTemplete, CreateDesignTemplate

message_agent = MessageAgent()
explanation_agent = ExplanationAgent()
user_message_to_instruction = UserMessageToInstruction()
content_agent = ContentAgent()
image_searcher_agent = ImageSearcherAgent()
render_agent = RenderAgent()
html_style_agent = HtmlStyleAgent()

def create_document_by_using_user_templete_func(req: CreateDocumentByUsingUserTemplete):
    base_dir = os.path.expanduser("~/Desktop/Mango-AI-Documents")
    os.makedirs(base_dir, exist_ok=True)

    instruction = user_message_to_instruction.call(req.user_message)

    genereted_content = content_agent.call(user_request=instruction)

    if isinstance(genereted_content, str):
        genereted_content = json.loads(genereted_content)

    topic = genereted_content["topic"]
    content = genereted_content.get("content")

    if not content:
        raise ValueError("Generated content is empty")

    images = image_searcher_agent.call(content)

    content_templete_html = create_html_content_template(
        content=content,
        images=images
    )

    design_specification = json.loads(req.design_templete)

    if "design_specification" in design_specification:
        design_specification = design_specification["design_specification"]

    final_html = render_agent.call(
        design_specification,
        content_templete_html
    )

    file_path = os.path.join(base_dir, f"{topic}.pdf")
    html_to_pdf(html=final_html, doc_title=topic, email=req.email)
    return {
        "html": final_html,
        "topic": topic,
        "filePath": file_path,
        "content": json.dumps(content, ensure_ascii=False),
        "styleTemplete": design_specification
    }


def create_design_specification_func(req: CreateDesignTemplate):
    instruction = user_message_to_instruction.call(req.user_prompt)

    generated_content = content_agent.call(user_request=instruction)

    if isinstance(generated_content, str):
        generated_content = json.loads(generated_content)
        content = generated_content["content"]
        images = image_searcher_agent.call(content)

        content_template_html = create_html_content_template(
            content=content,
            images=images
        )
        design_specification = html_style_agent.call(
            content_template_html,
            req.user_prompt
        )

    return design_specification