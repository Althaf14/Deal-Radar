import React, { createContext, useContext, useState, useCallback } from 'react';
import ConfirmModal from '../components/ConfirmModal';

const ConfirmContext = createContext();

export const useConfirm = () => {
    const context = useContext(ConfirmContext);
    if (!context) {
        throw new Error('useConfirm must be used within a ConfirmProvider');
    }
    return context;
};

export const ConfirmProvider = ({ children }) => {
    const [config, setConfig] = useState(null);

    const confirm = useCallback((options) => {
        return new Promise((resolve) => {
            setConfig({
                ...options,
                onConfirm: () => {
                    setConfig(null);
                    resolve(true);
                },
                onCancel: () => {
                    setConfig(null);
                    resolve(false);
                }
            });
        });
    }, []);

    return (
        <ConfirmContext.Provider value={confirm}>
            {children}
            <ConfirmModal
                isOpen={!!config}
                title={config?.title || 'Confirm Action'}
                message={config?.message || 'Are you sure you want to proceed?'}
                onConfirm={config?.onConfirm}
                onCancel={config?.onCancel}
                confirmText={config?.confirmText}
                cancelText={config?.cancelText}
                type={config?.type}
            />
        </ConfirmContext.Provider>
    );
};
