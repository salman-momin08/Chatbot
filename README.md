# AI Chatbot Project

This project consists of a React frontend and a Python FastAPI backend, integrated with the Hugging Face API for intelligent responses.

## Prerequisites

- **Frontend:** Node.js (v14 or higher) & npm
- **Backend:** Python (v3.8 or higher) & pip

## Project Structure

- `frontend/`: React application (Vite)
- `backend/`: Python FastAPI server

## Setup Instructions

### 1. Backend Setup (FastAPI)

1.  Navigate to the backend directory:
    ```bash
    cd backend
    ```

2.  **Create a Virtual Environment** (Recommended):
    ```bash
    # Windows
    python -m venv venv
    .\venv\Scripts\activate

    # macOS/Linux
    python3 -m venv venv
    source venv/bin/activate
    ```

3.  **Install Dependencies:**
    ```bash
    pip install fastapi uvicorn python-dotenv requests
    ```
    *(Note: If you have a `requirements.txt`, run `pip install -r requirements.txt` instead)*

4.  **Configure Environment Variables:**
    - Create a file named `.env` in the `backend` directory.
    - You need a Hugging Face API key. Get it from [Hugging Face Tokens](https://huggingface.co/settings/tokens).
    - Open the `.env` file and add your API key:
      ```env
      HF_API_KEY=your_hugging_face_api_key_here
      PORT=8000
      ```
    - **IMPORTANT:** Paste your actual API key in place of `your_hugging_face_api_key_here`.

5.  **Start the Backend Server:**
    ```bash
    uvicorn main:app --reload
    ```
    The server will run on `http://localhost:8000`.

### 2. Frontend Setup

1.  Open a new terminal window and navigate to the frontend directory:
    ```bash
    cd frontend
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Start the development server:
    ```bash
    npm run dev
    ```
    The application will typically run on `http://localhost:5173`.

## Running the Application

1.  Ensure the **Backend** is running (Step 1.5).
2.  Ensure the **Frontend** is running (Step 2.3).
3.  Open your browser and visit the frontend URL (e.g., `http://localhost:5173`).
4.  Type a message and interact with the chatbot!
