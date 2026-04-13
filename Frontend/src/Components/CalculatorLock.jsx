import React, { useState } from 'react';

const CalculatorLock = ({ onUnlock }) => {
  const [display, setDisplay] = useState('0');
  const [secretBuffer, setSecretBuffer] = useState('');

  const handlePress = (val) => {
    // Keep track of all presses for the secret sequence
    const newBuffer = secretBuffer + val;
    setSecretBuffer(newBuffer);

    if (newBuffer.endsWith('2026=')) {
      onUnlock();
      return;
    }

    if (val === 'C') {
      setDisplay('0');
      setSecretBuffer('');
      return;
    }

    if (val === '=') {
      try {
        // Safe evaluation for basic math
        const safeExpr = display.replace(/[^-()\d/*+.]/g, '');
        const result = new Function('return ' + safeExpr)();
        setDisplay(String(result));
      } catch (e) {
        setDisplay('Error');
      }
      return;
    }

    setDisplay(prev => (prev === '0' || prev === 'Error' ? val : prev + val));
  };

  const buttons = [
    'C', '(', ')', '/',
    '7', '8', '9', '*',
    '4', '5', '6', '-',
    '1', '2', '3', '+',
    '0', '.', '=', ''
  ];

  return (
    <div className="fixed inset-0 bg-gray-900 flex flex-col justify-end items-center z-[9999] p-4 font-mono select-none">
      <div className="w-full max-w-sm mb-auto mt-20">
        <div className="text-right text-5xl text-white break-all bg-gray-800 p-6 rounded-3xl shadow-inner min-h-[100px] flex flex-col justify-end">
          {display}
        </div>
      </div>

      <div className="w-full max-w-sm grid grid-cols-4 gap-4 mb-10">
        {buttons.map((btn, i) => (
          btn ? (
            <button
              key={i}
              onClick={() => handlePress(btn)}
              className={`
                h-20 sm:h-24 rounded-full text-2xl font-semibold flex items-center justify-center
                transition-all active:scale-95 shadow-md
                ${['/', '*', '-', '+', '='].includes(btn) ? 'bg-orange-500 text-white' : 
                  btn === 'C' ? 'bg-gray-300 text-black' : 'bg-gray-700 text-white hover:bg-gray-600'}
              `}
            >
              {btn}
            </button>
          ) : (
            <div key={i} />
          )
        ))}
      </div>
    </div>
  );
};

export default CalculatorLock;
