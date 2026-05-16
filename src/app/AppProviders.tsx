import { auditMiddleware } from "@features/core/guard/audit";
import { configureMiddleware, uiBlockingStoreApi } from "@okyrychenko-dev/react-action-guard";
import { useEffect, useState } from "react";
import type { ReactElement, ReactNode } from "react";
import type { AppProvidersRenderProps } from "./AppProviders.types";

export type { AppProvidersRenderProps } from "./AppProviders.types";

interface AppProvidersProps {
  children: (props: AppProvidersRenderProps) => ReactNode;
}

export function AppProviders(props: AppProvidersProps): ReactElement {
  const { children } = props;
  const [demoKey, setDemoKey] = useState(0);

  useEffect(() => {
    configureMiddleware([auditMiddleware]);

    return () => {
      configureMiddleware([]);
    };
  }, []);

  const handleReset = (): void => {
    uiBlockingStoreApi.getState().clearAllBlockers();
    setDemoKey((key) => key + 1);
  };

  return <>{children({ demoKey, onReset: handleReset })}</>;
}
