import React, { useState, useEffect, useRef } from 'react';

interface SaveStatusIndicatorProps {
  trigger: number;
}

const SaveStatusIndicator: React.FC<SaveStatusIndicatorProps> = ({ trigger }) => {
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (trigger === 0) return; // Don't show on initial render

    setVisible(true);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setVisible(false);
    }, 2500); // Display for 2.5 seconds

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [trigger]);

  return (
    <div className={`transition-all duration-500 ease-in-out flex items-center justify-start px-3 h-10 ${visible ? 'opacity-100' : 'opacity-0'}`}>
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-400 mr-2 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
      </svg>
      <span className="text-sm font-semibold text-gray-400">Modifications enregistrées</span>
    </div>
  );
};

export default SaveStatusIndicator;
