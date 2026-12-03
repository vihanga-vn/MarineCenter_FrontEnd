import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default function CustomerLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-ocean-navy text-white antialiased">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}
