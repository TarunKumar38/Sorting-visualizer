import { createContext, useContext, useSyncExternalStore } from "react";
import type { AppServices } from "../app/createApp";
import type { Observable } from "../core/events/Observable";

/** Dependency injection for React: components get services from context, not imports. */
export const ServicesContext = createContext<AppServices | null>(null);

export function useServices(): AppServices {
  const services = useContext(ServicesContext);
  if (!services) throw new Error("useServices must be used inside <ServicesContext.Provider>");
  return services;
}

/** Subscribes a component to an Observable (adapter from the core's Observer to React). */
export function useObservable<T>(observable: Observable<T>): T {
  return useSyncExternalStore(observable.subscribe, observable.get);
}

export function useSnapshot() {
  return useObservable(useServices().visualizer.snapshot);
}
