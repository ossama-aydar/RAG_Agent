package com.aiagentrag.ai;

import org.springframework.ai.tool.annotation.Tool;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * Bibliothèque d'outils (Function Calling) que l'IA peut utiliser.
 * Ces méthodes permettent à l'IA d'interagir avec le système ou de réaliser des calculs.
 */
@Component
public class AiTools {

    /**
     * Retourne la date et l'heure actuelles formatées.
     * Utile lorsque l'utilisateur demande "quelle heure est-il ?" ou "quel jour sommes-nous ?".
     */
    @Tool(description = "Retourne la date et l'heure actuelles au format complet.")
    public String getCurrentDateTime() {
        return LocalDateTime.now()
                .format(DateTimeFormatter.ofPattern("EEEE dd MMMM yyyy, HH:mm"));
    }

    /**
     * Compte le nombre de mots dans un texte donné.
     * @param text Le texte à analyser.
     * @return Le nombre de mots.
     */
    @Tool(description = "Compte le nombre de mots dans un texte spécifié.")
    public int countWords(String text) {
        if (text == null || text.isBlank()) return 0;
        return text.trim().split("\\s+").length;
    }
}
