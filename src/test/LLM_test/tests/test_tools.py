import LLM.tools.messageAgentTools as messageAgentTools

def test_delete_document_returns_expected_response():
    result = messageAgentTools.delete_document.invoke({
        "file_name": "Canada",
        "user_message": "delete Canada",
        "username": "Danilo",
        "user_id": "user-1",
        "email": "test@gmail.com"
    })

    assert result["success"] is True
    assert result["toolName"] == "delete_document"
    assert result["userData"]["user_id"] == "user-1"
    assert result["specialData"]["fileName"] == "Canada"


def test_list_documents_returns_expected_response():
    result = messageAgentTools.list_documents.invoke({
        "user_message": "show my documents",
        "username": "Danilo",
        "user_id": "user-1",
        "email": "test@gmail.com",
        "agent_response": "Here is your list of documents"
    })

    assert result["success"] is True
    assert result["toolName"] == "list_documents"
    assert result["agentResponse"] == "Here is your list of documents"


def test_explain_document_returns_document_name():
    result = messageAgentTools.explain_document.invoke({
        "user_message": "explain Canada",
        "username": "Danilo",
        "user_id": "user-1",
        "email": "test@gmail.com",
        "document_name": "Canada"
    })

    assert result["success"] is True
    assert result["toolName"] == "explain_document"
    assert result["documentName"] == "Canada"