import { useDispatch, useSelector } from 'react-redux';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { signOut } from '@/features/auth/authSlice';
import { AppDispatch, RootState } from '@/store';
import { Menu, LogOut } from 'lucide-react';

export const Header = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { toast } = useToast();
  const { user } = useSelector((state: RootState) => state.auth);

  const handleSignOut = () => {
    dispatch(signOut());
    toast({
      title: 'Signed out',
      description: 'You have been successfully signed out',
    });
  };

  return (
    <header className="h-16 border-b border-border bg-card flex items-center px-6">
      <div className="flex items-center gap-4">
        <SidebarTrigger className="lg:hidden">
          <Menu className="h-5 w-5" />
        </SidebarTrigger>
      </div>
      
      <div className="ml-auto flex items-center gap-4">
        <div className="hidden sm:flex items-center gap-3 text-sm text-muted-foreground">
          <span>Welcome, {user?.name}</span>
        </div>
        <Button
          onClick={handleSignOut}
          variant="outline"
          size="sm"
          className="gap-2"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Sign Out</span>
        </Button>
      </div>
    </header>
  );
};