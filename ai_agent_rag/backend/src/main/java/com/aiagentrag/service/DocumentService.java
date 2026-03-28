package com.aiagentrag.service;

import com.aiagentrag.rag.DocumentIndexor;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

/**
 * Service gérant les opérations liées aux documents.
 * Principalement responsable du téléchargement et de l'indexation initiale pour le RAG.
 */
@Service
@RequiredArgsConstructor
public class DocumentService {

    private final DocumentIndexor documentIndexor;

    /**
     * Télécharge un document et l'envoie à l'indexeur pour traitement.
     * @param file Le fichier à indexer.
     * @return Message de succès.
     * @throws IOException Si une erreur survient lors du traitement du fichier.
     */
    public String uploadDocument(MultipartFile file) throws IOException {
        try {
            documentIndexor.loadFile(file);
            return "Le fichier " + file.getOriginalFilename() + " a été indexé avec succès !";
        } catch (Exception e) {
            throw new IOException("Erreur lors de l'indexation : " + e.getMessage());
        }
    }
}
