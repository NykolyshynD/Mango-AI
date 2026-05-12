import pytest

from LLM.agents.htmlStyleAgent import HtmlStyleAgent


def test_clean_json_response_removes_markdown_block():
    agent = object.__new__(HtmlStyleAgent)

    raw = """```json
{
  "design_specification": {
    "style_direction": "nature"
  }
}
```"""

    result = agent.clean_json_response(raw)

    assert result.startswith("{")
    assert result.endswith("}")
    assert "design_specification" in result


def test_clean_json_response_extracts_json_from_text():
    agent = object.__new__(HtmlStyleAgent)

    raw = 'Here is the JSON: {"style": "modern"}'

    result = agent.clean_json_response(raw)

    assert result == '{"style": "modern"}'


def test_clean_json_response_raises_if_no_json():
    agent = object.__new__(HtmlStyleAgent)

    with pytest.raises(ValueError):
        agent.clean_json_response("no json here")