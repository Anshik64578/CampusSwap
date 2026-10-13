# CampusSwap

A simple campus-only second-hand marketplace built with React, Node.js, Express, MongoDB and Ollama.

## Features
- Signup/login with JWT and bcrypt
- Browse, search and filter listings
- Create listings
- Contact seller
- Mark/edit/delete listings through the API
- AI-generated descriptions using Ollama

## Run backend
```bash
cd server
npm install
copy .env.example .env
npm run dev
```
Set `MONGO_URI` and `JWT_SECRET` in `.env`.

## Run frontend
```bash
cd client
npm install
npm run dev
```

## Ollama
Install Ollama, then run a model such as:
```bash
ollama pull llama3.2
ollama serve
```
The backend calls `http://127.0.0.1:11434`.
