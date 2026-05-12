import type { User } from "../../models/entities.ts";
const LLM_URL = process.env.LLM_URL || "http://127.0.0.1:8000";

export class AgentApiService {

    async callExplanationAgent(userMessage: string, content: string) {
        const response = await fetch("http://127.0.0.1:8000/mango-ai/agents/server/call/system-agent/explanation-agent", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                user_message: userMessage,
                content: content
            })
        });

        const data = await response.json();
        return data;
    }

    async callMessageAgent(user: User, message: string) {
            const response = await fetch(`${LLM_URL}/mango-ai/agents/server/call`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    user_id: user.id,
                    username: user.username,
                    email: user.email,
                    user_message: message
                })
            });
    
            const data = await response.json();
    
            if (!response.ok) {
                throw new Error(
                    typeof data.detail === "string"
                        ? data.detail
                        : JSON.stringify(data)
                );
            }
    
            return data;
        }

    async createDocumentByUsingDesignSpecification(user: User, message: string, design_templete: string) {
        const response = await fetch(`${LLM_URL}/mango-ai/agents/server/document/create-by-using-templete`, {
            method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    user_id: user.id,
                    email: user.email,
                    user_message: message,
                    design_templete: design_templete
                })
        })

        const data = await response.json();
        return data
    }

    async createDesignSpecification(userPrompt: string) {
        const response = await fetch(`${LLM_URL}/mango-ai/agents/server/document/create/template`, {
            method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    user_prompt: userPrompt
                })
        })

        const data = await response.json();
        return data
    }

}