import { FC, useRef, useState, ChangeEvent } from 'react';
import { useIntl } from 'react-intl';
import { KTIcon } from '@/_metronic/helpers';

interface ImageUploadProps {
    label: string;
    required?: boolean;
    value?: File | null;
    currentImageUrl?: string | null;
    onChange: (file: File | null) => void;
    onRemove?: () => void;
    error?: string;
    helpText?: string;
    accept?: string;
    maxSize?: number; // in MB
    multiple?: boolean;
}

export const ImageUpload: FC<ImageUploadProps> = ({
    label,
    required = false,
    value,
    currentImageUrl,
    onChange,
    onRemove,
    error,
    helpText,
    accept = 'image/jpeg,image/jpg,image/png,image/gif,image/webp',
    maxSize = 5,
    multiple = false,
}) => {
    const intl = useIntl();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // Validate file size
            if (file.size > maxSize * 1024 * 1024) {
                alert(`File size must be less than ${maxSize}MB`);
                return;
            }

            // Create preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewUrl(reader.result as string);
            };
            reader.readAsDataURL(file);

            onChange(file);
        }
    };

    const handleRemove = () => {
        setPreviewUrl(null);
        onChange(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        if (onRemove) {
            onRemove();
        }
    };

    const handleChooseFile = () => {
        fileInputRef.current?.click();
    };

    const displayImageUrl = previewUrl || currentImageUrl;

    return (
        <div className='fv-row mb-7'>
            <label className={`fw-bold fs-6 mb-2 ${required ? 'required' : ''}`}>
                {label}
            </label>

            {/* Image Preview */}
            {displayImageUrl && (
                <div className='mb-3'>
                    <div className='position-relative d-inline-block'>
                        <img
                            src={displayImageUrl}
                            alt='Preview'
                            className='rounded'
                            style={{ maxWidth: '200px', maxHeight: '200px', objectFit: 'cover' }}
                        />
                        <button
                            type='button'
                            className='btn btn-icon btn-sm btn-danger position-absolute top-0 end-0'
                            onClick={handleRemove}
                            style={{ transform: 'translate(50%, -50%)' }}
                        >
                            <KTIcon iconName='cross' className='fs-3' />
                        </button>
                    </div>
                </div>
            )}

            {/* File Input */}
            <div className='d-flex align-items-center gap-3'>
                <input
                    ref={fileInputRef}
                    type='file'
                    className='d-none'
                    accept={accept}
                    onChange={handleFileChange}
                    multiple={multiple}
                />
                <button
                    type='button'
                    className={`btn btn-sm ${displayImageUrl ? 'btn-light-primary' : 'btn-primary'}`}
                    onClick={handleChooseFile}
                >
                    <KTIcon iconName='file-up' className='fs-3' />
                    {displayImageUrl
                        ? intl.formatMessage({ id: 'TENANT.CATEGORIES.CHANGE_IMAGE' })
                        : intl.formatMessage({ id: 'TENANT.CATEGORIES.CHOOSE_FILE' })}
                </button>
                {displayImageUrl && (
                    <button
                        type='button'
                        className='btn btn-sm btn-light-danger'
                        onClick={handleRemove}
                    >
                        <KTIcon iconName='trash' className='fs-3' />
                        {intl.formatMessage({ id: 'TENANT.CATEGORIES.REMOVE_IMAGE' })}
                    </button>
                )}
            </div>

            {/* Help Text */}
            {helpText && <div className='form-text'>{helpText}</div>}

            {/* Error Message */}
            {error && <div className='invalid-feedback d-block'>{error}</div>}
        </div>
    );
};
