
import React from 'react';

interface ToastProps {
  message: string;
  type: 'success' | 'error';
  onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
  return (
    <div 
      className={`fixed top-4 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-full shadow-2xl z-[100] transition-all animate-bounce ${
        type === 'error' ? 'bg-red-600' : 'bg-emerald-600'
      } text-white font-medium flex items-center gap-2`}
      onClick={onClose}
    >
      <span>{message}</span>
    </div>
  );
};

export default Toast;
