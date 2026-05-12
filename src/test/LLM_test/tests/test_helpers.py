import pytest

from LLM.services.messageAgentToolsHelperService import (
    clean_llm_output,
    extract_json_safe,
    create_html_content_template,
    call_with_retry,
)


def test_clean_llm_output_removes_markdown_json_block():
    raw = """```json
{"topic": "Canada"}
```"""

    result = clean_llm_output(raw)

    assert result == '{"topic": "Canada"}'


def test_extract_json_safe_from_clean_json():
    raw = '{"topic": "Canada", "content": []}'

    result = extract_json_safe(raw)

    assert result["topic"] == "Canada"
    assert result["content"] == []


def test_extract_json_safe_from_text_with_json_inside():
    raw = 'Here is result: {"topic": "Canada", "content": []} thanks'

    result = extract_json_safe(raw)

    assert result["topic"] == "Canada"


def test_extract_json_safe_raises_on_invalid_json():
    with pytest.raises(ValueError):
        extract_json_safe("not json")


def test_create_html_content_template_generates_one_page_per_content_item():
    content = [
        {"title": "Page 1", "content": "Text 1"},
        {"title": "Page 2", "content": "Text 2"},
    ]

    images = {
        "images": [
            {"title": "Image 1", "image": "https://example.com/1.jpg"},
            {"title": "Image 2", "image": "https://example.com/2.jpg"},
        ]
    }

    html = create_html_content_template(content, images)

    assert html.count('<section class="page">') == 2
    assert "Page 1" in html
    assert "Page 2" in html
    assert "https://example.com/1.jpg" in html


def test_create_html_content_template_raises_if_content_empty():
    with pytest.raises(SystemError):
        create_html_content_template([], {"images": []})


class FakeAgent:
    def __init__(self):
        self.calls = 0

    def call(self, input_data):
        self.calls += 1
        if self.calls < 2:
            raise ValueError("temporary error")
        return '{"topic": "Success", "content": []}'


def test_call_with_retry_retries_and_returns_parsed_json():
    agent = FakeAgent()

    result = call_with_retry(agent, "test", retries=3)

    assert result["topic"] == "Success"
    assert agent.calls == 2