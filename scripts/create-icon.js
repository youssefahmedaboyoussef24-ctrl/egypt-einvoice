const sharp = require('sharp');

// Create a 256x256 icon with 'EI' text
sharp({
  create: {
    width: 512,
    height: 512,
    channels: 4,
    background: { r: 0, g: 100, b: 200, alpha: 1 }
  }
})
  .composite([{
    input: Buffer.from(`
      <svg width="512" height="512">
        <text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" font-family="Arial" font-size="200" fill="white">EI</text>
      </svg>`
    ),
    top: 0,
    left: 0,
  }])
  .toFile('build/icons/icon.png')
  .then(() => {
    // Create ICO file
    return sharp('build/icons/icon.png')
      .resize(256, 256)
      .toFile('build/icons/icon.ico');
  })
  .catch(err => {
    console.error('Error creating icon:', err);
  });