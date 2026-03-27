/**
 * Login flow: identifier step → OTP step.
 * Orchestrates the two-step auth flow.
 */

import { useAuth } from './auth-context';
import { IdentifierStep } from './IdentifierStep';
import { OTPStep } from './OTPStep';

export function LoginFlow() {
  const {
    requestCode,
    verifyAndLogin,
    clearPending,
    pendingIdentifier,
    isLoading,
  } = useAuth();

  if (pendingIdentifier) {
    return (
      <OTPStep
        identifier={pendingIdentifier}
        onVerify={verifyAndLogin}
        onBack={clearPending}
        isLoading={isLoading}
      />
    );
  }

  return (
    <IdentifierStep onSubmit={requestCode} isLoading={isLoading} />
  );
}
