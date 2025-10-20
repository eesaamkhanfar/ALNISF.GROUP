import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
    errorInfo: ErrorInfo | null;
}

class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = {
            hasError: false,
            error: null,
            errorInfo: null
        };
    }

    static getDerivedStateFromError(error: Error): State {
        return {
            hasError: true,
            error,
            errorInfo: null
        };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('React Error Boundary caught an error:', error, errorInfo);
        this.setState({
            error,
            errorInfo
        });
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{
                    padding: '20px',
                    margin: '20px',
                    backgroundColor: '#fee',
                    border: '2px solid #f00',
                    borderRadius: '8px',
                    color: '#000',
                    fontFamily: 'monospace'
                }}>
                    <h1 style={{ color: '#f00', marginBottom: '10px' }}>React Error</h1>
                    <h2 style={{ color: '#900', marginBottom: '10px' }}>
                        {this.state.error?.toString()}
                    </h2>
                    <details style={{
                        whiteSpace: 'pre-wrap',
                        backgroundColor: '#fff',
                        padding: '10px',
                        marginTop: '10px',
                        borderRadius: '4px',
                        maxHeight: '400px',
                        overflow: 'auto'
                    }}>
                        <summary style={{ cursor: 'pointer', fontWeight: 'bold', marginBottom: '10px' }}>
                            Stack Trace
                        </summary>
                        {this.state.error?.stack}
                        {this.state.errorInfo && (
                            <>
                                <br/><br/>
                                <strong>Component Stack:</strong>
                                <br/>
                                {this.state.errorInfo.componentStack}
                            </>
                        )}
                    </details>
                    <button
                        onClick={() => window.location.reload()}
                        style={{
                            marginTop: '20px',
                            padding: '10px 20px',
                            backgroundColor: '#f00',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '16px'
                        }}
                    >
                        Reload Page
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
