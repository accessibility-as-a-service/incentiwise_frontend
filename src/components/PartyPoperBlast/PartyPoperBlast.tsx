'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';

// Types
interface Position {
    x: number;
    y: number;
}

interface Speed {
    x: number;
    y: number;
}

interface Radius {
    x: number;
    y: number;
}

interface ConfettiConfig {
    confettiesNumber?: number;
    confettiRadius?: number;
    confettiColors?: string[];
    emojies?: string[];
    svgIcon?: string | null;
}

interface ConfettiProps {
    initialPosition: Position;
    direction: 'left' | 'right';
    radius: number;
    colors: string[];
    emojis: string[];
    svgIcon?: string | null;
}

// Utility functions
const Utils = {
    parsePx: (value: string): number => parseFloat(value.replace(/px/, '')),

    getRandomInRange: (min: number, max: number, precision = 0): number => {
        const multiplier = Math.pow(10, precision);
        const randomValue = Math.random() * (max - min) + min;
        return Math.floor(randomValue * multiplier) / multiplier;
    },

    getRandomItem<T>(array: T[]): T {
        return array[Math.floor(Math.random() * array.length)];
    },

    getScaleFactor: (): number => Math.log(window.innerWidth) / Math.log(1920),

    debounce<T extends (...args: any[]) => void>(func: T, delay: number) {
        let timeout: NodeJS.Timeout;
        return (...args: Parameters<T>) => {
            clearTimeout(timeout);
            timeout = setTimeout(() => func(...args), delay);
        };
    },
};

// Constants
const DEG_TO_RAD = Math.PI / 180;

const defaultConfettiConfig: Required<ConfettiConfig> = {
    confettiesNumber: 250,
    confettiRadius: 6,
    confettiColors: [
        '#fcf403',
        '#62fc03',
        '#f4fc03',
        '#03e7fc',
        '#03fca5',
        '#a503fc',
        '#fc03ad',
        '#fc03c2',
    ],
    emojies: [],
    svgIcon: null,
};

// Confetti class
class Confetti {
    private speed: Speed;
    private finalSpeedX: number;
    private rotationSpeed: number;
    private dragCoefficient: number;
    private radius: Radius;
    private initialRadius: number;
    private rotationAngle: number;
    private emojiRotationAngle: number;
    private radiusYDirection: 'up' | 'down';
    private absCos: number;
    private absSin: number;
    private position: Position;
    private initialPosition: Position;
    private color: string | null;
    private emoji: string | null;
    private svgIcon: HTMLImageElement | null;
    private svgImage: HTMLImageElement | null;
    private createdAt: number;
    private direction: 'left' | 'right';

    constructor({ initialPosition, direction, radius, colors, emojis, svgIcon }: ConfettiProps) {
        const speedFactor = Utils.getRandomInRange(0.9, 1.7, 3) * Utils.getScaleFactor();
        this.speed = { x: speedFactor, y: speedFactor };
        this.finalSpeedX = Utils.getRandomInRange(0.2, 0.6, 3);
        this.rotationSpeed =
            emojis.length || svgIcon
                ? 0.01
                : Utils.getRandomInRange(0.03, 0.07, 3) * Utils.getScaleFactor();
        this.dragCoefficient = Utils.getRandomInRange(0.0005, 0.0009, 6);
        this.radius = { x: radius, y: radius };
        this.initialRadius = radius;
        this.rotationAngle =
            direction === 'left'
                ? Utils.getRandomInRange(0, 0.2, 3)
                : Utils.getRandomInRange(-0.2, 0, 3);
        this.emojiRotationAngle = Utils.getRandomInRange(0, 2 * Math.PI);
        this.radiusYDirection = 'down';

        const angle =
            direction === 'left'
                ? Utils.getRandomInRange(82, 15) * DEG_TO_RAD
                : Utils.getRandomInRange(-15, -82) * DEG_TO_RAD;
        this.absCos = Math.abs(Math.cos(angle));
        this.absSin = Math.abs(Math.sin(angle));

        const offset = Utils.getRandomInRange(-150, 0);
        const position = {
            x: initialPosition.x + (direction === 'left' ? -offset : offset) * this.absCos,
            y: initialPosition.y - offset * this.absSin,
        };

        this.position = { ...position };
        this.initialPosition = { ...position };
        this.color = emojis.length || svgIcon ? null : Utils.getRandomItem(colors);
        this.emoji = emojis.length ? Utils.getRandomItem(emojis) : null;
        this.svgIcon = null;
        this.svgImage = null;

        // Preload SVG if provided
        if (svgIcon) {
            this.svgImage = new Image();
            this.svgImage.src = svgIcon;
            this.svgImage.onload = () => {
                this.svgIcon = this.svgImage;
            };
        }

        this.createdAt = Date.now();
        this.direction = direction;
    }

    draw(context: CanvasRenderingContext2D): void {
        const { x, y } = this.position;
        const { x: radiusX, y: radiusY } = this.radius;
        const scale = window.devicePixelRatio;

        if (this.svgIcon) {
            context.save();
            context.translate(scale * x, scale * y);
            context.rotate(this.emojiRotationAngle);
            context.drawImage(this.svgIcon, -radiusX, -radiusY, radiusX * 2, radiusY * 2);
            context.restore();
        } else if (this.color) {
            context.fillStyle = this.color;
            context.beginPath();
            context.ellipse(
                x * scale,
                y * scale,
                radiusX * scale,
                radiusY * scale,
                this.rotationAngle,
                0,
                2 * Math.PI,
            );
            context.fill();
        } else if (this.emoji) {
            context.font = `${radiusX * scale}px serif`;
            context.save();
            context.translate(scale * x, scale * y);
            context.rotate(this.emojiRotationAngle);
            context.textAlign = 'center';
            context.fillText(this.emoji, 0, radiusY / 2);
            context.restore();
        }
    }

    updatePosition(deltaTime: number, currentTime: number): void {
        const elapsed = currentTime - this.createdAt;

        if (this.speed.x > this.finalSpeedX) {
            this.speed.x -= this.dragCoefficient * deltaTime;
        }

        this.position.x +=
            this.speed.x * (this.direction === 'left' ? -this.absCos : this.absCos) * deltaTime;
        this.position.y =
            this.initialPosition.y -
            this.speed.y * this.absSin * elapsed +
            (0.00125 * Math.pow(elapsed, 2)) / 2;

        if (!this.emoji && !this.svgIcon) {
            this.rotationSpeed -= 1e-5 * deltaTime;
            this.rotationSpeed = Math.max(this.rotationSpeed, 0);

            if (this.radiusYDirection === 'down') {
                this.radius.y -= deltaTime * this.rotationSpeed;
                if (this.radius.y <= 0) {
                    this.radius.y = 0;
                    this.radiusYDirection = 'up';
                }
            } else {
                this.radius.y += deltaTime * this.rotationSpeed;
                if (this.radius.y >= this.initialRadius) {
                    this.radius.y = this.initialRadius;
                    this.radiusYDirection = 'down';
                }
            }
        }
    }

    isVisible(canvasHeight: number): boolean {
        return this.position.y < canvasHeight + 100;
    }
}

// Component Props Interface
interface ConfettiAnimationProps {
    autoStart?: boolean;
    showControls?: boolean;
    className?: string;
    style?: React.CSSProperties;
    config?: ConfettiConfig;
}

// Main Component
const ConfettiAnimation = ({
    config = {},
    autoStart = true,
    showControls = true,
    className = '',
    style = {},
}: ConfettiAnimationProps) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const confettiRef = useRef<Confetti[]>([]);
    const lastUpdatedRef = useRef<number>(Date.now());
    const animationFrameRef = useRef<number | null>(null);
    const [isActive, setIsActive] = useState(false);

    const resizeCanvas = useCallback(() => {
        if (canvasRef.current) {
            canvasRef.current.width = window.innerWidth * window.devicePixelRatio;
            canvasRef.current.height = window.innerHeight * window.devicePixelRatio;
        }
    }, []);

    const addConfetti = useCallback(
        (customConfig: ConfettiConfig = {}) => {
            const finalConfig = { ...defaultConfettiConfig, ...config, ...customConfig };
            const { confettiesNumber, confettiRadius, confettiColors, emojies, svgIcon } =
                finalConfig;

            const baseY = (5 * window.innerHeight) / 7;
            for (let i = 0; i < confettiesNumber / 2; i++) {
                confettiRef.current.push(
                    new Confetti({
                        initialPosition: { x: 0, y: baseY },
                        direction: 'right',
                        radius: confettiRadius,
                        colors: confettiColors,
                        emojis: emojies,
                        svgIcon,
                    }),
                );
                confettiRef.current.push(
                    new Confetti({
                        initialPosition: { x: window.innerWidth, y: baseY },
                        direction: 'left',
                        radius: confettiRadius,
                        colors: confettiColors,
                        emojis: emojies,
                        svgIcon,
                    }),
                );
            }
        },
        [config],
    );

    const resetAndStart = useCallback(
        (customConfig: ConfettiConfig = {}) => {
            confettiRef.current = [];
            addConfetti(customConfig);
        },
        [addConfetti],
    );

    const loop = useCallback(() => {
        const currentTime = Date.now();
        const deltaTime = currentTime - lastUpdatedRef.current;
        lastUpdatedRef.current = currentTime;

        const canvas = canvasRef.current;
        const context = canvas?.getContext('2d');

        if (context && canvas) {
            context.clearRect(0, 0, canvas.width, canvas.height);

            confettiRef.current = confettiRef.current.filter((item) => {
                item.updatePosition(deltaTime, currentTime);
                item.draw(context);
                return item.isVisible(canvas.height);
            });
        }

        animationFrameRef.current = requestAnimationFrame(loop);
    }, []);

    const startAnimation = useCallback(() => {
        setIsActive(true);
        addConfetti();
        if (!animationFrameRef.current) {
            loop();
        }
    }, [addConfetti, loop]);

    const stopAnimation = useCallback(() => {
        setIsActive(false);
        confettiRef.current = [];
        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
            animationFrameRef.current = null;
        }
    }, []);

    useEffect(() => {
        const debouncedResize = Utils.debounce(resizeCanvas, 200);
        window.addEventListener('resize', debouncedResize);
        resizeCanvas();

        // Start animation loop
        animationFrameRef.current = requestAnimationFrame(loop);

        return () => {
            window.removeEventListener('resize', debouncedResize);
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        };
    }, [resizeCanvas, loop]);

    // Auto-start on mount
    useEffect(() => {
        if (autoStart) {
            startAnimation();
            // stopAnimation();
        }
    }, [startAnimation, autoStart, stopAnimation]);

    const containerStyle: React.CSSProperties = {
        position: 'relative',
        width: '100%',
        height: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        overflow: 'hidden',
        ...style,
    };

    const canvasStyle: React.CSSProperties = {
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 1000,
    };

    const contentStyle: React.CSSProperties = {
        position: 'relative',
        zIndex: 10,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        padding: '20px',
        textAlign: 'center',
    };

    const titleStyle: React.CSSProperties = {
        fontSize: '4rem',
        fontWeight: 'bold',
        color: 'white',
        marginBottom: '1rem',
        textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
        animation: 'bounce 2s infinite',
    };

    const subtitleStyle: React.CSSProperties = {
        fontSize: '1.5rem',
        color: 'rgba(255,255,255,0.8)',
        marginBottom: '2rem',
    };

    const buttonContainerStyle: React.CSSProperties = {
        display: 'flex',
        flexWrap: 'wrap',
        gap: '1rem',
        justifyContent: 'center',
        marginBottom: '2rem',
    };

    const buttonStyle: React.CSSProperties = {
        padding: '12px 24px',
        fontSize: '1rem',
        fontWeight: '600',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
    };

    const primaryButtonStyle: React.CSSProperties = {
        ...buttonStyle,
        background: 'linear-gradient(45deg, #ff6b6b, #ee5a52)',
    };

    const secondaryButtonStyle: React.CSSProperties = {
        ...buttonStyle,
        background: 'linear-gradient(45deg, #4ecdc4, #44a08d)',
    };

    const warningButtonStyle: React.CSSProperties = {
        ...buttonStyle,
        background: 'linear-gradient(45deg, #ffa726, #fb8c00)',
    };

    const dangerButtonStyle: React.CSSProperties = {
        ...buttonStyle,
        background: 'linear-gradient(45deg, #ef5350, #e53935)',
    };

    const statusStyle: React.CSSProperties = {
        color: 'rgba(255,255,255,0.7)',
        fontSize: '0.9rem',
    };

    const statusTextStyle: React.CSSProperties = {
        fontWeight: '600',
        color: isActive ? '#4ade80' : '#ef4444',
    };

    return (
        <div className={className} style={containerStyle}>
            <canvas ref={canvasRef} style={canvasStyle} />

            {showControls && (
                <div style={contentStyle}>
                    <div>
                        <h1 style={titleStyle}>🎉 Celebration! 🎉</h1>
                        <p style={subtitleStyle}>Enjoy the confetti animation!</p>
                    </div>

                    <div style={buttonContainerStyle}>
                        <button
                            onClick={() => addConfetti()}
                            style={primaryButtonStyle}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'scale(1.05)';
                                e.currentTarget.style.boxShadow = '0 6px 12px rgba(0,0,0,0.2)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'scale(1)';
                                e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
                            }}
                        >
                            More Confetti! 🎊
                        </button>

                        <button
                            onClick={() =>
                                resetAndStart({ emojies: ['🎉', '🎊', '🥳', '✨', '🌟'] })
                            }
                            style={secondaryButtonStyle}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'scale(1.05)';
                                e.currentTarget.style.boxShadow = '0 6px 12px rgba(0,0,0,0.2)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'scale(1)';
                                e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
                            }}
                        >
                            Emoji Confetti! 😄
                        </button>

                        <button
                            onClick={() =>
                                resetAndStart({
                                    confettiColors: [
                                        '#ff6b6b',
                                        '#4ecdc4',
                                        '#45b7d1',
                                        '#96ceb4',
                                        '#feca57',
                                    ],
                                    confettiesNumber: 400,
                                })
                            }
                            style={warningButtonStyle}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'scale(1.05)';
                                e.currentTarget.style.boxShadow = '0 6px 12px rgba(0,0,0,0.2)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'scale(1)';
                                e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
                            }}
                        >
                            Super Confetti! 🚀
                        </button>

                        <button
                            onClick={stopAnimation}
                            style={dangerButtonStyle}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'scale(1.05)';
                                e.currentTarget.style.boxShadow = '0 6px 12px rgba(0,0,0,0.2)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'scale(1)';
                                e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
                            }}
                        >
                            Stop Animation ⏹️
                        </button>
                    </div>

                    <div style={statusStyle}>
                        <p>
                            Status:{' '}
                            <span style={statusTextStyle}>{isActive ? 'Active' : 'Stopped'}</span>
                        </p>
                        <p style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>
                            Click the buttons above to trigger different confetti effects!
                        </p>
                    </div>
                </div>
            )}

            <style jsx>{`
                @keyframes bounce {
                    0%,
                    20%,
                    53%,
                    80%,
                    100% {
                        transform: translateY(0);
                    }
                    40%,
                    43% {
                        transform: translateY(-30px);
                    }
                    70% {
                        transform: translateY(-15px);
                    }
                    90% {
                        transform: translateY(-4px);
                    }
                }
            `}</style>
        </div>
    );
};

export default ConfettiAnimation;
