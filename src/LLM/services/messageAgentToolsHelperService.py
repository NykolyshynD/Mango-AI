import json
import re
import os
from utilities.designSpecification import classic_design_specification


def clean_llm_output(text: str) -> str:
    if not text:
        return ""

    text = text.strip()

    text = re.sub(r"```json", "", text)
    text = re.sub(r"```", "", text)

    return text.strip()


def extract_json_safe(text: str):
    text = clean_llm_output(text)

    try:
        return json.loads(text)
    except:
        pass

    match = re.search(r'\{.*\}', text, re.DOTALL)
    if match:
        json_str = match.group(0)
        try:
            return json.loads(json_str)
        except:
            pass

    raise ValueError("Invalid JSON from LLM")


def call_with_retry(agent, input_data, retries=3, agent_name="agent"):
    last_error = None

    for attempt in range(retries):
        try:
            response = agent.call(input_data)
            parsed = extract_json_safe(response)
            return parsed

        except Exception as e:
            last_error = e
            print(f"[WARN] {agent_name} failed attempt {attempt+1}: {e}")

    raise ValueError(f"{agent_name} failed after {retries} attempts: {last_error}")



def create_classic_document_templete(
        user_message,
        user_to_instruction_agent,
        content_generator_agent,
        imageSearcherAgent,
        renderAgent):
    base_dir = os.path.expanduser("~/Desktop/Mango-AI-Documents")
    os.makedirs(base_dir, exist_ok=True)
    instruction = user_to_instruction_agent.call(user_message)

    data = call_with_retry(
        content_generator_agent,
        instruction,
        retries=1,
        agent_name="content_generator_agent"
    )

    topic = data.get("topic", "document")
    content = data.get("content", [])
    images = imageSearcherAgent.call(content)
    content_templete_html = create_html_content_template(content=content, images=images)
    design_specification = classic_design_specification(topic=topic)
    html = renderAgent.call(design_specification, content_templete_html)
    file_path = os.path.join(base_dir, f"{topic}.pdf")

    return {
        "topic": topic,
        "html": html,
        "path": file_path,
        "content": json.dumps(content),
    }


def create_document_with_user_styles_templete(
        user_prompt_for_create_document, 
        user_to_instruction_agent, 
        content_generator_agent, 
        imageSearcherAgent,
        user_styles_description,
        htmlStyleAgent,
        renderAgent
        ):
    base_dir = os.path.expanduser("~/Desktop/Mango-AI-Documents")
    os.makedirs(base_dir, exist_ok=True)

    instruction = user_to_instruction_agent.call(f"create a document about {user_prompt_for_create_document}")
    data = call_with_retry(
        content_generator_agent,
        instruction,
        retries=1,
        agent_name="content_generator_agent"
    )

    topic = data.get("topic", "document")
    content = data.get("content", [])
    images = imageSearcherAgent.call(content)

    content_templete_html = create_html_content_template(content=content, images=images)
    design_specification = htmlStyleAgent.call(content_templete_html, user_styles_description)
    final_html = renderAgent.call(design_specification, content_templete_html)
    file_path = os.path.join(base_dir, f"{topic}.pdf")

    return {
        "html": final_html,
        "topic": topic,
        "filePath": file_path,
        "content": json.dumps(content),
        "styleTemplete": design_specification
    }



def create_html_content_template(content, images):
    if not content:
        raise SystemError("content is empty")

    image_list = images.get("images", []) if isinstance(images, dict) else images

    pages = []

    for i, el in enumerate(content):
        img = image_list[i % len(image_list)] if image_list else None

        image_block = ""
        if img:
            image_block = f"""
            <figure class="image-card">
                <img src="{img.get('image', '')}" alt="{img.get('title', '')}">
            </figure>
            """

        title = el.get("title", "")
        text = el.get("content") or el.get("text") or ""

        pages.append(f"""
        <section class="page">
            <div class="page-shell">

                <div class="content-card">
                    <h1>{title}</h1>
                    <div class="body-text">
                        {text}
                    </div>
                </div>

                {image_block}

            </div>
        </section>
        """)

    return f"""
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
</head>
<body>
    <main>
        {''.join(pages)}
    </main>
</body>
</html>
"""
