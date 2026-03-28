package com.aiagentrag.controller;

import com.aiagentrag.model.ChatMessage;
import com.aiagentrag.service.ConversationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;

import java.util.List;
import java.util.Map;

/**
 * Contrôleur gérant les interactions conversationnelles avec l'IA.
 * Il gère les questions simples, le streaming de réponses et l'historique des chats.
 */
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@CrossOrigin("*")
public class ConversationController {

    private final ConversationService conversationService;

    /**
     * Point de terminaison pour poser une question synchrone.
     * @param body Corps de la requête contenant la 'question' et le 'sessionId'.
     * @return La réponse générée par l'IA.
     */
    @PostMapping("/chat/ask")
    public ResponseEntity<Map<String, String>> ask(
            @RequestBody Map<String, String> body) {

        String question  = body.getOrDefault("question", "").trim();
        String sessionId = body.getOrDefault("sessionId", "default");

        if (question.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "La question ne peut pas être vide"));
        }

        String answer = conversationService.ask(question, sessionId);
        return ResponseEntity.ok(Map.of("answer", answer));
    }

    /**
     * Point de terminaison pour le streaming - retourne un flux SSE (Server-Sent Events).
     * @param body Corps de la requête.
     * @return Flux de caractères représentant la réponse de l'IA au fur et à mesure.
     */
    @PostMapping(value = "/chat/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public Flux<String> stream(
            @RequestBody Map<String, String> body) {

        String question  = body.getOrDefault("question", "").trim();
        String sessionId = body.getOrDefault("sessionId", "default");

        if (question.isEmpty()) {
            return Flux.just("[ERROR] La question ne peut pas être vide");
        }

        return conversationService.askStream(question, sessionId);
    }

    /**
     * Récupère l'historique complet d'une session de conversation.
     * @param sessionId L'identifiant de la session.
     */
    @GetMapping("/history/{sessionId}")
    public ResponseEntity<List<ChatMessage>> history(
            @PathVariable String sessionId) {
        return ResponseEntity.ok(conversationService.getHistory(sessionId));
    }

    /**
     * Supprime tout l'historique d'une session donnée.
     * @param sessionId L'identifiant de la session.
     */
    @DeleteMapping("/history/{sessionId}")
    public ResponseEntity<Map<String, String>> clear(
            @PathVariable String sessionId) {
        conversationService.clearHistory(sessionId);
        return ResponseEntity.ok(Map.of("message", "Conversation effacée avec succès"));
    }
}
