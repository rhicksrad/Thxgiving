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
            { name: 'react', priority: 40, test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/ },
            { name: 'leaflet', priority: 35, test: /node_modules[\\/]leaflet[\\/]/ },
            // Keep app-core and treePrivate strictly isolated from lazy familyTree* data chunks,
            // because familyTree* modules evaluate priv() at module load time AFTER loadTreePrivate() resolves.
            { name: 'app-core', priority: 30, test: /src[\\/](lib[\\/]|auth\.tsx)/ },
            { name: 'tree-private', priority: 25, test: /src[\\/]data[\\/]treePrivate\.ts/ },
            { name: 'tree-people', priority: 10, test: /src[\\/]data[\\/](familyTreePeople|familySurnameColors)\.ts/ },
            { name: 'tree-vault', priority: 10, test: /src[\\/]data[\\/](familyTreeDocs|familyTreeExpandedDocs|familyBespokePortraits|familyRealPortraits)\.ts/ },
            { name: 'tree-stories', priority: 10, test: /src[\\/]data[\\/]familyTreeStories\.ts/ },
            { name: 'tree-chronicle', priority: 10, test: /src[\\/]data[\\/](familyCohesiveStory|familyCohesiveStoryFarsi|familyTreeTimeline|familyHorizontalTimelineData|familyCrossedPaths)\.ts/ },
            { name: 'tree-atlas-data', priority: 10, test: /src[\\/]data[\\/](familyTimelapseRoutes|familyTreePlaces|familyBookSpreadAtlas|familyHistoricalMapLayers)\.ts/ },
            { name: 'tree-military-data', priority: 10, test: /src[\\/]data[\\/]familyBandOfBrothersData\.ts/ },
          ],
        },
      },
    },
  },
})
