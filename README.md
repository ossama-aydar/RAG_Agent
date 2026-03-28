# 📌 Vocal Agent - AI RAG Chatbot

![Project Status](https://img.shields.io/badge/Status-Active-brightgreen)
![Java Version](https://img.shields.io/badge/Java-21-blue)
![Angular](https://img.shields.io/badge/Angular-Frontend-dd0031)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-Backend-6db33f)

## 📖 Description

This project is a web-based AI conversational agent using **Retrieval-Augmented Generation (RAG)**. It empowers users to seamlessly upload documents and interact with an AI capable of providing precise, context-aware answers based exclusively on the uploaded content.

By combining the robustness of **Spring Boot** and the dynamic nature of **Angular**, coupled with cutting-edge AI models, **Vocal Agent** delivers a production-ready, interactive experience.

### 🛠️ Core Technologies Used:
- **Backend:** Spring Boot (Java 21)
- **Frontend:** Angular
- **AI Models:** Mistral AI & Groq (Llama 3)
- **Database:** H2 (In-memory, easily swappable to MySQL)

---

## 🚀 Features

- **📄 Document Ingestion:** Support for multiple formats including PDF, Word, TXT, and PPTX.
- **🤖 Contextual AI Chatbot:** High-quality responses backed by the RAG architecture.
- **🎤 Voice Input (Speech-to-Text):** Ask questions naturally using voice commands.
- **🔊 Voice Output (Text-to-Speech):** Listen to the AI's responses via accessible audio playback.
- **💬 Chat History:** Persistent conversation memory for continuous interactions.
- **⚡ Fast Semantic Search:** Highly optimized vector embeddings for rapid document retrieval.

---

## 🏗️ Project Structure

The project follows a decoupled client-server architecture:

```text
Vocal-Agent/
├── backend/              # Spring Boot REST API
│   ├── src/main/java     # Java Source Code
│   └── src/main/resources# Properties and configs
│
└── frontend/             # Angular SPA
    ├── src/app           # Components & Services
    └── package.json      # Dependencies
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the Repository

Begin by cloning the repository to your local machine:

```bash
git clone https://github.com/your-username/your-repo.git
cd your-repo
```

### 2️⃣ Backend Setup (Spring Boot)

1. Ensure **Java 21** and Maven are installed.
2. Navigate to the backend directory:
   ```bash
   cd backend
   ```
3. Configure your environment. Open `src/main/resources/application.properties` and add your specific API keys:

   ```properties
   spring.ai.openai.api-key=YOUR_OPENAI_KEY
   spring.ai.mistralai.api-key=YOUR_MISTRAL_KEY
   # Add Groq API keys if applicable
   ```

4. Run the Spring Boot application:
   ```bash
   ./mvnw spring-boot:run
   ```
   > 🌟 *The backend server will start on `http://localhost:8080`*

### 3️⃣ Frontend Setup (Angular)

1. Ensure **Node.js** and **npm** are installed.
2. Navigate to the frontend directory (from the project root):
   ```bash
   cd frontend
   ```
3. Install the required Node dependencies:
   ```bash
   npm install
   ```
4. Start the Angular development server:
   ```bash
   npm run start
   ```
   *or*
   ```bash
   ng serve
   ```
   > 🌟 *The Angular application will launch on `http://localhost:4200`*

---

## 🧠 How to Use

1. Launch both the backend and frontend servers as described above.
2. Open your web browser and navigate to **[http://localhost:4200](http://localhost:4200)**.
3. Click on the upload zone to perform a **Drag & Drop** or select a document (PDF, TXT, etc.).
4. Use the chat interface to type your question or use the **microphone icon** to ask it vocally.
5. The AI will analyze the uploaded document using the RAG pipeline and return a precise, context-aware answer.
6. (Optional) Click the speaker icon to hear the answer vocally.

---

## 🔐 Configuration Details

- **API Keys:** You are required to supply your own provider API keys (Mistral AI, Groq, etc.) to use the AI capabilities. Do not commit these keys to version control.
- **Database Customization:** The application defaults to an **H2 in-memory database** for rapid development. To switch to **MySQL** for production:
  - Update `application.properties` with the MySQL dialect, URL, username, and password.
  - Ensure the MySQL server is running locally or remotely.

---

## 🛠️ Complete Tech Stack

**Frontend:**
- Angular (TypeScript)
- HTML5 / CSS3
- Bootstrap 5

**Backend:**
- Java 21
- Spring Boot 3
- Spring AI
- Maven

**AI & Data:**
- Mistral AI & Groq APIs
- Vector Database (In-memory implementations)
- RAG Architecture
- Semantic Embeddings

---

## 📌 Improvements (Future Work)

Continuous enhancements planned for future releases:
- [ ] **Authentication & Security:** Implement JWT-based user authentication.
- [ ] **Code Coverage:** Augment the suite with comprehensive JUnit and Jasmine unit tests.
- [ ] **API Documentation:** Integrate Swagger / OpenAPI for dynamic endpoint documentation.
- [ ] **Cloud Deployment:** Containerize using Docker and deploy via AWS / Heroku.

---

## 👨‍💻 Authors

- **[Your Name]** - *Software Engineering Student* - [GitHub Profile](https://github.com/your-username)
- **[Teammate Name]** - *Software Engineering Student* - [GitHub Profile](https://github.com/teammate-username)

---

## 📄 License

This project was built for academic and demonstrative purposes. Feel free to fork and adapt it. All rights reserved by the original authors.
