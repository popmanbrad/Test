export class InputManager {
    constructor(canvas) {
        this.canvas = canvas;
        this.keys = new Set();
        this.mouse = {
            x: 0,
            y: 0,
            buttons: new Set(),
            wheel: 0
        };
        this.listeners = new Map();
        
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        // Keyboard events
        window.addEventListener('keydown', (event) => {
            this.keys.add(event.key);
            this.emit('keydown', {
                key: event.key,
                code: event.code,
                altKey: event.altKey,
                ctrlKey: event.ctrlKey,
                shiftKey: event.shiftKey,
                preventDefault: () => event.preventDefault()
            });
        });
        
        window.addEventListener('keyup', (event) => {
            this.keys.delete(event.key);
            this.emit('keyup', {
                key: event.key,
                code: event.code,
                altKey: event.altKey,
                ctrlKey: event.ctrlKey,
                shiftKey: event.shiftKey
            });
        });
        
        // Mouse events
        this.canvas.addEventListener('mousemove', (event) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mouse.x = event.clientX - rect.left;
            this.mouse.y = event.clientY - rect.top;
            
            this.emit('mousemove', {
                x: this.mouse.x,
                y: this.mouse.y,
                buttons: Array.from(this.mouse.buttons),
                movementX: event.movementX,
                movementY: event.movementY
            });
        });
        
        this.canvas.addEventListener('mousedown', (event) => {
            this.mouse.buttons.add(event.button);
            
            this.emit('mousedown', {
                x: this.mouse.x,
                y: this.mouse.y,
                button: event.button,
                buttons: Array.from(this.mouse.buttons)
            });
        });
        
        this.canvas.addEventListener('mouseup', (event) => {
            this.mouse.buttons.delete(event.button);
            
            this.emit('mouseup', {
                x: this.mouse.x,
                y: this.mouse.y,
                button: event.button,
                buttons: Array.from(this.mouse.buttons)
            });
        });
        
        this.canvas.addEventListener('wheel', (event) => {
            this.mouse.wheel = event.deltaY;
            
            this.emit('wheel', {
                x: this.mouse.x,
                y: this.mouse.y,
                deltaX: event.deltaX,
                deltaY: event.deltaY,
                deltaZ: event.deltaZ
            });
            
            // Reset wheel after a short delay
            setTimeout(() => {
                this.mouse.wheel = 0;
            }, 100);
        });
        
        // Touch events for mobile support
        this.canvas.addEventListener('touchstart', (event) => {
            event.preventDefault();
            const touch = event.touches[0];
            const rect = this.canvas.getBoundingClientRect();
            
            this.emit('touchstart', {
                x: touch.clientX - rect.left,
                y: touch.clientY - rect.top,
                touches: event.touches.length
            });
        });
        
        this.canvas.addEventListener('touchmove', (event) => {
            event.preventDefault();
            const touch = event.touches[0];
            const rect = this.canvas.getBoundingClientRect();
            
            this.emit('touchmove', {
                x: touch.clientX - rect.left,
                y: touch.clientY - rect.top,
                touches: event.touches.length
            });
        });
        
        this.canvas.addEventListener('touchend', (event) => {
            event.preventDefault();
            
            this.emit('touchend', {
                touches: event.touches.length
            });
        });
    }
    
    isKeyPressed(key) {
        return this.keys.has(key);
    }
    
    isMouseButtonPressed(button) {
        return this.mouse.buttons.has(button);
    }
    
    getMousePosition() {
        return { x: this.mouse.x, y: this.mouse.y };
    }
    
    getMouseWheel() {
        return this.mouse.wheel;
    }
    
    on(event, callback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, []);
        }
        this.listeners.get(event).push(callback);
        
        // Return unsubscribe function
        return () => {
            const callbacks = this.listeners.get(event);
            if (callbacks) {
                const index = callbacks.indexOf(callback);
                if (index > -1) {
                    callbacks.splice(index, 1);
                }
            }
        };
    }
    
    off(event, callback) {
        const callbacks = this.listeners.get(event);
        if (callbacks) {
            const index = callbacks.indexOf(callback);
            if (index > -1) {
                callbacks.splice(index, 1);
            }
        }
    }
    
    emit(event, data) {
        const callbacks = this.listeners.get(event);
        if (callbacks) {
            callbacks.forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error(`Error in input event listener for '${event}':`, error);
                }
            });
        }
    }
    
    update() {
        // Called each frame to handle input state updates
        // Reset one-frame states here if needed
    }
    
    // Helper methods for common input patterns
    isActionPressed(action) {
        // Map action names to keys/buttons
        const actionMap = {
            'jump': [' ', 'w', 'W', 'ArrowUp'],
            'moveLeft': ['a', 'A', 'ArrowLeft'],
            'moveRight': ['d', 'D', 'ArrowRight'],
            'moveDown': ['s', 'S', 'ArrowDown'],
            'fire': ['Mouse0'],
            'alt': ['Alt'],
            'ctrl': ['Control'],
            'shift': ['Shift']
        };
        
        const keys = actionMap[action];
        if (!keys) return false;
        
        return keys.some(key => {
            if (key.startsWith('Mouse')) {
                const button = parseInt(key.replace('Mouse', ''));
                return this.isMouseButtonPressed(button);
            }
            return this.isKeyPressed(key);
        });
    }
}