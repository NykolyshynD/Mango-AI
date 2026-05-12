def response(
        success: bool, 
        toolName: str,
        userMessage: str, 
        agentResponse: str, 
        username: str, 
        user_id: str, 
        email: str, 
        special_data: dict = None):
    return {
        "success": success,
            "toolName": toolName,
            "userMessage": userMessage,
            "agentResponse": agentResponse,
            "userData": {
                "username": username,
                "user_id": user_id,
                "email": email
            },
            "specialData": special_data
    }