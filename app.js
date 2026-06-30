// Scroll Animation Logic for DR. HAIR GROWTH

const frameCount = 122;
const currentFrame = index => `frames/ezgif-frame-${index.toString().padStart(3, '0')}.jpg`;

// Preload Images
const images = [];
let loadedCount = 0;

const canvas = document.getElementById("animation-canvas");
const context = canvas.getContext("2d");

const loader = document.getElementById("loader");
const progressBar = document.getElementById("progress-bar");
const progressText = document.getElementById("progress-text");

// Text overlay element selectors
const narrativeSteps = [
    { el: document.getElementById("step-1"), start: 0.12, end: 0.28 },
    { el: document.getElementById("step-2"), start: 0.34, end: 0.50 },
    { el: document.getElementById("step-3"), start: 0.56, end: 0.72 },
    { el: document.getElementById("step-4"), start: 0.78, end: 0.94 }
];

// Helper to pre-cache all images
function preloadImages(callback) {
    for (let i = 1; i <= frameCount; i++) {
        const img = new Image();
        img.onload = () => {
            loadedCount++;
            const progress = (loadedCount / frameCount) * 100;
            progressBar.style.width = `${progress}%`;
            progressText.innerText = `${Math.round(progress)}%`;
            
            if (loadedCount === frameCount) {
                // Done preloading
                setTimeout(() => {
                    loader.classList.add("loaded");
                    callback();
                }, 400); // Small aesthetic delay
            }
        };
        img.onerror = () => {
            console.error(`Failed to load image frame: ${currentFrame(i)}`);
            loadedCount++; // Avoid blocking progress completely
        };
        img.src = currentFrame(i);
        images.push(img);
    }
}

// Draw cover image to canvas
function drawImageToCanvas(img) {
    if (!img) return;
    
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    const imgWidth = img.naturalWidth || img.width;
    const imgHeight = img.naturalHeight || img.height;
    
    // Find ratios
    const imgRatio = imgWidth / imgHeight;
    const canvasRatio = canvasWidth / canvasHeight;
    
    let drawWidth, drawHeight, dx, dy;
    
    if (canvasRatio > imgRatio) {
        // Canvas is wider than image (landscape/widescreen viewports)
        drawWidth = canvasWidth;
        drawHeight = canvasWidth / imgRatio;
        dx = 0;
        dy = (canvasHeight - drawHeight) / 2;
    } else {
        // Canvas is taller than image (portrait/mobile viewports)
        drawWidth = canvasHeight * imgRatio;
        drawHeight = canvasHeight;
        dx = (canvasWidth - drawWidth) / 2;
        dy = 0;
    }
    
    context.clearRect(0, 0, canvasWidth, canvasHeight);
    context.drawImage(img, dx, dy, drawWidth, drawHeight);
}

// Update canvas size matching display scale
function resizeCanvas() {
    const scale = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * scale;
    canvas.height = window.innerHeight * scale;
    
    // Re-draw current frame
    const currentIdx = getActiveFrameIndex();
    if (images[currentIdx]) {
        drawImageToCanvas(images[currentIdx]);
    }
}

// Calculate the current active frame index based on scroll position
const animationSection = document.querySelector(".animation-section");

function getActiveFrameIndex() {
    if (!animationSection) return 0;
    
    const rect = animationSection.getBoundingClientRect();
    const totalScrollableHeight = animationSection.offsetHeight - window.innerHeight;
    const scrolledAmount = -rect.top;
    
    // Fraction of how far we scrolled inside the sticky animation section (0 to 1)
    let scrollFraction = scrolledAmount / totalScrollableHeight;
    scrollFraction = Math.max(0, Math.min(1, scrollFraction));
    
    const frameIndex = Math.floor(scrollFraction * (frameCount - 1));
    return frameIndex;
}

// Main update loop
let lastFrameIdx = -1;

function updateScene() {
    const frameIdx = getActiveFrameIndex();
    
    // Update frame on canvas if changed
    if (frameIdx !== lastFrameIdx && images[frameIdx]) {
        drawImageToCanvas(images[frameIdx]);
        lastFrameIdx = frameIdx;
    }
    
    // Calculate precise fractional scroll inside section for text trigger checking
    if (animationSection) {
        const rect = animationSection.getBoundingClientRect();
        const totalScrollableHeight = animationSection.offsetHeight - window.innerHeight;
        let progress = -rect.top / totalScrollableHeight;
        progress = Math.max(0, Math.min(1, progress));
        
        // Show/hide narrative steps based on scroll triggers
        narrativeSteps.forEach(step => {
            if (progress >= step.start && progress <= step.end) {
                step.el.classList.add("active");
            } else {
                step.el.classList.remove("active");
            }
        });
    }
}

// Bind resize and scroll handlers
window.addEventListener("resize", resizeCanvas);

// Throttle update using requestAnimationFrame
let tick = false;
window.addEventListener("scroll", () => {
    if (!tick) {
        window.requestAnimationFrame(() => {
            updateScene();
            tick = false;
        });
        tick = true;
    }
});

// Initialization
preloadImages(() => {
    // Canvas dimensions setup
    resizeCanvas();
    
    // Initial draw
    updateScene();
    
    // Smooth initial fade in effect
    document.body.style.opacity = 1;
});
