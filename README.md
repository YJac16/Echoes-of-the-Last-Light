# Echoes of the Last Light

A mobile-first, image-based choice story game built with Vite and Vanilla JavaScript.

## Features

- 📱 **Mobile-First Design**: Fully responsive and touch-friendly
- 🎮 **Choice-Based Gameplay**: Navigate through the story by making decisions
- 🎨 **Dark Fantasy Aesthetic**: Immersive visual design
- 💾 **Save Progress**: Automatically saves to localStorage
- 🏁 **Multiple Endings**: 2+ bad endings, 1 neutral ending, and 1 true ending
- ⚡ **Fast & Lightweight**: No frameworks, pure vanilla JS

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser to `http://localhost:3000`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist/` directory, ready for deployment to Railway or any static hosting service.

## Game Mechanics

### Stats

- **Morality**: Ranges from -10 to +10. Affects ending outcomes.
- **Knowledge**: Ranges from 0 to 10. Gained through exploration and reading.
- **Health**: Ranges from 0 to 100. If it reaches 0, you get a death ending.

### Flags

Certain choices set flags that are required for the true ending:
- `found_relic`: You found the ancient relic
- `saved_village`: You saved the village from the curse
- `refused_dark_power`: You refused to use the relic's power for yourself

### True Ending Requirements

To achieve the true ending, you must:
- Morality ≥ 5
- Knowledge ≥ 5
- Have all three flags: `found_relic`, `saved_village`, `refused_dark_power`

## Project Structure

```
/
├── src/
│   ├── assets/
│   │   └── images/       # Story images
│   ├── data/
│   │   └── story.js      # Story nodes and choices
│   ├── styles/
│   │   └── main.css      # Game styles
│   ├── game.js           # Game state and logic
│   └── main.js           # App initialization
├── index.html
├── package.json
└── vite.config.js
```

## Deployment

### Railway

1. Connect your repository to Railway
2. Set build command: `npm run build`
3. Set start command: `npx vite preview`
4. Set output directory: `dist`

The game will be automatically deployed and accessible via Railway's provided URL.

## License

MIT

