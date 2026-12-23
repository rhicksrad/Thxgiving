import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base so the build works at https://<user>.github.io/<repo>/
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 800,
    rolldownOptions: {
      output: {
        // Libraries change far less often than the app, so they get their own long-lived files:
        // after a deploy, phones only re-download the app code.
        advancedChunks: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/ },
            { name: 'leaflet', test: /node_modules[\\/]leaflet[\\/]/ },
            { name: 'tree-people', test: /src[\\/]data[\\/](familyTreePeople|familySurnameColors)\.ts/ },
            { name: 'tree-vault', test: /src[\\/]data[\\/](familyTreeDocs|familyTreeExpandedDocs|familyBespokePortraits|familyRealPortraits)\.ts/ },
            { name: 'tree-stories', test: /src[\\/]data[\\/]familyTreeStories\.ts/ },
            { name: 'tree-chronicle', test: /src[\\/]data[\\/](familyCohesiveStory|familyCohesiveStoryFarsi|familyTreeTimeline|familyCrossedPaths)\.ts/ },
            { name: 'tree-atlas-data', test: /src[\\/]data[\\/](familyTimelapseRoutes|familyTreePlaces)\.ts/ },
          ],
        },
      },
    },
  },
})
