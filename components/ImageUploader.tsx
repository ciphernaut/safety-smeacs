
import React, { useRef, useState } from 'react';

interface ImageUploaderProps {
    onImageSelect: (file: File) => void;
    disabled: boolean;
}

const UploadIcon: React.FC<{ isDragging: boolean }> = ({ isDragging }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={`h-10 w-10 transition-colors ${isDragging ? 'text-brand-primary' : 'text-brand-secondary group-hover:text-brand-primary'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
    </svg>
);


const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelect, disabled }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isDragging, setIsDragging] = useState(false);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            onImageSelect(file);
        }
    };

    const handleClick = () => {
        if (!disabled) {
            fileInputRef.current?.click();
        }
    };

    const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (!disabled) {
            setIsDragging(true);
        }
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation(); // Necessary to allow drop
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (disabled) return;
        
        const files = e.dataTransfer.files;
        if (files && files.length > 0) {
            const file = files[0];
            // Validate that the dropped file is an image
            if (file.type.startsWith('image/')) {
                 onImageSelect(file);
            }
        }
    };

    const dragDropClasses = isDragging
        ? 'border-brand-primary bg-blue-50 ring-2 ring-brand-secondary'
        : 'border-gray-300 group-hover:border-brand-primary group-hover:bg-blue-50';

    return (
        <div
            onClick={handleClick}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className={`group w-full max-w-lg mx-auto mt-4 p-8 border-2 border-dashed rounded-lg flex flex-col items-center justify-center text-center transition-all duration-300 ${disabled ? 'cursor-not-allowed bg-gray-200' : 'cursor-pointer bg-white'} ${dragDropClasses}`}
            aria-disabled={disabled}
        >
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/png, image/jpeg, image/webp"
                className="hidden"
                disabled={disabled}
            />
            <UploadIcon isDragging={isDragging} />
            <p className="mt-2 text-sm font-medium text-gray-600">
                <span className={`transition-colors ${isDragging ? 'text-brand-primary' : 'text-brand-secondary group-hover:text-brand-primary'}`}>
                    {isDragging ? 'Drop image here' : 'Upload an image'}
                </span> or drag and drop
            </p>
            <p className="mt-1 text-xs text-gray-500">PNG, JPG, WEBP up to 10MB</p>
        </div>
    );
};

export default ImageUploader;
