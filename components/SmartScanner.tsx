import React, { useState, useRef } from 'react';
import { Camera, Upload, Check, Loader2, ArrowRight } from 'lucide-react';
import { parseBusinessCard } from '../services/geminiService';

interface SmartScannerProps {
  onScanComplete: (data: any) => void;
  onCancel: () => void;
}

const SmartScanner: React.FC<SmartScannerProps> = ({ onScanComplete, onCancel }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        setPreview(base64String);
        // Strip prefix for API
        const base64Data = base64String.split(',')[1];
        processCard(base64Data);
      };
      
      reader.readAsDataURL(file);
    }
  };

  const processCard = async (base64Data: string) => {
    setIsProcessing(true);
    try {
        // Simulate delay for realism or waiting for API
        const data = await parseBusinessCard(base64Data);
        
        // Mocking context detection delay
        setTimeout(() => {
            onScanComplete({ ...data, scannedAt: new Date().toISOString() });
            setIsProcessing(false);
        }, 1500);

    } catch (error) {
        console.error(error);
        setIsProcessing(false);
        alert("Failed to scan card. Please try again.");
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/95 z-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-900">Scan Business Card</h2>
            <button onClick={onCancel} className="text-slate-400 hover:text-slate-600">Cancel</button>
        </div>
        
        <div className="p-8 flex flex-col items-center">
            {isProcessing ? (
                <div className="text-center py-12">
                    <Loader2 className="w-12 h-12 text-primary animate-spin mb-4 mx-auto" />
                    <h3 className="text-slate-900 font-medium mb-1">Analyzing Card...</h3>
                    <p className="text-sm text-slate-500">Extracting entities & detecting context</p>
                </div>
            ) : preview ? (
                 <div className="relative w-full aspect-video bg-slate-100 rounded-lg overflow-hidden mb-6">
                    <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end p-4">
                        <span className="text-white text-sm font-medium flex items-center">
                            <Check className="w-4 h-4 mr-2" /> Image Captured
                        </span>
                    </div>
                </div>
            ) : (
                <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full aspect-[1.6] border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-100 transition-colors group mb-6"
                >
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4 group-hover:scale-110 transition-transform">
                        <Camera className="w-8 h-8 text-primary" />
                    </div>
                    <span className="text-slate-600 font-medium">Tap to take photo</span>
                    <span className="text-slate-400 text-sm mt-1">or upload from gallery</span>
                </div>
            )}
            
            <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={handleFileChange}
            />

            {!isProcessing && !preview && (
                 <div className="text-xs text-slate-400 text-center max-w-xs">
                    AI will automatically extract contact info and suggest relationship context based on your location.
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default SmartScanner;
