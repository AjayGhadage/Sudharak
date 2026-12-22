import React from 'react';

export class PayPalErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, errorMessage: '' };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, errorMessage: error.message };
    }

    componentDidCatch(error, errorInfo) {
        console.warn("PayPal SDK Error Boundary Caught: ", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{ backgroundColor: '#fff', border: '2px solid #f5c227', borderRadius: '8px', padding: '16px', textAlign: 'center', marginTop: '10px' }}>
                    <div style={{ fontWeight: 800, color: '#b45309', marginBottom: '8px' }}>PayPal Unavailable on Current Network</div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '12px' }}>
                        The official PayPal SDK requires HTTPS to load its security iframe. Because this is an AWS demo domain, PayPal has blocked the iframe rendering ({this.state.errorMessage.substring(0, 30)}...).
                    </div>
                    {this.props.fallback}
                </div>
            );
        }
        return this.props.children;
    }
}
