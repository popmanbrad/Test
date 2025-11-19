// Create a simple fish sprite using Canvas
function createFishSprite() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    
    // Fish body (ellipse)
    ctx.fillStyle = '#ff6b35';
    ctx.beginPath();
    ctx.ellipse(32, 16, 20, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Fish tail
    ctx.fillStyle = '#ff8c42';
    ctx.beginPath();
    ctx.moveTo(8, 16);
    ctx.lineTo(0, 8);
    ctx.lineTo(0, 24);
    ctx.closePath();
    ctx.fill();
    
    // Fish eye
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(42, 12, 3, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(43, 12, 1.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Fish fin
    ctx.fillStyle = '#ff5722';
    ctx.beginPath();
    ctx.moveTo(32, 4);
    ctx.lineTo(28, 0);
    ctx.lineTo(36, 0);
    ctx.closePath();
    ctx.fill();
    
    return canvas;
}

// Create the fish sprite and convert to data URL
const fishCanvas = createFishSprite();
const fishDataURL = fishCanvas.toDataURL();

// Export the data URL
export const fishSpriteData = fishDataURL;