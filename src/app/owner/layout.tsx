import Link from "next/link";

export default function OwnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* SIDEBAR */}
      <aside className="w-64 bg-white shadow-lg p-4 space-y-4">
        <h2 className="text-xl font-bold text-blue-600">Owner Panel</h2>

        <nav className="space-y-2">
          <Link className="block p-2 hover:bg-gray-200 rounded" href="/owner">
            Dashboard
          </Link>
          <Link className="block p-2 hover:bg-gray-200 rounded" href="/owner/restaurant">
            Restaurant Profile
          </Link>
          <Link className="block p-2 hover:bg-gray-200 rounded" href="/owner/categories">
            Categories
          </Link>
          <Link className="block p-2 hover:bg-gray-200 rounded" href="/owner/subcategories">
            Subcategories
          </Link>
          <Link className="block p-2 hover:bg-gray-200 rounded" href="/owner/addons">
            Add-ons
          </Link>
          <Link className="block p-2 hover:bg-gray-200 rounded" href="/owner/menu">
            Menu Items
          </Link>
          <Link className="block p-2 hover:bg-gray-200 rounded" href="/owner/orders">
            Orders
          </Link>
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
