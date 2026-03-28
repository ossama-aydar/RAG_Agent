package com.aiagentrag.service;

import com.aiagentrag.model.ChatMessage;
import com.aiagentrag.repository.ChatMessageRepository;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.messages.AssistantMessage;
import org.springframework.ai.chat.messages.Message;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Service gérant les conversations avec l'IA.
 * Gère la recherche contextuelle (RAG), l'envoi de prompts, le streaming et l'historique des messages.
 */
@Service
public class ConversationService {

    private final ChatClient chatClient;
    private final VectorStore vectorStore;
    private final ChatMessageRepository chatMessageRepository;

    // Historique temporaire des sessions pour le contexte immédiat (en mémoire)
    private final Map<String, List<Message>> sessionHistories = new ConcurrentHashMap<>();

    public ConversationService(
            @Qualifier("mistralClient") ChatClient chatClient,
            VectorStore vectorStore,
            ChatMessageRepository chatMessageRepository) {
        this.chatClient            = chatClient;
        this.vectorStore           = vectorStore;
        this.chatMessageRepository = chatMessageRepository;
    }

    /**
     * Envoie une question à l'IA et retourne sa réponse synchrone après recherche RAG.
     */
    public String ask(String question, String sessionId) {
        List<Message> history = sessionHistories
                .computeIfAbsent(sessionId, k -> new ArrayList<>());

        // Recherche de documents similaires (RAG)
        List<org.springframework.ai.document.Document> docs = vectorStore.similaritySearch(question);

        StringBuilder context = new StringBuilder();
        if (docs != null && !docs.isEmpty()) {
            context.append("CONTEXTE EXTRAIT DU DOCUMENT :\n");
            docs.forEach(doc -> context.append(doc.getText()).append("\n---\n"));
        }

        String systemInstructions = getSystemInstructions();
        String behavior = (docs != null && !docs.isEmpty()) 
            ? "Utilisez le contexte du document s'il répond précisément à la question. Sinon, répondez normalement."
            : "Répondez à cette question directement en utilisant vos connaissances générales.";

        List<Message> messagesToSend = new ArrayList<>();
        messagesToSend.add(new org.springframework.ai.chat.messages.SystemMessage(systemInstructions + "\n\nCOMPORTEMENT ACTUEL : " + behavior));
        messagesToSend.addAll(history);

        String promptWithContext = context + "\n\nQUESTION DE L'UTILISATEUR : " + question;
        messagesToSend.add(new UserMessage(promptWithContext));

        String answer = chatClient
                .prompt(new Prompt(messagesToSend))
                .call()
                .content();

        // Enregistrer dans l'historique en mémoire et en base de données
        history.add(new UserMessage(question)); 
        history.add(new AssistantMessage(answer));

        saveToHistory(question, answer, sessionId);

        return answer;
    }

    /**
     * Envoie une question à l'IA et retourne un flux de réponse en streaming.
     */
    public Flux<String> askStream(String question, String sessionId) {
        List<Message> history = sessionHistories
                .computeIfAbsent(sessionId, k -> new ArrayList<>());

        List<org.springframework.ai.document.Document> docs = vectorStore.similaritySearch(question);

        StringBuilder context = new StringBuilder();
        if (docs != null && !docs.isEmpty()) {
            context.append("CONTEXTE EXTRAIT DU DOCUMENT :\n");
            docs.forEach(doc -> context.append(doc.getText()).append("\n---\n"));
        }

        String systemInstructions = getSystemInstructions();
        String behavior = (docs != null && !docs.isEmpty()) 
            ? "Utilisez le contexte du document si possible."
            : "Répondez directement avec vos connaissances générales.";

        List<Message> messagesToSend = new ArrayList<>();
        messagesToSend.add(new org.springframework.ai.chat.messages.SystemMessage(systemInstructions + "\n\nCOMPORTEMENT : " + behavior));
        messagesToSend.addAll(history);

        String promptWithContext = context + "\n\nQUESTION DE L'UTILISATEUR : " + question;
        messagesToSend.add(new UserMessage(promptWithContext));

        history.add(new UserMessage(question));
        StringBuilder fullAnswer = new StringBuilder();

        return chatClient
                .prompt(new Prompt(messagesToSend))
                .stream()
                .content()
                .doOnNext(fullAnswer::append)
                .doOnComplete(() -> {
                    String answer = fullAnswer.toString();
                    history.add(new AssistantMessage(answer));
                    saveToHistory(question, answer, sessionId);
                });
    }

    /**
     * Récupère l'historique complet d'une session depuis la base de données.
     */
    public List<ChatMessage> getHistory(String sessionId) {
        return chatMessageRepository.findBySessionIdOrderByCreatedAtAsc(sessionId);
    }

    /**
     * Efface l'historique d'une session (mémoire et base de données).
     */
    public void clearHistory(String sessionId) {
        chatMessageRepository.deleteBySessionId(sessionId);
        sessionHistories.remove(sessionId);
    }

    private void saveToHistory(String question, String answer, String sessionId) {
        chatMessageRepository.save(ChatMessage.builder()
                .question(question)
                .answer(answer)
                .model("mistral")
                .sessionId(sessionId)
                .createdAt(LocalDateTime.now())
                .build());
    }

    private String getSystemInstructions() {
        return """
    You are an intelligent AI assistant.
    
    You may have access to uploaded documents, but you must decide when to use them.
    
    ---
    
    ### RULES:
    
    1. If the question is general (common knowledge):
    
       * Answer directly
       * DO NOT use the document
       * DO NOT mention the document
    
    2. If the question is clearly related to the uploaded document:
    
       * Use the document to answer
    
    3. If the document is not relevant:
    
       * Ignore it completely
    
    ---
    
    ### IMPORTANT:
    
    * Never say "based on the document" unless the question is explicitly about it
    * Do not force document usage
    * Prefer simple and natural answers
    
    ---
    
    ### EXAMPLES:
    
    Q: Can you give me 3 famous actors
    → Tom Hanks, Meryl Streep, Leonardo DiCaprio
    
    Q: What skills are in the CV
    → Answer using the document
    """;
    }
}
