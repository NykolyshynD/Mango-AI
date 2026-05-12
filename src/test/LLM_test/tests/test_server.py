from fastapi.testclient import TestClient
import LLM.server as server


client = TestClient(server.app)


def test_call_agent_endpoint_success(mocker):
    mocker.patch.object(
        server.message_agent,
        "call",
        return_value={
            "success": True,
            "agentResponse": "Document created"
        }
    )

    response = client.post("/mango-ai/agents/server/call", json={
        "user_id": "user-1",
        "username": "Danilo",
        "email": "test@gmail.com",
        "user_message": "create document about Canada"
    })

    assert response.status_code == 200
    data = response.json()

    assert data["success"] is True
    assert data["agentResponse"] == "Document created"


def test_explanation_agent_endpoint_success(mocker):
    mocker.patch.object(
        server.explanation_agent,
        "call",
        return_value="This document is about Canada."
    )

    response = client.post(
        "/mango-ai/agents/server/call/system-agent/explanation-agent",
        json={
            "user_message": "What is this document about?",
            "content": "Canada is a country in North America."
        }
    )

    assert response.status_code == 200
    assert response.json() == "This document is about Canada."