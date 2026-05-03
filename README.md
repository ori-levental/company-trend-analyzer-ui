# SignalCup - Client
## Backend Repository: [company-trend-analyzer](https://github.com/ori-levental/company-trend-analyzer)

This is the frontend application for SignalCup, a web-based tool that tracks how companies pivot their messaging and strategy over time by comparing live websites with historical Wayback Machine snapshots.

The UI is built to interact with the SignalCup API, providing a clean dashboard to input URLs, select target years, and view the AI-generated analysis.

## Technology Stack
* Framework: React (Vite)
* Styling: Tailwind CSS
* Prototyping: Rapidly generated via [Lovable](https://lovable.dev)

## Getting Started

### Prerequisites
* Node.js (v18 or higher recommended)
* The SignalCup Backend (API) must be running locally on http://localhost:8000.

### Installation
1. Clone the repository and navigate to the project directory:
   ```sh
   git clone [https://github.com/ori-levental/company-trend-analyzer-ui.git](https://github.com/ori-levental/company-trend-analyzer-ui.git)
   cd company-trend-analyzer-ui
   ```
2. Install dependencies:
   ```sh
   npm install
   ```
3. Start the development server:
   
```sh
   npm run dev
   ```
4. Open your browser and navigate to http://localhost:5173.

## API Connection
By default, this frontend expects the backend API to be available at http://localhost:8000. If your backend is hosted elsewhere or uses a different port, ensure you update the API base URL in the relevant configuration files or environment variables.

---
Part of the SignalCup Hackathon MVP.
