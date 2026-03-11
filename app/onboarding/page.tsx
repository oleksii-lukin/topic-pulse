export default function OnboardingPage() {
  return (
    <div className="max-w-md mx-auto mt-20 p-8 border rounded-xl shadow-lg">
      <h1 className="text-2xl font-bold mb-6 text-center">Welcome to Topic-Pulse!</h1>
      <p className="text-muted-foreground text-center mb-8">
        Let's set up your profile to find the best language exchange partners for you.
      </p>
      <div className="space-y-4">
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div className="h-full bg-primary w-1/4"></div>
        </div>
        <p className="text-sm font-medium text-center">Step 1 of 4: CEFR Level</p>
      </div>
    </div>
  );
}
