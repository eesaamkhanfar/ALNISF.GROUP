import { FC, useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';
import { KTIcon } from '@/_metronic/helpers';

interface PageProps {
    flash?: {
        success?: string;
        error?: string;
        warning?: string;
        info?: string;
    };
}

export const FlashMessages: FC = () => {
    const { flash } = usePage<PageProps>().props;
    const [messages, setMessages] = useState<Array<{ type: string; message: string; id: number }>>([]);
    const [idCounter, setIdCounter] = useState(0);

    useEffect(() => {
        const newMessages: Array<{ type: string; message: string; id: number }> = [];
        let newId = idCounter;

        if (flash?.success) {
            newMessages.push({ type: 'success', message: flash.success, id: newId++ });
        }
        if (flash?.error) {
            newMessages.push({ type: 'danger', message: flash.error, id: newId++ });
        }
        if (flash?.warning) {
            newMessages.push({ type: 'warning', message: flash.warning, id: newId++ });
        }
        if (flash?.info) {
            newMessages.push({ type: 'info', message: flash.info, id: newId++ });
        }

        if (newMessages.length > 0) {
            setIdCounter(newId);
            setMessages((prev) => [...prev, ...newMessages]);

            // Auto-dismiss after 5 seconds
            newMessages.forEach((msg) => {
                setTimeout(() => {
                    dismissMessage(msg.id);
                }, 5000);
            });
        }
    }, [flash]);

    const dismissMessage = (id: number) => {
        setMessages((prev) => prev.filter((msg) => msg.id !== id));
    };

    const getIconName = (type: string): string => {
        switch (type) {
            case 'success':
                return 'check-circle';
            case 'danger':
                return 'cross-circle';
            case 'warning':
                return 'information';
            case 'info':
                return 'information-5';
            default:
                return 'information';
        }
    };

    if (messages.length === 0) {
        return null;
    }

    return (
        <div className='flash-messages' style={{ position: 'fixed', top: '20px', right: '20px', zIndex: 9999, maxWidth: '400px' }}>
            {messages.map((msg) => (
                <div
                    key={msg.id}
                    className={`alert alert-${msg.type} d-flex align-items-center p-5 mb-3 shadow-sm`}
                    role='alert'
                    style={{ animation: 'slideInRight 0.3s ease-out' }}
                >
                    <KTIcon iconName={getIconName(msg.type)} className={`fs-2hx text-${msg.type} me-4`} />
                    <div className='d-flex flex-column flex-grow-1'>
                        <span>{msg.message}</span>
                    </div>
                    <button
                        type='button'
                        className='btn-close'
                        onClick={() => dismissMessage(msg.id)}
                        aria-label='Close'
                    />
                </div>
            ))}
            <style>{`
                @keyframes slideInRight {
                    from {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
            `}</style>
        </div>
    );
};
