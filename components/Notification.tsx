// components/Notification.tsx
interface NotificationProps {
  message: string;
}

export default function Notification({ message }: NotificationProps) {
  if (!message) return null;

  return (
    <div className="fixed top-4 right-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-xl shadow-lg z-50 animate-fade-in">
      {message}
    </div>
  );
}