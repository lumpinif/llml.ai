import { BorderTrail } from '@llml/ui/components/border-trail';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@llml/ui/components/ui/card';
import { useOptInCards } from '@llml/ui/hooks/opt-in-cards-provider';
import { X } from 'lucide-react';
import { SocialLoginButtons } from '../sidebar/oauth-login-buttons';

export function AuthOptInCard() {
  const { closeAuthCard } = useOptInCards();

  return (
    <Card className="hover:-translate-y-1 relative max-h-72 shadow-sm transition-all duration-300 ease-out hover:border hover:shadow-lg">
      <button
        type="button"
        onClick={closeAuthCard}
        className="absolute top-2 right-2 rounded-full p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        aria-label="Close opt-in card"
      >
        <X className="size-4" />
      </button>
      <CardHeader className="p-4 pb-0">
        <CardTitle className="text-sm">Login for more features</CardTitle>
        <div className="text-muted-foreground text-xs leading-tight">
          <ul className="list-disc space-y-0 pl-4">
            <li>Free real-time crawling</li>
            <li>Free messages</li>
            <li>Save chat history</li>
            <li>Get access to more models</li>
            <li>More features coming soon</li>
          </ul>
        </div>
      </CardHeader>
      <CardContent className="p-4">
        <SocialLoginButtons />
      </CardContent>
      <BorderTrail
        size={0}
        className="group-data-[collapsible=icon]:hidden"
        style={{
          boxShadow:
            '0px 0px 35px 15px hsl(var(--foreground)/48%), 0 0 30px 20px hsl(var(--foreground)/48%), 0 0 30px 15px hsl(var(--foreground)/48%)',
        }}
      />
    </Card>
  );
}
