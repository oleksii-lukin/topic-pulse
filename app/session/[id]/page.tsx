export default function SessionPage({ params }: { params: { id: string } }) {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-4">Session Room</h1>
      <p className="text-muted-foreground">Session ID: {params.id}</p>
      <div className="mt-8 p-12 border-2 border-dashed rounded-lg text-center">
        Video session interface will be implemented here.
      </div>
    </div>
  );
}
