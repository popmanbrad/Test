import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import type { NetworkMessage, NetworkServer } from '@shared';

class GameServer implements NetworkServer {
    private app = express();
    private server = createServer(this.app);
    private io: SocketIOServer;
    private clients = new Map<string, any>();
    private gameState = {
        entities: new Map(),
        lastUpdate: Date.now()
    };

    constructor() {
        this.io = new SocketIOServer(this.server, {
            cors: {
                origin: ["http://localhost:5173", "http://localhost:3000"],
                methods: ["GET", "POST"]
            }
        });

        this.setupMiddleware();
        this.setupRoutes();
        this.setupSocketHandlers();
    }

    private setupMiddleware(): void {
        this.app.use(cors());
        this.app.use(express.json());
        this.app.use(express.static('public'));
    }

    private setupRoutes(): void {
        this.app.get('/api/health', (_req, res) => {
            res.json({ status: 'ok', timestamp: new Date().toISOString() });
        });

        this.app.get('/api/game-state', (_req, res) => {
            res.json({
                entities: Array.from(this.gameState.entities.values()),
                clientCount: this.clients.size,
                timestamp: this.gameState.lastUpdate
            });
        });

        this.app.post('/api/game-state', (req, res) => {
            const { entityUpdates } = req.body;
            if (entityUpdates && Array.isArray(entityUpdates)) {
                entityUpdates.forEach((update: any) => {
                    this.gameState.entities.set(update.id, update);
                });
                this.gameState.lastUpdate = Date.now();
                
                // Broadcast updates to all connected clients
                this.broadcast({
                    type: 'game-state-update',
                    data: { entityUpdates },
                    timestamp: Date.now()
                });
            }
            res.json({ success: true });
        });
    }

    private setupSocketHandlers(): void {
        this.io.on('connection', (socket) => {
            console.log(`Client connected: ${socket.id}`);
            this.clients.set(socket.id, {
                id: socket.id,
                connectedAt: Date.now(),
                lastActivity: Date.now()
            });

            // Send current game state to new client
            socket.emit('game-state', {
                entities: Array.from(this.gameState.entities.values()),
                timestamp: this.gameState.lastUpdate
            });

            socket.on('player-action', (data) => {
                const client = this.clients.get(socket.id);
                if (client) {
                    client.lastActivity = Date.now();
                }

                // Broadcast player action to other clients
                socket.broadcast.emit('player-action', {
                    playerId: socket.id,
                    action: data,
                    timestamp: Date.now()
                });
            });

            socket.on('disconnect', () => {
                console.log(`Client disconnected: ${socket.id}`);
                this.clients.delete(socket.id);
                
                // Notify other clients about player leaving
                this.broadcast({
                    type: 'player-disconnected',
                    data: { playerId: socket.id },
                    timestamp: Date.now()
                });
            });
        });
    }

    start(port: number): void {
        this.server.listen(port, () => {
            console.log(`Game server running on port ${port}`);
            console.log(`WebSocket server ready for connections`);
        });
    }

    stop(): void {
        this.server.close(() => {
            console.log('Game server stopped');
        });
    }

    broadcast(message: NetworkMessage): void {
        this.io.emit(message.type, message);
    }

    onConnection(callback: (clientId: string) => void): void {
        this.io.on('connection', (socket) => {
            callback(socket.id);
        });
    }

    onMessage(callback: (clientId: string, message: NetworkMessage) => void): void {
        this.io.on('connection', (socket) => {
            socket.onAny((event, data) => {
                callback(socket.id, {
                    type: event,
                    data,
                    timestamp: Date.now()
                });
            });
        });
    }

    // Mock multiplayer services
    createMockLobby(): string {
        const lobbyId = `lobby-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        console.log(`Created mock lobby: ${lobbyId}`);
        return lobbyId;
    }

    getServerStats(): any {
        return {
            clientCount: this.clients.size,
            entityCount: this.gameState.entities.size,
            uptime: process.uptime(),
            memoryUsage: process.memoryUsage()
        };
    }
}

// Start the server
const gameServer = new GameServer();
const PORT = Number(process.env.PORT) || 3001;

gameServer.start(PORT);

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('Shutting down server...');
    gameServer.stop();
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('Shutting down server...');
    gameServer.stop();
    process.exit(0);
});

export { GameServer };