import { useAuth } from '../context/AuthContext';

export default function PlaceholderPage() {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen bg-slate-950 text-white p-8">
      <p>Berhasil login sebagai: <strong>{user?.name}</strong> ({user?.role})</p>
      <button onClick={logout} className="mt-4 px-4 py-2 bg-rose-600 rounded-lg">
        Logout
      </button>
    </div>
  );
}