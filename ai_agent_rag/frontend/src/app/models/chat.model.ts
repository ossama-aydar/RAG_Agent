export interface ChatMessage {
    id?: number;
    question: string;
    answer: string;
    responses?: string[];
    currentIndex?: number;
    model: string;
    sessionId: string;
    createdAt?: Date;
    isUser?: boolean; // To distinguish in UI
}

export interface ChatRequest {
    question: string;
    sessionId: string;
}

export interface ChatResponse {
    answer: string;
}

export interface UploadResponse {
    message?: string;
    error?: string;
}
