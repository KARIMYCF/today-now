import React, { useState, useEffect, useRef } from 'react';

interface AnimatedNumberProps {
    value: number;
    className?: string;
    formatter?: (value: number) => string;
}

const AnimatedNumber: React.FC<AnimatedNumberProps> = ({ value, className, formatter = (v) => Math.round(v).toLocaleString('fr-FR') }) => {
    const [displayValue, setDisplayValue] = useState(value);
    const ref = useRef<HTMLSpanElement>(null);
    const previousValueRef = useRef(value);

    useEffect(() => {
        const startValue = previousValueRef.current;
        const endValue = value;
        const duration = 500;
        let startTime: number | null = null;
        let animationFrameId: number;

        const animate = (timestamp: number) => {
            if (!startTime) startTime = timestamp;
            const progress = timestamp - startTime;
            const percentage = Math.min(progress / duration, 1);
            
            const easedPercentage = percentage * (2 - percentage); // Ease-out quad

            const animatedValue = startValue + (endValue - startValue) * easedPercentage;
            setDisplayValue(animatedValue);

            if (progress < duration) {
                animationFrameId = requestAnimationFrame(animate);
            } else {
                setDisplayValue(endValue);
            }
        };

        animationFrameId = requestAnimationFrame(animate);
        
        const element = ref.current;
        if (element && startValue !== endValue) {
            if (endValue > startValue) {
                element.classList.add('flash-green');
            } else if (endValue < startValue) {
                element.classList.add('flash-red');
            }
            
            const timeoutId = setTimeout(() => {
                element.classList.remove('flash-green', 'flash-red');
            }, 600);
            
            return () => {
                cancelAnimationFrame(animationFrameId);
                clearTimeout(timeoutId);
                 if (element) {
                    element.classList.remove('flash-green', 'flash-red');
                 }
                previousValueRef.current = value;
            };
        }

        return () => {
            cancelAnimationFrame(animationFrameId);
            previousValueRef.current = value;
        };
    }, [value]);

    return (
        <span ref={ref} className={className}>
            {formatter(displayValue)}
        </span>
    );
};

export default AnimatedNumber;
