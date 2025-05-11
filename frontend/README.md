# JobHatch Frontend

This is the React frontend for the JobHatch application.

## Setup and Running

### Prerequisites
- Node.js (v14+)
- npm or yarn

### Installation
```bash
# Install dependencies
npm install
```

### Running the Development Server
```bash
# Windows
npm run start:win
# or
npm start

# Unix/Mac/Linux
npm run start:unix
```

The frontend will run on port 3000: http://localhost:3000

## Development Notes

- The frontend runs on port 3000
- The backend API is proxied at http://localhost:5000 (configured in package.json)
- Make sure the backend server is running before starting the frontend

## Project Structure

- `public/` - Static assets and HTML files
- `src/components/` - React components
- `src/services/` - API services and utilities

## Available Scripts

- `npm start` - Runs the development server
- `npm run start:win` - Runs the development server (Windows)
- `npm run start:unix` - Runs the development server (Unix/Mac)
- `npm run build` - Builds the production-ready application
- `npm test` - Runs tests
- `npm run eject` - Ejects from react-scripts (avoid if possible)

## Working with Legacy HTML Pages

The React app currently embeds the original HTML pages in iframes. These are:

- `/` - Original index.html
- `/app` - Original webapp.html  
- `/profile` - Original profile.html

You can gradually migrate these pages to React components as needed. 

## Additional Notes

- The application is built using React with a modern UI design
- Uses React Router for navigation
- Styled with modern CSS (custom styles, no frameworks) 