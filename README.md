# J.A.R.V.I.S

### Just A Rather Very Intelligent System

A full-stack personal AI assistant built with Django, React, and LLaMA 3.
Jarvis handles conversations, manages your tasks, tracks expenses, sets
reminders, and runs automations — all through a unified chat interface.

---

## Tech Stack

| Layer          | Technology                       |
| -------------- | -------------------------------- |
| Backend        | Django 5 + Django REST Framework |
| Auth           | JWT (SimpleJWT)                  |
| AI             | Groq API — LLaMA 3 70B           |
| Real-time      | Django Channels + WebSockets     |
| Task queue     | Celery + Celery Beat             |
| Cache / Broker | Redis                            |
| Database       | SQLite (dev)                     |
| Frontend       | React 18 + TypeScript + Vite     |
| State          | Zustand                          |
| HTTP client    | Axios                            |

---

## Features

### AI Chat

- Real-time streaming responses via WebSockets
- Full conversation memory (last 10 messages as context)
- Jarvis personality powered by LLaMA 3 70B via Groq
- Voice input via browser SpeechRecognition API
- Voice output via browser SpeechSynthesis API

### Productivity Suite

- **Task manager** — create, prioritize, and move tasks across a kanban board
- **Reminders** — time-based reminders delivered via Celery Beat
- **Notes** — searchable notes with tags and a split-pane editor
- **Expense tracker** — log transactions with category breakdowns
- **Goal tracker** — set goals with progress bars and deadlines
- **Notifications** — in-app notification bell with unread count
- **Daily dashboard** — overview of tasks, reminders, goals, and spending
- **Automation rules** — if/then rules that trigger actions on events

### Chat Commands

Jarvis understands natural language commands directly in chat:

```
add task <title>
show tasks
remind me to <title> in <N> minutes/hours
show reminders
add note <content>
show notes
log expense <amount> on <title>
show expenses
set goal <title>
show goals
dashboard
```

---

## Project Structure

```
jarvis/
├── backend/                      # Django project
│   ├── config/                   # Settings, URLs, ASGI, Celery
│   ├── apps/
│   │   ├── core/                 # Ping endpoint
│   │   ├── users/                # Auth, JWT, register
│   │   ├── chat/                 # Conversations, messages, WebSocket consumer
│   │   ├── ai_engine/            # Groq integration, streaming, memory
│   │   └── integrations/         # Tasks, reminders, notes, expenses,
│   │                             # goals, notifications, automation
│   ├── manage.py
│   └── requirements.txt
│
└── frontend/                     # React + TypeScript + Vite
    └── src/
        ├── api/                  # Axios client + integrations API
        ├── components/           # ProtectedRoute, NotificationBell
        ├── hooks/                # useJarvisSocket
        ├── pages/                # Dashboard, Chat, Tasks, Notes,
        │                         # Expenses, Goals, Login, Register
        ├── store/                # Zustand auth store
        └── styles/               # CSS modules
```

---

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js 20+
- Redis

### Install Redis (Ubuntu)

```bash
sudo apt update && sudo apt install redis-server -y
sudo systemctl start redis-server
sudo systemctl enable redis-server
```

### Backend setup

```bash
git clone https://github.com/yourusername/jarvis.git
cd jarvis

python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

cd backend
pip install -r requirements.txt
```

Create `backend/.env`:

```env
SECRET_KEY=your-secret-key-here
DEBUG=True
GROQ_API_KEY=your-groq-api-key-here
```

Get your free Groq API key at [console.groq.com](https://console.groq.com)

```bash
python manage.py migrate
python manage.py createsuperuser
```

### Frontend setup

```bash
cd ../frontend
npm install
```

### Run all services

Open 4 terminals:

```bash
# Terminal 1 — Django (ASGI via Daphne)
cd backend && source ../venv/bin/activate
daphne -p 8000 config.asgi:application

# Terminal 2 — Celery worker
cd backend && source ../venv/bin/activate
celery -A config worker --loglevel=info

# Terminal 3 — Celery Beat (scheduled reminders)
cd backend && source ../venv/bin/activate
celery -A config beat --loglevel=info

# Terminal 4 — React dev server
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## Generate `requirements.txt`

```bash
cd backend
source ../venv/bin/activate
pip freeze > requirements.txt
```

---

## API Endpoints

| Method   | Endpoint                            | Description                 |
| -------- | ----------------------------------- | --------------------------- |
| POST     | `/api/auth/register/`               | Register new user           |
| POST     | `/api/auth/login/`                  | Login, get JWT tokens       |
| POST     | `/api/auth/refresh/`                | Refresh access token        |
| GET      | `/api/auth/me/`                     | Get current user            |
| GET/POST | `/api/chat/`                        | List / create conversations |
| POST     | `/api/chat/<id>/message/`           | Send message                |
| GET      | `/api/integrations/dashboard/`      | Daily briefing              |
| GET/POST | `/api/integrations/tasks/`          | List / create tasks         |
| GET/POST | `/api/integrations/reminders/`      | List / create reminders     |
| GET/POST | `/api/integrations/notes/`          | List / create notes         |
| GET/POST | `/api/integrations/expenses/`       | List / create expenses      |
| GET/POST | `/api/integrations/goals/`          | List / create goals         |
| GET      | `/api/integrations/notifications/`  | List notifications          |
| WS       | `ws://localhost:8000/ws/chat/<id>/` | WebSocket chat stream       |

---

## Milestones

- [x] Milestone 1 — Project skeleton (Django + React + Vite)
- [x] Milestone 2 — JWT auth + Chat models + REST API
- [x] Milestone 3 — AI brain (Groq LLaMA 3 + conversation memory)
- [x] Milestone 4 — Real-time streaming + WebSockets + Voice
- [x] Milestone 5 — Productivity suite + Celery + Automation

---

## License

MIT
