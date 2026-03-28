package com.aiagentrag.repository;

import com.aiagentrag.model.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Interface Repository pour l'accès aux messages de chat stockés en base de données.
 * Utilise Spring Data JPA pour la persistance.
 */
@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    /**
     * Récupère l'historique des messages pour une session donnée, trié par date de création.
     * @param sessionId L'identifiant de la session.
     * @return Une liste de messages de chat.
     */
    List<ChatMessage> findBySessionIdOrderByCreatedAtAsc(String sessionId);

    /**
     * Supprime tout l'historique d'une session donnée.
     * @param sessionId L'identifiant de la session à effacer.
     */
    void deleteBySessionId(String sessionId);
}
