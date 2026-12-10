/**
 * The brand strip across the top of the window while a public route is on its way. TransitionLink sets
 * data-route-pending on <html> at the click and NavigationSettled clears it when the new route commits, so this is
 * plain markup and CSS. A route-level loading.tsx is avoided on purpose (tasks/lessons.md).
 */
export function RouteProgress() {
  return <div className="route-progress" aria-hidden="true" />;
}
