const { exec } = require('child_process');
const path = require('path');

console.log('Starting build process...');

// Build the frontend
console.log('Building frontend...');
exec('npm run build', (err) => {
  if (err) {
    console.error('Error building frontend:', err);
    return;
  }
  
  // Build the backend
  console.log('Building backend...');
  exec('npm run build:backend', (err) => {
    if (err) {
      console.error('Error building backend:', err);
      return;
    }

    // Build Electron app
    console.log('Building Electron app...');
    exec('npm run build:electron', (err) => {
      if (err) {
        console.error('Error building Electron app:', err);
        return;
      }

      // Package for Windows
      console.log('Packaging for Windows...');
      exec('electron-builder --win', (err) => {
        if (err) {
          console.error('Error packaging for Windows:', err);
          return;
        }
        console.log('Build completed successfully!');
      });
    });
  });
});