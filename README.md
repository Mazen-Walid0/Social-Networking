# Social Networking — Social Media Web App

A responsive social media web application inspired by Facebook, built using vanilla JavaScript, HTML, and CSS.
Focused on core social features including posts, comments, and token-based authentication with real API integration.

---

## Overview

Social Networking simulates a basic social media platform where users can create and manage posts,
add comments, and authenticate using a real token-based REST API.
All interactions are handled dynamically without any frontend framework.

---

## Features

- 👤 User authentication (Login / Register)
- 🔐 Token-based authentication for protected requests
- 📝 Create and delete posts
- 💬 Add comments on posts
- 📄 Display comments under each post in real-time
- 🔍 Fetch and display posts dynamically from API
- ⚡ Dynamic UI updates using vanilla JavaScript
- 📱 Fully responsive design

---

## Tech Stack

| Category         | Technology            |
|------------------|-----------------------|
| Markup           | HTML5                 |
| Styling          | CSS3                  |
| Language         | JavaScript (ES6+)     |
| HTTP Client      | Axios                 |
| Backend          | REST API              |

---

## API Integration

- Posts, comments, and authentication are handled via a REST API
- Axios is used for all HTTP requests
- Token-based authentication manages user sessions and protects private routes

---

## How It Works

1. User registers or logs in to receive an authentication token
2. Token is stored and attached to all protected API requests
3. Posts are fetched dynamically from the API on page load
4. Users can create posts, delete their own posts, and add comments

---

## Project Structure

```
├── index.html          # App entry point
├── css/
│   └── style.css       # Main stylesheet
├── js/
│   ├── auth.js         # Login & Register logic
│   ├── posts.js        # Post creation, deletion, and fetching
│   └── comments.js     # Comment logic
└── assets/             # Images and static files
```

---

## Installation & Setup

```bash
# Clone the repository
git clone https://github.com/Mazen-Walid0/Social-Networking.git

# Navigate into the project directory
cd Social-Networking
```

Then open `index.html` directly in your browser,
or use the **Live Server** extension in VS Code for the best experience.

---

## Author

**Mazen Walid** — Front-End Developer
- Email: mazenwalid385@gmail.com
