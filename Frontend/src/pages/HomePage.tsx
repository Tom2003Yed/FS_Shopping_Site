import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const categories = [
  { name: "Milk", to: "/milk", description: "Fresh dairy and milk products" },
  { name: "Meat", to: "/meat", description: "Fresh cuts and poultry" },
  { name: "Vegetables", to: "/vegetables", description: "Farm-fresh vegetables" },
  { name: "Fruits", to: "/fruits", description: "Seasonal fruits" },
];

function HomePage() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6 text-slate-800">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Categories</h1>
        {user && <p className="mt-1 text-sm text-slate-600">Welcome, {user.email}</p>}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((category) => (
          <Link
            key={category.to}
            to={category.to}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow"
          >
            <div>
              <h2 className="text-base font-medium text-slate-900">{category.name}</h2>
              <p className="mt-1 text-sm text-slate-500">{category.description}</p>
            </div>
            <span className="mt-4 text-sm font-medium text-slate-700">Browse →</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default HomePage;