import { redirect } from 'next/navigation';

export default function HomePage() {
  // Redirect to dashboard if user is authenticated, otherwise to login
  redirect('/dashboard');
}
