import AdminNav from "@/components/AdminNav";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col lg:flex-row min-h-[calc(100vh-4rem)]">
      <AdminNav />
      <div className="flex-1 p-4 sm:p-6 lg:p-10">{children}</div>
    </div>
  );
}
