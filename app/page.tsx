import { redirect } from 'next/navigation';

export default function HomePage() {
  // Redirect to dashboard - the auth check will happen there
  redirect('/dashboard');
}