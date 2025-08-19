import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Plus, Loader2 } from 'lucide-react';
import { getTellerConnectConfig, initializeTellerConnect } from '../../services/teller';
import type { Enrollment } from '../../types/teller';
import { trackAccountConnection } from '../../utils/posthog';

interface TellerConnectButtonProps {
  onSuccess: (enrollment: Enrollment) => void;
  onError?: (error: string) => void;
  variant?: 'default' | 'outline' | 'secondary' | 'ghost' | 'link' | 'destructive';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  className?: string;
  children?: React.ReactNode;
}

export default function TellerConnectButton({
  onSuccess,
  onError,
  variant = 'default',
  size = 'default',
  className = '',
  children
}: TellerConnectButtonProps) {
  const [isConnecting, setIsConnecting] = useState(false);
  const [tellerConnect, setTellerConnect] = useState<any>(null);

  useEffect(() => {
    // Initialize Teller Connect when component mounts
    const config = getTellerConnectConfig((enrollment: Enrollment) => {
      setIsConnecting(false);
      trackAccountConnection('teller', true, {
        enrollment_id: enrollment.enrollment.id,
        institution_name: enrollment.enrollment.institution?.name
      });
      onSuccess(enrollment);
    });

    const connect = initializeTellerConnect(config);
    setTellerConnect(connect);
  }, [onSuccess]);

  const handleConnect = () => {
    if (!tellerConnect) {
      trackAccountConnection('teller', false, { error: 'Teller Connect not initialized' });
      onError?.('Teller Connect not initialized');
      return;
    }

    setIsConnecting(true);
    trackAccountConnection('teller', false, { action: 'connection_initiated' });
    try {
      tellerConnect.open();
    } catch (error) {
      setIsConnecting(false);
      trackAccountConnection('teller', false, { error: error instanceof Error ? error.message : 'Failed to open Teller Connect' });
      onError?.(error instanceof Error ? error.message : 'Failed to open Teller Connect');
    }
  };

  return (
    <Button
      onClick={handleConnect}
      disabled={isConnecting || !tellerConnect}
      variant={variant}
      size={size}
      className={className}
    >
      {isConnecting ? (
        <>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          Connecting...
        </>
      ) : (
        <>
          <Plus className="w-4 h-4 mr-2" />
          {children || 'Connect Bank Account'}
        </>
      )}
    </Button>
  );
}
