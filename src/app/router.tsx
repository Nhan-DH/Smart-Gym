import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { FoundationPreviewPage } from './FoundationPreviewPage';

const router = createBrowserRouter([
  {
    path: '/',
    element: <FoundationPreviewPage />,
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
