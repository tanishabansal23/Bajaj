# REST API Project

## Setup Instructions

1. Install dependencies:
```
npm install
```

2. Configure environment variables in `.env` file:
   - Add your Chitkara email to `OFFICIAL_EMAIL`
   - Add your Gemini API key to `GEMINI_API_KEY`

3. Run the server:
```
npm start
```

## API Endpoints

### POST /bfhl
Accepts one of the following keys: fibonacci, prime, lcm, hcf, AI

### GET /health
Returns server health status

## Deployment

This project can be deployed on Vercel, Railway, or Render.
