package com.aiagentrag.controller;

import com.aiagentrag.service.DocumentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

/**
 * Contrôleur gérant le téléchargement et la gestion des documents.
 * Permet d'alimenter la base de connaissances de l'IA via le RAG.
 */
@RestController
@RequestMapping("/api/docs")
@RequiredArgsConstructor
@CrossOrigin("*")
public class DocumentController {

    private final DocumentService documentService;

    /**
     * Point de terminaison pour uploader un fichier.
     * @param file Le fichier à uploader.
     * @return Réponse JSON confirmant l'indexation ou signalant une erreur.
     */
    @PostMapping("/upload")
    public ResponseEntity<Map<String, String>> upload(
            @RequestParam("file") MultipartFile file) {
        try {
            String result = documentService.uploadDocument(file);
            return ResponseEntity.ok(Map.of("message", result));
        } catch (IOException e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("error", "Erreur lors du chargement : " + e.getMessage()));
        }
    }
}
