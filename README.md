# 🌊 FloodSaathi
### AI-Assisted Multilingual Flood Emergency and Rescue Coordination Platform

**One Voice. Faster Help. Safer Communities.**

FloodSaathi is a responsive, voice-first web application prototype designed to improve emergency communication and relief coordination during floods. It enables affected people to submit emergency requests in supported languages and helps administrators manage requests through a centralized dashboard.

The platform aims to make emergency assistance more accessible, organized and easier to coordinate.

##  Problem Statement

During floods and heavy rainfall, affected communities may struggle to communicate their emergency needs, locate assistance and report dangerous infrastructure.

Language barriers, communication difficulties and scattered emergency information can make coordination challenging.

##  Our Solution

FloodSaathi provides a centralized platform where users can communicate their needs through voice or text, submit emergency requests and track their status. Administrators can review requests and coordinate assistance through a dedicated dashboard.

## ✨ Key Features

### User Application
- **Multilingual Voice Assistant:** Voice input and spoken responses in supported languages.
- **Emergency SOS:** Submit requests for rescue and essential supplies.
- **Emergency Request Management:** Request food, drinking water, medicines and shelter.
- **AI-Assisted Priority Detection:** Categorize requests and suggest urgency using keyword-based logic.
- **Request Tracking:** View the current status of submitted requests.
- **Road Damage Reporting:** Report damaged roads and dangerous locations.
- **Relief Information:** View illustrative relief camp locations.
- **Responsive Interface:** Works on mobile phones, laptops and desktop computers.

### Admin Dashboard
- View submitted emergency requests.
- Review request details and priority indicators.
- Update emergency request statuses.
- Monitor requests through a centralized dashboard.
- Coordinate demonstration rescue assignments.

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite |
| Backend | Python, FastAPI |
| Database | SQLite |
| Voice Recognition | Web Speech API |
| Voice Responses | Speech Synthesis API |
| Maps | Leaflet, OpenStreetMap |
| Containerization | Docker, Docker Compose |

## ⚙️ Installation and Setup

### Prerequisites
- Docker Desktop or Docker Engine
- Docker Compose

### Run the Application

**1. Clone the repository**

```bash
git clone https://github.com/YOUR-USERNAME/FloodSaathi.git
```

**2. Navigate to the project folder**

```bash
cd FloodSaathi
```

**3. Build and start the application**

```bash
docker compose up --build
```

**4. Open the application**

http://localhost:3000

To stop the application, press `Ctrl + C` in the terminal.

## 🔄 Application Workflow

1. The user opens FloodSaathi.
2. Selects a preferred supported language.
3. Speaks or types an emergency request.
4. Provides location and other required details.
5. Reviews and confirms the request.
6. The application stores the request in the database.
7. The administrator views the request through the dashboard.
8. The administrator updates its status.
9. The user can track the request and receive a spoken confirmation.

## 📁 Project Structure

```text
FloodSaathi/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── Dockerfile
│   └── package.json
│
├── backend/
│   ├── app/
│   ├── Dockerfile
│   └── requirements.txt
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

## 🚀 Future Enhancements

- Advanced multilingual AI integration.
- GPS-based emergency location detection.
- Real-time emergency notifications.
- Verified relief camp and shelter information.
- Secure administrator authentication.
- Improved road damage verification.
- Integration with authorised disaster-management organisations.

## 🔐 Safety and Limitations

FloodSaathi is a hackathon demonstration prototype, not an official emergency response or rescue service.

- Emergency requests are stored in the application and are not automatically forwarded to government rescue agencies.
- Priority detection uses keyword-based demonstration logic, not a certified AI emergency assessment system.
- Voice recognition depends on browser and language support.
- Map locations are illustrative and must not be treated as verified relief centres.
- Rescue assignments and request updates are demonstration functions.

For immediate emergencies in India, contact **112**.

## 📌 Project Information

| Detail | Description |
|---|---|
| Project Name | FloodSaathi |
| Project Category | AI-Assisted Disaster Management |
| Application Type | Responsive Web Application |
| Primary Domain | Public Infrastructure and Civic Services |
| Target Users | Flood-affected communities, administrators and volunteers |
| Project Purpose | Emergency communication and rescue coordination |

---

**FloodSaathi – Turning Every Voice into a Request for Help.**