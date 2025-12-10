# Tription - Your Personal Travel Notion

Tription is a mobile application designed to help users plan and organize their trips efficiently. It combines aPython backend with a React Native frontend.

## Project Structure

The project is divided into two main directories:
- `server/`: The backend API built with FastAPI.
- `client/`: The frontend mobile application built with React Native and Expo.

## Backend Structure

The backend is built using **FastAPI** and uses **SQLAlchemy** for ORM with a **SQLite** database. It follows a modular architecture for scalability and maintainability.

### Key Files and Directories:

- **`main.py`**: The entry point of the application. It initializes the FastAPI app, configures CORS (Cross-Origin Resource Sharing) to allow requests from the frontend, and includes the API routers.
- **`database.py`**: Manages the database connection. It creates the SQLAlchemy engine and session local class. It is configured to load the `DATABASE_URL` from a `.env` file using `python-dotenv`.
- **`models.py`**: Contains the SQLAlchemy database models. These classes define the structure of the database tables (e.g., `Trip` table).
- **`schemas.py`**: Defines Pydantic models (Schemas) for data validation and serialization. These are used for request bodies (e.g., creating a trip) and response objects.
- **`routes/`**: This directory contains the API route definitions.
    - **`trips.py`**: Handles all CRUD (Create, Read, Update, Delete) operations for trips. It uses dependency injection to get the database session.
- **`.env`**: Stores environment variables such as the database URL.

## Frontend Structure

The frontend is built with **React Native** and **Expo**.

### Key Directories:

- **`src/screens/`**: Contains the main screens of the application (e.g., Home, Trip Details).
- **`src/components/`**: Contains reusable UI components (e.g., Trip Cards).
- **`src/services/`**: Handles API communication. `api.js` contains functions to interact with the backend endpoints.
- **`src/theme/`**: Contains styling constants and theme definitions.

## Local Setup

### Prerequisites
- Node.js and npm
- Python 3.8+
- Expo Go app on your mobile device (optional, for testing on device)

### 1. Backend Setup

1.  Navigate to the `server` directory:
    ```bash
    cd server
    ```
2.  Create a virtual environment (recommended):
    ```bash
    python -m venv venv
    source venv/bin/activate  # On Windows use `venv\Scripts\activate`
    ```
3.  Install dependencies:
    ```bash
    pip install -r requirements.txt
    ```
4.  Create a `.env` file (optional, defaults are provided):
    ```bash
    echo "DATABASE_URL=sqlite:///./trips.db" > .env
    ```
5.  Run the server:
    ```bash
    uvicorn main:app --reload --host 0.0.0.0
    ```
### 2. Frontend Setup

1.  Navigate to the `client` directory:
    ```bash
    cd client
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  **Configuration**: Open `src/services/api.js` and update the `API_URL` constant.
    - If running on an Android Emulator, use `http://10.0.2.2:8000`.
    - If running on an iOS Simulator, use `http://localhost:8000`.
    - If running on a physical device, use your computer's local IP address (e.g., `http://192.168.1.5:8000`).
4.  Start the Expo development server:
    ```bash
    npx expo start
    ```
5.  Scan the QR code with the Expo Go app or press `a` for Android Emulator / `i` for iOS Simulator.
