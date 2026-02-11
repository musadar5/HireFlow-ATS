import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, X } from 'lucide-react';

const FileUpload = ({ onFileSelect, selectedFile, onClear }) => {
    const onDrop = useCallback(acceptedFiles => {
        if (acceptedFiles?.length > 0) {
            onFileSelect(acceptedFiles[0]);
        }
    }, [onFileSelect]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'application/pdf': ['.pdf']
        },
        maxFiles: 1,
        multiple: false
    });

    if (selectedFile) {
        return (
            <div className="border-2 border-solid border-blue-200 bg-blue-50 rounded-lg p-6 text-center">
                <div className="flex flex-col items-center justify-center">
                    <div className="bg-white p-3 rounded-full mb-3 shadow-sm">
                        <FileText className="w-8 h-8 text-blue-600" />
                    </div>
                    <p className="text-sm font-medium text-gray-900 mb-1">{selectedFile.name}</p>
                    <p className="text-xs text-gray-500 mb-4">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                    <button
                        type="button"
                        onClick={onClear}
                        className="text-sm text-red-600 hover:text-red-800 font-medium flex items-center bg-white px-3 py-1 rounded-full shadow-sm border border-gray-200 hover:bg-red-50 transition-colors"
                    >
                        <X className="w-4 h-4 mr-1" /> Remove
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all duration-200 ${isDragActive
                    ? 'border-blue-500 bg-blue-50 scale-[1.02]'
                    : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
                }`}
        >
            <input {...getInputProps()} />
            <div className="flex flex-col items-center justify-center pointer-events-none">
                <div className={`p-3 rounded-full mb-3 transition-colors ${isDragActive ? 'bg-blue-100' : 'bg-gray-100'}`}>
                    <Upload className={`w-8 h-8 ${isDragActive ? 'text-blue-600' : 'text-gray-400'}`} />
                </div>
                <p className="text-sm font-medium text-gray-900 mb-1">
                    {isDragActive ? 'Drop your resume here' : 'Click or drag resume here'}
                </p>
                <p className="text-xs text-gray-500">PDF up to 5MB</p>
            </div>
        </div>
    );
};

export default FileUpload;
