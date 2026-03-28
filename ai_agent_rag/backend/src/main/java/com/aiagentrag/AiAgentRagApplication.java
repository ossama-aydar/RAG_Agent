package com.aiagentrag;

import org.springframework.ai.embedding.EmbeddingModel;
import org.springframework.ai.mistralai.MistralAiChatModel;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.vectorstore.SimpleVectorStore;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.io.File;

/**
 * Classe principale de l'application Spring Boot.
 * Configure les beans d'IA, le Vector Store pour le RAG et les paramètres CORS.
 */
@SpringBootApplication
public class AiAgentRagApplication implements WebMvcConfigurer {

    public static void main(String[] args) {
        SpringApplication.run(AiAgentRagApplication.class, args);
    }

    /**
     * Configuration du SimpleVectorStore pour la recherche sémantique.
     * Tente de charger un magasin existant depuis le système de fichiers.
     */
    @Bean
    @Primary
    public SimpleVectorStore simpleVectorStore(
            @Qualifier("mistralAiEmbeddingModel") EmbeddingModel embeddingModel) {
        SimpleVectorStore store = SimpleVectorStore.builder(embeddingModel).build();
        File file = new File("src/main/resources/store/store.json");
        
        if (file.exists()) {
            System.out.println("LOG - Chargement du vector store existant depuis : " + file.getAbsolutePath());
            store.load(file);
        }
        return store;
    }

    /**
     * Bean générique pour le VectorStore afin de permettre l'injection de dépendances flexible.
     */
    @Bean
    public org.springframework.ai.vectorstore.VectorStore vectorStore(
            SimpleVectorStore simpleVectorStore) {
        return simpleVectorStore;
    }

    /**
     * Client ChatClient configuré avec le modèle Mistral AI.
     * Utilisé par les services pour interagir avec les modèles de langage.
     */
    @Bean("mistralClient")
    public ChatClient mistralChatClient(MistralAiChatModel mistralModel) {
        return ChatClient.builder(mistralModel).build();
    }

    /**
     * Configuration globale de CORS pour autoriser les requêtes du frontend Angular (port 4200 par défaut).
     */
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins("http://localhost:4200")
                .allowedMethods("GET", "POST", "DELETE", "OPTIONS")
                .allowedHeaders("*");
    }
}
