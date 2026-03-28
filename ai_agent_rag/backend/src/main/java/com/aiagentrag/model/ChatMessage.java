package com.aiagentrag.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * Entité représentant un message de chat dans la base de données.
 * Stocke la question de l'utilisateur, la réponse de l'IA et les métadonnées de la session.
 */
@Entity
@Table(name = "chat_messages")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChatMessage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // La question posée par l'utilisateur
    @Column(columnDefinition = "TEXT")
    private String question;

    // La réponse générée par l'IA
    @Column(columnDefinition = "TEXT")
    private String answer;

    // Le modèle IA utilisé (ex: mistral, gpt-4)
    private String model;

    // Identifiant unique de la session de conversation
    private String sessionId;

    // Date et heure de création du message
    private LocalDateTime createdAt;
}
