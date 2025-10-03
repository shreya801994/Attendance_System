import { Button } from '../ui/button';
import { LogOut, Camera, Users, Calendar } from 'lucide-react';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'teacher' | 'student';
  rollNumber?: string;
}

interface HeaderProps {
  user?: User;
  onLogout?: () => void;
}

export default function Header({ user, onLogout }: HeaderProps) {
  return (
    <header className="bg-white border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            {/* College Logo Placeholder */}
            <div className="w-12 h-12 flex items-center justify-center">
              <img src="https://www.iiitnr.ac.in/sites/all/themes/iiit/head.png" alt="" 
              className='w-full h-full object-contain'/>
            </div>
            <div>
              <h1 className="text-xl font-semibold text-primary">IIIT Naya Raipur</h1>
              <p className="text-sm text-muted-foreground">Attendance Monitoring System</p>
            </div>
          </div>

          {user && onLogout && (
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                {user.role === 'teacher' ? (
                  <Users className="w-4 h-4 text-primary cursor-pointer" />
                ) : (
                  <Calendar className="w-4 h-4 text-primary cursor-pointer" />
                )}
                <div className="text-right">
                  <p className="text-sm font-medium">{user.name.toUpperCase()}</p>
                  <p className="text-xs text-muted-foreground capitalize">
                    {user.role} {user.rollNumber && `- ${user.rollNumber}`}
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={onLogout}
                className="flex items-center space-x-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}