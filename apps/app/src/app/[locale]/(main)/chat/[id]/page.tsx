export default async function ChatPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  return (
    <div className="border">
      <h1>chatid: {resolvedParams.id}</h1>
      <p>q param: {resolvedSearchParams.q}</p>
    </div>
  );
}
