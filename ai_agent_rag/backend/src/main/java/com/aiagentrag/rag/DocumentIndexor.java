package com.aiagentrag.rag;

import org.springframework.ai.document.Document;
import org.springframework.ai.reader.tika.TikaDocumentReader;
import org.springframework.ai.transformer.splitter.TextSplitter;
import org.springframework.ai.transformer.splitter.TokenTextSplitter;
import org.springframework.ai.vectorstore.SimpleVectorStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.nio.file.Path;
import java.util.List;

/**
 * Composant responsable de l'indexation des documents téléchargés.
 * Il extrait le texte des fichiers, le découpe en segments (chunks) et les stocke dans le Vector Store.
 */
@Component
public class DocumentIndexor {

    // Nom du fichier de stockage du vector store
    @Value("${app.store.filename:store.json}")
    private String filestore;

    @Autowired
    private SimpleVectorStore vectorStore;

    /**
     * Charge et indexe un fichier multimédia (PDF, Word, etc.).
     * @param file Le fichier envoyé par l'utilisateur.
     * @throws Exception Si une erreur survient lors de la lecture ou de l'indexation.
     */
    public void loadFile(MultipartFile file) throws Exception {
        // Chemin vers le dossier de stockage des vecteurs
        Path path = Path.of("src", "main", "resources", "store");
        File storeFile = new File(path.toFile(), filestore);

        // 1. Charger le store existant s'il existe pour éviter de perdre les données précédentes
        if (storeFile.exists()) {
            vectorStore.load(storeFile);
        }

        // 2. Traitement du nouveau document avec Tika pour une compatibilité maximale
        TikaDocumentReader tikaReader = new TikaDocumentReader(file.getResource());
        List<Document> documents = tikaReader.get();

        // 3. Découpage du texte en segments (chunks) pour une recherche sémantique efficace
        TextSplitter textSplitter = new TokenTextSplitter();
        List<Document> chunks = textSplitter.apply(documents);
        
        // Ajout des segments au vector store
        vectorStore.add(chunks);

        // 4. Sauvegarde physique du store mis à jour
        path.toFile().mkdirs();
        vectorStore.save(storeFile);
    }
}
